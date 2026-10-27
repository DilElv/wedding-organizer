"use server";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { guestSchema, guestUpdateSchema } from "@/lib/validation";
import { revalidatePath } from "next/cache";
import * as XLSX from "xlsx";

export async function createGuest(form: FormData) {
  const user = await requireSession();
  if (user.role !== "ADMIN") throw new Error("Hanya admin yang dapat menambahkan tamu.");
  const parsed = guestSchema.safeParse({ eventId: form.get("eventId"), name: form.get("name"), phone: form.get("phone") || undefined, category: form.get("category") || undefined, pax: form.get("pax") || 1 });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Data tamu tidak valid.");
  const event = await prisma.event.findUnique({ where: { id: parsed.data.eventId }, select: { slug: true } });
  if (!event) throw new Error("Event tidak ditemukan.");
  await prisma.guest.create({ data: { ...parsed.data, phone: parsed.data.phone || null, category: parsed.data.category || null } });
  revalidatePath("/guests");
  revalidatePath(`/events/${parsed.data.eventId}`);
  revalidatePath("/dashboard");
}

export async function importGuests(form: FormData) {
  const user = await requireSession();
  if (user.role !== "ADMIN") throw new Error("Hanya admin yang dapat mengimpor tamu.");
  const eventId = String(form.get("eventId") || "");
  const file = form.get("file");
  if (!eventId || !(file instanceof File) || file.size === 0 || file.size > 2_000_000) throw new Error("File Excel tidak valid atau terlalu besar.");
  const event = await prisma.event.findUnique({ where: { id: eventId }, select: { id: true, slug: true } });
  if (!event) throw new Error("Event tidak ditemukan.");
  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const first = workbook.Sheets[workbook.SheetNames[0]];
  if (!first) throw new Error("Sheet Excel tidak ditemukan.");
  const rows = XLSX.utils.sheet_to_json<unknown[]>(first, { header: 1, defval: "" });
  const headerIndex = rows.findIndex((row) => row.some((cell) => String(cell).trim().toUpperCase() === "NAMA"));
  if (headerIndex < 0) throw new Error("Kolom NAMA tidak ditemukan.");
  const headers = rows[headerIndex].map((cell) => String(cell).trim().toUpperCase());
  const nameIndex = headers.indexOf("NAMA");
  const paxIndex = headers.indexOf("JUMLAH");
  const categoryIndex = headers.indexOf("KETERANGAN");
  const phoneIndex = headers.findIndex((header) => ["WHATSAPP", "PHONE", "NO HP"].includes(header));
  const invalid: number[] = [];
  const guests: { eventId: string; name: string; phone: string | null; category: string | null; pax: number }[] = [];
  rows.slice(headerIndex + 1, headerIndex + 501).forEach((row, offset) => {
    const name = String(row[nameIndex] ?? "").trim();
    if (!name || /^total$/i.test(name)) return;
    const parsed = guestSchema.safeParse({
      eventId,
      name,
      phone: phoneIndex >= 0 ? String(row[phoneIndex] ?? "").trim() || undefined : undefined,
      category: categoryIndex >= 0 ? String(row[categoryIndex] ?? "").trim() || undefined : undefined,
      pax: paxIndex >= 0 ? String(row[paxIndex] ?? "").trim() || 1 : 1,
    });
    if (!parsed.success) { invalid.push(headerIndex + 2 + offset); return; }
    guests.push({ ...parsed.data, phone: parsed.data.phone || null, category: parsed.data.category || null });
  });
  if (!guests.length) throw new Error(`Tidak ada baris valid. Kolom: NAMA, JUMLAH, KETERANGAN.${invalid.length ? ` Baris invalid: ${invalid.slice(0, 8).join(", ")}` : ""}`);
  if (invalid.length) throw new Error(`Import dibatalkan karena ${invalid.length} baris tidak valid (baris ${invalid.slice(0, 8).join(", ")}${invalid.length > 8 ? ", ..." : ""}). Perbaiki file lalu ulangi.`);
  const existing = await prisma.guest.findMany({ where: { eventId }, select: { name: true, phone: true } });
  const existingNames = new Set(existing.map((guest) => `${guest.name.toLowerCase()}|${guest.phone || ""}`));
  const fresh = guests.filter((guest) => !existingNames.has(`${guest.name.toLowerCase()}|${guest.phone || ""}`));
  if (!fresh.length) throw new Error("Semua baris sudah ada di guestbook. Tidak ada data yang diimpor.");
  await prisma.guest.createMany({ data: fresh });
  revalidatePath(`/events/${eventId}`);
  revalidatePath("/guests");
  revalidatePath("/dashboard");
  revalidatePath(`/invite/${event.slug}`);
}

export async function updateGuest(form: FormData) {
  const user = await requireSession();
  if (user.role !== "ADMIN") throw new Error("Hanya admin yang dapat mengubah tamu.");
  const parsed = guestUpdateSchema.safeParse({
    guestId: form.get("guestId"),
    name: form.get("name"),
    phone: form.get("phone") || undefined,
    category: form.get("category") || undefined,
    pax: form.get("pax") || 1,
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Data tamu tidak valid.");
  const guest = await prisma.guest.update({
    where: { id: parsed.data.guestId },
    data: { name: parsed.data.name, phone: parsed.data.phone || null, category: parsed.data.category || null, pax: parsed.data.pax },
    select: { eventId: true, event: { select: { slug: true } } },
  });
  revalidatePath("/guests");
  revalidatePath(`/events/${guest.eventId}`);
  revalidatePath(`/invite/${guest.event.slug}`);
}

export async function deleteGuest(form: FormData) {
  const user = await requireSession();
  if (user.role !== "ADMIN") throw new Error("Hanya admin yang dapat menghapus tamu.");
  const guestId = String(form.get("guestId") || "");
  if (!guestId) throw new Error("Tamu tidak valid.");
  const guest = await prisma.guest.findUnique({ where: { id: guestId }, include: { checkin: true, event: { select: { slug: true } } } });
  if (!guest) throw new Error("Tamu tidak ditemukan.");
  if (guest.checkin) throw new Error("Tamu yang sudah check-in tidak dapat dihapus. Riwayat check-in harus dipertahankan.");
  await prisma.guest.delete({ where: { id: guest.id } });
  revalidatePath("/guests");
  revalidatePath(`/events/${guest.eventId}`);
  revalidatePath("/dashboard");
  revalidatePath(`/invite/${guest.event.slug}`);
}
