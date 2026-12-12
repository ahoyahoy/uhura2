// Validate a private, reviewed lesson. Writes are opt-in and insert-only.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { personalLesson } from "../lib/personal-lesson.ts";
import { spokenText } from "../lib/book-session.ts";
import { VOICES } from "../lib/voice-catalog.ts";

const [, , file, action, classId, ownerId] = process.argv;
const { lesson, items } = personalLesson(readFileSync(file, "utf8"));
console.log(lesson.id, lesson.title, items.length);
if (!action) process.exit(0);
if (action !== "--insert" || !classId || !ownerId) throw Error("Expected --insert CLASS_ID OWNER_ID");
const sql = neon(process.env.DATABASE_URL);
const id = createHash("sha256")
  .update("uhura/private/" + classId.toLowerCase() + "/" + lesson.id)
  .digest("hex")
  .slice(0, 32);
const rows = items.map((item, position) => ({
  position,
  prompt: item.prompt,
  answer: spokenText(lesson.kind, item),
  voice: VOICES[position % VOICES.length].id,
}));
// A single statement verifies the exact course and owner, and inserts the whole lesson or nothing.
const result = await sql`
  with created as (
    insert into topic (id,class_id,user_id,title,description,goal_kind,focus,reference_notes)
    select ${id}::uuid,c.id,c.user_id,${lesson.title},${lesson.rule},'book',${lesson.id},${JSON.stringify({ lesson, items })}
    from language_class c
    where c.id=${classId}::uuid and c.user_id=${ownerId}
      and c.source_language='cs' and c.target_language='en'
    on conflict (id) do nothing returning id
  )
  insert into sentence (topic_id,position,source_text,target_text,voice_id)
  select created.id, r.position, r.prompt, r.answer, r.voice
  from created cross join jsonb_to_recordset(${JSON.stringify(rows)}::jsonb)
    as r(position int,prompt text,answer text,voice text)
  returning position
`;
if (result.length !== items.length) throw Error("Nothing inserted. Check ownership or existing lesson slug.");
console.log("Added", result.length);
