// Harga dalam rupiah penuh (bilangan bulat). Satu tempat untuk format dan diskon agar tampilan konsisten.

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

/** 35000000 -> "Rp 35.000.000" (spasi biasa, bukan spasi tak terputus, supaya mudah dicari dan disalin). */
export function formatRupiah(amount: number | null | undefined) {
  if (amount == null || !Number.isFinite(amount)) return "";
  return rupiah.format(Math.round(amount)).replace(/ /g, " ");
}

/** Ambil angka saja dari teks bebas ("Rp 35.000.000", "35000000") -> 35000000. */
export function parseRupiah(value: unknown): number | null {
  const digits = String(value ?? "").replace(/[^0-9]/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isSafeInteger(n) ? Math.min(n, 2_000_000_000) : null;
}

export function clampPercent(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

/** Harga setelah diskon persen, dibulatkan ke rupiah terdekat. */
export function applyDiscount(amount: number, percent: number | null | undefined) {
  return Math.round(amount * (1 - clampPercent(percent) / 100));
}

export type PriceView = { original: number | null; final: number | null; percent: number; legacy: string | null };

/** Harga siap tampil untuk satu paket: angka asli, angka akhir setelah diskon, dan teks lama bila belum diubah ke angka. */
export function priceOf(item: { priceAmount?: number | null; discountPercent?: number | null; price?: string | null }): PriceView {
  const percent = item.priceAmount ? clampPercent(item.discountPercent) : 0;
  if (!item.priceAmount) return { original: null, final: null, percent: 0, legacy: item.price?.trim() || null };
  return { original: item.priceAmount, final: applyDiscount(item.priceAmount, percent), percent, legacy: null };
}
