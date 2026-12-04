-- Multi-user phase 2, migration step 3/4: stamp existing rows as the owner's.
--
-- Run AFTER the 20261204154531_users_foundation migration, on a staging copy
-- first, then production (Supabase → SQL editor, or psql). Safe to run twice:
-- it only fills userId where it is still empty, and reuses the one owner.
-- It never deletes or rewrites anything else.
--
-- It prints row counts before and after, per table.

BEGIN;

-- The owner: reuse the existing one, or create it.
INSERT INTO "users" ("id", "role", "displayName", "updatedAt")
SELECT gen_random_uuid()::text, 'owner', 'Owner', now()
WHERE NOT EXISTS (SELECT 1 FROM "users" WHERE "role" = 'owner');

DO $$
DECLARE
  owner_id text := (SELECT "id" FROM "users" WHERE "role" = 'owner');
  before_devices int := (SELECT count(*) FROM "device_sessions" WHERE "userId" IS NULL);
  before_usage int := (SELECT count(*) FROM "ai_usage_events" WHERE "userId" IS NULL);
  total_devices int := (SELECT count(*) FROM "device_sessions");
  total_usage int := (SELECT count(*) FROM "ai_usage_events");
BEGIN
  RAISE NOTICE 'owner %', owner_id;
  RAISE NOTICE 'before: device_sessions % of % unstamped; ai_usage_events % of % unstamped',
    before_devices, total_devices, before_usage, total_usage;

  -- Devices: the watch, the iPhone and the Claude connector keep working,
  -- because their tokens are unchanged; they only gain an owner.
  UPDATE "device_sessions" SET "userId" = owner_id WHERE "userId" IS NULL;
  UPDATE "ai_usage_events" SET "userId" = owner_id WHERE "userId" IS NULL;

  RAISE NOTICE 'after: device_sessions % unstamped; ai_usage_events % unstamped (totals unchanged: % and %)',
    (SELECT count(*) FROM "device_sessions" WHERE "userId" IS NULL),
    (SELECT count(*) FROM "ai_usage_events" WHERE "userId" IS NULL),
    (SELECT count(*) FROM "device_sessions"),
    (SELECT count(*) FROM "ai_usage_events");
END $$;

COMMIT;
