"use server";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { revalidatePath } from "next/cache";
import { envelopeSchema, eventDetailsSchema, eventSchema, storyItemSchema, templateSchema } from "@/lib/validation";
import { saveMedia } from "@/lib/media";
import { parseLocalDateTime } from "@/lib/datetime";
import { Prisma } from "@prisma/client";
import { PRESETS, standardSectionsFor } from "@/components/invitation/presets";
import type { TemplateKey } from "@/components/invitation/design";
import { isAutoFlexKey } from "@/components/invitation/auto-flex/catalog";
import { saveAutoFlexInvitation } from "./auto-flex-actions";

const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function admin() {
  const user = await requireSession();
  if (user.role !== "ADMIN") throw new Error("Hanya admin yang dapat melakukan perubahan ini.");
  return user;
}

function refresh(eventId: string, slug?: string | null) {
  revalidatePath("/dashboard");
  revalidatePath("/events");
  revalidatePath(`/events/${eventId}`, "layout");
  if (slug) revalidatePath(`/invite/${slug}`);
}

function mediaUrl(value: FormDataEntryValue | null) {
  const text = String(value || "").trim();
  if (!text) return null;
  if (!/^(https?:\/\/|\/uploads\/|\/media\/)/.test(text)) throw new Error("URL media tidak valid.");
  return text.slice(0, 2000);
}

export async function createEvent(form: FormData) {
  const user = await admin();
  const parsed = eventSchema.safeParse({ title: form.get("title"), groomName: form.get("groom"), brideName: form.get("bride"), eventDate: form.get("date"), venue: form.get("venue"), address: form.get("address"), template: form.get("template") ?? undefined });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Data event tidak valid");
  const data = parsed.data;
  const base = slugify(String(form.get("slug") || "") || data.title) || "event";
  let slug = `${base}-${crypto.randomUUID().slice(0, 6)}`;
  const clash = await prisma.event.findUnique({ where: { slug }, select: { id: true } });
  if (clash) slug = `${base}-${crypto.randomUUID().slice(0, 10)}`;
  const eventDate = parseLocalDateTime(data.eventDate, "Asia/Jakarta") ?? new Date(data.eventDate);
  await prisma.event.create({
    data: {
      title: data.title, slug, groomName: data.groomName, brideName: data.brideName, eventDate,
      venue: data.venue, address: data.address, template: data.template, createdById: user.id,
      activeUntil: new Date(eventDate.getTime() + 183 * 24 * 60 * 60 * 1000),
      akadTime: "08.00 – 10.00", receptionTime: "11.00 – 13.00",
    },
  });
  refresh("new");
}

