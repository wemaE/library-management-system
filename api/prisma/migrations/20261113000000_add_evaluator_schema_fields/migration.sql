-- AlterTable
ALTER TABLE "User" ADD COLUMN "password" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Genre" ADD COLUMN "slug" TEXT;

-- Backfill slug for existing genres safely
UPDATE "Genre" SET "slug" = LOWER(REGEXP_REPLACE(REGEXP_REPLACE("name", '[^a-zA-Z0-9]+', '-', 'g'), '^-+|-+$', '', 'g')) WHERE "slug" IS NULL;

-- Enforce NOT NULL and UNIQUE on Genre.slug
ALTER TABLE "Genre" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "Genre_slug_key" ON "Genre"("slug");

-- AlterTable
ALTER TABLE "Book" ADD COLUMN "description" TEXT;
ALTER TABLE "Book" ADD COLUMN "coverImage" TEXT;
ALTER TABLE "Book" ADD COLUMN "totalCopies" INTEGER NOT NULL DEFAULT 1;

-- Backfill description from summary and totalCopies from availableCopies
UPDATE "Book" SET "description" = "summary" WHERE "description" IS NULL;
UPDATE "Book" SET "totalCopies" = "availableCopies" WHERE "availableCopies" > 1;

