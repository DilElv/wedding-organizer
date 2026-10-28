-- CreateEnum
CREATE TYPE "TrackKind" AS ENUM ('SITE', 'INVITATION');

-- CreateTable
CREATE TABLE "PageView" (
    "id" TEXT NOT NULL,
    "kind" "TrackKind" NOT NULL DEFAULT 'SITE',
    "path" TEXT NOT NULL,
    "eventId" TEXT,
    "visitor" TEXT NOT NULL,
    "device" TEXT NOT NULL DEFAULT 'desktop',
    "referrer" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PageView_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClickEvent" (
    "id" TEXT NOT NULL,
    "kind" "TrackKind" NOT NULL DEFAULT 'SITE',
    "label" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "eventId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClickEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PageView_createdAt_idx" ON "PageView"("createdAt");

-- CreateIndex
CREATE INDEX "PageView_kind_createdAt_idx" ON "PageView"("kind", "createdAt");

-- CreateIndex
CREATE INDEX "PageView_eventId_createdAt_idx" ON "PageView"("eventId", "createdAt");

-- CreateIndex
CREATE INDEX "ClickEvent_label_createdAt_idx" ON "ClickEvent"("label", "createdAt");

-- CreateIndex
CREATE INDEX "ClickEvent_eventId_createdAt_idx" ON "ClickEvent"("eventId", "createdAt");

-- AddForeignKey
ALTER TABLE "PageView" ADD CONSTRAINT "PageView_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClickEvent" ADD CONSTRAINT "ClickEvent_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

