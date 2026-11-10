// Saran paket berdasarkan budget, jumlah tamu, dan kebutuhan pengunjung.
// Murni (tanpa database) supaya bisa dipakai langsung di browser dan diuji ulang di server.

export type MatchPackage = {
  slug: string;
  title: string;
  price: string | null;
  priceMin: number | null; // juta rupiah
  capacity: number | null;
  benefits: string[];
};

export type MatchInput = { budget: number | null; guests: number | null; needs: string[] }; // budget dalam juta rupiah

export type Suggestion = { pkg: MatchPackage; price: number | null; reasons: string[]; score: number };

// Toleransi di atas budget: paket 10% lebih mahal masih disarankan, lebih dari itu tidak.
const OVER_BUDGET = 1.1;

// "Rp 45 juta", "Rp 45.000.000", "45jt", "1,2 M" -> juta rupiah.
export function parseRupiahToJuta(value: string | null | undefined): number | null {
  if (!value) return null;
  const text = value.toLowerCase().replace(/rp\.?/g, "").trim();
  const match = text.match(/(\d[\d.,]*)\s*(miliar|milyar|m\b|juta|jt|ribu|rb|k\b)?/);
  if (!match) return null;
  const unit = match[2] ?? "";
  // Titik diikuti tepat 3 digit = pemisah ribuan (1.500 juta); titik/koma lain = desimal (95,5 atau 95.5 juta).
  const raw = unit ? match[1].replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".") : match[1].replace(/[.,]/g, "");
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (/^(miliar|milyar|m)$/.test(unit)) return n * 1000;
  if (/^(juta|jt)$/.test(unit)) return n;
  if (/^(ribu|rb|k)$/.test(unit)) return n / 1000;
  return n >= 100_000 ? n / 1_000_000 : n; // angka polos besar dianggap rupiah, kecil dianggap juta
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, " ");

// Kata kunci per kebutuhan, dicari di daftar manfaat paket.
const NEED_KEYWORDS: Record<string, string[]> = {
  "Perencanaan penuh": ["perencanaan", "planning", "planner", "konsep"],
  "Dekorasi": ["dekorasi", "dekor", "pelaminan", "bunga"],
  "Koordinasi hari-H": ["koordinator", "koordinasi", "hari h", "organizer"],
  "Katering": ["katering", "catering", "makan", "konsumsi"],
  "Rias dan busana": ["rias", "mua", "makeup", "busana", "gaun"],
  "Dokumentasi": ["dokumentasi", "foto", "video"],
  "MC dan hiburan": ["mc", "hiburan", "music", "musik", "band", "entertainment"],
  "Undangan digital": ["undangan", "invitation"],
};

export function needCovered(need: string, benefits: string[]) {
  const words = NEED_KEYWORDS[need] ?? [need];
  const haystack = ` ${benefits.map(norm).join(" ")} `;
  return words.some((word) => haystack.includes(` ${norm(word).trim()}`));
}

export function suggestPackages(packages: MatchPackage[], input: MatchInput, limit = 2): Suggestion[] {
  const results: Suggestion[] = [];
  for (const pkg of packages) {
    const price = pkg.priceMin && pkg.priceMin > 0 ? pkg.priceMin : parseRupiahToJuta(pkg.price);
    const reasons: string[] = [];

    if (input.budget) {
      if (price === null) continue; // tanpa harga tidak bisa dijamin pas dengan budget
      if (price > input.budget * OVER_BUDGET) continue;
      reasons.push(price <= input.budget ? "Masuk budget Anda" : "Sedikit di atas budget");
    }
    if (input.guests && pkg.capacity && pkg.capacity > 0) {
      if (pkg.capacity < input.guests) continue;
      reasons.push(`Muat hingga ${pkg.capacity.toLocaleString("id-ID")} tamu`);
    }

    const covered = input.needs.filter((need) => needCovered(need, pkg.benefits));
    if (covered.length) reasons.push(`Mencakup ${covered.join(", ").toLowerCase()}`);

    // Budget terpakai optimal (mendekati 100%) dan kebutuhan paling banyak tercakup = paling pas.
    const budgetFit = input.budget && price ? 1 - Math.abs(1 - price / input.budget) : 0.5;
    const needFit = input.needs.length ? covered.length / input.needs.length : 0.5;
    results.push({ pkg, price, reasons, score: budgetFit * 0.55 + needFit * 0.45 });
  }
  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}

export function formatJuta(juta: number) {
  return juta >= 1000 ? `Rp ${(juta / 1000).toLocaleString("id-ID", { maximumFractionDigits: 2 })} miliar` : `Rp ${juta.toLocaleString("id-ID", { maximumFractionDigits: 1 })} juta`;
}
