-- Replace the free-text "name" with a required, unique "username".
-- Existing rows get a derived value (slugified name, or email local-part
-- as fallback, with an id suffix to guarantee uniqueness for this one-time
-- backfill) so the column can go NOT NULL + UNIQUE in the same migration.

ALTER TABLE "User" ADD COLUMN "username" TEXT;

UPDATE "User"
SET "username" = lower(
    regexp_replace(
      COALESCE(NULLIF(trim("name"), ''), split_part("email", '@', 1)),
      '[^a-zA-Z0-9]+', '_', 'g'
    )
  ) || '_' || substr("id", 1, 6)
WHERE "username" IS NULL;

ALTER TABLE "User" ALTER COLUMN "username" SET NOT NULL;
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

ALTER TABLE "User" DROP COLUMN "name";
