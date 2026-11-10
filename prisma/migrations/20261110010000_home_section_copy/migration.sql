-- Judul dan pengantar tiap bagian beranda, serta langkah alur kerja, kini bisa diubah dari dashboard.
ALTER TABLE "CompanyProfile" ADD COLUMN "servicesTitle" TEXT;
ALTER TABLE "CompanyProfile" ADD COLUMN "servicesIntro" TEXT;
ALTER TABLE "CompanyProfile" ADD COLUMN "portfolioTitle" TEXT;
ALTER TABLE "CompanyProfile" ADD COLUMN "packagesTitle" TEXT;
ALTER TABLE "CompanyProfile" ADD COLUMN "packagesIntro" TEXT;
ALTER TABLE "CompanyProfile" ADD COLUMN "processTitle" TEXT;
ALTER TABLE "CompanyProfile" ADD COLUMN "processIntro" TEXT;
ALTER TABLE "CompanyProfile" ADD COLUMN "processSteps" TEXT;
