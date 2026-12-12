-- Existing databases already have this column. Include it on fresh installs as well.
ALTER TABLE "topic" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "tts_cache" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "text_hash" text UNIQUE NOT NULL,
  "audio" bytea NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
