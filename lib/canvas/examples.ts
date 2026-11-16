// Contoh undangan jadi yang selalu tersedia di tab "Desain". Dibuat lengkap (aset, animasi, transisi, pembuka)
// supaya pengguna baru bisa melihat semua fitur bekerja, lalu tinggal mengganti isi dan warnanya.

import { BASE_H, BASE_W, DEFAULT_ANIM, newId, type Anim, type Background, type Doc, type El, type Fx, type ImageMask, type Page, type TextProps, type Theme, type WidgetKind } from "./schema";
import { starterDoc } from "./starter";

type Extra = { anim?: Partial<Anim>; fx?: Partial<Fx>; rot?: number; opacity?: number; flipX?: boolean };
const A = (a?: Partial<Anim>): Anim | undefined => (a ? { ...DEFAULT_ANIM, ...a } : undefined);
const F = (f?: Partial<Fx>): Fx | undefined => (f ? { shadow: 0, shadowColor: "#00000040", blur: 0, blend: "normal", gold: false, ...f } : undefined);
const cx = (w: number) => (BASE_W - w) / 2;

function kit(t: Theme, surface: string) {
  const text = (x: number, y: number, w: number, s: string, p: Partial<TextProps> = {}, e: Extra = {}): El => ({
    id: newId(), type: "text", x, y, w, h: 40, rot: e.rot ?? 0, opacity: e.opacity ?? 1, locked: false, anim: A(e.anim), fx: F(e.fx),
    props: { text: s, font: "body", size: 16, color: t.ink, weight: 400, align: "center", lineHeight: 1.4, letterSpacing: 0, italic: false, upper: false, ...p },
  });
  const asset = (id: string, x: number, y: number, w: number, h: number, c1: string, c2: string, e: Extra = {}): El => ({
    id: newId(), type: "asset", x, y, w, h, rot: e.rot ?? 0, opacity: e.opacity ?? 1, locked: false, anim: A(e.anim), fx: F(e.fx),
    props: { asset: id, color: c1, color2: c2, flipX: e.flipX ?? false },
  });
  const widget = (kind: WidgetKind, x: number, y: number, w: number, h: number, e: Extra = {}): El => ({
    id: newId(), type: "widget", x, y, w, h, rot: 0, opacity: 1, locked: false, anim: A(e.anim), fx: F(e.fx),
    props: { widget: kind, color: t.ink, accent: t.accent, surface, align: "center" },
  });
  const shape = (x: number, y: number, w: number, h: number, stroke: string, e: Extra = {}): El => ({
    id: newId(), type: "shape", x, y, w, h, rot: e.rot ?? 0, opacity: e.opacity ?? 1, locked: false, anim: A(e.anim),
    props: { shape: "rect", fill: "#ffffff00", stroke, strokeWidth: 1, radius: 0 },
  });
  const photo = (src: string, x: number, y: number, w: number, h: number, mask: ImageMask, border: number, borderColor: string, e: Extra = {}): El => ({
    id: newId(), type: "image", x, y, w, h, rot: e.rot ?? 0, opacity: e.opacity ?? 1, locked: false, anim: A(e.anim), fx: F(e.fx ?? { shadow: 18, shadowColor: "#00000070" }),
    props: { src, mask, radius: 20, posX: 50, posY: 40, zoom: 1, border, borderColor },
  });
  const page = (els: El[], bg: Background, transition: Page["transition"] = "none", h = BASE_H): Page => ({ id: newId(), h, bg, els, transition });
  return { text, asset, widget, shape, photo, page };
}

