"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";

export type CheckinActionResult = { ok: boolean; message: string };

// Aksi petugas di layar check-in. Admin dan usher yang ditugaskan di acara boleh memakainya.
async function guestFor(guestId: string) {
  const user = await requireSession();
  const guest = await prisma.guest.findUnique({ where: { id: guestId }, select: { id: true, name: true, pax: true, eventId: true, checkin: { select: { id: true } } } });
  if (!guest) throw new Error("Tamu tidak ditemukan.");
  if (!(await canAccessEvent(user.id, user.role, guest.eventId))) throw new Error("Akses event ditolak.");
  return guest;
}

function refresh(eventId: string) {
  revalidatePath(`/events/${eventId}`, "layout");
  revalidatePath("/dashboard");
}

/** Redo: check-in yang salah input dikembalikan ke Belum check-in, sehingga Total pax ikut berkurang. */
export async function cancelCheckin(guestId: string): Promise<CheckinActionResult> {
  try {
    const guest = await guestFor(guestId);
    if (!guest.checkin) return { ok: false, message: "Tamu ini belum check-in." };
    await prisma.checkin.delete({ where: { id: guest.checkin.id } });
    refresh(guest.eventId);
    return { ok: true, message: `Check-in ${guest.name} dibatalkan.` };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal membatalkan check-in." };
  }
}

/** Jumlah orang yang benar-benar datang bersama tamu, diisi petugas saat check-in. */
export async function setArrivedPax(guestId: string, pax: number): Promise<CheckinActionResult> {
  try {
    const value = Math.round(Number(pax));
    if (!Number.isFinite(value) || value < 1 || value > 50) return { ok: false, message: "Jumlah orang harus 1 sampai 50." };
    const guest = await guestFor(guestId);
    await prisma.guest.update({ where: { id: guest.id }, data: { pax: value } });
    refresh(guest.eventId);
    return { ok: true, message: `${guest.name}: ${value} orang.` };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan jumlah orang." };
  }
}
