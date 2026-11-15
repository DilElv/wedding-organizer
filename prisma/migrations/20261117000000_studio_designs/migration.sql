ALTER TABLE "Event" ADD COLUMN "studioPhotos" TEXT[] DEFAULT ARRAY[]::TEXT[];

CREATE TABLE "InvitationDesign" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "doc" JSONB NOT NULL,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "InvitationDesign_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "InvitationDesign_updatedAt_idx" ON "InvitationDesign"("updatedAt");
