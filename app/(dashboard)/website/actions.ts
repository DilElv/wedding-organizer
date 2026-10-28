"use server";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { ensureJavieraProfile } from "@/lib/javiera";
import { saveMedia } from "@/lib/media";
import { companyPackageSchema, companyProfileSchema, companyServiceSchema, companySocialSchema, companyValueSchema } from "@/lib/validation";
import { revalidatePath } from "next/cache";

async function adminProfile() {
  const user = await requireSession();
  if (user.role !== "ADMIN") throw new Error("Hanya Admin yang dapat mengelola website.");
  return ensureJavieraProfile();
}

function refresh() {
  revalidatePath("/");
  revalidatePath("/website");
}

const optional = (value: FormDataEntryValue | null) => String(value || "").trim() || null;
const bool = (value: FormDataEntryValue | null) => value === "on";
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "package";

export async function updateCompanyProfile(form: FormData) {
  const profile = await adminProfile();
  const parsed = companyProfileSchema.safeParse({
    brandName: form.get("brandName"), logoUrl: form.get("logoUrl"), heroImage: form.get("heroImage"), heroMobileImage: form.get("heroMobileImage"),
    heroEyebrow: form.get("heroEyebrow"), heroTitle: form.get("heroTitle"), heroSubtitle: form.get("heroSubtitle"), heroCtaLabel: form.get("heroCtaLabel"), heroSecondaryLabel: form.get("heroSecondaryLabel"),
    aboutTitle: form.get("aboutTitle"), aboutDescription: form.get("aboutDescription"), aboutImage: form.get("aboutImage"), whatsappNumber: form.get("whatsappNumber"), whatsappMessage: form.get("whatsappMessage"), email: form.get("email"),
    officeName: form.get("officeName"), officeAddress: form.get("officeAddress"), officeHours: form.get("officeHours"), mapsUrl: form.get("mapsUrl"), mapsEmbedUrl: form.get("mapsEmbedUrl"),
    seoTitle: form.get("seoTitle"), seoDescription: form.get("seoDescription"), ogImage: form.get("ogImage"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Data website tidak valid.");
  const data = parsed.data;
  await prisma.companyProfile.update({ where: { id: profile.id }, data: {
    ...data,
    logoUrl: data.logoUrl || null, heroImage: data.heroImage || null, heroMobileImage: data.heroMobileImage || null, heroEyebrow: data.heroEyebrow || null,
    heroTitle: data.heroTitle || null, heroSubtitle: data.heroSubtitle || null, heroCtaLabel: data.heroCtaLabel || null, heroSecondaryLabel: data.heroSecondaryLabel || null,
    aboutTitle: data.aboutTitle || null, aboutDescription: data.aboutDescription || null, aboutImage: data.aboutImage || null, whatsappNumber: data.whatsappNumber || null,
    whatsappMessage: data.whatsappMessage || null, email: data.email || null, officeName: data.officeName || null, officeAddress: data.officeAddress || null,
    officeHours: data.officeHours || null, mapsUrl: data.mapsUrl || null, mapsEmbedUrl: data.mapsEmbedUrl || null, seoTitle: data.seoTitle || null,
    seoDescription: data.seoDescription || null, ogImage: data.ogImage || null, isPublished: bool(form.get("isPublished")),
  } });
  refresh();
}

export async function uploadCompanyMedia(form: FormData) {
  const profile = await adminProfile();
  const field = String(form.get("field") || "");
  if (!["logoUrl", "heroImage", "heroMobileImage", "aboutImage", "ogImage"].includes(field)) throw new Error("Target media tidak valid.");
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) throw new Error("Pilih gambar terlebih dahulu.");
  const url = await saveMedia(file, "javiera", ["image"]);
  await prisma.companyProfile.update({ where: { id: profile.id }, data: { [field]: url } });
  refresh();
}

export async function uploadCompanyCardImage(form: FormData) {
  await adminProfile();
  const id = String(form.get("id") || "");
  const target = String(form.get("target") || "");
  const file = form.get("file");
  if (!id || !["service", "package"].includes(target)) throw new Error("Target media tidak valid.");
  if (!(file instanceof File) || file.size === 0) throw new Error("Pilih gambar terlebih dahulu.");
  const imageUrl = await saveMedia(file, "javiera/cards", ["image"]);
  if (target === "service") await prisma.companyService.update({ where: { id }, data: { imageUrl } });
  else await prisma.companyPackage.update({ where: { id }, data: { coverImage: imageUrl } });
  refresh();
}

export async function createCompanyValue(form: FormData) {
  const profile = await adminProfile();
  const parsed = companyValueSchema.safeParse({ title: form.get("title"), description: form.get("description"), icon: form.get("icon") });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Value tidak valid.");
  const sortOrder = await prisma.companyValue.count({ where: { profileId: profile.id } });
  await prisma.companyValue.create({ data: { profileId: profile.id, ...parsed.data, icon: parsed.data.icon || null, sortOrder } });
  refresh();
}

export async function updateCompanyValue(form: FormData) {
  await adminProfile();
  const id = String(form.get("id") || "");
  const parsed = companyValueSchema.safeParse({ title: form.get("title"), description: form.get("description"), icon: form.get("icon") });
  if (!id || !parsed.success) throw new Error(parsed.success ? "Value tidak valid." : parsed.error.issues[0]?.message || "Value tidak valid.");
  await prisma.companyValue.update({ where: { id }, data: { ...parsed.data, icon: parsed.data.icon || null, isPublished: bool(form.get("isPublished")) } });
  refresh();
}

export async function deleteCompanyValue(form: FormData) { await adminProfile(); await prisma.companyValue.delete({ where: { id: String(form.get("id") || "") } }); refresh(); }

export async function createCompanyService(form: FormData) {
  const profile = await adminProfile();
  const parsed = companyServiceSchema.safeParse({ title: form.get("title"), description: form.get("description"), imageUrl: form.get("imageUrl"), ctaLabel: form.get("ctaLabel"), whatsappMessage: form.get("whatsappMessage") });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Layanan tidak valid.");
  const sortOrder = await prisma.companyService.count({ where: { profileId: profile.id } });
  await prisma.companyService.create({ data: { profileId: profile.id, ...parsed.data, imageUrl: parsed.data.imageUrl || null, ctaLabel: parsed.data.ctaLabel || null, whatsappMessage: parsed.data.whatsappMessage || null, sortOrder } });
  refresh();
}

export async function updateCompanyService(form: FormData) {
  await adminProfile(); const id = String(form.get("id") || "");
  const parsed = companyServiceSchema.safeParse({ title: form.get("title"), description: form.get("description"), imageUrl: form.get("imageUrl"), ctaLabel: form.get("ctaLabel"), whatsappMessage: form.get("whatsappMessage") });
  if (!id || !parsed.success) throw new Error(parsed.success ? "Layanan tidak valid." : parsed.error.issues[0]?.message || "Layanan tidak valid.");
  await prisma.companyService.update({ where: { id }, data: { ...parsed.data, imageUrl: parsed.data.imageUrl || null, ctaLabel: parsed.data.ctaLabel || null, whatsappMessage: parsed.data.whatsappMessage || null, isPublished: bool(form.get("isPublished")) } }); refresh();
}
export async function deleteCompanyService(form: FormData) { await adminProfile(); await prisma.companyService.delete({ where: { id: String(form.get("id") || "") } }); refresh(); }

export async function createCompanyPackage(form: FormData) {
  const profile = await adminProfile();
  const parsed = companyPackageSchema.safeParse({ title: form.get("title"), price: form.get("price"), priceLabel: form.get("priceLabel"), description: form.get("description"), benefits: form.get("benefits"), badge: form.get("badge"), coverImage: form.get("coverImage"), whatsappMessage: form.get("whatsappMessage") });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Paket tidak valid.");
  const count = await prisma.companyPackage.count({ where: { profileId: profile.id } });
  const base = slugify(parsed.data.title); let slug = base; let n = 2;
  while (await prisma.companyPackage.findUnique({ where: { profileId_slug: { profileId: profile.id, slug } }, select: { id: true } })) slug = `${base}-${n++}`;
  await prisma.companyPackage.create({ data: { profileId: profile.id, slug, title: parsed.data.title, price: parsed.data.price || null, priceLabel: parsed.data.priceLabel || null, description: parsed.data.description || null, benefits: (parsed.data.benefits || "").split(/\r?\n/).map((item) => item.trim()).filter(Boolean), badge: parsed.data.badge || null, coverImage: parsed.data.coverImage || null, whatsappMessage: parsed.data.whatsappMessage || null, sortOrder: count, isHighlighted: bool(form.get("isHighlighted")) } }); refresh();
}

export async function updateCompanyPackage(form: FormData) {
  await adminProfile(); const id = String(form.get("id") || "");
  const parsed = companyPackageSchema.safeParse({ title: form.get("title"), price: form.get("price"), priceLabel: form.get("priceLabel"), description: form.get("description"), benefits: form.get("benefits"), badge: form.get("badge"), coverImage: form.get("coverImage"), whatsappMessage: form.get("whatsappMessage") });
  if (!id || !parsed.success) throw new Error(parsed.success ? "Paket tidak valid." : parsed.error.issues[0]?.message || "Paket tidak valid.");
  await prisma.companyPackage.update({ where: { id }, data: { title: parsed.data.title, price: parsed.data.price || null, priceLabel: parsed.data.priceLabel || null, description: parsed.data.description || null, benefits: (parsed.data.benefits || "").split(/\r?\n/).map((item) => item.trim()).filter(Boolean), badge: parsed.data.badge || null, coverImage: parsed.data.coverImage || null, whatsappMessage: parsed.data.whatsappMessage || null, isHighlighted: bool(form.get("isHighlighted")), isPublished: bool(form.get("isPublished")) } }); refresh();
}
export async function deleteCompanyPackage(form: FormData) { await adminProfile(); await prisma.companyPackage.delete({ where: { id: String(form.get("id") || "") } }); refresh(); }

export async function uploadCompanyGallery(form: FormData) {
  const profile = await adminProfile(); const files = form.getAll("files").filter((item): item is File => item instanceof File && item.size > 0);
  if (!files.length) throw new Error("Pilih minimal satu foto.");
  const count = await prisma.companyGalleryImage.count({ where: { profileId: profile.id } });
  const category = optional(form.get("category"));
  const urls = await Promise.all(files.slice(0, 24).map((file) => saveMedia(file, "javiera/gallery", ["image"])));
  await prisma.companyGalleryImage.createMany({ data: urls.map((imageUrl, index) => ({ profileId: profile.id, imageUrl, category, altText: "Foto karya Javiera Wedding", sortOrder: count + index })) }); refresh();
}

export async function updateCompanyGallery(form: FormData) {
  await adminProfile(); const id = String(form.get("id") || ""); if (!id) throw new Error("Foto tidak valid.");
  await prisma.companyGalleryImage.update({ where: { id }, data: { caption: optional(form.get("caption")), altText: optional(form.get("altText")), category: optional(form.get("category")), isPublished: bool(form.get("isPublished")) } }); refresh();
}
export async function deleteCompanyGallery(form: FormData) { await adminProfile(); await prisma.companyGalleryImage.delete({ where: { id: String(form.get("id") || "") } }); refresh(); }

export async function createCompanySocial(form: FormData) {
  const profile = await adminProfile(); const parsed = companySocialSchema.safeParse({ platform: form.get("platform"), url: form.get("url") });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Sosial media tidak valid.");
  const sortOrder = await prisma.companySocial.count({ where: { profileId: profile.id } });
  await prisma.companySocial.create({ data: { profileId: profile.id, ...parsed.data, sortOrder } }); refresh();
}
export async function updateCompanySocial(form: FormData) { await adminProfile(); const id = String(form.get("id") || ""); const parsed = companySocialSchema.safeParse({ platform: form.get("platform"), url: form.get("url") }); if (!id || !parsed.success) throw new Error(parsed.success ? "Sosial media tidak valid." : parsed.error.issues[0]?.message || "Sosial media tidak valid."); await prisma.companySocial.update({ where: { id }, data: { ...parsed.data, isPublished: bool(form.get("isPublished")) } }); refresh(); }
export async function deleteCompanySocial(form: FormData) { await adminProfile(); await prisma.companySocial.delete({ where: { id: String(form.get("id") || "") } }); refresh(); }
