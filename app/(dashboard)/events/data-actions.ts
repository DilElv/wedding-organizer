"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";
import { saveMedia } from "@/lib/media";
import { URL_PATTERN } from "@/lib/cms";
import { parseLocalDateTime } from "@/lib/datetime";

// Admin dan staf yang menjadi anggota proyek boleh mengubah data undangan proyek tersebut.
async function admin(eventId: string) {
  const user = await requireSession();
  if (!(await canAccessEvent(user.id, user.role, eventId))) throw new Error("Anda tidak punya akses ke proyek ini.");
}

async function slugOf(eventId: string) {
  const event = await prisma.event.findUnique({ where: { id: eventId }, select: { slug: true } });
  if (!event) throw new Error("Proyek tidak ditemukan.");
  return event.slug;
}

function refresh(eventId: string, slug: string) {
  revalidatePath(`/invite/${slug}`);
  revalidatePath(`/events/${eventId}`, "layout");
}

type Result = { ok: boolean; message?: string };

const TEXT: Record<string, { max: number; required?: boolean; label: string }> = {
  groomName: { max: 100, required: true, label: "Nama mempelai pria" }, brideName: { max: 100, required: true, label: "Nama mempelai wanita" },
  groomParents: { max: 200, label: "Orang tua mempelai pria" }, brideParents: { max: 200, label: "Orang tua mempelai wanita" },
  akadTime: { max: 60, label: "Jam akad" }, receptionTime: { max: 60, label: "Jam resepsi" },
  venue: { max: 160, required: true, label: "Nama tempat" }, address: { max: 500, required: true, label: "Alamat" },
  akadVenue: { max: 160, label: "Nama tempat akad" }, akadAddress: { max: 500, label: "Alamat akad" },
  receptionVenue: { max: 160, label: "Nama tempat resepsi" }, receptionAddress: { max: 500, label: "Alamat resepsi" },
  coverNote: { max: 600, label: "Pesan pembuka" }, closingMessage: { max: 600, label: "Pesan penutup" },
  quote: { max: 800, label: "Ayat atau kutipan" }, quoteSource: { max: 160, label: "Sumber kutipan" },
  musicTitle: { max: 120, label: "Judul lagu" }, coverFocus: { max: 40, label: "Fokus foto" },
};
const URLS: Record<string, string> = { mapsUrl: "Tautan Google Maps", instagramUrl: "Tautan Instagram", liveStreamUrl: "Tautan live streaming", videoUrl: "Tautan video" };
const ZONES = ["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura"];

// Menyimpan perubahan sebagian dari editor. Hanya kolom yang dikenal yang diterima.
export async function saveEventData(eventId: string, patch: Record<string, unknown>): Promise<Result> {
  try {
    await admin(eventId);
    const slug = await slugOf(eventId);
    const data: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(patch)) {
      if (key in TEXT) {
        const rule = TEXT[key];
        const text = String(value ?? "").trim();
        if (!text && rule.required) throw new Error(`${rule.label} wajib diisi.`);
        if (text.length > rule.max) throw new Error(`${rule.label} terlalu panjang (maksimal ${rule.max} karakter).`);
        data[key] = text || null;
      } else if (key in URLS) {
        const text = String(value ?? "").trim();
        if (text && !URL_PATTERN.test(text)) throw new Error(`${URLS[key]} harus diawali https://`);
        data[key] = text.slice(0, 2000) || null;
      } else if (key === "eventDate") {
        const zone = typeof patch.timezone === "string" ? patch.timezone : (await prisma.event.findUniqueOrThrow({ where: { id: eventId }, select: { timezone: true } })).timezone;
        const date = parseLocalDateTime(String(value), zone);
        if (!date) throw new Error("Tanggal acara tidak valid.");
        data.eventDate = date;
      } else if (key === "timezone") {
        if (!ZONES.includes(String(value))) throw new Error("Zona waktu tidak valid.");
        data.timezone = String(value);
      }
    }
    if (!Object.keys(data).length) return { ok: true };
    await prisma.event.update({ where: { id: eventId }, data });
    refresh(eventId, slug);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan." };
  }
}

export type AssetKind = "cover" | "groom" | "bride" | "gallery" | "music" | "video";
export type AssetResult = Result & { url?: string; urls?: string[]; title?: string };

// Unggah langsung dari editor: file disimpan dan kolom event ikut diperbarui, tanpa tombol simpan terpisah.
export async function uploadEventAsset(eventId: string, kind: AssetKind, form: FormData): Promise<AssetResult> {
  try {
    await admin(eventId);
    const slug = await slugOf(eventId);
    const files = form.getAll("file").filter((item): item is File => item instanceof File && item.size > 0);
    if (!files.length) throw new Error("Pilih file terlebih dahulu.");
    const folder = `events/${eventId.slice(-8)}`;
    if (kind === "gallery") {
      const current = await prisma.event.findUniqueOrThrow({ where: { id: eventId }, select: { galleryImages: true } });
      const room = 16 - current.galleryImages.length;
      if (room <= 0) throw new Error("Galeri sudah penuh (maksimal 16 foto). Hapus satu foto lebih dulu.");
      const added = await Promise.all(files.slice(0, room).map((file) => saveMedia(file, folder, ["image"])));
      const urls = [...current.galleryImages, ...added];
      await prisma.event.update({ where: { id: eventId }, data: { galleryImages: urls } });
      refresh(eventId, slug);
      return { ok: true, urls, message: files.length > room ? `Hanya ${room} foto yang muat, sisanya diabaikan.` : undefined };
    }
    const file = files[0];
    const allowed = kind === "music" ? (["audio"] as const) : kind === "video" ? (["video"] as const) : (["image"] as const);
    const url = await saveMedia(file, folder, [...allowed]);
    const column = { cover: "coverImage", groom: "groomPhoto", bride: "bridePhoto", music: "musicUrl", video: "videoUrl" }[kind];
    const title = kind === "music" ? file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 120) : undefined;
    await prisma.event.update({ where: { id: eventId }, data: { [column]: url, ...(title ? { musicTitle: title } : {}) } });
    refresh(eventId, slug);
    return { ok: true, url, title };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Unggah gagal." };
  }
}

