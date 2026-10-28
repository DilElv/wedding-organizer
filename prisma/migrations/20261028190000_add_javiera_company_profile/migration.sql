CREATE TABLE "CompanyProfile" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL DEFAULT 'javiera-wedding',
  "brandName" TEXT NOT NULL DEFAULT 'Javiera Wedding',
  "logoUrl" TEXT,
  "heroImage" TEXT,
  "heroMobileImage" TEXT,
  "heroEyebrow" TEXT,
  "heroTitle" TEXT,
  "heroSubtitle" TEXT,
  "heroCtaLabel" TEXT DEFAULT 'Konsultasi Sekarang',
  "heroSecondaryLabel" TEXT DEFAULT 'Lihat Galeri',
  "aboutTitle" TEXT,
  "aboutDescription" TEXT,
  "aboutImage" TEXT,
  "whatsappNumber" TEXT,
  "whatsappMessage" TEXT,
  "email" TEXT,
  "officeName" TEXT,
  "officeAddress" TEXT,
  "officeHours" TEXT,
  "mapsUrl" TEXT,
  "mapsEmbedUrl" TEXT,
  "seoTitle" TEXT,
  "seoDescription" TEXT,
  "ogImage" TEXT,
  "isPublished" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "CompanyProfile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CompanyValue" (
  "id" TEXT NOT NULL,
  "profileId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "icon" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isPublished" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "CompanyValue_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CompanyService" (
  "id" TEXT NOT NULL,
  "profileId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "imageUrl" TEXT,
  "ctaLabel" TEXT DEFAULT 'Konsultasikan layanan',
  "whatsappMessage" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isPublished" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "CompanyService_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CompanyPackage" (
  "id" TEXT NOT NULL,
  "profileId" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "price" TEXT,
  "priceLabel" TEXT,
  "description" TEXT,
  "benefits" JSONB NOT NULL DEFAULT '[]',
  "badge" TEXT,
  "coverImage" TEXT,
  "whatsappMessage" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isHighlighted" BOOLEAN NOT NULL DEFAULT false,
  "isPublished" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "CompanyPackage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CompanyGalleryImage" (
  "id" TEXT NOT NULL,
  "profileId" TEXT NOT NULL,
  "imageUrl" TEXT NOT NULL,
  "caption" TEXT,
  "altText" TEXT,
  "category" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isPublished" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "CompanyGalleryImage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CompanySocial" (
  "id" TEXT NOT NULL,
  "profileId" TEXT NOT NULL,
  "platform" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isPublished" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "CompanySocial_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CompanyProfile_slug_key" ON "CompanyProfile"("slug");
CREATE INDEX "CompanyValue_profileId_sortOrder_idx" ON "CompanyValue"("profileId", "sortOrder");
CREATE INDEX "CompanyService_profileId_sortOrder_idx" ON "CompanyService"("profileId", "sortOrder");
CREATE UNIQUE INDEX "CompanyPackage_profileId_slug_key" ON "CompanyPackage"("profileId", "slug");
CREATE INDEX "CompanyPackage_profileId_sortOrder_idx" ON "CompanyPackage"("profileId", "sortOrder");
CREATE INDEX "CompanyGalleryImage_profileId_sortOrder_idx" ON "CompanyGalleryImage"("profileId", "sortOrder");
CREATE INDEX "CompanySocial_profileId_sortOrder_idx" ON "CompanySocial"("profileId", "sortOrder");

ALTER TABLE "CompanyValue" ADD CONSTRAINT "CompanyValue_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "CompanyProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CompanyService" ADD CONSTRAINT "CompanyService_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "CompanyProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CompanyPackage" ADD CONSTRAINT "CompanyPackage_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "CompanyProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CompanyGalleryImage" ADD CONSTRAINT "CompanyGalleryImage_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "CompanyProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CompanySocial" ADD CONSTRAINT "CompanySocial_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "CompanyProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
