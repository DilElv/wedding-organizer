import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { DEFAULT_MENU } from "@/lib/cms";

export const JAVIERA_SLUG = "javiera-wedding";

const published = { where: { isPublished: true }, orderBy: { sortOrder: "asc" as const } };

export const javieraInclude = {
  values: published,
  services: published,
  packages: published,
  gallery: published,
  socials: published,
  portfolio: published,
  testimonials: published,
  faqs: published,
  menu: { orderBy: { sortOrder: "asc" as const } },
};

export const JAVIERA_DEFAULTS = {
  brandName: "Javiera Wedding",
  heroEyebrow: "JAVIERA WEDDING",
  heroTitle: "Hari paling indah, dirancang sampai ke detail terkecil.",
  heroSubtitle: "Wedding organizer yang menemani Anda dari konsep sampai tamu terakhir pulang, tanpa Anda perlu repot memikirkan apa pun.",
  heroCtaLabel: "Konsultasi Gratis",
  heroSecondaryLabel: "Lihat Portofolio",
  aboutTitle: "Tentang Javiera Wedding",
  aboutDescription: "Javiera Wedding membantu setiap pasangan merayakan cinta dengan pengalaman yang intim, terarah, dan berkesan.",
  ctaTitle: "Ceritakan hari impian Anda",
  ctaSubtitle: "Konsultasi pertama tanpa biaya. Kami balas lewat WhatsApp secepat mungkin.",
  contactIntro: "Isi formulir singkat atau langsung chat WhatsApp. Kami akan menghubungi Anda untuk menjadwalkan konsultasi.",
  seoTitle: "Javiera Wedding | Wedding Organizer yang Merancang Hari Istimewa Anda",
  seoDescription: "Javiera Wedding adalah wedding organizer yang merancang pernikahan personal, elegan, dan penuh makna. Konsultasi gratis lewat WhatsApp.",
};

export async function ensureJavieraProfile() {
  const profile = await prisma.companyProfile.upsert({
    where: { slug: JAVIERA_SLUG },
    update: {},
    create: { slug: JAVIERA_SLUG, ...JAVIERA_DEFAULTS },
  });
  const have = await prisma.siteMenuItem.count({ where: { profileId: profile.id } });
  if (!have) {
    await prisma.siteMenuItem.createMany({
      data: DEFAULT_MENU.map((item, sortOrder) => ({ profileId: profile.id, sortOrder, ...item })),
      skipDuplicates: true,
    });
  }
  return profile;
}

export type SiteData = Awaited<ReturnType<typeof loadSite>>;

async function loadSite() {
  await ensureJavieraProfile();
  return prisma.companyProfile.findUniqueOrThrow({ where: { slug: JAVIERA_SLUG }, include: javieraInclude });
}

// Dipakai bersama oleh layout dan halaman agar satu request hanya satu query.
export const getSite = cache(loadSite);

export function text<T extends string | null | undefined>(value: T, fallback: string) {
  return value && value.trim() ? value : fallback;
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

// Langkah alur kerja dari dashboard: satu baris "Judul | Penjelasan". Kosong berarti pakai langkah bawaan.
export const DEFAULT_STEPS = [
  { title: "Konsultasi", body: "Kami mendengar cerita, budget, dan bayangan Anda tentang hari itu. Gratis, tanpa komitmen." },
  { title: "Konsep dan anggaran", body: "Moodboard, rincian biaya, dan jadwal kerja dirangkum jelas sebelum Anda memutuskan." },
  { title: "Persiapan", body: "Vendor, dekorasi, rundown, dan geladi kami kelola. Anda cukup memberi persetujuan." },
  { title: "Hari pernikahan", body: "Tim kami berjaga dari pagi, supaya Anda dan keluarga bisa menikmati setiap momen." },
];

export function parseSteps(value: string | null | undefined) {
  const steps = (value ?? "").split(/\r?\n/).map((line) => {
    const [title, ...rest] = line.split("|");
    return { title: title.trim(), body: rest.join("|").trim() };
  }).filter((step) => step.title);
  return steps.length ? steps : DEFAULT_STEPS;
}

export type StatItem = { value: string; label: string };

export function parseStats(value: unknown): StatItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is StatItem => Boolean(item) && typeof item === "object" && typeof (item as StatItem).value === "string" && typeof (item as StatItem).label === "string");
}

export function statsToLines(value: unknown) {
  return parseStats(value).map((item) => `${item.value} | ${item.label}`).join("\n");
}
