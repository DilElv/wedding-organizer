"use server";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { guestSchema, guestUpdateSchema } from "@/lib/validation";
import { revalidatePath } from "next/cache";

export async function createGuest(form: FormData) {
  const user = await requireSession();
  if (user.role !== "ADMIN") throw new Error("Hanya admin yang dapat menambahkan tamu.");
  const parsed = guestSchema.safeParse({ eventId: form.get("eventId"), name: form.get("name"), phone: form.get("phone") || undefined });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Data tamu tidak valid.");
  const event = await prisma.event.findUnique({ where: { id: parsed.data.eventId }, select: { id: true } });
  if (!event) throw new Error("Event tidak ditemukan.");
  await prisma.guest.create({ data: { ...parsed.data, phone: parsed.data.phone || null } });
  revalidatePath("/guests");
  revalidatePath(`/events/${parsed.data.eventId}`);
  revalidatePath("/dashboard");
}

export async function updateGuest(form: FormData) {
  const user = await requireSession();
  if (user.role !== "ADMIN") throw new Error("Hanya admin yang dapat mengubah tamu.");
  const parsed = guestUpdateSchema.safeParse({ guestId: form.get("guestId"), name: form.get("name"), phone: form.get("phone") || undefined });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Data tamu tidak valid.");
  await prisma.guest.update({ where: { id: parsed.data.guestId }, data: { name: parsed.data.name, phone: parsed.data.phone || null } });
  revalidatePath("/guests");
}

export async function deleteGuest(form: FormData) {
  const user = await requireSession();
  if (user.role !== "ADMIN") throw new Error("Hanya admin yang dapat menghapus tamu.");
  const guestId = String(form.get("guestId") || "");
  if (!guestId) throw new Error("Tamu tidak valid.");
  const guest = await prisma.guest.findUnique({ where: { id: guestId }, include: { checkin: true } });
  if (!guest) throw new Error("Tamu tidak ditemukan.");
  if (guest.checkin) throw new Error("Tamu yang sudah check-in tidak dapat dihapus.");
  await prisma.guest.delete({ where: { id: guest.id } });
  revalidatePath("/guests");
  revalidatePath("/dashboard");
}
