"use server";

// Aksi server Javiera Studio: simpan draf, terbitkan, dan unggah gambar. Admin dan staf anggota proyek boleh menyunting.

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";
import { saveMedia } from "@/lib/media";
import { sanitizeDoc } from "@/lib/canvas/schema";

async function guard(eventId: string) {
  const user = await requireSession();
  if (!(await canAccessEvent(user.id, user.role, eventId))) throw new Error("Anda tidak punya akses ke proyek ini.");
  const event = await prisma.event.findUnique({ where: { id: eventId }, select: { slug: true } });
  if (!event) throw new Error("Proyek tidak ditemukan.");
  return event;
}

export type CanvasResult = { ok: boolean; message?: string; at?: string };

export async function saveCanvas(eventId: string, input: unknown, publish: boolean): Promise<CanvasResult> {
  try {
    const event = await guard(eventId);
    const doc = sanitizeDoc(input) as unknown as Prisma.InputJsonValue;
    // Terbitkan menyalin draf ke versi publik; draf tetap disimpan supaya sunting berikutnya melanjutkan versi ini.
    await prisma.event.update({ where: { id: eventId }, data: publish ? { canvas: doc, canvasDraft: doc } : { canvasDraft: doc } });
    if (publish) revalidatePath(`/invite/${event.slug}`);
    return { ok: true, at: new Date().toISOString() };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan desain." };
  }
}

export async function uploadCanvasImage(eventId: string, form: FormData): Promise<{ ok: boolean; url?: string; message?: string }> {
  try {
    await guard(eventId);
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) throw new Error("Pilih gambar terlebih dahulu.");
    const url = await saveMedia(file, `events/${eventId.slice(-8)}`, ["image"]);
    // Disimpan di acara supaya foto unggahan Studio tetap ada saat editor dibuka lagi.
    await prisma.event.update({ where: { id: eventId }, data: { studioPhotos: { push: url } } });
    return { ok: true, url };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Unggah gagal." };
  }
}

/** Lapisan hasil salin template (gradasi CSS yang dirender jadi PNG). Tidak masuk daftar foto unggahan. */
export async function uploadSnapshotLayer(eventId: string, form: FormData): Promise<{ ok: boolean; url?: string; message?: string }> {
  try {
    await guard(eventId);
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) throw new Error("Lapisan kosong.");
    return { ok: true, url: await saveMedia(file, `events/${eventId.slice(-8)}`, ["image"]) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Unggah gagal." };
  }
}

/** Menghapus foto dari daftar unggahan Studio. Berkasnya tidak dihapus karena mungkin masih dipakai di halaman. */
export async function deleteCanvasImage(eventId: string, url: string): Promise<{ ok: boolean; message?: string }> {
  try {
    await guard(eventId);
    const event = await prisma.event.findUnique({ where: { id: eventId }, select: { studioPhotos: true } });
    await prisma.event.update({ where: { id: eventId }, data: { studioPhotos: (event?.studioPhotos ?? []).filter((x) => x !== url) } });
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menghapus foto." };
  }
}

// ---------- Desain tersimpan (tema undangan) ----------

export type SavedDesign = { id: string; name: string; doc: unknown; mine: boolean; updatedAt: string };

export async function listDesigns(): Promise<SavedDesign[]> {
  const user = await requireSession();
  const rows = await prisma.invitationDesign.findMany({ orderBy: { updatedAt: "desc" }, take: 100 });
  return rows.map((r) => ({ id: r.id, name: r.name, doc: r.doc, mine: user.role === "ADMIN" || r.createdById === user.id, updatedAt: r.updatedAt.toISOString() }));
}

export async function saveDesign(name: string, input: unknown, id?: string): Promise<{ ok: boolean; id?: string; message?: string }> {
  try {
    const user = await requireSession();
    const clean = String(name ?? "").trim().slice(0, 60);
    if (!clean) throw new Error("Beri nama desain terlebih dahulu.");
    const doc = sanitizeDoc(input) as unknown as Prisma.InputJsonValue;
    if (id) {
      const row = await prisma.invitationDesign.findUnique({ where: { id }, select: { createdById: true } });
      if (!row) throw new Error("Desain tidak ditemukan.");
      if (user.role !== "ADMIN" && row.createdById !== user.id) throw new Error("Hanya pembuat desain atau admin yang dapat mengubahnya.");
      await prisma.invitationDesign.update({ where: { id }, data: { name: clean, doc } });
      return { ok: true, id };
    }
    const row = await prisma.invitationDesign.create({ data: { name: clean, doc, createdById: user.id } });
    return { ok: true, id: row.id };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan desain." };
  }
}

export async function deleteDesign(id: string): Promise<{ ok: boolean; message?: string }> {
  try {
    const user = await requireSession();
    const row = await prisma.invitationDesign.findUnique({ where: { id }, select: { createdById: true } });
    if (!row) return { ok: true };
    if (user.role !== "ADMIN" && row.createdById !== user.id) throw new Error("Hanya pembuat desain atau admin yang dapat menghapusnya.");
    await prisma.invitationDesign.delete({ where: { id } });
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menghapus desain." };
  }
}
