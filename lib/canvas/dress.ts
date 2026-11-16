// Lapisan hiasan untuk template: aset bertema yang bergerak di setiap halaman (bergoyang, melayang, berkilau,
// ikut bergulir) supaya tiap bagian undangan terasa meriah. Semua hiasan ditaruh di BELAKANG isi halaman,
// jadi teks tetap terbaca dan formulir tetap bisa diketuk.

import { ASSET_MAP } from "@/components/studio/assets";
import { DEFAULT_ANIM, DEFAULT_FX, newId, type Anim, type Doc, type El, type Page } from "./schema";

export type Deco = {
  id: string;
  x: number;
  /** Jarak dari atas halaman. Pakai `b` untuk jarak dari bawah halaman. */
  y?: number;
  b?: number;
  w: number;
  c1: string;
  c2: string;
  rot?: number;
  flip?: boolean;
  opacity?: number;
  anim?: Partial<Anim>;
};

function decoEl(d: Deco, page: Page): El | null {
  const a = ASSET_MAP.get(d.id);
  if (!a) return null;
  const h = Math.round((d.w * a.h) / a.w);
  const y = d.b !== undefined ? page.h - h - d.b : (d.y ?? 0);
  return {
    id: newId(), type: "asset", x: Math.round(d.x), y: Math.round(y), w: Math.round(d.w), h, rot: d.rot ?? 0, opacity: d.opacity ?? 1, locked: false,
    anim: { ...DEFAULT_ANIM, in: "fade", dur: 1.4, ...d.anim }, fx: { ...DEFAULT_FX },
    props: { asset: d.id, color: d.c1, color2: d.c2, flipX: Boolean(d.flip) },
  };
}

/** Menambah hiasan ke setiap halaman. `layer` menerima nomor halaman dan jumlah halaman. */
export function dress(doc: Doc, layer: (i: number, total: number) => Deco[]): Doc {
  return {
    ...doc,
    pages: doc.pages.map((page, i) => {
      const extra = layer(i, doc.pages.length).map((d) => decoEl(d, page)).filter((el): el is El => el !== null);
      return { ...page, els: [...extra, ...page.els] };
    }),
  };
}

// Gerak siap pakai untuk hiasan.
const sway = (speed = 0.5, delay = 0): Partial<Anim> => ({ in: "fade", delay, loop: "sway", speed });
const swing = (speed = 0.5, delay = 0): Partial<Anim> => ({ in: "drop", delay, loop: "swing", speed });
const float = (speed = 0.4, delay = 0, scroll: Anim["scroll"] = "parallax", amount = 30): Partial<Anim> => ({ in: "fade", delay, loop: "float", speed, scroll, amount });
const twinkle = (speed = 0.6, delay = 0): Partial<Anim> => ({ in: "zoom", delay, loop: "twinkle", speed });
const spin = (speed = 0.2, amount = 40): Partial<Anim> => ({ in: "fade", loop: "spin", speed, scroll: "rotate", amount });
const bloomIn = (delay = 0, loop: Anim["loop"] = "sway", speed = 0.4): Partial<Anim> => ({ in: "bloom", dur: 1.4, delay, loop, speed });
const drift = (amount = 60, speed = 0.3): Partial<Anim> => ({ in: "fade", loop: "float", speed, scroll: "slide", amount });

/** Sudut berpasangan kiri atas dan kanan bawah (berputar 180°). */
const cornerPair = (id: string, w: number, c1: string, c2: string, opacity = 1, delay = 0): Deco[] => [
  { id, x: -w * 0.18, y: -w * 0.18, w, c1, c2, opacity, anim: bloomIn(delay) },
  { id, x: 390 - w * 0.82, b: -w * 0.18, w, c1, c2, rot: 180, opacity, anim: bloomIn(delay + 0.3) },
];
const sparkles = (c1: string, c2: string, at: [number, number][], w = 56): Deco[] => at.map(([x, y], k) => ({ id: "kilau-gugus", x, y, w: w - (k % 2) * 16, c1, c2, opacity: 0.9, anim: twinkle(0.5 + (k % 3) * 0.2, k * 0.3) }));

