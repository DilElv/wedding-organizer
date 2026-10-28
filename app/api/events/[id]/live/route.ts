import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canAccessEvent } from "@/lib/access";

export const dynamic = "force-dynamic";

// Dipoll tiap beberapa detik oleh halaman check-in. Ringan: lima hitungan dan daftar check-in terbaru.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const { id } = await params;
  if (!(await canAccessEvent(user.id, user.role, id))) return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });

  const [byRsvp, expected, checkedIn, paxIn, recent] = await Promise.all([
    prisma.guest.groupBy({ by: ["rsvp"], where: { eventId: id }, _count: { _all: true } }),
    prisma.guest.aggregate({ where: { eventId: id, rsvp: "ATTENDING" }, _sum: { pax: true } }),
    prisma.checkin.count({ where: { eventId: id } }),
    prisma.guest.aggregate({ where: { eventId: id, checkin: { isNot: null } }, _sum: { pax: true } }),
    prisma.checkin.findMany({ where: { eventId: id }, orderBy: { checkedInAt: "desc" }, take: 15, include: { guest: { select: { id: true, name: true, pax: true, category: true } } } }),
  ]);
  const count = (status: string) => byRsvp.find((row) => row.rsvp === status)?._count._all ?? 0;
  return NextResponse.json(
    {
      attending: count("ATTENDING"), declined: count("DECLINED"), pending: count("PENDING"), checkedIn,
      paxExpected: expected._sum.pax ?? 0, paxIn: paxIn._sum.pax ?? 0,
      recent: recent.map((row) => ({ id: row.id, guestId: row.guest.id, name: row.guest.name, pax: row.guest.pax, category: row.guest.category, at: row.checkedInAt.toISOString() })),
      serverTime: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
