import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canAccessEvent } from "@/lib/access";
import { getGuestStats } from "@/lib/guest-stats";
import { guestOrder, guestWhere, parseGuestFilters, rsvpLabel, sourceLabel } from "@/lib/guestbook";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GOLD: [number, number, number] = [200, 162, 90];
const INK: [number, number, number] = [26, 17, 20];
const PEARL: [number, number, number] = [250, 247, 242];

const stamp = (date: Date | null | undefined) =>
  date ? new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(date) : "";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const { id } = await params;
  if (!(await canAccessEvent(user.id, user.role, id))) return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  const event = await prisma.event.findUnique({ where: { id }, select: { title: true, groomName: true, brideName: true, eventDate: true, venue: true, timezone: true } });
  if (!event) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });

  const url = req.nextUrl;
  const format = ["xlsx", "csv", "pdf"].includes(url.searchParams.get("format") || "") ? url.searchParams.get("format")! : "xlsx";
  const filters = parseGuestFilters(Object.fromEntries(url.searchParams));
  const where = guestWhere(id, filters);
  const [guests, stats] = await Promise.all([
    prisma.guest.findMany({ where, orderBy: guestOrder(filters), take: 5000, include: { checkin: true } }),
    getGuestStats(id),
  ]);
  // Ringkasan sama persis dengan kartu di dashboard guestbook.
  const summary: [string, number][] = [
    ["Total undangan", stats.total], ["Total hadir", stats.attending], ["Total tidak hadir", stats.declined], ["Total menunggu", stats.pending],
    ["Total sudah check-in", stats.checkedIn], ["Total belum check-in", stats.notCheckedIn], ["Total pax", stats.paxIn],
  ];
  const filtered = Boolean(filters.q || filters.rsvp || filters.source || filters.checkin || filters.category || filters.from || filters.to);

  const head = ["No", "Nama", "WhatsApp", "Keterangan", "Orang", "Status RSVP", "Sumber", "Waktu RSVP", "Check-in", "Pax datang"];
  const body = guests.map((g, i) => [i + 1, g.name, g.phone || "", g.category || "", g.pax, rsvpLabel[g.rsvp], sourceLabel[g.source], stamp(g.respondedAt), g.checkin ? stamp(g.checkin.checkedInAt) : "", g.checkin ? g.pax : ""]);
  const base = `guestbook-${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 40) || "proyek"}`;

  if (format === "pdf") {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const width = doc.internal.pageSize.getWidth();
    doc.setFillColor(...INK);
    doc.rect(0, 0, width, 30, "F");
    doc.setTextColor(...GOLD);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Daftar Tamu", 14, 13);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...PEARL);
    doc.text(event.title, 14, 20);
    const date = new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: event.timezone }).format(event.eventDate);
    doc.text(`${date}  |  ${event.venue}`, 14, 25.5);
    doc.setFontSize(8.5);
    doc.text(`Dicetak ${stamp(new Date())}${filtered ? "  |  Sebagian data (filter aktif)" : ""}`, width - 14, 25.5, { align: "right" });

    const boxW = (width - 28 - 4 * (summary.length - 1)) / summary.length;
    summary.forEach(([label, value], i) => {
      const x = 14 + i * (boxW + 4);
      doc.setDrawColor(...GOLD);
      doc.setFillColor(...PEARL);
      doc.roundedRect(x, 35, boxW, 15, 2, 2, "FD");
      doc.setTextColor(...INK);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(String(value), x + 4, 43.5);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text(label.replace(/^Total /, ""), x + 4, 47.5);
    });

    autoTable(doc, {
      head: [head], body: body.map((row) => row.map(String)), startY: 55, margin: { left: 14, right: 14, bottom: 16 },
      styles: { font: "helvetica", fontSize: 8.5, cellPadding: 2.2, textColor: INK, lineColor: [232, 225, 212], lineWidth: 0.1 },
      headStyles: { fillColor: GOLD, textColor: INK, fontStyle: "bold" },
      alternateRowStyles: { fillColor: PEARL },
      columnStyles: { 0: { cellWidth: 10, halign: "center" }, 4: { cellWidth: 14, halign: "center" }, 5: { cellWidth: 26 }, 6: { cellWidth: 28 } },
      didParseCell: (data) => {
        if (data.section === "body" && data.column.index === 5) {
          const text = String(data.cell.raw);
          data.cell.styles.fontStyle = "bold";
          data.cell.styles.textColor = text === "Hadir" ? [4, 120, 87] : text === "Tidak hadir" ? [190, 18, 60] : [100, 116, 139];
        }
      },
      didDrawPage: () => {
        const pages = doc.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(120, 120, 120);
        doc.text(`${event.title}  |  Halaman ${doc.getCurrentPageInfo().pageNumber} dari ${pages}`, width / 2, doc.internal.pageSize.getHeight() - 7, { align: "center" });
      },
    });
    // Jumlah halaman baru diketahui setelah tabel selesai, jadi nomor halaman ditulis ulang.
    const total = doc.getNumberOfPages();
    for (let page = 1; page <= total; page++) {
      doc.setPage(page);
      doc.setFillColor(255, 255, 255);
      doc.rect(0, doc.internal.pageSize.getHeight() - 12, width, 12, "F");
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      doc.text(`${event.title}  |  Halaman ${page} dari ${total}`, width / 2, doc.internal.pageSize.getHeight() - 7, { align: "center" });
    }
    return new NextResponse(doc.output("arraybuffer"), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${base}.pdf"`, "Cache-Control": "no-store" } });
  }

  const sheet = XLSX.utils.aoa_to_sheet([[`Guestbook ${event.title}`], ...summary, [], head, ...body]);
  sheet["!cols"] = [{ wch: 22 }, { wch: 30 }, { wch: 16 }, { wch: 18 }, { wch: 8 }, { wch: 14 }, { wch: 14 }, { wch: 18 }, { wch: 18 }, { wch: 11 }];
  if (format === "csv") {
    return new NextResponse("﻿" + XLSX.utils.sheet_to_csv(sheet), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${base}.csv"`, "Cache-Control": "no-store" } });
  }
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Guestbook");
  const buffer = XLSX.write(book, { type: "buffer", bookType: "xlsx" }) as Buffer;
  return new NextResponse(new Uint8Array(buffer), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="${base}.xlsx"`, "Cache-Control": "no-store" } });
}
