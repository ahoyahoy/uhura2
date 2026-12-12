import type { Lesson, Exercise } from "./book";
import { spokenText } from "./book-session.ts";

function validText(value: unknown, length = 350) {
  return typeof value === "string" && value.trim().length > 0 && value.length <= length;
}

export function personalLesson(raw: string): { lesson: Lesson; items: Exercise[] } {
  const { lesson, items } = JSON.parse(raw) as { lesson: Lesson; items: Exercise[] };
  if (
    !lesson ||
    !/^personal-[a-z0-9-]{1,60}$/.test(lesson.id) ||
    !["write", "speak", "verbs"].includes(lesson.kind) ||
    !validText(lesson.rule, 700) ||
    !validText(lesson.title, 80) ||
    !Array.isArray(lesson.examples) ||
    lesson.examples.length < 1 ||
    lesson.examples.length > 6 ||
    !lesson.examples.every(
      (pair) => Array.isArray(pair) && pair.length === 2 && pair.every((s) => validText(s)),
    ) ||
    !Array.isArray(items) ||
    items.length !== 100
  )
    throw Error("Invalid lesson or item count");
  const prompts = new Set<string>();
  for (const [pos, item] of items.entries()) {
    if (
      !validText(item.prompt) ||
      !validText(item.answer) ||
      !validText(item.why, 500) ||
      typeof item.hint !== "string" ||
      !Array.isArray(item.alternatives) ||
      !item.alternatives.every((x) => validText(x)) ||
      prompts.has(item.prompt.toLowerCase()) ||
      !validText(spokenText(lesson.kind, item)) ||
      (lesson.kind === "write" && item.prompt.split("___").length !== 2) ||
      (lesson.kind === "verbs" && item.answer.split(" · ").length !== 3) ||
      (lesson.kind === "speak" && !item.answer.includes(item.hint))
    )
      throw Error("Invalid item " + (pos + 1));
    prompts.add(item.prompt.toLowerCase());
  }
  return { lesson, items };
}
