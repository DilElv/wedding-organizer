"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";
import { parseLocalDateTime } from "@/lib/datetime";
import { saveMedia } from "@/lib/media";
import { parseAutoFlexForm } from "@/lib/auto-flex-form";
import { AUTO_FLEX_THEMES } from "@/components/invitation/auto-flex/themes";
import { AR_RUM, autoFlexSections } from "@/components/invitation/auto-flex/engine";
import { autoFlexOptions } from "@/components/invitation/auto-flex/catalog";
import { resolveDesign } from "@/components/invitation/resolve";

export type AutoFlexSaveResult = { ok: boolean; eventId?: string; slug?: string; message?: string };

/** One form, one atomic database write. Publishing canvas is a separate, explicit action. */
export async function saveAutoFlexInvitation(form: FormData): Promise<AutoFlexSaveResult> {
  try {
    const user = await requireSession();
    const eventId = String(form.get("eventId") || "");
    if (eventId ? !(await canAccessEvent(user.id, user.role, eventId)) : user.role !== "ADMIN") throw new Error("Anda tidak punya akses mengubah undangan ini.");
    const input = parseAutoFlexForm(form);
    const eventDate = parseLocalDateTime(input.eventDate, input.timezone);
    if (!eventDate || !Number.isFinite(eventDate.getTime())) throw new Error("Tanggal dan waktu acara tidak valid.");
    const existing = eventId ? await prisma.event.findUniqueOrThrow({ where: { id: eventId }, select: { slug: true, title: true, setupStep: true, template: true, design: true, coverImage: true, groomPhoto: true, bridePhoto: true, galleryImages: true, musicUrl: true } }) : null;
    const files = ["coverFile", "groomFile", "brideFile", "musicFile", "galleryFiles"].flatMap(key => form.getAll(key).filter((item): item is File => item instanceof File && item.size > 0));
    if (files.reduce((size, file) => size + file.size, 0) > 200 * 1024 * 1024) throw new Error("Total unggahan maksimal 200 MB.");
    const folder = `autoflex-${crypto.randomUUID().slice(0, 12)}`;
    const upload = async (key: string, fallback: string | null, kind: "image" | "audio" = "image") => {
      const file = form.get(key);
      return file instanceof File && file.size > 0 ? saveMedia(file, folder, [kind]) : fallback;
    };
    const galleryFiles = form.getAll("galleryFiles").filter((item): item is File => item instanceof File && item.size > 0);
    if (galleryFiles.length > 16) throw new Error("Galeri maksimal 16 foto.");
    const keepGallery = form.get("clearGallery") !== "on";
    const galleryImages = galleryFiles.length ? await Promise.all(galleryFiles.map(file => saveMedia(file, folder, ["image"]))) : keepGallery ? existing?.galleryImages ?? [] : [];
    const [coverImage, groomPhoto, bridePhoto, musicUrl] = await Promise.all([
      upload("coverFile", form.get("clearCover") === "on" ? null : existing?.coverImage ?? null),
      upload("groomFile", form.get("clearGroom") === "on" ? null : existing?.groomPhoto ?? null),
      upload("brideFile", form.get("clearBride") === "on" ? null : existing?.bridePhoto ?? null),
      upload("musicFile", form.get("clearMusic") === "on" ? null : existing?.musicUrl ?? null, "audio"),
    ]);
    const design = { ...(existing?.template === input.template ? resolveDesign(input.template, existing.design) : AUTO_FLEX_THEMES[input.template].design), autoFlex: autoFlexOptions(input) };
    const body = {
      // Proyek yang sudah ada mempertahankan nama yang dipilih admin di tahap 1.
      title: existing?.title || `Pernikahan ${input.groomNickname || input.groomName} & ${input.brideNickname || input.brideName}`.slice(0, 160),
      groomName: input.groomName, brideName: input.brideName, groomParents: input.groomParents || null, brideParents: input.brideParents || null,
      eventDate, timezone: input.timezone, akadTime: input.akadTime || null, receptionTime: input.receptionTime || null,
      venue: input.venue, address: input.address, akadVenue: input.akadVenue || null, akadAddress: input.akadAddress || null, receptionVenue: input.receptionVenue || null, receptionAddress: input.receptionAddress || null,
      mapsUrl: input.mapsUrl || null, liveStreamUrl: input.liveStreamUrl || null, musicTitle: input.musicTitle || null,
      coverNote: input.coverNote || null, closingMessage: input.closingMessage || null,
      quote: input.quote || AR_RUM, quoteSource: input.quote ? input.quoteSource || null : "QS. Ar-Rum: 21", template: input.template, design: design as unknown as Prisma.InputJsonValue,
      coverImage, groomPhoto, bridePhoto, galleryImages, musicUrl,
    };
    const sections = autoFlexSections().map((section, sortOrder) => ({ type: section.type, variant: section.variant, sortOrder, isVisible: true, content: section.content as Prisma.InputJsonValue, style: section.style as unknown as Prisma.InputJsonValue }));
    const accounts = input.accounts.map((account, sortOrder) => ({ ...account, sortOrder }));
    const stories = input.stories.map((story, sortOrder) => ({ ...story, dateLabel: story.dateLabel || null, sortOrder }));
    const result = await prisma.$transaction(async tx => {
      if (existing) {
        // Saving form data never discards or unpublishes an advanced authored canvas.
        await tx.eventSection.deleteMany({ where: { eventId } });
        await tx.envelopeAccount.deleteMany({ where: { eventId } });
        await tx.loveStoryItem.deleteMany({ where: { eventId } });
        // Draft dari wizard selesai di sini: tayang dan berlaku 6 bulan setelah acara.
        const finish = existing.setupStep > 0 ? { setupStep: 0, isPublished: true, activeUntil: new Date(eventDate.getTime() + 183 * 864e5) } : {};
        return tx.event.update({ where: { id: eventId }, data: { ...body, ...finish, sections: { create: sections }, envelopeAccounts: { create: accounts }, loveStoryItems: { create: stories } }, select: { id: true, slug: true } });
      }
      const base = `${input.groomNickname || input.groomName}-${input.brideNickname || input.brideName}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90) || "pernikahan";
      return tx.event.create({ data: { ...body, slug: `${base}-${crypto.randomUUID().slice(0, 8)}`, createdById: user.id, isPublished: true, activeUntil: new Date(eventDate.getTime() + 183 * 864e5), sections: { create: sections }, envelopeAccounts: { create: accounts }, loveStoryItems: { create: stories } }, select: { id: true, slug: true } });
    });
    revalidatePath("/events"); revalidatePath(`/events/${result.id}`, "layout"); revalidatePath(`/invite/${result.slug}`);
    return { ok: true, eventId: result.id, slug: result.slug };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Undangan gagal disimpan." };
  }
}