/** Keraton Emas: emas Jawa, ronce melati menjuntai, kembar mayang, kelopak melati melayang. */
export function keratonDress(gold: string, leaf: string, jasmine: string) {
  return (i: number): Deco[] => {
    const base: Deco[] = [
      { id: "ronce-melati", x: 6, y: -6, w: 46, c1: jasmine, c2: leaf, anim: sway(0.45) },
      { id: "ronce-melati", x: 338, y: -6, w: 46, c1: jasmine, c2: leaf, flip: true, anim: sway(0.5, 0.2) },
      ...sparkles(gold, "#fff3cf", [[300, 140 + (i % 3) * 60], [40, 420 + (i % 2) * 80], [320, 640]]),
    ];
    const sets: Deco[][] = [
      [{ id: "kembar-mayang", x: -26, b: 10, w: 110, c1: gold, c2: leaf, anim: sway(0.35) }, { id: "kembar-mayang", x: 306, b: 10, w: 110, c1: gold, c2: leaf, flip: true, anim: sway(0.4, 0.3) }],
      [{ id: "taburan-kelopak", x: 0, y: 80, w: 390, c1: jasmine, c2: "#f3e7c9", opacity: 0.5, anim: float(0.35, 0, "parallax", 50) }, ...cornerPair("sulur-jawa", 170, gold, leaf, 0.6)],
      [{ id: "mandala-kawung", x: 230, y: 560, w: 220, c1: gold, c2: leaf, opacity: 0.18, anim: spin(0.15) }, { id: "mandala-kawung", x: -80, y: 40, w: 200, c1: gold, c2: leaf, opacity: 0.16, anim: spin(0.12) }],
      [{ id: "untaian-melati", x: 0, y: 0, w: 390, c1: jasmine, c2: leaf, anim: sway(0.3) }, { id: "sepasang-cincin", x: 290, b: 40, w: 90, c1: gold, c2: "#e8f0f8", opacity: 0.8, anim: float(0.4) }],
      [...cornerPair("sudut-cempaka", 160, "#f0d8a0", leaf, 0.85), { id: "merpati-sepasang", x: 230, y: 60, w: 140, c1: jasmine, c2: gold, opacity: 0.8, anim: float(0.3, 0.5, "slide", 40) }],
    ];
    return [...base, ...sets[i % sets.length]];
  };
}

/** Krem Bunga: romantis klasik, tirai bunga, merpati, hati dan kelopak berjatuhan. */
export function kremDress(rose: string, leaf: string, gold: string) {
  return (i: number): Deco[] => {
    const sets: Deco[][] = [
      [{ id: "tirai-bunga", x: 0, y: -10, w: 390, c1: rose, c2: leaf, anim: sway(0.3) }, { id: "kupu-kupu", x: 300, y: 260, w: 54, c1: rose, c2: gold, anim: float(0.6, 0.6, "slide", 40) }],
      [...cornerPair("sudut-mawar", 170, rose, leaf), { id: "hati-melayang", x: 270, y: 120, w: 110, c1: rose, c2: "#f6d4da", opacity: 0.7, anim: float(0.45) }],
      [{ id: "taburan-kelopak", x: 0, y: 40, w: 390, c1: rose, c2: "#f6d4da", opacity: 0.55, anim: float(0.35, 0, "parallax", 70) }, { id: "merpati-sepasang", x: 230, y: 30, w: 140, c1: "#ffffff", c2: rose, anim: float(0.3) }],
      [{ id: "untaian-mawar", x: 0, y: -8, w: 390, c1: rose, c2: leaf, anim: sway(0.35) }, ...sparkles(gold, "#fff3cf", [[20, 360], [320, 520]], 50)],
      [...cornerPair("sudut-peony", 160, "#e9a8b4", leaf), { id: "balon-hati", x: 316, y: 120, w: 70, c1: rose, c2: "#f0c0c8", anim: float(0.5, 0, "slide", 60) }],
      [{ id: "lampu-untai", x: 0, y: 0, w: 390, c1: "#8a7a6a", c2: "#ffd98a", anim: twinkle(0.4) }, { id: "kupu-kupu", x: 20, y: 300, w: 46, c1: rose, c2: gold, flip: true, anim: float(0.7, 0.3, "slide", 50) }],
    ];
    return [
      ...sets[i % sets.length],
      { id: "kelopak-jatuh", x: 250, y: 300 + (i % 3) * 120, w: 120, c1: rose, c2: leaf, opacity: 0.6, anim: float(0.5, 0.4, "parallax", 80) },
      { id: "buket-sudut", x: -50, b: -50, w: 170, c1: rose, c2: leaf, opacity: i % 2 ? 0.9 : 0, anim: bloomIn(0.5) },
      { id: "buket-sudut", x: 270, y: -50, w: 170, c1: rose, c2: leaf, rot: 90, opacity: i % 2 ? 0 : 0.9, anim: bloomIn(0.2) },
      ...sparkles(gold, "#fff3cf", [[24, 150 + (i % 3) * 70], [330, 470 + (i % 2) * 90]], 46),
      { id: "hati-melayang", x: 10, y: 560, w: 80, c1: rose, c2: "#f6d4da", opacity: i % 3 === 1 ? 0 : 0.55, anim: float(0.5, 0.6, "parallax", 60) },
    ].filter((d) => d.opacity !== 0);
  };
}

