-- Enam template budaya Nusantara ditambahkan tanpa mengubah atau menghapus data lama.
ALTER TYPE "InvitationTemplate" ADD VALUE IF NOT EXISTS 'MINANGKABAU';
ALTER TYPE "InvitationTemplate" ADD VALUE IF NOT EXISTS 'JAVANESE';
ALTER TYPE "InvitationTemplate" ADD VALUE IF NOT EXISTS 'SUNDANESE';
ALTER TYPE "InvitationTemplate" ADD VALUE IF NOT EXISTS 'BETAWI';
ALTER TYPE "InvitationTemplate" ADD VALUE IF NOT EXISTS 'BALINESE';
ALTER TYPE "InvitationTemplate" ADD VALUE IF NOT EXISTS 'BUGIS';
ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "invitationDraft" JSONB;
ALTER TABLE "CompanyProfile" ADD COLUMN IF NOT EXISTS "hiddenTemplates" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
