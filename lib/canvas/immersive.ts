// Komposisi tambahan untuk enam contoh undangan: tiap gaya memakai motif dan ruang kosongnya sendiri.
// Nama, foto pasangan, jadwal, RSVP, dan ucapan tetap berasal dari data acara.
import { DEFAULT_ANIM, DEFAULT_FX, newId, type Anim, type Doc, type El } from "./schema";

type Accent = {
  id: string;
  x: number; y: number; w: number; h: number;
  color: string; color2: string;
  opacity?: number; rot?: number; motion?: "depth" | "parallax";
};
type Direction = {
  /** Indeks halaman dan komposisi khususnya. Tidak ada ornamen acak pada halaman formulir. */
  scenes: Record<number, { background?: Accent[]; detail?: Accent[] }>;
};
const accent = (id: string, x: number, y: number, w: number, h: number, color: string, color2: string, opacity = 1, motion: Accent["motion"] = "depth", rot = 0): Accent =>
  ({ id, x, y, w, h, color, color2, opacity, motion, rot });

const DIRECTIONS: Record<string, Direction> = {
  "keraton-emas": { scenes: {
    // Pendapa dan pasangan melati: komposisi simetris, bukan vila Barat.
    0: { background: [accent("candi-bentar", 32, 92, 326, 304, "#c9a24a", "#284d41", 0.22, "parallax")],
      detail: [accent("ronce-melati", -10, 220, 70, 150, "#f7f2e5", "#68845e", 0.8), accent("ronce-melati", 330, 220, 70, 150, "#f7f2e5", "#68845e", 0.8)] },
    1: { detail: [accent("sulur-jawa", -20, 496, 170, 90, "#c9a24a", "#68845e", 0.75), accent("sulur-jawa", 240, 496, 170, 90, "#c9a24a", "#68845e", 0.75)] },
    6: { background: [accent("mandala-kawung", 110, 130, 250, 250, "#c9a24a", "#68845e", 0.17, "parallax")] },
  } },
  "sederhana-krem": { scenes: {
    // Taman mawar menjadi latar editorial lembut, bukan foto pasangan stok.
    0: { background: [accent("foto-latar-mawar", 0, 24, 390, 260, "#d99aa3", "#7d8f6a", 0.16, "parallax")],
      detail: [accent("sudut-mawar", -38, 560, 160, 160, "#d99aa3", "#7d8f6a", 0.85), accent("sudut-mawar", 278, 560, 160, 160, "#d99aa3", "#7d8f6a", 0.85, "depth", 180)] },
    1: { detail: [accent("sulur-daun", -35, 420, 160, 75, "#b08a4a", "#7d8f6a", 0.8), accent("peony", 300, 72, 94, 88, "#d99aa3", "#7d8f6a", 0.78)] },
    7: { background: [accent("foto-latar-bunga", 0, 500, 390, 260, "#d99aa3", "#7d8f6a", 0.14, "parallax")] },
  } },
  "minang-songket": { scenes: {
    // Atap gonjong, tumpal dan songket. Tidak memakai foto resepsi yang bukan adat Minang.
    0: { background: [accent("rumah-gadang", 24, 64, 342, 220, "#d4af5a", "#8a2b2b", 0.24, "parallax")],
      detail: [accent("tumpal-sudut", -18, 300, 92, 92, "#d4af5a", "#8a2b2b", 0.9), accent("tumpal-sudut", 316, 300, 92, 92, "#d4af5a", "#8a2b2b", 0.9, "depth", 180)] },
    1: { detail: [accent("untaian-cempaka", 0, 38, 390, 140, "#f0d8a0", "#5e7a55", 0.8)] },
    5: { background: [accent("songket", 44, 420, 300, 300, "#d4af5a", "#8a2b2b", 0.14, "parallax")] },
  } },
  "bali-kamboja": { scenes: {
    // Gerbang candi dan penjor membentuk kedalaman dari sisi, menjaga ruang nama tetap lapang.
    0: { background: [accent("candi-bentar", 12, 520, 366, 314, "#b8892f", "#5e7a55", 0.28, "parallax")],
      detail: [accent("janur", 296, 326, 95, 142, "#b8892f", "#5e7a55", 0.82)] },
    1: { detail: [accent("kamboja", 276, 130, 100, 100, "#fbf3e2", "#b8892f", 0.85), accent("daun-palem", -55, 344, 160, 135, "#5e7a55", "#5e7a55", 0.6)] },
    5: { background: [accent("janur", 300, 420, 95, 150, "#b8892f", "#5e7a55", 0.5, "parallax")] },
  } },
  "mega-mendung": { scenes: {
    // Awan mega mendung melintas di tepi tipografi, galeri tetap terasa seperti spread majalah.
    0: { background: [accent("mega-mendung", -60, 84, 320, 155, "#3f78b8", "#9fbbe0", 0.35, "parallax")],
      detail: [accent("awan-wadasan", 256, 530, 175, 88, "#3f78b8", "#9fbbe0", 0.67)] },
    1: { detail: [accent("mega-mendung", 238, 470, 178, 90, "#3f78b8", "#9fbbe0", 0.65)] },
    5: { background: [accent("mega-mendung", -70, 304, 250, 125, "#3f78b8", "#9fbbe0", 0.2, "parallax")] },
  } },
  "zamrud-lentera": { scenes: {
    // Geometri islami dan lengkung, tanpa foto lokasi yang tidak relevan.
    0: { background: [accent("roset-12", 45, 258, 300, 300, "#d6b25e", "#164c40", 0.16, "parallax")],
      detail: [accent("lentera", -4, 72, 62, 132, "#d6b25e", "#ffcf6e", 0.78), accent("lentera", 330, 72, 62, 132, "#d6b25e", "#ffcf6e", 0.78)] },
    1: { detail: [accent("sudut-arabesk", -18, 350, 130, 130, "#d6b25e", "#164c40", 0.75), accent("sudut-arabesk", 278, 350, 130, 130, "#d6b25e", "#164c40", 0.75, "depth", 180)] },
    5: { background: [accent("roset-8", 105, 390, 180, 180, "#d6b25e", "#164c40", 0.15, "parallax")] },
  } },
};

function scene(a: Accent, index: number): El {
  return {
    id: newId(), type: "asset", x: a.x, y: a.y, w: a.w, h: a.h, rot: a.rot ?? 0,
    opacity: a.opacity ?? 1, locked: false,
    anim: { ...DEFAULT_ANIM, in: "fade", dur: 1.2, delay: index * 0.12, scroll: a.motion ?? "depth", amount: a.motion === "parallax" ? 24 : 34 },
    fx: { ...DEFAULT_FX }, props: { asset: a.id, color: a.color, color2: a.color2, flipX: false },
  };
}

export function immersiveExample(doc: Doc, id: string): Doc {
  const direction = DIRECTIONS[id];
  if (!direction) return doc;
  return {
    ...doc,
    pages: doc.pages.map((page, index) => {
      const composition = direction.scenes[index];
      const background = composition?.background?.map(scene) ?? [];
      const detail = composition?.detail?.map(scene) ?? [];
      const els = page.els.map((el) => {
        if (el.type !== "image") return el;
        // Foto milik klien tetap bisa diganti. Efek kedalaman hanya berlaku pada foto, bukan widget/formulir.
        return { ...el, anim: { ...DEFAULT_ANIM, ...el.anim, scroll: "depth" as const, amount: index % 2 ? 32 : 42 } };
      });
      // Dekor berada di belakang teks/foto agar label, tombol, dan formulir tetap terbaca.
      return { ...page, els: [...background, ...detail, ...els] };
    }),
  };
}
