"use client";
import type { Lesson } from "@/lib/book";
import { useSync } from "@/lib/hooks/use-sync";
import { LessonActions } from "@/components/book-home";

export function LessonStart({ classId, lesson }: { classId: string; lesson: Lesson }) {
  const { data, isLoading } = useSync();
  if (isLoading) return <p>Načítám postup…</p>;
  if (
    !data?.classes.some((c) => c.id === classId && c.sourceLanguage === "cs" && c.targetLanguage === "en")
  ) {
    return <p>Anglický kurz se nepodařilo načíst.</p>;
  }
  return <LessonActions classId={classId} lesson={lesson} data={data} />;
}
