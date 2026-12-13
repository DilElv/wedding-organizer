import { z } from "zod";
import { SUPPORTED_AUTO_FLEX_KEYS } from "@/components/invitation/auto-flex/catalog";

const text = (max: number) => z.string().trim().max(max, `Maksimal ${max} karakter.`);
const required = (label: string, max: number) => text(max).min(1, `${label} wajib diisi.`);
const url = text(2000).refine(value => !value || /^https?:\/\//i.test(value), "Tautan harus diawali http:// atau https://.");
export const autoFlexFormSchema = z.object({
  template: z.enum(SUPPORTED_AUTO_FLEX_KEYS), photoMode: z.enum(["with", "without"]),
  groomName: required("Nama lengkap mempelai pria", 100), brideName: required("Nama lengkap mempelai wanita", 100),
  groomNickname: text(80), brideNickname: text(80), groomParents: text(200), brideParents: text(200), groomInstagram: url, brideInstagram: url,
  eventDate: required("Tanggal acara", 40), timezone: z.enum(["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura"]),
  akadTime: text(60), receptionTime: text(60), venue: required("Tempat utama", 160), address: required("Alamat utama", 500),
  akadVenue: text(160), akadAddress: text(500), receptionVenue: text(160), receptionAddress: text(500), mapsUrl: url,
  liveStreamUrl: url, musicTitle: text(120), coverNote: text(600), closingMessage: text(600), giftAddress: text(500), greeting: text(120), introText: text(400), quote: text(600), quoteSource: text(160),
  accounts: z.array(z.object({ kind: z.enum(["BANK", "EWALLET"]), provider: required("Bank/e-wallet", 60), accountNumber: required("Nomor rekening", 40), holder: required("Pemilik rekening", 80) })).max(8),
  stories: z.array(z.object({ title: required("Judul cerita", 100), dateLabel: text(40), description: required("Isi cerita", 800) })).max(12),
});
export type AutoFlexFormData = z.infer<typeof autoFlexFormSchema>;
export const AUTO_FLEX_TEXT_FIELDS = ["groomName", "brideName", "groomNickname", "brideNickname", "groomParents", "brideParents", "groomInstagram", "brideInstagram", "eventDate", "timezone", "akadTime", "receptionTime", "venue", "address", "akadVenue", "akadAddress", "receptionVenue", "receptionAddress", "mapsUrl", "liveStreamUrl", "musicTitle", "coverNote", "closingMessage", "giftAddress", "greeting", "introText", "quote", "quoteSource"] as const;

/** Pure form parser shared by server validation and regression tests. No browser or DB dependency. */
export function parseAutoFlexForm(form: FormData): AutoFlexFormData {
  const json = (key: string) => { try { return JSON.parse(String(form.get(key) || "[]")); } catch { throw new Error(`Data ${key} tidak valid.`); } };
  return autoFlexFormSchema.parse({ ...Object.fromEntries(AUTO_FLEX_TEXT_FIELDS.map(key => [key, String(form.get(key) || "")])), template: form.get("template"), photoMode: form.get("photoMode") || "with", accounts: json("accounts"), stories: json("stories") });
}