/** Minang: songket emas, sunting, rumah gadang, lampu untai seperti pesta baralek. */
export function minangDress(gold: string, red: string, cream: string) {
  return (i: number): Deco[] => {
    const sets: Deco[][] = [
      [{ id: "sunting-minang", x: 35, y: 50, w: 320, c1: gold, c2: red, opacity: 0.35, anim: { in: "drop", loop: "shimmer", speed: 0.5 } }],
      [{ id: "songket", x: 230, y: 560, w: 220, c1: gold, c2: red, opacity: 0.22, anim: spin(0.12) }, { id: "songket", x: -90, y: 120, w: 200, c1: gold, c2: red, opacity: 0.2, anim: spin(0.1) }],
      [{ id: "lampu-untai", x: 0, y: 56, w: 390, c1: "#3d0f16", c2: "#ffd98a", anim: twinkle(0.45) }, { id: "kipas", x: 300, b: 70, w: 110, c1: gold, c2: red, rot: -20, anim: sway(0.45) }],
      [{ id: "rumah-gadang", x: 220, b: 60, w: 190, c1: gold, c2: red, opacity: 0.25, anim: float(0.3, 0, "parallax", 30) }, { id: "kipas", x: -30, y: 90, w: 110, c1: gold, c2: red, rot: 20, anim: sway(0.4) }],
      [{ id: "untaian-cempaka", x: 0, y: 50, w: 390, c1: "#f0d8a0", c2: "#5e7a55", anim: sway(0.35) }, { id: "payung", x: 316, b: 90, w: 64, c1: gold, c2: red, anim: sway(0.5) }],
    ];
    return [
      { id: "tumpal-sudut", x: 0, y: 0, w: 120, c1: gold, c2: red, opacity: 0.9, anim: { in: "fade" } },
      { id: "tumpal-sudut", x: 270, b: 0, w: 120, c1: gold, c2: red, rot: 180, opacity: 0.9, anim: { in: "fade" } },
      ...sets[i % sets.length],
      ...sparkles(gold, cream, [[320, 180 + (i % 2) * 90], [30, 470], [300, 690]], 48),
    ];
  };
}

/** Bali: penjor menjulang, canang sari, kamboja berjatuhan, daun tropis bergoyang. */
export function baliDress(gold: string, leaf: string, frangi: string) {
  return (i: number): Deco[] => {
    const sets: Deco[][] = [
      [{ id: "monstera", x: -60, y: -30, w: 170, c1: leaf, c2: leaf, rot: 30, opacity: 0.9, anim: sway(0.35) }, { id: "canang-sari", x: 270, b: 20, w: 130, c1: "#d9534f", c2: "#b9d27a", anim: bloomIn(0.4, "none") }],
      [{ id: "penjor", x: 316, y: -20, w: 110, c1: gold, c2: leaf, opacity: 0.85, anim: sway(0.35) }, { id: "daun-palem", x: -50, b: -30, w: 170, c1: leaf, c2: leaf, rot: 20, anim: sway(0.4, 0.2) }],
      [{ id: "untaian-kamboja", x: 0, y: -8, w: 390, c1: frangi, c2: leaf, anim: sway(0.3) }, { id: "canang-sari", x: -20, b: 20, w: 120, c1: "#d9534f", c2: "#b9d27a", anim: bloomIn(0.3, "none") }],
      [{ id: "sudut-kamboja", x: 250, y: -30, w: 170, c1: frangi, c2: leaf, rot: 90, anim: bloomIn(0, "sway", 0.35) }, { id: "janur", x: -10, b: 40, w: 90, c1: gold, c2: leaf, anim: swing(0.45) }],
      [{ id: "monstera", x: 290, b: -40, w: 160, c1: leaf, c2: leaf, rot: -150, anim: sway(0.35) }, { id: "payung", x: 20, y: 30, w: 64, c1: gold, c2: "#d9534f", anim: sway(0.5) }],
    ];
    return [
      ...sets[i % sets.length],
      ...[0, 1, 2].map((k): Deco => ({ id: "kamboja", x: [40, 300, 170][k], y: [180, 380, 620][k] + (i % 2) * 40, w: 46 - k * 6, c1: frangi, c2: gold, rot: k * 70, opacity: 0.85, anim: float(0.5 + k * 0.15, k * 0.4, "parallax", 60 + k * 30) })),
      { id: "kelopak-jatuh", x: 250, y: 120, w: 120, c1: frangi, c2: leaf, opacity: 0.5, anim: float(0.4, 0.2, "parallax", 90) },
    ];
  };
}

