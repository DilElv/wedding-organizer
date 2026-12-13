import { z } from "zod";

const requiredText = (label: string, max = 160) => z.string().trim().min(1, `${label} wajib diisi.`).max(max, `${label} terlalu panjang.`);
const optionalText = (max: number) => z.string().trim().max(max).optional().transform((value) => value || undefined);
const optionalUrl = z.string().trim().max(2000).optional().transform((value) => value || undefined).refine((value) => !value || /^(https?:\/\/|\/uploads\/|\/media\/)/.test(value), "URL tidak valid.");

export const loginSchema = z.object({
  email: z.string().trim().email("Email tidak valid.").max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(256),
});

export const rsvpSchema = z.object({
  name: requiredText("Nama", 100),
  phone: z.string().trim().max(30).regex(/^[0-9+()\-\s]*$/, "Nomor telepon tidak valid.").optional(),
  status: z.enum(["ATTENDING", "DECLINED"]),
  pax: z.coerce.number().int().min(1).max(20).default(1),
});

export const checkinSchema = z.object({
  eventId: z.string().cuid(),
  token: z.string().trim().min(12).max(128).regex(/^[A-Za-z0-9_-]+$/, "Format QR tidak valid.").optional(),
  guestId: z.string().cuid().optional(),
  walkIn: z.object({ name: requiredText("Nama", 100), pax: z.coerce.number().int().min(1).max(20).default(1) }).optional(),
  force: z.boolean().optional(),
}).refine((value) => Boolean(value.token || value.guestId || value.walkIn), { message: "Data check-in tidak lengkap." });

export const templateSchema = z.enum([
  "BLUSH_BLOSSOM", "ROMANTIC_01", "SUNFLOWER_GRACE", "ISLAMIC_NABAWI", "EVERLASTING_ROYAL_GARDEN", "ROYAL_MALAY_HERITAGE",
  "ROYAL_JAVANESE", "FLORAL_ROMANCE", "MINIMALIST_LUXE", "EDITORIAL_CINEMATIC", "GARDEN_ROMANCE", "ISLAMIC_NUSANTARA",
  "MINANGKABAU", "JAVANESE", "SUNDANESE", "BETAWI", "BALINESE", "BUGIS", "MINANG", "BOTANICAL", "NOIR", "MINIMAL",
  "ROYAL", "GARDEN", "CELESTIAL", "BLOOM", "ART_DECO",
]);

export const eventSchema = z.object({
  title: requiredText("Judul event", 160),
  groomName: requiredText("Nama mempelai pria", 100),
  brideName: requiredText("Nama mempelai wanita", 100),
  eventDate: z.string().refine((value) => !Number.isNaN(new Date(value).getTime()), "Tanggal acara tidak valid."),
  venue: requiredText("Venue", 160),
  address: requiredText("Alamat", 500),
  template: templateSchema.default("MINANG"),
});

export const eventDetailsSchema = z.object({
  eventId: z.string().cuid(),
  title: requiredText("Judul event", 160),
  groomName: requiredText("Nama mempelai pria", 100),
  brideName: requiredText("Nama mempelai wanita", 100),
  groomParents: optionalText(200),
  brideParents: optionalText(200),
  eventDate: z.string().refine((value) => !Number.isNaN(new Date(value).getTime()), "Tanggal acara tidak valid."),
  akadTime: optionalText(60),
  receptionTime: optionalText(60),
  akadVenue: optionalText(160),
  akadAddress: optionalText(500),
  receptionVenue: optionalText(160),
  receptionAddress: optionalText(500),
  timezone: requiredText("Timezone", 60).default("Asia/Jakarta"),
  venue: requiredText("Venue", 160),
  address: requiredText("Alamat", 500),
  mapsUrl: optionalUrl,
  quote: optionalText(600),
  quoteSource: optionalText(160),
  activeUntil: z.string().optional().transform((value) => value || undefined).refine((value) => !value || !Number.isNaN(new Date(value).getTime()), "Tanggal aktif tidak valid."),
});

