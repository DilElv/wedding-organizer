-- Layanan: halaman detail per layanan (slug, isi lengkap, galeri, harga, SEO).
ALTER TABLE "CompanyService" ADD COLUMN "slug" TEXT;
ALTER TABLE "CompanyService" ADD COLUMN "body" TEXT;
ALTER TABLE "CompanyService" ADD COLUMN "images" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "CompanyService" ADD COLUMN "priceAmount" INTEGER;
ALTER TABLE "CompanyService" ADD COLUMN "priceLabel" TEXT;
ALTER TABLE "CompanyService" ADD COLUMN "seoTitle" TEXT;
ALTER TABLE "CompanyService" ADD COLUMN "seoDescription" TEXT;

-- Slug dari judul; bila judul sama dalam satu profil, tambahkan nomor urut.
WITH base AS (
  SELECT "id", "profileId",
    COALESCE(NULLIF(TRIM(BOTH '-' FROM REGEXP_REPLACE(LOWER("title"), '[^a-z0-9]+', '-', 'g')), ''), 'layanan') AS s
  FROM "CompanyService"
), numbered AS (
  SELECT "id", s, ROW_NUMBER() OVER (PARTITION BY "profileId", s ORDER BY "id") AS n FROM base
)
UPDATE "CompanyService" c SET "slug" = CASE WHEN numbered.n = 1 THEN numbered.s ELSE numbered.s || '-' || numbered.n END
FROM numbered WHERE numbered."id" = c."id";
ALTER TABLE "CompanyService" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "CompanyService_profileId_slug_key" ON "CompanyService"("profileId", "slug");

-- Paket: harga angka rupiah dan diskon persen. Harga teks lama diubah ke angka bila jelas berbentuk rupiah penuh.
ALTER TABLE "CompanyPackage" ADD COLUMN "priceAmount" INTEGER;
ALTER TABLE "CompanyPackage" ADD COLUMN "discountPercent" INTEGER;
UPDATE "CompanyPackage"
SET "priceAmount" = CASE
  WHEN LENGTH(REGEXP_REPLACE(COALESCE("price", ''), '[^0-9]', '', 'g')) BETWEEN 6 AND 10
    THEN REGEXP_REPLACE("price", '[^0-9]', '', 'g')::INTEGER
  WHEN "priceMin" IS NOT NULL AND "priceMin" > 0 AND "priceMin" < 2000 THEN "priceMin" * 1000000
  ELSE NULL END;

-- Galeri: album berisi banyak foto dan video.
CREATE TYPE "MediaKind" AS ENUM ('IMAGE', 'VIDEO');
CREATE TABLE "GalleryAlbum" (
  "id" TEXT NOT NULL,
  "profileId" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "category" TEXT,
  "coverUrl" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isPublished" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "GalleryAlbum_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "GalleryAlbum_profileId_slug_key" ON "GalleryAlbum"("profileId", "slug");
CREATE INDEX "GalleryAlbum_profileId_sortOrder_idx" ON "GalleryAlbum"("profileId", "sortOrder");
ALTER TABLE "GalleryAlbum" ADD CONSTRAINT "GalleryAlbum_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "CompanyProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CompanyGalleryImage" ADD COLUMN "albumId" TEXT;
ALTER TABLE "CompanyGalleryImage" ADD COLUMN "kind" "MediaKind" NOT NULL DEFAULT 'IMAGE';
ALTER TABLE "CompanyGalleryImage" ADD COLUMN "posterUrl" TEXT;
ALTER TABLE "CompanyGalleryImage" ADD COLUMN "duration" INTEGER;
CREATE INDEX "CompanyGalleryImage_albumId_sortOrder_idx" ON "CompanyGalleryImage"("albumId", "sortOrder");
ALTER TABLE "CompanyGalleryImage" ADD CONSTRAINT "CompanyGalleryImage_albumId_fkey" FOREIGN KEY ("albumId") REFERENCES "GalleryAlbum"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Beranda: judul bagian baru dan tampil/sembunyi per bagian.
ALTER TABLE "CompanyProfile" ADD COLUMN "galleryTitle" TEXT;
ALTER TABLE "CompanyProfile" ADD COLUMN "galleryIntro" TEXT;
ALTER TABLE "CompanyProfile" ADD COLUMN "faqTitle" TEXT;
ALTER TABLE "CompanyProfile" ADD COLUMN "contactTitle" TEXT;
ALTER TABLE "CompanyProfile" ADD COLUMN "homeShowServices" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "CompanyProfile" ADD COLUMN "homeShowGallery" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "CompanyProfile" ADD COLUMN "homeShowPackages" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "CompanyProfile" ADD COLUMN "homeShowProcess" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "CompanyProfile" ADD COLUMN "homeShowTestimonials" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "CompanyProfile" ADD COLUMN "homeShowFaq" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "CompanyProfile" ADD COLUMN "homeShowContact" BOOLEAN NOT NULL DEFAULT true;

-- Portofolio tidak lagi dipakai: sembunyikan dari menu situs (data tetap disimpan).
UPDATE "SiteMenuItem" SET "isVisible" = false WHERE "key" = 'portofolio';
