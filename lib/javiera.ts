import { prisma } from "@/lib/prisma";

export const JAVIERA_SLUG = "javiera-wedding";

export const javieraInclude = {
  values: { where: { isPublished: true }, orderBy: { sortOrder: "asc" as const } },
  services: { where: { isPublished: true }, orderBy: { sortOrder: "asc" as const } },
  packages: { where: { isPublished: true }, orderBy: { sortOrder: "asc" as const } },
  gallery: { where: { isPublished: true }, orderBy: { sortOrder: "asc" as const } },
  socials: { where: { isPublished: true }, orderBy: { sortOrder: "asc" as const } },
};

export const JAVIERA_DEFAULTS = {
  brandName: "Javiera Wedding",
  heroEyebrow: "JAVIERA WEDDING",
  heroTitle: "Merayakan Cinta, Mewujudkan Hari yang Tak Terlupakan.",
  heroSubtitle: "Setiap perayaan cinta pantas dirancang dengan kehangatan, detail, dan keindahan yang personal.",
  heroCtaLabel: "Konsultasi Sekarang",
  heroSecondaryLabel: "Lihat Galeri",
  aboutTitle: "Tentang Javiera Wedding",
  aboutDescription: "Javiera Wedding hadir untuk membantu setiap pasangan merayakan cinta dengan pengalaman yang intim, terarah, dan berkesan.",
  seoTitle: "Javiera Wedding | Merayakan Cinta dengan Indah",
  seoDescription: "Javiera Wedding merancang perayaan pernikahan yang personal, elegan, dan penuh makna.",
};

export async function ensureJavieraProfile() {
  return prisma.companyProfile.upsert({
    where: { slug: JAVIERA_SLUG },
    update: {},
    create: { slug: JAVIERA_SLUG, ...JAVIERA_DEFAULTS },
  });
}

export function whatsappLink(number?: string | null, message?: string | null) {
  if (!number) return null;
  const normalized = number.replace(/[^0-9]/g, "").replace(/^0/, "62");
  if (normalized.length < 8) return null;
  return `https://wa.me/${normalized}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export function packageBenefits(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && Boolean(item.trim())) : [];
}
