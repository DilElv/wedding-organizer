-- Javiera Studio: desain undangan bebas berbasis kanvas. Kolom baru, data lama tidak berubah.
ALTER TABLE "Event" ADD COLUMN "canvas" JSONB;
ALTER TABLE "Event" ADD COLUMN "canvasDraft" JSONB;
