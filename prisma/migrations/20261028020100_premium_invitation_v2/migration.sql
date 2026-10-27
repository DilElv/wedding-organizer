-- Step 2: premium invitation v2 (non-destructive)

-- Replace legacy templates with the final three templates.
ALTER TABLE "Event" ALTER COLUMN "template" DROP DEFAULT;
ALTER TYPE "InvitationTemplate" RENAME TO "InvitationTemplate_legacy";
CREATE TYPE "InvitationTemplate" AS ENUM ('MINANG', 'BOTANICAL', 'NOIR');
ALTER TABLE "Event" ALTER COLUMN "template" TYPE "InvitationTemplate" USING (
  CASE "template"::text
    WHEN 'MIDNIGHT' THEN 'NOIR'
    WHEN 'MINANG' THEN 'MINANG'
    ELSE 'BOTANICAL'
  END
)::"InvitationTemplate";
ALTER TABLE "Event" ALTER COLUMN "template" SET DEFAULT 'MINANG';
DROP TYPE "InvitationTemplate_legacy";

ALTER TABLE "Event" ADD COLUMN "groomParents" TEXT;
ALTER TABLE "Event" ADD COLUMN "brideParents" TEXT;
ALTER TABLE "Event" ADD COLUMN "akadTime" TEXT;
ALTER TABLE "Event" ADD COLUMN "receptionTime" TEXT;
ALTER TABLE "Event" ADD COLUMN "timezone" TEXT NOT NULL DEFAULT 'Asia/Jakarta';
ALTER TABLE "Event" ADD COLUMN "quote" TEXT;
ALTER TABLE "Event" ADD COLUMN "quoteSource" TEXT;
ALTER TABLE "Event" ADD COLUMN "coverFocus" TEXT;
ALTER TABLE "Event" ADD COLUMN "groomPhoto" TEXT;
ALTER TABLE "Event" ADD COLUMN "bridePhoto" TEXT;
ALTER TABLE "Event" ADD COLUMN "musicTitle" TEXT;
ALTER TABLE "Event" ADD COLUMN "closingMessage" TEXT;
ALTER TABLE "Event" ADD COLUMN "isPublished" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Event" ADD COLUMN "archivedAt" TIMESTAMP(3);
ALTER TABLE "Event" ADD COLUMN "activeUntil" TIMESTAMP(3);
UPDATE "Event" SET "activeUntil" = "eventDate" + INTERVAL '6 months' WHERE "activeUntil" IS NULL;

CREATE TABLE "WeddingWish" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "guestId" TEXT,
  "name" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "isHidden" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "WeddingWish_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "WeddingWish_eventId_isHidden_createdAt_idx" ON "WeddingWish"("eventId", "isHidden", "createdAt");

CREATE TABLE "EnvelopeAccount" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "kind" TEXT NOT NULL DEFAULT 'BANK',
  "provider" TEXT NOT NULL,
  "accountNumber" TEXT NOT NULL,
  "holder" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "EnvelopeAccount_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "EnvelopeAccount_eventId_idx" ON "EnvelopeAccount"("eventId");

CREATE TABLE "LoveStoryItem" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "dateLabel" TEXT,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "LoveStoryItem_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "LoveStoryItem_eventId_sortOrder_idx" ON "LoveStoryItem"("eventId", "sortOrder");

ALTER TABLE "WeddingWish" ADD CONSTRAINT "WeddingWish_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WeddingWish" ADD CONSTRAINT "WeddingWish_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "Guest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "EnvelopeAccount" ADD CONSTRAINT "EnvelopeAccount_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LoveStoryItem" ADD CONSTRAINT "LoveStoryItem_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
