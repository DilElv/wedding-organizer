// Peta Google Maps tanpa API key. Admin cukup menempel salah satu:
//  - tautan embed (https://www.google.com/maps/embed?pb=...) -> dipakai apa adanya
//  - tautan Google Maps biasa (.../maps/place/..., .../maps?q=..., .../@-6.2,106.8,17z)
//  - tautan pendek (maps.app.goo.gl/..., goo.gl/maps/...) -> tidak bisa dibaca isinya, pakai alamat
//  - atau hanya alamat/nama tempat
// Hasilnya selalu URL embed yang aman untuk <iframe>, plus tautan "Buka di Google Maps".

const EMBED = /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed\?/i;

function queryFromUrl(raw: string): string | null {
  let url: URL;
  try { url = new URL(raw); } catch { return null; }
  if (!/(^|\.)google\.[a-z.]+$/i.test(url.hostname) || !url.pathname.startsWith("/maps")) return null;
  const q = url.searchParams.get("q") || url.searchParams.get("query") || url.searchParams.get("destination");
  if (q) return q;
  const place = url.pathname.match(/\/maps\/place\/([^/]+)/);
  if (place) return decodeURIComponent(place[1].replace(/\+/g, " "));
  const at = url.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (at) return `${at[1]},${at[2]}`;
  return null;
}

/** URL embed untuk iframe, atau null bila tidak ada bahan sama sekali. */
export function mapsEmbedUrl(input: { embed?: string | null; link?: string | null; address?: string | null }): string | null {
  const raw = input.embed?.trim();
  // Kode <iframe> utuh dari Google Maps: ambil src-nya.
  const embed = (raw?.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i)?.[1] ?? raw)?.replace(/&amp;/g, "&");
  if (embed && EMBED.test(embed)) return embed;
  const fromLink = [embed, input.link?.trim()].map((v) => (v ? queryFromUrl(v) : null)).find(Boolean);
  const q = fromLink || input.address?.trim();
  return q ? `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed` : null;
}

/** Tautan untuk tombol "Buka di Google Maps" (aplikasi Maps terbuka otomatis di HP). */
export function mapsOpenUrl(input: { link?: string | null; address?: string | null }): string | null {
  const link = input.link?.trim();
  if (link && /^https:\/\//i.test(link)) return link;
  const q = input.address?.trim();
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null;
}

export type MapsVenue = "main" | "akad" | "reception";

export function eventMapsUrl(event: {
  venue: string; address: string; mapsUrl?: string | null;
  akadVenue?: string | null; akadAddress?: string | null;
  receptionVenue?: string | null; receptionAddress?: string | null;
}, target: MapsVenue) {
  const venue = (target === "akad" ? event.akadVenue : target === "reception" ? event.receptionVenue : null) || event.venue;
  const address = (target === "akad" ? event.akadAddress : target === "reception" ? event.receptionAddress : null) || event.address;
  return mapsOpenUrl({
    link: venue === event.venue && address === event.address ? event.mapsUrl : null,
    address: [venue, address].filter(Boolean).join(", "),
  });
}
