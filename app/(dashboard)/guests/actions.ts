"use server";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { guestSchema } from "@/lib/validation";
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
  revalidatePath("/dashboard");
}
