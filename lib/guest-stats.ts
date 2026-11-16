import { prisma } from "@/lib/prisma";

// Angka ringkasan tamu satu acara. Dipakai bersama oleh ringkasan acara, guestbook, dan check-in langsung
// supaya angkanya selalu sama di semua halaman.
//  - Total tamu       : semua tamu terdaftar (undangan)
//  - Hadir/Tidak/Menunggu : status RSVP
//  - Sudah check-in   : tamu (undangan) yang sudah dipindai/dicatat di pintu masuk
//  - Belum check-in   : tamu yang konfirmasi hadir tetapi belum check-in
//  - Total pax        : jumlah orang yang benar-benar masuk = jumlah pax dari tamu yang sudah check-in
//  - Pax konfirmasi   : jumlah orang yang dijanjikan hadir lewat RSVP
export type GuestStats = {
  total: number; attending: number; declined: number; pending: number;
  checkedIn: number; notCheckedIn: number; paxIn: number; paxExpected: number; paxAll: number;
  categories: { name: string; guests: number; checkedIn: number; paxIn: number }[];
};

export async function getGuestStats(eventId: string): Promise<GuestStats> {
  const [byRsvp, byCheckin, byCategory, byCategoryIn, notCheckedIn] = await Promise.all([
    prisma.guest.groupBy({ by: ["rsvp"], where: { eventId }, _count: { _all: true }, _sum: { pax: true } }),
    prisma.guest.aggregate({ where: { eventId, checkin: { isNot: null } }, _count: { _all: true }, _sum: { pax: true } }),
    prisma.guest.groupBy({ by: ["category"], where: { eventId }, _count: { _all: true } }),
    prisma.guest.groupBy({ by: ["category"], where: { eventId, checkin: { isNot: null } }, _count: { _all: true }, _sum: { pax: true } }),
    prisma.guest.count({ where: { eventId, rsvp: "ATTENDING", checkin: null } }),
  ]);
  const row = (status: string) => byRsvp.find((r) => r.rsvp === status);
  const attending = row("ATTENDING")?._count._all ?? 0;
  const declined = row("DECLINED")?._count._all ?? 0;
  const pending = row("PENDING")?._count._all ?? 0;
  const categories = byCategory
    .map((c) => {
      const inside = byCategoryIn.find((x) => x.category === c.category);
      return { name: c.category?.trim() || "Tanpa kategori", guests: c._count._all, checkedIn: inside?._count._all ?? 0, paxIn: inside?._sum.pax ?? 0 };
    })
    .sort((a, b) => b.guests - a.guests);
  return {
    total: attending + declined + pending, attending, declined, pending,
    checkedIn: byCheckin._count._all, notCheckedIn, paxIn: byCheckin._sum.pax ?? 0,
    paxExpected: row("ATTENDING")?._sum.pax ?? 0,
    paxAll: byRsvp.reduce((sum, r) => sum + (r._sum.pax ?? 0), 0),
    categories,
  };
}

export const percent = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
