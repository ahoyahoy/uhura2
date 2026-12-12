import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/db";
import { topic } from "@/db/schema";
import { eq, and, isNull } from "drizzle-orm";
import { personalLesson } from "@/lib/personal-lesson";
import { BOOK_GOAL } from "@/lib/book";
import { notFound } from "next/navigation";
import { lessons } from "@/lib/book";
import { exercises } from "@/lib/book-content";
import { FloatingBackButton } from "@/components/floating-back-button";
import { LessonStart } from "./start";

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ classId?: string }>;
}) {
  const { slug } = await params;
  const { classId } = await searchParams;
  if (typeof classId !== "string" || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(classId))
    notFound();
  let lesson = lessons.find((l) => l.id === slug);
  let rows = exercises[slug];
  if (slug.startsWith("personal-")) {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) notFound();
    const [row] = await db
      .select({ notes: topic.referenceNotes })
      .from(topic)
      .where(
        and(
          eq(topic.userId, session.user.id),
          eq(topic.classId, classId),
          eq(topic.goalKind, BOOK_GOAL),
          eq(topic.focus, slug),
          isNull(topic.deletedAt),
        ),
      );
    if (!row) notFound();
    const pack = personalLesson(row.notes);
    lesson = pack.lesson;
    rows = pack.items;
  }
  if (!lesson) notFound();
  return (
    <main className="book w-full max-w-2xl mx-auto px-6 pt-24 pb-16" lang="cs">
      <FloatingBackButton href="/home" label="Zpět do učebnice" />
      <p className="uppercase text-xs tracking-[.15em] font-medium text-primary">
        {lesson.kind === "write" ? "Pracovní sešit" : "Kartičky"}
      </p>
      <h1 className="mt-3 text-4xl tracking-[-.05em]">{lesson.title}</h1>
      <p className="mt-5 text-base leading-relaxed">{lesson.rule}</p>
      <div className="rounded-3xl bg-primary/5 p-5 space-y-4 my-7">
        {lesson.examples.map(([en, cs]) => (
          <div key={en}>
            <p lang="en" className="text-lg tracking-tight font-medium">
              {en}
            </p>
            <p className="text-sm text-muted-foreground">{cs}</p>
          </div>
        ))}
      </div>
      <LessonStart classId={classId} lesson={lesson} />
      {lesson.kind === "verbs" && (
        <details className="mt-6 border-t pt-4">
          <summary className="cursor-pointer">Přehled všech tvarů</summary>
          <div className="divide-y mt-3">
            {rows.map((item) => (
              <div className="py-3" key={item.prompt}>
                <p className="text-sm text-muted-foreground">{item.prompt}</p>
                <p className="text-lg" lang="en">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </details>
      )}
    </main>
  );
}
