-- Additive and guarded. Stock Postgres without the extension keeps working.
-- Reverse with scripts/disable-pgvector.sql. Do not run this against a database you cannot alter.
DO $$
BEGIN
  CREATE EXTENSION IF NOT EXISTS vector;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'pgvector extension skipped: %', SQLERRM;
END $$;

DO $$
BEGIN
  ALTER TABLE "RagChunk" ADD COLUMN IF NOT EXISTS "embeddingVec" vector(1536);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'embeddingVec column skipped: %', SQLERRM;
END $$;
