import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { rsvpSchema } from "@/lib/validation";

const attempts = new Map<string, { count: number; reset: number }>();
function limited(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.reset < now) { attempts.set(key, { count: 1, reset: now + 60_000 }); return false; }
  entry.count += 1;
  return entry.count > 20;
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (limited(ip)) return NextResponse.json({ error: "Terlalu banyak percobaan. Coba lagi sebentar." }, { status: 429 });
    const payload = await req.json();
    const body = rsvpSchema.parse(payload);
    const slug = (await params).slug;
    const event = await prisma.event.findUnique({ where: { slug }, select: { id: true, isPublished: true, activeUntil: true } });
    if (!event) return NextResponse.json({ error: "Undangan tidak ditemukan" }, { status: 404 });
    if (!event.isPublished || (event.activeUntil && event.activeUntil.getTime() < Date.now())) {
      return NextResponse.json({ error: "Undangan sudah tidak aktif." }, { status: 410 });
    }

    const suppliedToken = typeof payload.guestToken === "string" && payload.guestToken.length <= 128 ? payload.guestToken : null;
    if (suppliedToken) {
      const invited = await prisma.guest.findFirst({ where: { qrToken: suppliedToken, eventId: event.id }, select: { id: true, qrToken: true, rsvp: true } });
      if (!invited) return NextResponse.json({ error: "Undangan tamu tidak sesuai event" }, { status: 400 });
      const guest = await prisma.guest.update({
        where: { id: invited.id },
        data: { phone: body.phone || null, pax: body.pax, rsvp: body.status, respondedAt: new Date() },
      });
      return NextResponse.json({ token: body.status === "ATTENDING" ? guest.qrToken : null, invitationUrl: `/invite/${slug}/guest/${guest.qrToken}` });
    }

    // Public submissions never claim a guest imported by the admin. A phone number alone
    // is not proof of ownership, so we only de-duplicate self-registered submissions.
    const existing = body.phone
      ? await prisma.guest.findFirst({
          where: { eventId: event.id, phone: body.phone, source: "FORM", createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
          orderBy: { createdAt: "desc" },
          select: { id: true },
        })
      : null;

    const data = { eventId: event.id, name: body.name, phone: body.phone || null, pax: body.pax, rsvp: body.status, respondedAt: new Date() };
    const guest = existing
      ? await prisma.guest.update({ where: { id: existing.id }, data })
      : await prisma.guest.create({ data: { ...data, category: "RSVP Publik", source: "FORM", qrToken: randomBytes(24).toString("hex") } });

    return NextResponse.json({ token: body.status === "ATTENDING" ? guest.qrToken : null, invitationUrl: `/invite/${slug}/guest/${guest.qrToken}` });
  } catch {
    return NextResponse.json({ error: "Data RSVP tidak valid" }, { status: 400 });
  }
}
