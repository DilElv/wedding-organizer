// Pola latar berulang (SVG tile) untuk halaman undangan. Dipakai sebagai background-image CSS,
// jadi ringan dan tajam di layar apa pun. Warna dan ukuran diatur pengguna.

type Tile = { name: string; size: number; svg: (c: string) => string };

const tiles: Record<string, Tile> = {
  kawung: { name: "Kawung", size: 48, svg: (c) => [0, 90, 180, 270].map((a) => `<ellipse cx="24" cy="12" rx="7" ry="11" fill="${c}" transform="rotate(${a + 45} 24 24)"/>`).join("") + `<circle cx="24" cy="24" r="2" fill="${c}"/>` },
  parang: { name: "Parang", size: 40, svg: (c) => `<path d="M-10 50 L50 -10" stroke="${c}" stroke-width="5"/><path d="M10 30 c6 -10 16 -8 18 0 c-6 -3 -12 -2 -18 0z M-10 10 c6 -10 16 -8 18 0 c-6 -3 -12 -2 -18 0z M30 50 c6 -10 16 -8 18 0 c-6 -3 -12 -2 -18 0z" fill="${c}"/>` },
  truntum: { name: "Truntum", size: 44, svg: (c) => `<g fill="${c}"><circle cx="22" cy="22" r="3"/>${Array.from({ length: 8 }, (_, i) => `<circle cx="${22 + Math.cos((i * Math.PI) / 4) * 8}" cy="${22 + Math.sin((i * Math.PI) / 4) * 8}" r="1.6"/>`).join("")}<circle cx="0" cy="0" r="1.6"/><circle cx="44" cy="0" r="1.6"/><circle cx="0" cy="44" r="1.6"/><circle cx="44" cy="44" r="1.6"/></g>` },
  "mega-mendung": { name: "Mega Mendung", size: 80, svg: (c) => `<g fill="none" stroke="${c}" stroke-width="1.6"><path d="M4 50 c0 -12 14 -14 18 -8 c2 -14 22 -16 24 -4 c4 -8 22 -6 22 10z"/><path d="M12 50 c0 -8 10 -10 13 -5 c2 -9 16 -10 17 -2 c3 -5 15 -4 15 7"/></g>` },
  songket: { name: "Songket", size: 36, svg: (c) => `<path d="M18 4 L32 18 L18 32 L4 18Z" fill="none" stroke="${c}" stroke-width="1.2"/><path d="M18 11 L25 18 L18 25 L11 18Z" fill="${c}"/>` },
  "bintang-islami": { name: "Bintang Islami", size: 60, svg: (c) => `<g fill="none" stroke="${c}" stroke-width="1.2"><rect x="16" y="16" width="28" height="28"/><rect x="16" y="16" width="28" height="28" transform="rotate(45 30 30)"/><path d="M0 30 L16 30 M44 30 L60 30 M30 0 L30 16 M30 44 L30 60"/></g>` },
  bunga: { name: "Bunga Tabur", size: 64, svg: (c) => `<g fill="${c}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="20" cy="15" rx="3.2" ry="6" transform="rotate(${a} 20 21)"/>`).join("")}<circle cx="46" cy="50" r="2.2"/><circle cx="54" cy="44" r="1.4"/></g>` },
  daun: { name: "Daun", size: 56, svg: (c) => `<g fill="${c}"><path d="M14 40 C 10 28 16 16 28 12 C 30 24 24 36 14 40Z"/><path d="M42 20 C 46 30 42 40 32 44 C 30 34 34 24 42 20Z" opacity=".7"/></g>` },
  titik: { name: "Titik", size: 20, svg: (c) => `<circle cx="10" cy="10" r="1.5" fill="${c}"/>` },
  wajik: { name: "Wajik", size: 32, svg: (c) => `<path d="M16 0 L32 16 L16 32 L0 16Z" fill="none" stroke="${c}" stroke-width="1"/>` },
  garis: { name: "Garis Halus", size: 16, svg: (c) => `<path d="M-4 20 L20 -4" stroke="${c}" stroke-width="1"/>` },
  sisik: { name: "Sisik", size: 40, svg: (c) => `<g fill="none" stroke="${c}" stroke-width="1.2"><path d="M0 20 A20 20 0 0 1 40 20"/><path d="M-20 40 A20 20 0 0 1 20 40 M20 40 A20 20 0 0 1 60 40"/></g>` },
  "art-deco": { name: "Art Deco", size: 48, svg: (c) => `<g fill="none" stroke="${c}" stroke-width="1.1"><path d="M0 48 A24 24 0 0 1 48 48"/><path d="M8 48 A16 16 0 0 1 40 48"/><path d="M16 48 A8 8 0 0 1 32 48"/></g>` },
};

export const PATTERNS = Object.entries(tiles).map(([id, t]) => ({ id, name: t.name }));

/** Gambar pola sebagai data URI + ukuran ubin dalam satuan desain. */
export function patternCss(id: string, color: string, scale: number) {
  const t = tiles[id] ?? tiles.kawung;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${t.size}" height="${t.size}" viewBox="0 0 ${t.size} ${t.size}">${t.svg(color)}</svg>`;
  return { backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, size: Math.round(t.size * scale) };
}