/** Keraton Emas: Jawa klasik, hijau tua dan emas, pembuka gunungan terbelah. */
export function keratonEmas(): Doc {
  const theme: Theme = {
    display: "Cinzel", body: "Mulish", script: "Pinyon Script",
    ink: "#f5ecd7", muted: "#cfc3a5", accent: "#c9a24a", bg: "#14302b", surface: "#1d3d37", btn: "#c9a24a", onBtn: "#14302b",
  };
  const gold = "#c9a24a", deep = "#14302b", cream = "#f5ecd7", jasmine = "#fbf7ee", leaf = "#5f7d5a";
  const { text, asset, widget, shape, photo, page } = kit(theme, "#1d3d37e6");
  const batik: Background = { kind: "pattern", color: deep, pattern: "kawung", patternColor: gold, scale: 0.9, opacity: 0.1 };
  const parang: Background = { kind: "pattern", color: "#102722", pattern: "parang", patternColor: gold, scale: 1, opacity: 0.08 };
  const glow: Background = { kind: "gradient", color: "#1b3d36", color2: "#0e221e", angle: 180 };
  const goldText: Partial<Fx> = { gold: true };

  return {
    v: 1,
    theme,
    opening: { preset: "gunungan", color: deep, color2: gold, ink: cream, asset: "", title: "{pria} & {wanita}", button: "Buka Undangan", photo: true },
    pages: [
      // 1. Sampul
      page([
        asset("bingkai-ukir", 20, 26, 350, 792, gold, leaf, { anim: { in: "fade", dur: 1.6 } }),
        asset("gunungan", cx(118), 74, 118, 165, gold, "#2c5a50", { anim: { in: "bloom", dur: 1.4, loop: "float", speed: 0.6 }, fx: { shadow: 10, shadowColor: "#00000066" } }),
        text(cx(300), 268, 300, "The Wedding of", { size: 13, upper: true, letterSpacing: 30, color: theme.muted }, { anim: { in: "letters", delay: 0.4 } }),
        text(cx(340), 304, 340, "{pria}", { font: "script", size: 64, lineHeight: 1.05, color: gold }, { anim: { in: "blur", dur: 1.3, delay: 0.7 }, fx: goldText }),
        text(cx(80), 384, 80, "&", { font: "display", size: 30, color: cream }, { anim: { in: "zoom", delay: 1 } }),
        text(cx(340), 420, 340, "{wanita}", { font: "script", size: 64, lineHeight: 1.05, color: gold }, { anim: { in: "blur", dur: 1.3, delay: 1.2 }, fx: goldText }),
        asset("pemisah-jawa", cx(240), 520, 240, 38, gold, leaf, { anim: { in: "wipe", dur: 1.2, delay: 1.5 } }),
        text(cx(320), 572, 320, "{hari}, {tanggal}", { font: "display", size: 18, letterSpacing: 8, color: cream }, { anim: { in: "rise", delay: 1.7 } }),
        asset("ronce-melati", -20, 0, 180, 72, jasmine, leaf, { rot: 90, anim: { in: "drop", dur: 1.4, loop: "swing", speed: 0.6 } }),
        asset("ronce-melati", 230, 0, 180, 72, jasmine, leaf, { rot: 90, flipX: true, anim: { in: "drop", dur: 1.4, delay: 0.2, loop: "swing", speed: 0.5 } }),
        widget("guest", cx(280), 640, 280, 110, { anim: { in: "rise", delay: 2 } }),
      ], batik),

      // 1b. Foto sampul dalam gapura lengkung
      page([
        photo("{sampul}", cx(256), 124, 256, 392, "arch", 0, gold, { anim: { in: "wipe", dur: 1.6, scroll: "parallax", amount: 16 } }),
        asset("lengkung-islami", cx(326), 62, 326, 435, gold, "#2c5a50", { anim: { in: "fade", dur: 1.4, delay: 0.3 } }),
        asset("bunga-mendatar", cx(320), 470, 320, 93, "#e9c46a", leaf, { anim: { in: "rise", delay: 0.6, loop: "sway", speed: 0.4 } }),
        text(cx(330), 590, 330, "Dua hati, satu tujuan", { font: "script", size: 42, color: gold }, { anim: { in: "blur", delay: 0.8 }, fx: goldText }),
        text(cx(320), 664, 320, "Dengan penuh syukur kami mengundang Anda menjadi saksi hari bahagia kami.", { size: 14, lineHeight: 1.7, color: theme.muted }, { anim: { in: "rise", delay: 1 } }),
        asset("bintang-gugus", 300, 40, 70, 56, gold, deep, { anim: { in: "fade", loop: "twinkle", speed: 0.5 } }),
      ], glow, "rise"),

      // 2. Ayat
      page([
        asset("mandala-kawung", cx(340), 120, 340, 340, gold, "#2c5a50", { opacity: 0.22, anim: { in: "fade", dur: 2, loop: "spin", speed: 0.5 } }),
        asset("bintang-delapan", cx(64), 90, 64, 64, gold, deep, { anim: { in: "zoom", loop: "twinkle", speed: 0.6 } }),
        text(cx(330), 200, 330, "“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, agar kamu merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.”", { font: "display", size: 19, lineHeight: 1.7, italic: true, color: cream }, { anim: { in: "fade", dur: 1.6, delay: 0.3 } }),
        text(cx(300), 470, 300, "QS. Ar-Rum : 21", { size: 13, upper: true, letterSpacing: 26, color: gold }, { anim: { in: "rise", delay: 0.9 } }),
        asset("pemisah-daun", cx(260), 540, 260, 43, gold, leaf, { anim: { in: "wipe", delay: 1.1 } }),
        text(cx(320), 610, 320, "Atas berkat rahmat Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami dan memohon doa restu Bapak/Ibu/Saudara/i.", { size: 14, lineHeight: 1.7, color: theme.muted }, { anim: { in: "rise", delay: 1.3 } }),
      ], glow, "fade"),

      // 3. Mempelai: foto bulat berbingkai mutiara, nama dan orang tua
      page([
        text(cx(320), 44, 320, "Mempelai", { font: "display", size: 24, letterSpacing: 20, upper: true, color: gold }, { anim: { in: "letters" }, fx: goldText }),
        photo("{foto_pria}", cx(160), 104, 160, 160, "circle", 3, gold, { anim: { in: "zoom", dur: 1.2 } }),
        asset("bingkai-mutiara", cx(196), 86, 196, 196, gold, leaf, { anim: { in: "fade", delay: 0.2, loop: "spin", speed: 0.15 } }),
        text(cx(340), 292, 340, "{pria}", { font: "script", size: 42, color: cream }, { anim: { in: "blur", delay: 0.3 } }),
        text(cx(300), 352, 300, "Putra dari {ortu_pria}", { size: 13, lineHeight: 1.6, color: theme.muted }, { anim: { in: "rise", delay: 0.4 } }),
        asset("cincin", cx(92), 400, 92, 64, gold, cream, { anim: { in: "zoom", delay: 0.5, loop: "pulse", speed: 0.6 }, fx: { shadow: 12, shadowColor: "#c9a24a55" } }),
        photo("{foto_wanita}", cx(160), 486, 160, 160, "circle", 3, gold, { anim: { in: "zoom", dur: 1.2, delay: 0.5 } }),
        asset("bingkai-mutiara", cx(196), 468, 196, 196, gold, leaf, { anim: { in: "fade", delay: 0.6, loop: "spin", speed: 0.15 } }),
        text(cx(340), 674, 340, "{wanita}", { font: "script", size: 42, color: cream }, { anim: { in: "blur", delay: 0.7 } }),
        text(cx(300), 734, 300, "Putri dari {ortu_wanita}", { size: 13, lineHeight: 1.6, color: theme.muted }, { anim: { in: "rise", delay: 0.8 } }),
        asset("sulur-jawa", -60, 790, 230, 92, gold, leaf, { opacity: 0.7, anim: { in: "left", delay: 1 } }),
        asset("sulur-jawa", 220, 790, 230, 92, gold, leaf, { opacity: 0.7, flipX: true, anim: { in: "right", delay: 1 } }),
      ], batik, "rise", 900),

      // 4. Hitung mundur dan acara
      page([
        asset("candi-bentar", cx(260), 40, 260, 225, gold, "#2c5a50", { opacity: 0.9, anim: { in: "rise", dur: 1.2 }, fx: { shadow: 8 } }),
        text(cx(320), 268, 320, "Menuju Hari Bahagia", { font: "script", size: 40, color: gold }, { anim: { in: "blur", delay: 0.3 } }),
        widget("countdown", cx(340), 340, 340, 110, { anim: { in: "zoom", delay: 0.5 } }),
        widget("event", cx(340), 476, 340, 310, { anim: { in: "rise", delay: 0.7 } }),
      ], parang, "stack"),

      // 5. Lokasi
      page([
        text(cx(320), 60, 320, "Lokasi Acara", { font: "display", size: 26, letterSpacing: 16, upper: true, color: gold }, { anim: { in: "letters" }, fx: goldText }),
        asset("pemisah-jawa", cx(220), 112, 220, 34, gold, leaf, { anim: { in: "wipe", delay: 0.3 } }),
        text(cx(320), 160, 320, "{lokasi}\n{alamat}", { size: 15, lineHeight: 1.6, color: cream }, { anim: { in: "rise", delay: 0.4 } }),
        widget("map", cx(340), 270, 340, 330, { anim: { in: "zoom", delay: 0.5 }, fx: { shadow: 16, shadowColor: "#00000080" } }),
        asset("payung", 20, 640, 90, 135, gold, "#8a2b2b", { anim: { in: "left", delay: 0.6, loop: "sway", speed: 0.5 } }),
        asset("payung", 280, 640, 90, 135, gold, "#8a2b2b", { flipX: true, anim: { in: "right", delay: 0.6, loop: "sway", speed: 0.45 } }),
        text(cx(170), 690, 170, "Merupakan suatu kehormatan atas kehadiran Anda", { size: 13, lineHeight: 1.6, italic: true, color: theme.muted }, { anim: { in: "fade", delay: 0.9 } }),
      ], glow, "curtain"),

      // 5b. Galeri kolase dengan parallax berlapis
      page([
        text(cx(320), 44, 320, "Galeri Kenangan", { font: "script", size: 44, color: gold }, { anim: { in: "blur" }, fx: goldText }),
        asset("mega-mendung", 210, 110, 190, 95, gold, "#2c5a50", { opacity: 0.35, anim: { in: "right", scroll: "parallax", amount: 40 } }),
        photo("{galeri1}", 22, 128, 206, 300, "arch", 3, gold, { anim: { in: "wipe", dur: 1.4, scroll: "parallax", amount: 18 } }),
        photo("{galeri2}", 240, 150, 128, 168, "rounded", 3, gold, { anim: { in: "zoom", delay: 0.2, scroll: "parallax", amount: 34 } }),
        photo("{galeri3}", 240, 334, 128, 128, "circle", 3, gold, { anim: { in: "zoom", delay: 0.35 } }),
        photo("{galeri4}", 22, 448, 160, 214, "rounded", 3, gold, { anim: { in: "left", delay: 0.2, scroll: "parallax", amount: 24 } }),
        photo("{galeri5}", 196, 482, 172, 240, "arch", 3, gold, { anim: { in: "right", delay: 0.3, scroll: "parallax", amount: 12 } }),
        asset("mega-mendung", -20, 700, 190, 95, gold, "#2c5a50", { opacity: 0.35, flipX: true, anim: { in: "left", scroll: "parallax", amount: 40 } }),
      ], parang, "zoom"),

      // 6. RSVP
      page([
        text(cx(320), 50, 320, "Konfirmasi Kehadiran", { font: "display", size: 24, letterSpacing: 10, upper: true, color: gold }, { anim: { in: "letters" } }),
        text(cx(300), 104, 300, "Mohon kabari kami kehadiran Bapak/Ibu/Saudara/i.", { size: 14, lineHeight: 1.6, color: theme.muted }, { anim: { in: "rise", delay: 0.3 } }),
        shape(16, 170, 358, 640, gold, { opacity: 0.5, anim: { in: "fade", dur: 1.5 } }),
        widget("rsvp", 28, 182, 334, 616, { anim: { in: "rise", delay: 0.4 } }),
      ], batik, "zoom"),

      // 7. Ucapan dan amplop
      page([
        text(cx(320), 50, 320, "Doa & Ucapan", { font: "script", size: 46, color: gold }, { anim: { in: "blur" } }),
        widget("wishes", cx(350), 130, 350, 470, { anim: { in: "rise", delay: 0.3 } }),
        text(cx(320), 620, 320, "Tanda Kasih", { font: "display", size: 20, letterSpacing: 14, upper: true, color: gold }, { anim: { in: "rise" } }),
        widget("gift", cx(340), 664, 340, 280, { anim: { in: "rise", delay: 0.3 } }),
      ], glow, "fade", 980),

      // 8. Penutup
      page([
        asset("kelopak-jatuh", 0, 0, 390, 390, "#e9c46a", gold, { opacity: 0.6, anim: { in: "fade", dur: 2, loop: "float", speed: 0.4 } }),
        asset("gunungan", cx(150), 120, 150, 210, gold, "#2c5a50", { anim: { in: "bloom", dur: 1.6, loop: "shimmer", speed: 0.6 } }),
        text(cx(330), 370, 330, "Matur Nuwun", { font: "script", size: 56, color: gold }, { anim: { in: "blur", delay: 0.4 }, fx: goldText }),
        text(cx(320), 460, 320, "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.", { size: 14, lineHeight: 1.7, color: theme.muted }, { anim: { in: "rise", delay: 0.7 } }),
        asset("pemisah-jawa", cx(240), 590, 240, 38, gold, leaf, { anim: { in: "wipe", delay: 1 } }),
        text(cx(330), 650, 330, "{pria} & {wanita}", { font: "display", size: 24, letterSpacing: 6, color: cream }, { anim: { in: "letters", delay: 1.1 } }),
        asset("tumpal", 0, 790, 390, 54, gold, leaf, { anim: { in: "rise", delay: 1.3 } }),
        widget("music", 330, 20, 44, 44, { anim: { in: "zoom", delay: 1 } }),
      ], batik, "rise"),
    ],
  };
}

export const EXAMPLES: { id: string; name: string; note: string; build: () => Doc }[] = [
  { id: "keraton-emas", name: "Keraton Emas", note: "Jawa klasik, hijau tua & emas, pembuka gunungan. Contoh lengkap semua fitur.", build: keratonEmas },
  { id: "sederhana-krem", name: "Krem Bunga", note: "Krem lembut dengan bunga mawar, pembuka gerbang.", build: () => starterDoc() },
];
