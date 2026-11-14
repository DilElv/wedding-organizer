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
    return { ok: true, url: await saveMedia(file, `events/${eventId.slice(-8)}`, ["image"]) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Unggah gagal." };
  }
}
