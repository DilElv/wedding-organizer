import type { Prisma } from "@prisma/client";

export type GuestFilters = {
  q: string;
  rsvp: "" | "ATTENDING" | "DECLINED" | "PENDING";
  source: "" | "IMPORT" | "FORM" | "MANUAL";
  checkin: "" | "yes" | "no";
  wa: "" | "unsent" | "sent" | "nophone";
  category: string;
  from: string;
  to: string;
  sort: "date" | "name" | "rsvp" | "pax";
  dir: "asc" | "desc";
  page: number;
};

type Raw = Record<string, string | string[] | undefined>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
const pick = <T extends string>(value: string, allowed: readonly T[], fallback: T): T => (allowed.includes(value as T) ? (value as T) : fallback);
const dateOnly = (value: string) => (/^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "");

export function parseGuestFilters(raw: Raw): GuestFilters {
  return {
    q: one(raw.q).trim().slice(0, 80),
    rsvp: pick(one(raw.rsvp), ["", "ATTENDING", "DECLINED", "PENDING"] as const, ""),
    source: pick(one(raw.source), ["", "IMPORT", "FORM", "MANUAL"] as const, ""),
    checkin: pick(one(raw.checkin), ["", "yes", "no"] as const, ""),
    wa: pick(one(raw.wa), ["", "unsent", "sent", "nophone"] as const, ""),
    category: one(raw.category).trim().slice(0, 60),
    from: dateOnly(one(raw.from)),
    to: dateOnly(one(raw.to)),
    sort: pick(one(raw.sort), ["date", "name", "rsvp", "pax"] as const, "date"),
    dir: pick(one(raw.dir), ["asc", "desc"] as const, "desc"),
    page: Math.max(1, Number(one(raw.page)) || 1),
  };
}

// Tanggal aktivitas tamu = kapan menjawab RSVP, atau kapan didaftarkan bila belum menjawab.
export function guestWhere(eventId: string, f: GuestFilters): Prisma.GuestWhereInput {
  const and: Prisma.GuestWhereInput[] = [{ eventId }];
  if (f.q) and.push({ OR: [{ name: { contains: f.q, mode: "insensitive" } }, { phone: { contains: f.q } }, { category: { contains: f.q, mode: "insensitive" } }] });
  if (f.rsvp) and.push({ rsvp: f.rsvp });
  if (f.source) and.push({ source: f.source });
  if (f.checkin === "yes") and.push({ checkin: { isNot: null } });
  if (f.checkin === "no") and.push({ rsvp: "ATTENDING", checkin: null });
  if (f.wa === "unsent") and.push({ waSentAt: null, phone: { not: null }, NOT: { phone: "" } });
  if (f.wa === "sent") and.push({ waSentAt: { not: null } });
  if (f.wa === "nophone") and.push({ OR: [{ phone: null }, { phone: "" }] });
  if (f.category) and.push({ category: f.category });
  if (f.from || f.to) {
    const range: Prisma.DateTimeFilter = {};
    if (f.from) range.gte = new Date(`${f.from}T00:00:00+07:00`);
    if (f.to) range.lte = new Date(`${f.to}T23:59:59.999+07:00`);
    and.push({ OR: [{ respondedAt: range }, { respondedAt: null, createdAt: range }] });
  }
  return { AND: and };
}

export function guestOrder(f: GuestFilters): Prisma.GuestOrderByWithRelationInput[] {
  const dir = f.dir;
  if (f.sort === "name") return [{ name: dir }];
  if (f.sort === "rsvp") return [{ rsvp: dir }, { name: "asc" }];
  if (f.sort === "pax") return [{ pax: dir }, { name: "asc" }];
  return [{ createdAt: dir }];
}

export function filterQuery(f: GuestFilters, extra: Record<string, string | number> = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ q: f.q, rsvp: f.rsvp, source: f.source, checkin: f.checkin, wa: f.wa, category: f.category, from: f.from, to: f.to, sort: f.sort === "date" && f.dir === "desc" ? "" : f.sort, dir: f.sort === "date" && f.dir === "desc" ? "" : f.dir, ...extra })) {
    if (value !== "" && value !== undefined) params.set(key, String(value));
  }
  return params.toString();
}

export const sourceLabel = { IMPORT: "Import", FORM: "Form undangan", MANUAL: "Manual" } as const;
export const rsvpLabel = { ATTENDING: "Hadir", DECLINED: "Tidak hadir", PENDING: "Menunggu" } as const;
