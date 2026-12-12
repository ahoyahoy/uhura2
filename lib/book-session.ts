import type { Exercise, Lesson } from "./book";

export function spokenText(kind: Lesson["kind"], item: Exercise) {
  if (kind === "write") return item.prompt.split("\n").at(-1)!.replace("___", item.answer);
  if (kind === "verbs") {
    // Separate the forms for the speaker. "Read" in the past sounds like "red".
    if (item.answer === "read · read · read") return "Read. Red. Red.";
    return item.answer.replaceAll(" · ", ". ").replace("was / were", "was, were") + ".";
  }
  return item.answer;
}

export function selectRound<T extends { nextReviewAt: Date | null; position: number }>(
  rows: T[],
  max: number,
  now: Date,
  mixGroups = false,
) {
  // The workbook has four groups of 25. Interleave them so even a short
  // round asks for different structures. Verb lists keep their teaching order.
  const rank = (position: number) => (mixGroups ? (position % 25) * 4 + Math.floor(position / 25) : position);
  return rows
    .filter((r) => !r.nextReviewAt || r.nextReviewAt <= now)
    .sort(
      (a, b) =>
        (a.nextReviewAt?.getTime() ?? Infinity) - (b.nextReviewAt?.getTime() ?? Infinity) ||
        rank(a.position) - rank(b.position),
    )
    .slice(0, max);
}
