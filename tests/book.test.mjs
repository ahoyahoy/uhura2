import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { accepts, lessons, bookStats } from "../lib/book.ts";
import { selectRound, spokenText } from "../lib/book-session.ts";
import { personalLesson } from "../lib/personal-lesson.ts";
import { SessionEngine } from "../lib/session-engine.ts";
import { getNextLevel, getNextReviewDate } from "../lib/spaced-repetition.ts";

const pack = (id) =>
  JSON.parse(readFileSync(new URL("../content/english/" + id + ".json", import.meta.url), "utf8"));
test("every lesson has 100 distinct exercises and valid prompts, answers and audio", () => {
  assert.equal(new Set(lessons.map((l) => l.id)).size, 18);
  for (const lesson of lessons) {
    const items = pack(lesson.id);
    personalLesson(JSON.stringify({ lesson: { ...lesson, id: "personal-" + lesson.id }, items }));
    if (lesson.kind !== "write")
      assert.equal(new Set(items.map((i) => i.answer.toLowerCase())).size, 100, lesson.id);
    for (const item of items) {
      assert.ok(accepts(item, item.answer));
      assert.ok(!spokenText(lesson.kind, item).includes("___"));
      if (lesson.kind === "speak") assert.ok(item.hint && item.answer.includes(item.hint), item.answer);
      if (lesson.id === "transform") {
        assert.equal(item.prompt.split("\n").length, 2);
        for (const answer of [item.answer, ...item.alternatives]) {
          const words = answer.toUpperCase().split(" ");
          assert.ok(
            words.length >= 2 && words.length <= 5 && words.includes(item.hint),
            JSON.stringify(item),
          );
        }
      }
      if (lesson.id === "cloze") assert.ok(!item.answer.includes(" ") && !item.hint);
    }
  }
});
test("100 different headwords match the drill, writing and speaking prompts", () => {
  const forms = pack("verbs"),
    gaps = pack("verbs-gap"),
    spoken = pack("verbs-use");
  assert.equal(new Set(forms.map((x) => x.answer.split(" · ")[0])).size, 100);
  forms.forEach((v, i) => {
    const [base, past, part] = v.answer.split(" · ");
    assert.equal(base.toUpperCase(), gaps[i].hint);
    assert.ok([...past.split(" / "), part].includes(gaps[i].answer), base);
    assert.equal(v.hint, spoken[i].answer);
    assert.equal(v.why, spoken[i].prompt);
  });
});
test("typed answers allow case, whitespace, apostrophe style and listed variants only", () => {
  const item = { answer: "isn't working", alternatives: ["is not working"] };
  for (const value of [" ISN’T working.", "is not   working"]) assert.equal(accepts(item, value), true);
  for (const value of ["", "is working", "is not work"]) assert.equal(accepts(item, value), false);
});
test("C/D/E keep a card active and only A/B retire it", () => {
  for (const pass of [1, 2]) {
    const engine = new SessionEngine();
    engine.init([{ id: "a", sourceText: "vzít", targetText: "take", topicTitle: "Verbs", progress: null }]);
    for (const grade of [3, 4, 5]) {
      assert.equal(engine.getNext().id, "a");
      assert.equal(engine.evaluate("a", grade), false);
      assert.equal(engine.remaining, 1);
    }
    assert.equal(engine.evaluate("a", pass), true);
    assert.equal(engine.remaining, 0);
    assert.ok(getNextReviewDate(getNextLevel(0, pass), 1) > new Date());
  }
});
test("a short round takes due items before new ones and skips future reviews", () => {
  const now = new Date("2026-12-12");
  const rows = [null, "2026-12-13", "2026-12-10", "2026-12-01", null].map((date, position) => ({
    position,
    nextReviewAt: date ? new Date(date) : null,
  }));
  assert.deepEqual(
    selectRound(rows, 3, now).map((r) => r.position),
    [3, 2, 0],
  );
  assert.deepEqual(
    selectRound(rows, 100, now).map((r) => r.position),
    [3, 2, 0, 4],
  );
});
test("the book and personal lessons are scoped to a course", () => {
  const personal = { ...lessons[0], id: "personal-gym" };
  const stats = bookStats(
    {
      topics: [
        { id: "t", focus: "lego", goalKind: "book", classId: "a" },
        { id: "u", focus: personal.id, goalKind: "book", classId: "b", bookLesson: personal },
      ],
      sentences: [{ id: "s", topicId: "t" }],
      progress: [{ sentenceId: "s", nextReviewAt: "2026-12-13" }],
    },
    "a",
    Date.parse("2026-12-12"),
  );
  assert.equal(stats.length, lessons.length);
  assert.equal(stats[0].available, 99);
  assert.equal(stats[0].seen, 1);
  assert.equal(stats[0].review, 0);
});

test("short mixed rounds vary the task instead of giving away the pattern", () => {
  const rows = Array.from({ length: 100 }, (_, position) => ({ position, nextReviewAt: null }));
  assert.deepEqual(
    selectRound(rows, 5, new Date(), true).map((r) => r.position),
    [0, 25, 50, 75, 1],
  );
});
