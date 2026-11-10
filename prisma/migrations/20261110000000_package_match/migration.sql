-- Saran paket berdasarkan budget: harga angka (juta rupiah) dan kapasitas tamu per paket.
ALTER TABLE "CompanyPackage" ADD COLUMN "priceMin" INTEGER;
ALTER TABLE "CompanyPackage" ADD COLUMN "capacity" INTEGER;

-- Data tambahan dari formulir paket custom.
ALTER TABLE "LeadInquiry" ADD COLUMN "guestCount" INTEGER;
ALTER TABLE "LeadInquiry" ADD COLUMN "needs" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "LeadInquiry" ADD COLUMN "suggested" TEXT;
