import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/db";
import { sentence, sentenceProgress, topic } from "@/db/schema";
import { eq, and, isNull } from "drizzle-orm";
import {
  type Grade,
  getNextLevel,
  getNextReviewDate,
} from "@/lib/spaced-repetition";

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null) ?? {};
  const sentenceId = body.sentenceId as string;
  const grade = Number(body.grade) as Grade;

  if (typeof sentenceId !== "string" || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(sentenceId)
    || ![1, 2].includes(grade)) {
    return NextResponse.json({ error: "Invalid grade" }, { status: 400 });
  }

  const [owned] = await db.select({ id: sentence.id }).from(sentence)
    .innerJoin(topic, eq(topic.id, sentence.topicId))
    .where(and(eq(sentence.id, sentenceId), eq(topic.userId, session.user.id), isNull(topic.deletedAt)));
  if (!owned) return NextResponse.json({ error: "Sentence not found" }, { status: 404 });

  // Find or create progress
  const [existing] = await db
    .select()
    .from(sentenceProgress)
    .where(
      and(
        eq(sentenceProgress.sentenceId, sentenceId),
        eq(sentenceProgress.userId, session.user.id)
      )
    );

  const currentLevel = existing?.level ?? 0;
  const reps = existing?.repetitions ?? 0;
  const newLevel = getNextLevel(currentLevel, grade);
  const now = new Date();
  const newReps = reps + 1;
  const nextReviewAt = getNextReviewDate(newLevel, newReps);

  if (existing) {
    await db
      .update(sentenceProgress)
      .set({
        level: newLevel,
        lastGrade: String(grade),
        lastReviewedAt: now,
        nextReviewAt,
        repetitions: newReps,
      })
      .where(eq(sentenceProgress.id, existing.id));
  } else {
    await db.insert(sentenceProgress).values({
      sentenceId,
      userId: session.user.id,
      level: newLevel,
      lastGrade: String(grade),
      lastReviewedAt: now,
      nextReviewAt,
      repetitions: 1,
    });
  }

  return NextResponse.json({
    sentenceId,
    level: newLevel,
    lastGrade: String(grade),
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextReviewAt.toISOString(),
    repetitions: newReps,
  });
}
