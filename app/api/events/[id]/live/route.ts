import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canAccessEvent } from "@/lib/access";
import { getGuestStats } from "@/lib/guest-stats";

export const dynamic = "force-dynamic";

// Dipoll tiap beberapa detik oleh halaman check-in: ringkasan tamu (sama dengan guestbook) dan check-in terbaru.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const { id } = await params;
  if (!(await canAccessEvent(user.id, user.role, id))) return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });

  const [stats, recent] = await Promise.all([
    getGuestStats(id),
    prisma.checkin.findMany({ where: { eventId: id }, orderBy: { checkedInAt: "desc" }, take: 15, include: { guest: { select: { id: true, name: true, pax: true, category: true } } } }),
  ]);
  return NextResponse.json(
    {
      ...stats,
      recent: recent.map((row) => ({ id: row.id, guestId: row.guest.id, name: row.guest.name, pax: row.guest.pax, category: row.guest.category, at: row.checkedInAt.toISOString() })),
      serverTime: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