export async function clearEventAsset(eventId: string, kind: Exclude<AssetKind, "gallery">): Promise<Result> {
  try {
    await admin(eventId);
    const slug = await slugOf(eventId);
    const column = { cover: "coverImage", groom: "groomPhoto", bride: "bridePhoto", music: "musicUrl", video: "videoUrl" }[kind];
    await prisma.event.update({ where: { id: eventId }, data: { [column]: null, ...(kind === "music" ? { musicTitle: null } : {}) } });
    refresh(eventId, slug);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menghapus." };
  }
}

// Mengatur ulang urutan atau menghapus foto galeri. Hanya URL yang sudah ada di galeri yang diterima.
export async function saveGallery(eventId: string, urls: string[]): Promise<Result> {
  try {
    await admin(eventId);
    const slug = await slugOf(eventId);
    const current = await prisma.event.findUniqueOrThrow({ where: { id: eventId }, select: { galleryImages: true } });
    const allowed = new Set(current.galleryImages);
    await prisma.event.update({ where: { id: eventId }, data: { galleryImages: urls.filter((url) => allowed.has(url)).slice(0, 16) } });
    refresh(eventId, slug);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan." };
  }
}

export type EnvelopeRow = { id: string; kind: "BANK" | "EWALLET"; provider: string; accountNumber: string; holder: string };
export type StoryRow = { id: string; dateLabel: string; title: string; description: string };

// Daftar pendek yang disunting sebagai satu kesatuan: baris yang dihapus ikut terhapus, urutan mengikuti larik.
export async function saveEnvelopes(eventId: string, rows: EnvelopeRow[]): Promise<Result> {
  try {
    await admin(eventId);
    const slug = await slugOf(eventId);
    const clean = rows.slice(0, 8).map((row) => ({
      id: String(row.id).slice(0, 40), kind: row.kind === "EWALLET" ? "EWALLET" : "BANK",
      provider: String(row.provider).trim().slice(0, 60), accountNumber: String(row.accountNumber).trim().slice(0, 40), holder: String(row.holder).trim().slice(0, 80),
    })).filter((row) => row.provider || row.accountNumber || row.holder);
    if (clean.some((row) => !row.provider || !row.accountNumber || !row.holder)) throw new Error("Lengkapi bank, nomor rekening, dan nama pemilik.");
    await prisma.$transaction(async (tx) => {
      const existing = await tx.envelopeAccount.findMany({ where: { eventId }, select: { id: true } });
      const keep = new Set(clean.map((row) => row.id));
      await tx.envelopeAccount.deleteMany({ where: { eventId, id: { in: existing.filter((e) => !keep.has(e.id)).map((e) => e.id) } } });
      const have = new Set(existing.map((e) => e.id));
      for (const [sortOrder, row] of clean.entries()) {
        const body = { kind: row.kind, provider: row.provider, accountNumber: row.accountNumber, holder: row.holder, sortOrder };
        if (have.has(row.id)) await tx.envelopeAccount.update({ where: { id: row.id }, data: body });
        else await tx.envelopeAccount.create({ data: { ...body, eventId } });
      }
    });
    refresh(eventId, slug);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan." };
  }
}

export async function saveStory(eventId: string, rows: StoryRow[]): Promise<Result> {
  try {
    await admin(eventId);
    const slug = await slugOf(eventId);
    const clean = rows.slice(0, 12).map((row) => ({ id: String(row.id).slice(0, 40), dateLabel: String(row.dateLabel).trim().slice(0, 40), title: String(row.title).trim().slice(0, 100), description: String(row.description).trim().slice(0, 800) }))
      .filter((row) => row.title || row.description);
    if (clean.some((row) => !row.title || !row.description)) throw new Error("Lengkapi judul dan cerita tiap momen.");
    await prisma.$transaction(async (tx) => {
      const existing = await tx.loveStoryItem.findMany({ where: { eventId }, select: { id: true } });
      const keep = new Set(clean.map((row) => row.id));
      await tx.loveStoryItem.deleteMany({ where: { eventId, id: { in: existing.filter((e) => !keep.has(e.id)).map((e) => e.id) } } });
      const have = new Set(existing.map((e) => e.id));
      for (const [sortOrder, row] of clean.entries()) {
        const body = { dateLabel: row.dateLabel || null, title: row.title, description: row.description, sortOrder };
        if (have.has(row.id)) await tx.loveStoryItem.update({ where: { id: row.id }, data: body });
        else await tx.loveStoryItem.create({ data: { ...body, eventId } });
      }
    });
    refresh(eventId, slug);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan." };
  }
}
