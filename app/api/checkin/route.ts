import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canAccessEvent } from "@/lib/access";
import { checkinSchema } from "@/lib/validation";

type GuestInfo = { id: string; name: string; pax: number; category: string | null };
const info = (guest: GuestInfo): GuestInfo => ({ id: guest.id, name: guest.name, pax: guest.pax, category: guest.category });

// Check-in lewat QR (token), pencarian nama (guestId), atau tamu langsung (walkIn).
// Tamu yang belum menjawab hadir butuh konfirmasi petugas (force) supaya tidak masuk tanpa sengaja.
export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const parsed = checkinSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Data QR tidak valid" }, { status: 400 });
  const { token, eventId, guestId, walkIn, force } = parsed.data;
  if (!(await canAccessEvent(user.id, user.role, eventId))) return NextResponse.json({ error: "Akses event ditolak" }, { status: 403 });

  try {
    if (walkIn) {
      const result = await prisma.$transaction(async (tx) => {
        const guest = await tx.guest.create({ data: { eventId, name: walkIn.name, pax: walkIn.pax, category: "Tamu langsung", rsvp: "ATTENDING", respondedAt: new Date(), source: "MANUAL", qrToken: randomBytes(24).toString("hex") } });
        const checkin = await tx.checkin.create({ data: { eventId, guestId: guest.id, checkedInById: user.id } });
        return { guest, checkin };
      });
      return NextResponse.json({ guest: result.guest.name, detail: info(result.guest), at: result.checkin.checkedInAt });
    }

    const guest = token
      ? await prisma.guest.findUnique({ where: { qrToken: token }, include: { checkin: true } })
      : await prisma.guest.findFirst({ where: { id: guestId, eventId }, include: { checkin: true } });
    if (!guest) return NextResponse.json({ error: token ? "QR tidak dikenal" : "Tamu tidak ditemukan" }, { status: 404 });
    if (guest.eventId !== eventId) return NextResponse.json({ error: "QR untuk event lain" }, { status: 400 });
    if (guest.checkin) return NextResponse.json({ error: "Tamu sudah check-in", detail: info(guest), at: guest.checkin.checkedInAt }, { status: 409 });
    if (guest.rsvp !== "ATTENDING" && !force) return NextResponse.json({ error: guest.rsvp === "DECLINED" ? "Tamu ini menjawab tidak hadir" : "Tamu belum mengonfirmasi hadir", needsConfirm: true, detail: info(guest) }, { status: 400 });
    // Check-in selalu berarti hadir: status dan catatan masuk disimpan bersama supaya angka tidak pernah setengah jadi.
    const checkin = await prisma.$transaction(async (tx) => {
      if (guest.rsvp !== "ATTENDING") await tx.guest.update({ where: { id: guest.id }, data: { rsvp: "ATTENDING", respondedAt: new Date() } });
      return tx.checkin.create({ data: { eventId, guestId: guest.id, checkedInById: user.id } });
    });
    return NextResponse.json({ guest: guest.name, detail: info(guest), at: checkin.checkedInAt });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return NextResponse.json({ error: "Tamu sudah check-in" }, { status: 409 });
    return NextResponse.json({ error: "Gagal memproses check-in" }, { status: 500 });
  }
}
