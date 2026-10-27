import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function stamp(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}
function escape(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await prisma.event.findUnique({ where: { slug }, select: { slug: true, title: true, groomName: true, brideName: true, eventDate: true, venue: true, address: true, akadTime: true, receptionTime: true } });
  if (!event) return NextResponse.json({ error: "Undangan tidak ditemukan" }, { status: 404 });
  const start = new Date(event.eventDate);
  const end = new Date(start.getTime() + 5 * 60 * 60 * 1000);
  const schedule = [event.akadTime ? `Akad: ${event.akadTime}` : null, event.receptionTime ? `Resepsi: ${event.receptionTime}` : null].filter(Boolean).join(" | ");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BikinSaaS//Wedding Invitation//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.slug}@bikinsaas`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escape(`Pernikahan ${event.groomName} & ${event.brideName}`)}`,
    `LOCATION:${escape(`${event.venue}, ${event.address}`)}`,
    `DESCRIPTION:${escape(`${schedule ? schedule + ". " : ""}Kami menantikan kehadiran dan doa restu Anda.`)}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    "DESCRIPTION:Reminder pernikahan",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return new NextResponse(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.slug}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
