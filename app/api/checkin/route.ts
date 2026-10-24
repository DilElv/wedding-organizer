import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canAccessEvent } from "@/lib/access";
import { checkinSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const parsed = checkinSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Data QR tidak valid" }, { status: 400 });
  const { token, eventId } = parsed.data;
  const guest = await prisma.guest.findUnique({ where: { qrToken: token } });
  if (!guest) return NextResponse.json({ error: "QR tidak dikenal" }, { status: 404 });
  if (guest.eventId !== eventId) return NextResponse.json({ error: "QR untuk event lain" }, { status: 400 });
  if (!(await canAccessEvent(user.id, user.role, eventId))) return NextResponse.json({ error: "Akses event ditolak" }, { status: 403 });
  if (guest.rsvp !== "ATTENDING") return NextResponse.json({ error: "Tamu belum mengonfirmasi hadir" }, { status: 400 });
  try {
    await prisma.checkin.create({ data: { eventId, guestId: guest.id, checkedInById: user.id } });
    return NextResponse.json({ guest: guest.name });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return NextResponse.json({ error: "Tamu sudah check-in" }, { status: 409 });
    return NextResponse.json({ error: "Gagal memproses check-in" }, { status: 500 });
  }
}
