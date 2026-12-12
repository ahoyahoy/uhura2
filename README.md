# Uhura

Uhura is a language practice app built with Next.js, Better Auth, Neon/Drizzle, OpenAI and ElevenLabs. The production app is [uhura2.vercel.app](https://uhura2.vercel.app).

## Local development

Install dependencies with `pnpm install`, configure `.env.local`, then run `pnpm dev`. The app uses [localhost:3017](http://localhost:3017) for both `dev` and `start`, so it does not collide with projects on port 3000. For Google login, use `BETTER_AUTH_URL=http://localhost:3017`; the OAuth client's redirect URI must include `http://localhost:3017/api/auth/callback/google`. The browser auth client uses the current origin.

Do not commit `.env.local`. The server needs the configured database, auth, OpenAI, and ElevenLabs environment variables. Run `pnpm exec drizzle-kit migrate` when applying the checked-in migrations to a fresh database.

## Installable app

On a supported browser, Uhura can be installed from the browser's app menu. The manifest provides platform icons and opens the app at `/home` in a standalone window. A service worker caches only versioned static assets and the offline screen; private pages, API responses, and speech are never stored in its cache. An offline launch shows a retry screen until the connection returns.

## Lessons and audio

Lesson creation stores the learning goal, focus, practice style, register, and a selection of up to six curated voices. The selected voice IDs are remembered in this browser for the next lesson; their displayed names are stable aliases for each target language, transliterated into Latin script where needed. Each voice card is selectable as a whole; its sample is generated in the course's target language, cached permanently, and shows loading/playback state. Sarah's underlying voice ID is played at a lower volume to match the others. The backend assigns one voice to each sentence, avoiding the immediately previous voice when possible. Adding sentences keeps the same lesson goal and sends the existing sentence pairs to the generator; the server filters duplicates and runs a bounded teacher review. Generated pairs can be reviewed and edited before practice.

The browser requests speech with a sentence ID only. The server checks ownership, loads text and voice, calls ElevenLabs Turbo v4, and stores the audio in the database with a key based on model, language, voice and text. Cached audio is reused indefinitely; editing a sentence creates a new cache key. Uncached speech is limited to 10,000 input characters per UTC day across the app.

See [sentence generation design](docs/SENTENCE-GENERATION-DESIGN.md) and [Turbo trial](docs/TTS-TURBO-TRIAL.md) for the reasoning and evaluation limits.

## Personal Czech → English book

The English home screen lists 18 built-in lessons. Each lesson has 100 exercises under `content/english`. Positions are stable progress keys within each lesson. Do not reorder or repurpose entries after publication. The first practice session installs the selected lessons for the authenticated course. No AI text calls are made while studying. Speech still uses the shared on-demand cache. Only A and B leave the pool and schedule a review. Written answers count as A on a first try, B after a correction. Failed items stay in the current pool.

To add a private lesson from a chat or photo, identify the specific exercise and the user's course. Summarize the lesson in a local ignored plan such as `.cache/plan.json`. Keep private material out of Git. Use a unique ID per lesson. The four groups generate 25 items each. For writing choose `write` and specify the blank, cue and allowed variants in the goal. For oral practice choose `speak`.

```json
[{
  "id": "personal-gym-australia",
  "title": "Ve fitku v Austrálii",
  "kind": "speak",
  "rule": "Když se ptáš na možnost, začni Can I a přidej, co chceš udělat.",
  "examples": [["Can I try it first?", "Můžu si to nejdřív zkusit?"]],
  "goal": "Practise complete practical sentences in Australian English for a visitor to a gym.",
  "parts": ["trial and day passes", "classes and bookings", "sharing equipment", "asking a trainer for help"]
}]
```

Generate with `node --env-file=.env.local --experimental-strip-types scripts/book-draft.mjs .cache/plan.json`. Each plan has eight capped calls, no automatic retries. Re-running the same plan resumes missing drafts and reviews. Read the resulting JSON, check the translations, accepted alternatives and explanations, and fix any item count or validation errors in the assembled file. A manually authored file can use the same format, including `kind: "verbs"`, with the three forms separated by ` · ` and a bilingual example in hint and why.

Validate without connecting to a database with `node --experimental-strip-types scripts/book-add.mjs FILE`. For an authorized addition verify the database, class and owner, then use `node --env-file=.env.local --experimental-strip-types scripts/book-add.mjs FILE --insert CLASS_UUID OWNER_ID`. This inserts one whole new lesson atomically. It never replaces existing content or progress. Check the course count after insertion. A fresh sync displays it without rebuilding the app.
