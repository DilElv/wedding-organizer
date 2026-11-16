"use server";

import { revalidatePath } from "next/cache";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";
import { guestSchema, guestUpdateSchema } from "@/lib/validation";
import { normalizePhone } from "@/lib/whatsapp";

async function admin() {
  const user = await requireSession();
  if (user.role !== "ADMIN") throw new Error("Hanya admin yang dapat mengubah data tamu.");
  return user;
}

function refresh(eventId: string) {
  revalidatePath(`/events/${eventId}`, "layout");
  revalidatePath("/dashboard");
}

export async function createGuest(form: FormData) {
  await admin();
  const parsed = guestSchema.safeParse({ eventId: form.get("eventId"), name: form.get("name"), phone: form.get("phone") || undefined, category: form.get("category") || undefined, pax: form.get("pax") || 1 });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Data tamu tidak valid.");
  const event = await prisma.event.findUnique({ where: { id: parsed.data.eventId }, select: { id: true } });
  if (!event) throw new Error("Proyek tidak ditemukan.");
  await prisma.guest.create({ data: { ...parsed.data, phone: parsed.data.phone || null, category: parsed.data.category || null, source: "MANUAL" } });
  refresh(event.id);
}

export async function updateGuest(form: FormData) {
  await admin();
  const parsed = guestUpdateSchema.safeParse({
    guestId: form.get("guestId"), name: form.get("name"), phone: form.get("phone") || undefined,
    category: form.get("category") || undefined, pax: form.get("pax") || 1, rsvp: form.get("rsvp") || "PENDING",
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Data tamu tidak valid.");
  const current = await prisma.guest.findUnique({ where: { id: parsed.data.guestId }, select: { rsvp: true, respondedAt: true, eventId: true, checkin: { select: { id: true } } } });
  if (!current) throw new Error("Tamu tidak ditemukan.");
  const changed = current.rsvp !== parsed.data.rsvp;
  // Tamu yang sudah check-in lalu diubah menjadi tidak hadir/menunggu dianggap salah catat: check-in ikut dibatalkan
  // supaya Sudah check-in dan Total pax tidak menghitung orang yang tidak datang.
  const dropCheckin = parsed.data.rsvp !== "ATTENDING" && current.checkin;
  await prisma.$transaction(async (tx) => {
  if (dropCheckin) await tx.checkin.delete({ where: { id: current.checkin!.id } });
  await tx.guest.update({
    where: { id: parsed.data.guestId },
    data: {
      name: parsed.data.name, phone: parsed.data.phone || null, category: parsed.data.category || null, pax: parsed.data.pax, rsvp: parsed.data.rsvp,
      // Mengubah status secara manual dianggap sebagai jawaban baru; kembali ke Menunggu menghapus waktu jawabannya.
      respondedAt: parsed.data.rsvp === "PENDING" ? null : changed || !current.respondedAt ? new Date() : current.respondedAt,
    },
  });
  });
  refresh(current.eventId);
}

export async function deleteGuest(form: FormData) {
  await admin();
  const guestId = String(form.get("guestId") || "");
  const guest = await prisma.guest.findUnique({ where: { id: guestId }, include: { checkin: true } });
  if (!guest) throw new Error("Tamu tidak ditemukan.");
  if (guest.checkin) throw new Error("Tamu yang sudah check-in tidak dapat dihapus. Batalkan check-in lebih dulu bila memang salah catat.");
  await prisma.guest.delete({ where: { id: guest.id } });
  refresh(guest.eventId);
}

// Batalkan check-in yang salah input. Boleh dilakukan admin dan petugas (usher) yang ditugaskan di acara itu.
export async function undoCheckin(form: FormData) {
  const user = await requireSession();
  const guestId = String(form.get("guestId") || "");
  const checkin = await prisma.checkin.findUnique({ where: { guestId }, select: { id: true, eventId: true } });
  if (!checkin) throw new Error("Tamu ini belum check-in.");
  if (!(await canAccessEvent(user.id, user.role, checkin.eventId))) throw new Error("Akses event ditolak.");
  await prisma.checkin.delete({ where: { id: checkin.id } });
  refresh(checkin.eventId);
}

export type BulkResult = { ok: boolean; message: string };

// Aksi massal dari tabel guestbook. Tamu yang sudah check-in dilewati saat penghapusan.
export async function bulkGuests(eventId: string, ids: string[], action: "delete" | "ATTENDING" | "DECLINED" | "PENDING"): Promise<BulkResult> {
  try {
    await admin();
    const selected = ids.slice(0, 500);
    if (!selected.length) throw new Error("Pilih minimal satu tamu.");
    const where = { id: { in: selected }, eventId };
    if (action === "delete") {
      const result = await prisma.guest.deleteMany({ where: { ...where, checkin: null } });
      refresh(eventId);
      const skipped = selected.length - result.count;
      return { ok: true, message: `${result.count} tamu dihapus${skipped ? `, ${skipped} dilewati karena sudah check-in` : ""}.` };
    }
    // Status selain Hadir membatalkan check-in tamu terpilih, sama seperti ubah satu per satu.
    const [, result] = await prisma.$transaction([
      prisma.checkin.deleteMany({ where: action === "ATTENDING" ? { id: "-" } : { guestId: { in: selected }, eventId } }),
      prisma.guest.updateMany({ where, data: { rsvp: action, respondedAt: action === "PENDING" ? null : new Date() } }),
    ]);
    refresh(eventId);
    return { ok: true, message: `${result.count} tamu diperbarui.` };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal memproses." };
  }
}

export type ImportResult = { ok: boolean; message: string; added?: number; skipped?: number; invalid?: { row: number; reason: string }[] };

const PHONE_HEADERS = ["WHATSAPP", "PHONE", "NO HP", "NO. HP", "NO WHATSAPP", "NO WA", "TELEPON", "HP"];

// Baris yang valid tetap masuk. Baris bermasalah dan duplikat dilaporkan, bukan membatalkan seluruh import.
export async function importGuests(_previous: ImportResult, form: FormData): Promise<ImportResult> {
  try {
    await admin();
    const eventId = String(form.get("eventId") || "");
    const file = form.get("file");
    if (!eventId || !(file instanceof File) || file.size === 0) throw new Error("Pilih file Excel terlebih dahulu.");
    if (file.size > 2_000_000) throw new Error("File terlalu besar. Maksimal 2 MB.");
    const event = await prisma.event.findUnique({ where: { id: eventId }, select: { id: true } });
    if (!event) throw new Error("Proyek tidak ditemukan.");

    const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!sheet) throw new Error("Sheet Excel tidak ditemukan.");
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "" });
    const headerIndex = rows.findIndex((row) => row.some((cell) => String(cell).trim().toUpperCase() === "NAMA"));
    if (headerIndex < 0) throw new Error("Kolom NAMA tidak ditemukan. Gunakan template yang bisa diunduh di tombol Import.");
    const headers = rows[headerIndex].map((cell) => String(cell).trim().toUpperCase());
    const nameIndex = headers.indexOf("NAMA");
    const paxIndex = headers.indexOf("JUMLAH");
    const categoryIndex = headers.indexOf("KETERANGAN");
    const phoneIndex = headers.findIndex((header) => PHONE_HEADERS.includes(header));

    const invalid: { row: number; reason: string }[] = [];
    const parsedRows: { name: string; phone: string | null; category: string | null; pax: number }[] = [];
    rows.slice(headerIndex + 1, headerIndex + 1 + 1000).forEach((row, offset) => {
      const name = String(row[nameIndex] ?? "").trim();
      if (!name || /^total$/i.test(name)) return;
      const parsed = guestSchema.safeParse({
        eventId, name,
        phone: phoneIndex >= 0 ? String(row[phoneIndex] ?? "").trim() || undefined : undefined,
        category: categoryIndex >= 0 ? String(row[categoryIndex] ?? "").trim() || undefined : undefined,
        pax: paxIndex >= 0 ? String(row[paxIndex] ?? "").trim() || 1 : 1,
      });
      if (!parsed.success) { invalid.push({ row: headerIndex + 2 + offset, reason: parsed.error.issues[0]?.message || "Data tidak valid." }); return; }
      parsedRows.push({ name: parsed.data.name, phone: parsed.data.phone || null, category: parsed.data.category || null, pax: parsed.data.pax });
    });

    const existing = await prisma.guest.findMany({ where: { eventId }, select: { name: true, phone: true } });
    const seen = new Set(existing.map((guest) => `${guest.name.toLowerCase()}|${guest.phone || ""}`));
    const fresh = parsedRows.filter((guest) => {
      const key = `${guest.name.toLowerCase()}|${guest.phone || ""}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const skipped = parsedRows.length - fresh.length;
    if (fresh.length) await prisma.guest.createMany({ data: fresh.map((guest) => ({ ...guest, eventId, source: "IMPORT" as const })) });
    refresh(eventId);

    if (!fresh.length && !invalid.length) return { ok: false, message: "Tidak ada tamu baru. Semua nama di file sudah ada di guestbook.", added: 0, skipped, invalid };
    return {
      ok: fresh.length > 0,
      message: `${fresh.length} tamu ditambahkan${skipped ? `, ${skipped} duplikat dilewati` : ""}${invalid.length ? `, ${invalid.length} baris bermasalah` : ""}.`,
      added: fresh.length, skipped, invalid,
    };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Import gagal." };
  }
}

export async function markWaSent(guestId: string): Promise<{ ok: boolean; message?: string }> {
  try {
    await admin();
    const guest = await prisma.guest.update({ where: { id: guestId }, data: { waSentAt: new Date() }, select: { eventId: true } });
    revalidatePath(`/events/${guest.eventId}/guestbook`);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menandai." };
  }
}

export async function setGuestPhone(guestId: string, phone: string): Promise<{ ok: boolean; message?: string }> {
  try {
    await admin();
    const value = phone.trim();
    if (value && !normalizePhone(value)) throw new Error("Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.");
    const guest = await prisma.guest.update({ where: { id: guestId }, data: { phone: value || null }, select: { eventId: true } });
    revalidatePath(`/events/${guest.eventId}/guestbook`);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan nomor." };
  }
}

export async function saveWaTemplate(eventId: string, template: string): Promise<{ ok: boolean; message?: string }> {
  try {
    await admin();
    const text = template.trim();
    if (text.length > 1500) throw new Error("Pesan terlalu panjang (maksimal 1500 karakter).");
    if (text && !text.includes("{link}")) throw new Error("Pesan harus memuat {link} supaya tamu bisa membuka undangan.");
    await prisma.event.update({ where: { id: eventId }, data: { waTemplate: text || null } });
    revalidatePath(`/events/${eventId}/guestbook`);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan pesan." };
  }
}

// Satu nomor yang menerima seluruh undangan bagi tamu yang belum punya nomor, lalu diteruskan sendiri oleh admin.
export async function saveWaFallback(eventId: string, phone: string): Promise<{ ok: boolean; message?: string }> {
  try {
    await admin();
    const value = phone.trim();
    if (value && !normalizePhone(value)) throw new Error("Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.");
    await prisma.event.update({ where: { id: eventId }, data: { waFallbackPhone: value || null } });
    revalidatePath(`/events/${eventId}/guestbook`);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan nomor." };
  }
}
