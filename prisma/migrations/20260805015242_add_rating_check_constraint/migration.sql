-- UserComic.rating is a nullable 0-10 scale in half-point steps (matches the
-- product's rating UI: optional, 0-10, step 0.5). Prisma's schema language
-- has no CHECK attribute, so the range/step is enforced here at the DB level
-- as a second line of defense behind the Zod validation in the app layer.
ALTER TABLE "UserComic"
  ADD CONSTRAINT "rating_range_and_step" CHECK (
    "rating" IS NULL
    OR ("rating" >= 0 AND "rating" <= 10 AND ("rating" * 2) = ROUND("rating" * 2))
  );
