import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|lighthouse|headless|curl|wget|python|monitor/i;
const CLICK_LABELS = new Set(["whatsapp", "phone", "email", "maps", "lead", "rsvp", "instagram"]);

// Satu pengunjung dihitung satu kali per halaman dalam 30 detik, supaya refresh tidak menggelembungkan angka.
const recent = new Map<string, number>();
function repeated(key: string) {
  const now = Date.now();
  if (recent.size > 5000) for (const [k, t] of recent) if (now - t > 60_000) recent.delete(k);
  const last = recent.get(key);
  recent.set(key, now);
  return Boolean(last && now - last < 30_000);
}

function deviceOf(ua: string) {
  if (/ipad|tablet/i.test(ua)) return "tablet";
  if (/mobi|android|iphone/i.test(ua)) return "mobile";
  return "desktop";
}

function referrerHost(value: unknown, selfHost: string | null) {
  if (typeof value !== "string" || !value) return null;
  try {
    const host = new URL(value).hostname.replace(/^www\./, "");
    return host && host !== selfHost ? host.slice(0, 80) : null;
  } catch {
    return null;
  }
}

// Token tamu tidak boleh tersimpan: undangan personal dicatat sebagai /invite/<slug>.
function normalize(path: string) {
  const clean = path.split(/[?#]/)[0].slice(0, 200) || "/";
  const invite = clean.match(/^\/invite\/([^/]+)/);
  return invite ? { path: `/invite/${invite[1]}`, slug: invite[1] } : { path: clean, slug: null };
}

export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent") || "";
  if (req.headers.get("dnt") === "1" || !ua || BOT.test(ua)) return new NextResponse(null, { status: 204 });
  if (await getSession()) return new NextResponse(null, { status: 204 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body.path !== "string") return new NextResponse(null, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const visitor = createHash("sha256").update(`${ip}|${ua}|${day}|${process.env.AUTH_SECRET || ""}`).digest("hex").slice(0, 24);
  const { path, slug } = normalize(body.path);
  const kind = slug ? "INVITATION" : "SITE";
  const event = slug ? await prisma.event.findUnique({ where: { slug }, select: { id: true } }) : null;
  if (slug && !event) return new NextResponse(null, { status: 204 });

  if (body.type === "click") {
    const label = String(body.label || "");
    if (!CLICK_LABELS.has(label)) return new NextResponse(null, { status: 400 });
    await prisma.clickEvent.create({ data: { kind, label, path, eventId: event?.id ?? null } });
    return new NextResponse(null, { status: 204 });
  }

  if (repeated(`${visitor}|${path}`)) return new NextResponse(null, { status: 204 });
  await prisma.pageView.create({
    data: { kind, path, eventId: event?.id ?? null, visitor, device: deviceOf(ua), referrer: referrerHost(body.referrer, req.nextUrl.hostname.replace(/^www\./, "")) },
  });
  return new NextResponse(null, { status: 204 });
}
