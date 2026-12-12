// Generate a local draft only. Review it before registering the lesson in the book.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import OpenAI from "openai";
import { personalLesson } from "../lib/personal-lesson.ts";
import { createHash } from "node:crypto";
import { TEACHER_MODEL } from "../lib/ai-models.ts";

const ai = new OpenAI({ maxRetries: 0, timeout: 180_000 });
const plans = JSON.parse(readFileSync(process.argv[2], "utf8"));
if (!Array.isArray(plans) || !plans.length || plans.length > 4) throw Error("Supply 1–4 lesson plans");
for (const { id, kind, goal, parts, ...intro } of plans) {
  if (
    !/^personal-[a-z0-9-]{1,60}$/.test(id) ||
    !["speak", "write"].includes(kind) ||
    !goal ||
    !intro.title ||
    !intro.rule ||
    !Array.isArray(intro.examples) ||
    !Array.isArray(parts) ||
    parts.length !== 4
  )
    throw Error("Each lesson needs a personal-* ID, title, rule, examples, kind, goal and four groups");
}
if (new Set(plans.map((p) => p.id)).size !== plans.length) throw Error("Use unique lesson IDs");
const hash = createHash("sha256")
  .update(TEACHER_MODEL + JSON.stringify(plans))
  .digest("hex")
  .slice(0, 12);
const directory = ".cache/lessons/" + hash;
console.log("Drafts and review files:", directory);
mkdirSync(directory, { recursive: true });
const fields = {
  prompt: { type: "string" },
  answer: { type: "string" },
  hint: { type: "string" },
  why: { type: "string" },
  alternatives: { type: "array", items: { type: "string" } },
};
const schema = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: fields,
        required: Object.keys(fields),
        additionalProperties: false,
      },
    },
  },
  required: ["items"],
  additionalProperties: false,
};
const jobs = plans.flatMap(({ id, kind, goal, parts }) =>
  parts.map((part, index) => ({ id, kind, goal, part, index })),
);

async function generate(job, draft) {
  const spoken = job.kind === "speak";
  const instructions = `You are a bilingual Czech and British English teacher. ${draft ? "Independently solve and edit the proposed items. Replace any ambiguous, unnatural, inaccurate or repetitive item. Preserve the requested order of assigned verbs or words." : "Create original exercises."}
Return exactly 25 distinct high-quality items. Follow the provided learning goal and group.
${
  spoken
    ? "A Czech native adult will say the answer aloud from memory. prompt: natural conversational Czech, answer: natural complete spoken English, usually 4-12 words. Use short everyday sentences. Both sides must mean the same, preserving subject and time. No blanks or instructions. hint: a useful reusable contiguous phrase copied exactly from answer including case for highlighting after reveal. why: a concrete natural Czech tip about the construction actually used in that answer, never generic. alternatives: []."
    : "Written workbook for an adult. prompt: natural short English sentence with exactly one ___ gap. hint: the given base form in CAPITALS. answer: exact missing English text only. alternatives: all other correct natural forms including British/US spellings and contractions if applicable, or []. Make the intended answer unambiguous through real context. Do not give the solution in the hint. why: one or two SHORT, precise Czech sentences explaining how the learner can work out THIS answer from the context, in plain everyday Czech. Never just repeat the answer. If asking to rewrite, prompt is the original sentence then a newline then the gapped equivalent. No multiple choice."
}
Use simple, lively, realistic English for real life, work, travel and technology. No filler, no textbook jargon in Czech. Proofread both languages. Avoid semicolons and colon labels. No markdown.`;
  const messages = [
    { role: "system", content: instructions },
    { role: "user", content: JSON.stringify({ goal: job.goal, group: job.part, draft }) },
  ];
  if (Buffer.byteLength(JSON.stringify(messages)) > 24000) throw Error("Input cap");
  const res = await ai.chat.completions.create({
    model: TEACHER_MODEL,
    reasoning_effort: "low",
    max_completion_tokens: 6500,
    messages,
    response_format: { type: "json_schema", json_schema: { name: "lesson", strict: true, schema } },
  });
  if (res.choices[0].finish_reason !== "stop") throw Error("Incomplete output");
  console.log(job.id, job.index, draft ? "review" : "draft", res.usage?.total_tokens, "tokens");
  return JSON.parse(res.choices[0].message.content).items;
}
async function worker() {
  while (jobs.length) {
    const job = jobs.shift();

    const path = directory + "/" + job.id + "-" + job.index;
    if (existsSync(path + ".json")) continue;
    try {
      const partial = path + ".draft.json";
      const draft = existsSync(partial) ? JSON.parse(readFileSync(partial, "utf8")) : await generate(job);
      writeFileSync(partial, JSON.stringify(draft));
      const items = await generate(job, draft);
      writeFileSync(path + ".json", JSON.stringify(items, null, 2));
      console.log(path, items.length);
    } catch (error) {
      console.error(path, error.status, error.code, error.message?.slice(0, 120));
      process.exitCode = 1;
    }
  }
}
await Promise.all(Array.from({ length: 5 }, worker));

if (!process.exitCode)
  for (const { id, title, rule, examples, kind, parts } of plans) {
    const lesson = { id, title, rule, examples, kind };
    const filename = directory + "/" + lesson.id + ".json";
    if (!existsSync(filename)) {
      const items = parts.flatMap((_, i) =>
        JSON.parse(readFileSync(directory + "/" + lesson.id + "-" + i + ".json", "utf8")),
      );
      writeFileSync(filename, JSON.stringify({ lesson, items }, null, 2));
    }
    personalLesson(readFileSync(filename, "utf8"));
    console.log("Ready for review", filename);
  }
