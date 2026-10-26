CREATE TYPE "InvitationTemplate" AS ENUM ('EMERALD', 'ROMANTIC', 'MIDNIGHT');
ALTER TABLE "Event" ADD COLUMN "template" "InvitationTemplate" NOT NULL DEFAULT 'EMERALD';
ALTER TABLE "Guest" ADD COLUMN "category" TEXT;
