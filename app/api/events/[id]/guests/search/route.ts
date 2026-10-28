import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canAccessEvent } from "@/lib/access";

export const dynamic = "force-dynamic";

// Pencarian cepat nama tamu untuk check-in manual saat QR bermasalah.
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const { id } = await params;
  if (!(await canAccessEvent(user.id, user.role, id))) return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  const q = (req.nextUrl.searchParams.get("q") || "").trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ results: [] });
  const guests = await prisma.guest.findMany({
    where: { eventId: id, OR: [{ name: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }] },
    orderBy: { name: "asc" }, take: 8, include: { checkin: { select: { checkedInAt: true } } },
  });
  return NextResponse.json({ results: guests.map((g) => ({ id: g.id, name: g.name, pax: g.pax, category: g.category, rsvp: g.rsvp, checkedInAt: g.checkin?.checkedInAt.toISOString() ?? null })) });
}
