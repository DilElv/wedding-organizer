// Tanggal acara dimasukkan sebagai jam dinding di zona waktu acara. Server biasanya berjalan di UTC,
// jadi jam harus dikonversi dengan offset zona yang benar, bukan zona server.

const OFFSET: Record<string, string> = { "Asia/Jakarta": "+07:00", "Asia/Makassar": "+08:00", "Asia/Jayapura": "+09:00" };

export const ZONE_LABEL: Record<string, string> = { "Asia/Jakarta": "WIB", "Asia/Makassar": "WITA", "Asia/Jayapura": "WIT" };

export function parseLocalDateTime(value: string, timezone: string): Date | null {
  const match = value.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2})?$/);
  const date = match ? new Date(`${match[1]}T${match[2]}:00${OFFSET[timezone] ?? "+07:00"}`) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

// Format untuk input datetime-local, dalam zona waktu acara.
export function toLocalInput(date: Date | string, timezone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(date));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}
