import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

export type DayPoint = { date: string; views: number; visitors: number };

const TZ = "Asia/Jakarta";

function dayKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(date);
}

function since(days: number) {
  const from = new Date();
  from.setDate(from.getDate() - (days - 1));
  from.setHours(0, 0, 0, 0);
  return from;
}

// Mengisi hari tanpa kunjungan dengan nol agar grafik tidak melompat.
function fillDays(days: number, rows: { d: string; views: bigint; visitors: bigint }[]): DayPoint[] {
  const map = new Map(rows.map((row) => [row.d, row]));
  return Array.from({ length: days }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - 1 - index));
    const key = dayKey(date);
    const row = map.get(key);
    return { date: key, views: Number(row?.views ?? 0), visitors: Number(row?.visitors ?? 0) };
  });
}

type Scope = { kind: "SITE" | "INVITATION"; eventIds?: string[] };

function filter({ kind, eventIds }: Scope, from: Date) {
  return Prisma.sql`"kind" = ${kind}::"TrackKind" AND "createdAt" >= ${from}${eventIds ? Prisma.sql` AND "eventId" IN (${Prisma.join(eventIds.length ? eventIds : [""])})` : Prisma.empty}`;
}

export async function trafficSeries(scope: Scope, days: number) {
  const from = since(days);
  const rows = await prisma.$queryRaw<{ d: string; views: bigint; visitors: bigint }[]>(Prisma.sql`
    SELECT to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${TZ}, 'YYYY-MM-DD') AS d, count(*) AS views, count(DISTINCT visitor) AS visitors
    FROM "PageView" WHERE ${filter(scope, from)} GROUP BY 1 ORDER BY 1`);
  return fillDays(days, rows);
}

async function breakdown(column: "path" | "device" | "referrer", scope: Scope, days: number, limit = 6) {
  const from = since(days);
  const col = Prisma.raw(`"${column}"`);
  const rows = await prisma.$queryRaw<{ label: string | null; total: bigint }[]>(Prisma.sql`
    SELECT ${col} AS label, count(*) AS total FROM "PageView" WHERE ${filter(scope, from)} GROUP BY 1 ORDER BY 2 DESC LIMIT ${limit}`);
  return rows.map((row) => ({ label: row.label || "Langsung", value: Number(row.total) }));
}

export const topPages = (scope: Scope, days: number) => breakdown("path", scope, days, 6);
export const devices = (scope: Scope, days: number) => breakdown("device", scope, days, 3);
export const sources = (scope: Scope, days: number) => breakdown("referrer", scope, days, 6);

export async function clickTotals(scope: Scope, days: number) {
  const from = since(days);
  const rows = await prisma.clickEvent.groupBy({
    by: ["label"],
    where: { kind: scope.kind, createdAt: { gte: from }, ...(scope.eventIds ? { eventId: { in: scope.eventIds } } : {}) },
    _count: { _all: true },
  });
  return Object.fromEntries(rows.map((row) => [row.label, row._count._all])) as Record<string, number>;
}

export async function visitTotals(scope: Scope, days: number) {
  const from = since(days);
  const [row] = await prisma.$queryRaw<{ views: bigint; visitors: bigint }[]>(Prisma.sql`
    SELECT count(*) AS views, count(DISTINCT visitor) AS visitors FROM "PageView" WHERE ${filter(scope, from)}`);
  return { views: Number(row?.views ?? 0), visitors: Number(row?.visitors ?? 0) };
}

export const pageLabel = (path: string) => {
  const names: Record<string, string> = { "/": "Beranda", "/tentang": "Tentang Kami", "/layanan": "Layanan", "/portofolio": "Portofolio", "/galeri": "Galeri", "/paket": "Paket & Harga", "/testimoni": "Testimoni & FAQ", "/kontak": "Kontak" };
  return names[path] || path;
};
