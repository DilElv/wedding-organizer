-- CreateEnum
CREATE TYPE "GuestSource" AS ENUM ('IMPORT', 'FORM', 'MANUAL');

-- AlterTable
ALTER TABLE "Guest" ADD COLUMN     "source" "GuestSource" NOT NULL DEFAULT 'IMPORT';

-- CreateIndex
CREATE INDEX "Guest_eventId_source_idx" ON "Guest"("eventId", "source");


-- Tamu yang mengisi form undangan publik sebelumnya hanya ditandai lewat kategori.
UPDATE "Guest" SET "source" = 'FORM' WHERE "category" = 'RSVP Publik';