/** Cirebon: awan mega mendung berlapis yang hanyut saat digulir, wadasan di dasar halaman. */
export function megaDress(sky: string, mist: string, indigo: string) {
  return (i: number): Deco[] => [
    { id: "mega-mendung", x: -110, y: 40 + (i % 3) * 40, w: 260, c1: sky, c2: mist, opacity: 0.35, anim: drift(80, 0.25) },
    { id: "mega-mendung", x: 260, y: 300 + (i % 2) * 80, w: 220, c1: sky, c2: mist, flip: true, opacity: 0.3, anim: drift(-70, 0.3) },
    { id: "mega-mendung", x: -60, y: 560, w: 200, c1: mist, c2: sky, opacity: 0.25, anim: drift(60, 0.35) },
    { id: "awan-wadasan", x: i % 2 ? 210 : -40, b: -20, w: 220, c1: indigo, c2: mist, opacity: 0.6, anim: { in: "rise", scroll: "parallax", amount: 30 } },
    { id: "mega-mendung", x: 200, y: -30, w: 240, c1: mist, c2: sky, flip: true, opacity: 0.22, anim: drift(-50, 0.2) },
    { id: "kilau-gugus", x: 330, y: 520 + (i % 2) * 60, w: 40, c1: mist, c2: "#ffffff", anim: twinkle(0.6, 0.8) },
    ...(i % 2 === 0
      ? [{ id: "kilau-gugus", x: 300, y: 110, w: 60, c1: mist, c2: "#ffffff", anim: twinkle(0.5) }, { id: "kilau-gugus", x: 30, y: 420, w: 44, c1: mist, c2: "#ffffff", anim: twinkle(0.7, 0.4) }]
      : [{ id: "burung-cinta", x: 286, y: 40, w: 90, c1: mist, c2: sky, opacity: 0.8, anim: float(0.4) }]),
  ];
}

/** Islami: lentera berayun, sudut arabesk, bintang berkelip, roset berputar perlahan. */
export function zamrudDress(gold: string, emerald: string) {
  return (i: number): Deco[] => [
    { id: "sudut-arabesk", x: 0, y: 0, w: 130, c1: gold, c2: emerald, opacity: 0.9, anim: { in: "fade" } },
    { id: "sudut-arabesk", x: 260, b: 0, w: 130, c1: gold, c2: emerald, rot: 180, opacity: 0.9, anim: { in: "fade", delay: 0.2 } },
    ...(i % 2 === 1 ? [
      { id: "lentera", x: 22, y: -16, w: 46, c1: gold, c2: "#ffcf6e", anim: swing(0.5) },
      { id: "lentera", x: 326, y: -16, w: 40, c1: gold, c2: "#ffcf6e", anim: swing(0.6, 0.3) },
    ] : [{ id: "bintang-gugus", x: 270, y: 120, w: 100, c1: gold, c2: "#fff3cf", opacity: 0.8, anim: twinkle(0.45) }]),
    { id: i % 3 === 0 ? "roset-12" : "roset-8", x: i % 2 ? -70 : 250, y: 380 + (i % 3) * 60, w: 200, c1: gold, c2: emerald, opacity: 0.12, anim: spin(0.15) },
    ...sparkles(gold, "#fff3cf", [[40, 300 + (i % 2) * 100], [320, 600]], 44),
  ];
}
