import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Template import tamu: kolom yang dikenali oleh importGuests.
export async function GET() {
  if (!(await getSession())) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const sheet = XLSX.utils.aoa_to_sheet([
    ["NAMA", "NO WHATSAPP", "JUMLAH", "KETERANGAN"],
    ["Budi Santoso", "081234567890", 2, "Keluarga mempelai pria"],
    ["Siti Aminah", "", 1, "Teman kuliah"],
  ]);
  sheet["!cols"] = [{ wch: 28 }, { wch: 18 }, { wch: 10 }, { wch: 28 }];
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Tamu");
  const buffer = XLSX.write(book, { type: "buffer", bookType: "xlsx" }) as Buffer;
  return new NextResponse(new Uint8Array(buffer), {
    headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": 'attachment; filename="template-import-tamu.xlsx"' },
  });
}