/** Build and publish a complete, six-section invitation directly from the template form. */
export async function createReadyInvitation(form: FormData): Promise<{ ok: boolean; eventId?: string; message?: string }> {
  if (isAutoFlexKey(String(form.get("template") || ""))) {
    // The legacy wizard shares creation validation with the Form-to-Live engine.
    const next = new FormData();
    for (const [key, value] of form.entries()) next.append(key, value);
    next.set("groomName", String(form.get("groom") || "")); next.set("brideName", String(form.get("bride") || ""));
    next.set("eventDate", String(form.get("date") || "")); next.set("timezone", "Asia/Jakarta"); next.set("photoMode", "with");
    next.set("coverNote", String(form.get("greetingText") || ""));
    return saveAutoFlexInvitation(next);
  }
  try {
    const user = await admin();
    const rawGroom = String(form.get("groom") || "").trim();
    const rawBride = String(form.get("bride") || "").trim();
    const rawTitle = String(form.get("title") || "").trim();
    const parsed = eventSchema.safeParse({
      title: rawTitle || `Pernikahan ${rawGroom} & ${rawBride}`,
      groomName: rawGroom,
      brideName: rawBride,
      eventDate: form.get("date"),
      venue: form.get("venue"),
      address: form.get("address"),
      template: form.get("template"),
    });
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Data undangan tidak valid.");
    const data = parsed.data;
    const template = data.template as TemplateKey;
    if (!Object.hasOwn(PRESETS, template)) throw new Error("Template tidak dikenal.");

    const groomParents = String(form.get("groomParents") || "").trim().slice(0, 200);
    const brideParents = String(form.get("brideParents") || "").trim().slice(0, 200);
    const akadTime = String(form.get("akadTime") || "08.00 – 10.00").trim().slice(0, 60);
    const receptionTime = String(form.get("receptionTime") || "11.00 – 13.00").trim().slice(0, 60);
    const akadVenue = String(form.get("akadVenue") || data.venue).trim().slice(0, 160);
    const akadAddress = String(form.get("akadAddress") || data.address).trim().slice(0, 500);
    const receptionVenue = String(form.get("receptionVenue") || data.venue).trim().slice(0, 160);
    const receptionAddress = String(form.get("receptionAddress") || data.address).trim().slice(0, 500);
    const mapsUrl = String(form.get("mapsUrl") || "").trim();
    if (mapsUrl && !/^(https?:\/\/|\/uploads\/|\/media\/)/.test(mapsUrl)) throw new Error("Tautan Google Maps tidak valid.");
    const greetingText = String(form.get("greetingText") || "").trim().slice(0, 800);
    const closingMessage = String(form.get("closingMessage") || "").trim().slice(0, 800);

    const eventDate = parseLocalDateTime(data.eventDate, "Asia/Jakarta") ?? new Date(data.eventDate);
    const base = slugify(data.title) || "undangan-pernikahan";
    const slug = `${base}-${crypto.randomUUID().slice(0, 6)}`;
    const sections = standardSectionsFor(template).map((section, index) => {
      const content = { ...section.content };
      if (section.type === "intro" && greetingText) content.greetingText = greetingText;
      if (section.type === "finale" && closingMessage) content.closingMessage = closingMessage;
      return {
        id: `s${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
        type: section.type,
        variant: section.variant,
        sortOrder: index,
        isVisible: true,
        content: content as Prisma.InputJsonValue,
        style: section.style as unknown as Prisma.InputJsonValue,
      };
    });

    const event = await prisma.event.create({
      data: {
        title: data.title,
        slug,
        groomName: data.groomName,
        brideName: data.brideName,
        groomParents: groomParents || null,
        brideParents: brideParents || null,
        eventDate,
        timezone: "Asia/Jakarta",
        akadTime,
        receptionTime,
        akadVenue,
        akadAddress,
        receptionVenue,
        receptionAddress,
        venue: data.venue,
        address: data.address,
        mapsUrl: mapsUrl || null,
        template,
        design: PRESETS[template].design as unknown as Prisma.InputJsonValue,
        isPublished: true,
        createdById: user.id,
        activeUntil: new Date(eventDate.getTime() + 183 * 24 * 60 * 60 * 1000),
        sections: { create: sections },
      },
      select: { id: true, slug: true },
    });

    refresh(event.id, event.slug);
    return { ok: true, eventId: event.id };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Undangan gagal dibuat." };
  }
}

export async function updateEventDetails(form: FormData) {
  await admin();
  const eventId = String(form.get("eventId") || "");
  const parsed = eventDetailsSchema.safeParse({
    eventId,
    title: form.get("title"),
    groomName: form.get("groomName"),
    brideName: form.get("brideName"),
    groomParents: form.get("groomParents"),
    brideParents: form.get("brideParents"),
    eventDate: form.get("eventDate"),
    akadTime: form.get("akadTime"),
    receptionTime: form.get("receptionTime"),
    akadVenue: form.get("akadVenue"),
    akadAddress: form.get("akadAddress"),
    receptionVenue: form.get("receptionVenue"),
    receptionAddress: form.get("receptionAddress"),
    timezone: form.get("timezone") || "Asia/Jakarta",
    venue: form.get("venue"),
    address: form.get("address"),
    mapsUrl: form.get("mapsUrl"),
    quote: form.get("quote"),
    quoteSource: form.get("quoteSource"),
    activeUntil: form.get("activeUntil"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Data acara tidak valid.");
  const data = parsed.data;
  const event = await prisma.event.update({
    where: { id: data.eventId },
    data: {
      title: data.title, groomName: data.groomName, brideName: data.brideName,
      groomParents: data.groomParents || null, brideParents: data.brideParents || null,
      eventDate: parseLocalDateTime(data.eventDate, data.timezone) ?? new Date(data.eventDate), akadTime: data.akadTime || null, receptionTime: data.receptionTime || null,
      timezone: data.timezone, venue: data.venue, address: data.address,
      akadVenue: data.akadVenue || null, akadAddress: data.akadAddress || null,
      receptionVenue: data.receptionVenue || null, receptionAddress: data.receptionAddress || null,
      mapsUrl: data.mapsUrl || null,
      quote: data.quote || null, quoteSource: data.quoteSource || null,
      activeUntil: data.activeUntil ? new Date(data.activeUntil) : null,
    },
    select: { slug: true },
  });
  refresh(data.eventId, event.slug);
}

export async function updateInvitationDesign(form: FormData) {
  await admin();
  const eventId = String(form.get("eventId") || "");
  const template = templateSchema.safeParse(String(form.get("template") || ""));
  if (!eventId || !template.success) throw new Error("Template tidak valid.");
  const preset = String(form.get("messageTemplate") || "CUSTOM");
  const customNote = String(form.get("coverNote") || "").trim();
  const messages: Record<string, string> = {
    FORMAL: "Halo {nama}, dengan penuh kebahagiaan kami mengundang Anda untuk hadir dan berbagi doa di hari istimewa kami.",
    ISLAMI: "Assalamu'alaikum {nama}, dengan memohon rahmat dan ridha Allah SWT, kami mengundang Anda untuk hadir pada acara pernikahan kami.",
    SANTAI: "Halo {nama}! Kami akan sangat senang bila Anda bisa hadir dan merayakan hari spesial kami bersama-sama.",
  };
  const coverNote = preset === "CUSTOM" ? customNote : messages[preset] || customNote;
  const event = await prisma.event.update({
    where: { id: eventId },
    data: {
      template: template.data,
      coverNote: coverNote || null,
      closingMessage: String(form.get("closingMessage") || "").trim() || null,
      coverFocus: String(form.get("coverFocus") || "").trim() || null,
      musicTitle: String(form.get("musicTitle") || "").trim() || null,
      isPublished: form.get("isPublished") === "on",
    },
    select: { slug: true },
  });
  refresh(eventId, event.slug);
}

export async function updatePremiumContent(form: FormData) {
  await admin();
  const eventId = String(form.get("eventId") || "");
  if (!eventId) throw new Error("Event tidak valid.");
  const gallery = String(form.get("galleryImages") || "").split(/\r?\n/).map((value) => value.trim()).filter(Boolean).slice(0, 16);
  for (const url of gallery) if (!/^(https?:\/\/|\/uploads\/|\/media\/)/.test(url)) throw new Error("URL galeri tidak valid.");
  const event = await prisma.event.update({
    where: { id: eventId },
    data: {
      coverImage: mediaUrl(form.get("coverImage")),
      groomPhoto: mediaUrl(form.get("groomPhoto")),
      bridePhoto: mediaUrl(form.get("bridePhoto")),
      galleryImages: gallery,
      videoUrl: mediaUrl(form.get("videoUrl")),
      musicUrl: mediaUrl(form.get("musicUrl")),
      instagramUrl: mediaUrl(form.get("instagramUrl")),
      liveStreamUrl: mediaUrl(form.get("liveStreamUrl")),
      loveStory: String(form.get("loveStory") || "").trim() || null,
      envelopeBank: String(form.get("envelopeBank") || "").trim() || null,
      envelopeNumber: String(form.get("envelopeNumber") || "").trim() || null,
      envelopeName: String(form.get("envelopeName") || "").trim() || null,
    },
    select: { slug: true },
  });
  refresh(eventId, event.slug);
}

export async function uploadEventMedia(form: FormData) {
  await admin();
  const eventId = String(form.get("eventId") || "");
  const kind = String(form.get("kind") || "");
  if (!eventId) throw new Error("Event tidak valid.");
  const event = await prisma.event.findUnique({ where: { id: eventId }, select: { slug: true, galleryImages: true } });
  if (!event) throw new Error("Event tidak ditemukan.");
  const allowed = kind === "music" ? ["audio"] : kind === "video" ? ["video"] : ["image"];
  const files = form.getAll("files").filter((value): value is File => value instanceof File && value.size > 0);
  if (!files.length) throw new Error("Pilih file terlebih dahulu.");
  if (kind === "gallery" && event.galleryImages.length + files.length > 16) throw new Error("Galeri maksimal 16 foto.");
  const urls: string[] = [];
  for (const file of files.slice(0, kind === "gallery" ? 16 : 1)) {
    urls.push(await saveMedia(file, `events/${eventId}`, allowed as ("image" | "audio" | "video")[]));
  }
  const data =
    kind === "cover" ? { coverImage: urls[0] }
    : kind === "groom" ? { groomPhoto: urls[0] }
    : kind === "bride" ? { bridePhoto: urls[0] }
    : kind === "music" ? { musicUrl: urls[0], musicTitle: files[0].name.replace(/\.[^.]+$/, "") }
    : kind === "video" ? { videoUrl: urls[0] }
    : { galleryImages: [...event.galleryImages, ...urls].slice(0, 16) };
  await prisma.event.update({ where: { id: eventId }, data });
  refresh(eventId, event.slug);
}

export async function deleteGalleryImage(form: FormData) {
  await admin();
  const eventId = String(form.get("eventId") || "");
  const index = Number(form.get("index"));
  const event = await prisma.event.findUnique({ where: { id: eventId }, select: { slug: true, galleryImages: true } });
  if (!event || !Number.isInteger(index) || index < 0 || index >= event.galleryImages.length) throw new Error("Foto tidak ditemukan.");
  const galleryImages = event.galleryImages.filter((_, position) => position !== index);
  await prisma.event.update({ where: { id: eventId }, data: { galleryImages } });
  refresh(eventId, event.slug);
}

export async function moveGalleryImage(form: FormData) {
  await admin();
  const eventId = String(form.get("eventId") || "");
  const index = Number(form.get("index"));
  const direction = String(form.get("direction") || "up") === "up" ? -1 : 1;
  const event = await prisma.event.findUnique({ where: { id: eventId }, select: { slug: true, galleryImages: true } });
  if (!event) throw new Error("Event tidak ditemukan.");
  const target = index + direction;
  const images = [...event.galleryImages];
  if (index < 0 || index >= images.length || target < 0 || target >= images.length) return;
  [images[index], images[target]] = [images[target], images[index]];
  await prisma.event.update({ where: { id: eventId }, data: { galleryImages: images } });
  refresh(eventId, event.slug);
}

export async function createEnvelope(form: FormData) {
  await admin();
  const parsed = envelopeSchema.safeParse({ eventId: form.get("eventId"), kind: form.get("kind") || "BANK", provider: form.get("provider"), accountNumber: form.get("accountNumber"), holder: form.get("holder") });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Data rekening tidak valid.");
  const count = await prisma.envelopeAccount.count({ where: { eventId: parsed.data.eventId } });
  const event = await prisma.event.findUnique({ where: { id: parsed.data.eventId }, select: { slug: true } });
  await prisma.envelopeAccount.create({ data: { ...parsed.data, sortOrder: count } });
  refresh(parsed.data.eventId, event?.slug);
}

export async function deleteEnvelope(form: FormData) {
  await admin();
  const id = String(form.get("id") || "");
  const account = await prisma.envelopeAccount.findUnique({ where: { id }, include: { event: { select: { slug: true } } } });
  if (!account) return;
  await prisma.envelopeAccount.delete({ where: { id } });
  refresh(account.eventId, account.event.slug);
}

export async function createStoryItem(form: FormData) {
  await admin();
  const parsed = storyItemSchema.safeParse({ eventId: form.get("eventId"), dateLabel: form.get("dateLabel"), title: form.get("title"), description: form.get("description") });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Data love story tidak valid.");
  const count = await prisma.loveStoryItem.count({ where: { eventId: parsed.data.eventId } });
  const event = await prisma.event.findUnique({ where: { id: parsed.data.eventId }, select: { slug: true } });
  await prisma.loveStoryItem.create({ data: { ...parsed.data, sortOrder: count } });
  refresh(parsed.data.eventId, event?.slug);
}

export async function updateStoryItem(form: FormData) {
  await admin();
  const id = String(form.get("id") || "");
  const parsed = storyItemSchema.safeParse({ eventId: form.get("eventId"), dateLabel: form.get("dateLabel"), title: form.get("title"), description: form.get("description") });
  if (!parsed.success || !id) throw new Error(parsed.success ? "Data tidak valid." : parsed.error.issues[0]?.message || "Data love story tidak valid.");
  const event = await prisma.event.findUnique({ where: { id: parsed.data.eventId }, select: { slug: true } });
  await prisma.loveStoryItem.update({ where: { id }, data: { dateLabel: parsed.data.dateLabel || null, title: parsed.data.title, description: parsed.data.description } });
  refresh(parsed.data.eventId, event?.slug);
}

export async function deleteStoryItem(form: FormData) {
  await admin();
  const id = String(form.get("id") || "");
  const item = await prisma.loveStoryItem.findUnique({ where: { id }, include: { event: { select: { slug: true } } } });
  if (!item) return;
  await prisma.loveStoryItem.delete({ where: { id } });
  refresh(item.eventId, item.event.slug);
}

export async function toggleWish(form: FormData) {
  await admin();
  const id = String(form.get("id") || "");
  const wish = await prisma.weddingWish.findUnique({ where: { id }, include: { event: { select: { slug: true } } } });
  if (!wish) return;
  await prisma.weddingWish.update({ where: { id }, data: { isHidden: !wish.isHidden } });
  refresh(wish.eventId, wish.event.slug);
}

export async function deleteWish(form: FormData) {
  await admin();
  const id = String(form.get("id") || "");
  const wish = await prisma.weddingWish.findUnique({ where: { id }, include: { event: { select: { slug: true } } } });
  if (!wish) return;
  await prisma.weddingWish.delete({ where: { id } });
  refresh(wish.eventId, wish.event.slug);
}

export async function setEventArchived(form: FormData) {
  await admin();
  const eventId = String(form.get("eventId") || "");
  const archived = String(form.get("archived") || "") === "true";
  const event = await prisma.event.update({ where: { id: eventId }, data: { archivedAt: archived ? new Date() : null }, select: { slug: true } });
  refresh(eventId, event.slug);
}

export async function deleteEvent(form: FormData) {
  await admin();
  const eventId = String(form.get("eventId") || "");
  const confirmation = String(form.get("confirmation") || "").trim();
  const event = await prisma.event.findUnique({ where: { id: eventId }, select: { title: true, slug: true } });
  if (!event) throw new Error("Event tidak ditemukan.");
  if (confirmation !== "HAPUS") throw new Error('Ketik "HAPUS" untuk mengonfirmasi penghapusan permanen.');
  await prisma.event.delete({ where: { id: eventId } });
  revalidatePath("/events");
  revalidatePath("/dashboard");
  revalidatePath(`/invite/${event.slug}`);
}

export async function setEventPublished(form: FormData) {
  await admin();
  const eventId = String(form.get("eventId") || "");
  const published = form.get("published") === "true";
  const event = await prisma.event.update({ where: { id: eventId }, data: { isPublished: published }, select: { slug: true } });
  refresh(eventId, event.slug);
}

export async function updateEventLifecycle(form: FormData) {
  await admin();
  const eventId = String(form.get("eventId") || "");
  const raw = String(form.get("activeUntil") || "").trim();
  const activeUntil = raw ? new Date(raw) : null;
  if (activeUntil && Number.isNaN(activeUntil.getTime())) throw new Error("Tanggal masa aktif tidak valid.");
  const event = await prisma.event.update({ where: { id: eventId }, data: { isPublished: form.get("isPublished") === "on", activeUntil }, select: { slug: true } });
  refresh(eventId, event.slug);
}
