import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { wishSchema } from "@/lib/validation";

const attempts = new Map<string, { count: number; reset: number }>();
function limited(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.reset < now) { attempts.set(key, { count: 1, reset: now + 60_000 }); return false; }
  entry.count += 1;
  return entry.count > 10;
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (limited(ip)) return NextResponse.json({ error: "Terlalu banyak ucapan dalam satu menit." }, { status: 429 });
    const body = wishSchema.parse(await req.json());
    const slug = (await params).slug;
    const event = await prisma.event.findUnique({ where: { slug }, select: { id: true, isPublished: true, activeUntil: true } });
    if (!event || !event.isPublished) return NextResponse.json({ error: "Undangan tidak ditemukan." }, { status: 404 });
    if (event.activeUntil && event.activeUntil.getTime() < Date.now()) return NextResponse.json({ error: "Undangan sudah tidak aktif." }, { status: 410 });
    const wish = await prisma.weddingWish.create({ data: { eventId: event.id, name: body.name, message: body.message } });
    return NextResponse.json({ wish: { id: wish.id, name: wish.name, message: wish.message, createdAt: wish.createdAt.toISOString() } });
  } catch {
    return NextResponse.json({ error: "Ucapan tidak valid." }, { status: 400 });
  }
}
