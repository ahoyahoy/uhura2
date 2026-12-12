import { personalLesson } from "@/lib/personal-lesson";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { languageClass, topic, sentence, sentenceProgress } from "@/db/schema";
import { BOOK_GOAL, lessons, type PracticeItem } from "@/lib/book";
import { selectRound, spokenText } from "@/lib/book-session";
import { exercises } from "@/lib/book-content";
import { VOICES } from "@/lib/voice-catalog";

// The same course and lesson always allocate the same topic, even on two devices.
function topicId(classId: string, slug: string) {
  const hex = createHash("sha256")
    .update("uhura/book/" + classId + "/" + slug)
    .digest("hex");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    "5" + hex.slice(13, 16),
    "a" + hex.slice(17, 20),
    hex.slice(20, 32),
  ].join("-");
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return Response.json({}, { status: 401 });
  const body = await request.json().catch(() => null);
  const slugs = body?.slugs;
  if (
    typeof body?.classId !== "string" ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(body.classId) ||
    !Array.isArray(slugs) ||
    !slugs.length ||
    slugs.length > 3 ||
    ![15, 100].includes(body.limit)
  )
    return Response.json({}, { status: 400 });
  if (slugs.some((slug) => typeof slug !== "string" || slug.length > 70))
    return Response.json({}, { status: 400 });

  const userId = session.user.id;
  const [course] = await db
    .select({ id: languageClass.id })
    .from(languageClass)
    .where(
      and(
        eq(languageClass.userId, userId),
        eq(languageClass.id, body.classId),
        eq(languageClass.sourceLanguage, "cs"),
        eq(languageClass.targetLanguage, "en"),
      ),
    );
  if (!course) return Response.json({}, { status: 404 });

  const requested = slugs.filter((slug) => slug.startsWith("personal-"));
  const personal = requested.length
    ? await db
        .select({ id: topic.id, notes: topic.referenceNotes })
        .from(topic)
        .where(
          and(
            eq(topic.classId, course.id),
            eq(topic.userId, userId),
            eq(topic.goalKind, BOOK_GOAL),
            isNull(topic.deletedAt),
            inArray(topic.focus, requested),
          ),
        )
    : [];
  const packs = personal.map((t) => personalLesson(t.notes));
  const builtIn = lessons.filter((l) => slugs.includes(l.id));
  const selected = [...builtIn, ...packs.map((p) => p.lesson)];
  if (selected.length !== slugs.length) return Response.json({}, { status: 400 });
  const topics = builtIn.map((l) => ({
    id: topicId(course.id, l.id),
    userId,
    classId: course.id,
    title: l.title,
    description: l.rule,
    goalKind: BOOK_GOAL,
    focus: l.id,
    voiceIds: VOICES.map((v) => v.id),
  }));
  const ids = [...topics, ...personal].map((t) => t.id);
  const existing = await db
    .select({ id: topic.id })
    .from(topic)
    .where(and(eq(topic.userId, userId), eq(topic.classId, course.id), inArray(topic.id, ids)));
  const missing = topics.filter((t) => !existing.some((row) => row.id === t.id));
  if (missing.length) {
    const rows = missing.flatMap((t) => {
      const lesson = selected.find((l) => l.id === t.focus)!;
      return exercises[t.focus].map((item, position) => ({
        topicId: t.id,
        position,
        sourceText: item.prompt,
        targetText: spokenText(lesson.kind, item),
        voiceId: VOICES[position % VOICES.length].id,
      }));
    });
    await db.batch([
      db.insert(topic).values(missing).onConflictDoNothing(),
      db.insert(sentence).values(rows).onConflictDoNothing(),
    ]);
  }
  const rows = await db
    .select({
      id: sentence.id,
      position: sentence.position,
      voiceId: sentence.voiceId,
      slug: topic.focus,
      level: sentenceProgress.level,
      lastGrade: sentenceProgress.lastGrade,
      nextReviewAt: sentenceProgress.nextReviewAt,
    })
    .from(sentence)
    .innerJoin(topic, eq(sentence.topicId, topic.id))
    .leftJoin(
      sentenceProgress,
      and(eq(sentenceProgress.sentenceId, sentence.id), eq(sentenceProgress.userId, userId)),
    )
    .where(
      and(
        inArray(topic.id, ids),
        eq(topic.userId, userId),
        eq(topic.classId, course.id),
        isNull(topic.deletedAt),
      ),
    );
  const now = new Date();
  const items: PracticeItem[] = selected.flatMap((l) =>
    selectRound(
      rows.filter((row) => row.slug === l.id),
      Math.floor(body.limit / selected.length),
      now,
      !l.id.startsWith("verbs") && l.kind !== "verbs",
    ).map((row) => {
      const exercise = (packs.find((p) => p.lesson.id === l.id)?.items ?? exercises[l.id])[row.position];
      return {
        id: row.id,
        topicTitle: l.title,
        sourceText: exercise.prompt,
        targetText: exercise.answer,
        voiceId: row.voiceId,
        lesson: l.kind,
        exercise,
        progress: row.level === null ? null : { level: row.level, lastGrade: row.lastGrade },
      };
    }),
  );
  return Response.json({ items, installed: missing.length > 0 });
}