export const staffSchema = z.object({
  name: requiredText("Nama", 100),
  email: z.string().trim().email("Email tidak valid.").max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(256),
  eventId: z.string().cuid(),
});

export const guestSchema = z.object({
  eventId: z.string().cuid(),
  name: requiredText("Nama tamu", 100),
  phone: z.string().trim().max(30).regex(/^[0-9+()\-\s]*$/, "Nomor telepon tidak valid.").optional(),
  category: z.string().trim().max(60).optional(),
  pax: z.coerce.number().int().min(1).max(20).default(1),
});

export const guestUpdateSchema = z.object({
  guestId: z.string().cuid(),
  rsvp: z.enum(["ATTENDING", "DECLINED", "PENDING"]),
  name: requiredText("Nama tamu", 100),
  phone: z.string().trim().max(30).regex(/^[0-9+()\-\s]*$/, "Nomor telepon tidak valid.").optional(),
  category: z.string().trim().max(60).optional(),
  pax: z.coerce.number().int().min(1).max(20).default(1),
});

export const wishSchema = z.object({
  name: requiredText("Nama", 80),
  message: requiredText("Ucapan", 600),
});

export const envelopeSchema = z.object({
  eventId: z.string().cuid(),
  kind: z.enum(["BANK", "EWALLET"]).default("BANK"),
  provider: requiredText("Bank / e-wallet", 60),
  accountNumber: requiredText("Nomor rekening", 40),
  holder: requiredText("Nama pemilik", 80),
});

export const storyItemSchema = z.object({
  eventId: z.string().cuid(),
  dateLabel: optionalText(40),
  title: requiredText("Judul momen", 100),
  description: requiredText("Deskripsi", 800),
});

export const companyProfileSchema = z.object({
  brandName: requiredText("Nama brand", 100),
  logoUrl: optionalUrl,
  heroImage: optionalUrl,
  heroMobileImage: optionalUrl,
  heroEyebrow: optionalText(100),
  heroTitle: optionalText(220),
  heroSubtitle: optionalText(600),
  heroCtaLabel: optionalText(60),
  heroSecondaryLabel: optionalText(60),
  aboutTitle: optionalText(160),
  aboutDescription: optionalText(2000),
  aboutImage: optionalUrl,
  whatsappNumber: z.string().trim().max(30).regex(/^[0-9+()\-\s]*$/, "Nomor WhatsApp tidak valid.").optional().transform((value) => value || undefined),
  whatsappMessage: optionalText(700),
  email: z.string().trim().email("Email tidak valid.").max(254).optional().or(z.literal("")).transform((value) => value || undefined),
  officeName: optionalText(160),
  officeAddress: optionalText(800),
  officeHours: optionalText(400),
  mapsUrl: optionalUrl,
  mapsEmbedUrl: optionalUrl,
  seoTitle: optionalText(160),
  seoDescription: optionalText(300),
  ogImage: optionalUrl,
});

export const companyValueSchema = z.object({
  title: requiredText("Judul value", 100),
  description: requiredText("Deskripsi value", 400),
  icon: optionalText(40),
});

export const companyServiceSchema = z.object({
  title: requiredText("Nama layanan", 100),
  description: requiredText("Deskripsi layanan", 700),
  imageUrl: optionalUrl,
  ctaLabel: optionalText(80),
  whatsappMessage: optionalText(700),
});

export const companyPackageSchema = z.object({
  title: requiredText("Nama paket", 100),
  price: optionalText(80),
  priceLabel: optionalText(80),
  description: optionalText(700),
  benefits: z.string().max(3000).optional(),
  badge: optionalText(60),
  coverImage: optionalUrl,
  whatsappMessage: optionalText(700),
});

export const companySocialSchema = z.object({
  platform: requiredText("Platform", 40),
  url: z.string().trim().url("URL sosial media tidak valid.").max(2000),
});
