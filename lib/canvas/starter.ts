// Desain awal "Mulai cepat": undangan lengkap dan rapi yang langsung bisa disunting,
// supaya pengguna tidak pernah mulai dari halaman kosong.

import { dress, kremDress } from "./dress";
import { BASE_H, BASE_W, DEFAULT_ANIM, DEFAULT_OPENING, DEFAULT_THEME, newId, type Anim, type ImageMask, type Doc, type El, type Page, type TextProps, type Theme, type WidgetKind } from "./schema";

const text = (x: number, y: number, w: number, h: number, t: string, p: Partial<TextProps> = {}): El => ({
  id: newId(), type: "text", x, y, w, h, rot: 0, opacity: 1, locked: false,
  props: { text: t, font: "body", size: 16, color: DEFAULT_THEME.ink, weight: 400, align: "center", lineHeight: 1.35, letterSpacing: 0, italic: false, upper: false, ...p },
});
const asset = (id: string, x: number, y: number, w: number, h: number, color: string, color2: string, extra: Partial<El> = {}): El =>
  ({ id: newId(), type: "asset", x, y, w, h, rot: 0, opacity: 1, locked: false, props: { asset: id, color, color2, flipX: false }, ...extra }) as El;
const widget = (kind: WidgetKind, x: number, y: number, w: number, h: number, t: Theme): El => ({
  id: newId(), type: "widget", x, y, w, h, rot: 0, opacity: 1, locked: false, props: { widget: kind, color: t.ink, accent: t.accent, surface: "#ffffffcc", align: "center" },
});
const page = (els: El[], bg: Page["bg"], h = BASE_H): Page => ({ id: newId(), h, bg, els });
const photo = (src: string, x: number, y: number, w: number, h: number, mask: ImageMask, border = 0, extra: Partial<El> = {}): El =>
  ({ id: newId(), type: "image", x, y, w, h, rot: 0, opacity: 1, locked: false, props: { src, mask, radius: 22, posX: 50, posY: 40, zoom: 1, border, borderColor: "#ffffff" }, fx: { shadow: 14, shadowColor: "#3a2a2240", blur: 0, blend: "normal", gold: false }, ...extra }) as El;

export function starterDoc(theme: Theme = DEFAULT_THEME): Doc {
  const t = theme;
  const gold = t.accent, rose = "#d99aa3", leaf = "#7d8f6a";
  const cream: Page["bg"] = { kind: "gradient", color: "#fbf7f1", color2: "#f3e7d8", angle: 180 };
  const soft: Page["bg"] = { kind: "pattern", color: "#fbf7f1", pattern: "truntum", patternColor: gold, scale: 1, opacity: 0.16 };
  const cx = (w: number) => (BASE_W - w) / 2;

  const doc: Doc = {
    v: 1,
    theme: t,
    opening: { ...DEFAULT_OPENING, color: t.ink, color2: gold, ink: t.bg, asset: "monogram" },
    pages: [
      page([
        asset("bingkai-ukir", 18, 30, 354, 784, gold, leaf),
        asset("buket-sudut", -6, -6, 190, 190, rose, leaf),
        { ...asset("buket-sudut", 206, 660, 190, 190, rose, leaf), rot: 180 },
        text(cx(300), 210, 300, 30, "The Wedding of", { size: 15, upper: true, letterSpacing: 24, color: t.muted }),
        text(cx(330), 262, 330, 90, "{pria}", { font: "script", size: 62, color: t.ink, lineHeight: 1.1 }),
        text(cx(80), 352, 80, 44, "&", { font: "display", size: 36, color: gold }),
        text(cx(330), 396, 330, 90, "{wanita}", { font: "script", size: 62, color: t.ink, lineHeight: 1.1 }),
        asset("pemisah-sulur", cx(220), 506, 220, 41, gold, leaf),
        text(cx(300), 560, 300, 30, "{hari}, {tanggal}", { font: "display", size: 20, color: t.ink }),
        widget("guest", cx(280), 620, 280, 96, t),
      ], cream),
      // Foto sampul dalam bingkai lengkung bunga.
      page([
        photo("{sampul}", cx(270), 120, 270, 390, "arch", 6),
        asset("bingkai-lengkung-bunga", cx(330), 82, 330, 462, gold, leaf),
        asset("kupu-kupu", 296, 60, 64, 52, rose, gold),
        text(cx(320), 576, 320, 60, "Bersama, selamanya", { font: "script", size: 44, color: gold }),
        text(cx(300), 650, 300, 30, "{hari}, {tanggal}", { font: "display", size: 19, letterSpacing: 6, color: t.muted }),
        asset("pemisah-mawar", cx(220), 710, 220, 30, gold, rose),
      ], soft),
      page([
        asset("karangan-bulat", cx(150), 90, 150, 150, rose, leaf),
        text(cx(320), 280, 320, 220, "“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya.”", { font: "display", size: 21, italic: true, lineHeight: 1.45 }),
        text(cx(300), 512, 300, 26, "QS. Ar-Rum: 21", { size: 14, upper: true, letterSpacing: 18, color: gold }),
        asset("pemisah-daun", cx(240), 580, 240, 40, gold, leaf),
        text(cx(320), 640, 320, 120, "Dengan memohon rahmat Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami.", { size: 15, color: t.muted, lineHeight: 1.6 }),
      ], soft),
      // Mempelai dengan foto bulat berbingkai mutiara.
      page([
        photo("{foto_pria}", cx(170), 70, 170, 170, "circle", 4),
        asset("bingkai-mutiara", cx(204), 53, 204, 204, gold, leaf),
        text(cx(330), 270, 330, 60, "{pria}", { font: "script", size: 44, color: t.ink }),
        text(cx(300), 334, 300, 50, "Putra dari {ortu_pria}", { size: 14, color: t.muted, lineHeight: 1.5 }),
        asset("cincin", cx(96), 398, 96, 67, gold, rose),
        photo("{foto_wanita}", cx(170), 480, 170, 170, "circle", 4),
        asset("bingkai-mutiara", cx(204), 463, 204, 204, gold, leaf),
        text(cx(330), 680, 330, 60, "{wanita}", { font: "script", size: 44, color: t.ink }),
        text(cx(300), 744, 300, 50, "Putri dari {ortu_wanita}", { size: 14, color: t.muted, lineHeight: 1.5 }),
      ], cream),
      page([
        text(cx(320), 70, 320, 60, "Hari Bahagia", { font: "script", size: 50, color: gold }),
        widget("countdown", cx(340), 150, 340, 104, t),
        widget("event", cx(340), 280, 340, 280, t),
        widget("map", cx(340), 580, 340, 230, t),
      ], cream),
      page([
        text(cx(320), 60, 320, 60, "Konfirmasi Kehadiran", { font: "display", size: 30 }),
        text(cx(300), 120, 300, 50, "Mohon konfirmasi kehadiran Anda melalui formulir berikut.", { size: 14, color: t.muted, lineHeight: 1.5 }),
        widget("rsvp", cx(350), 190, 350, 610, t),
      ], soft),
      page([
        text(cx(320), 60, 320, 60, "Ucapan & Doa", { font: "display", size: 30 }),
        widget("wishes", cx(350), 140, 350, 660, t),
      ], cream),
      // Galeri kolase.
      page([
        text(cx(320), 54, 320, 60, "Kenangan Kami", { font: "script", size: 46, color: gold }),
        photo("{galeri1}", 24, 140, 200, 290, "arch", 5),
        photo("{galeri2}", 236, 160, 130, 170, "rounded", 5),
        photo("{galeri3}", 236, 346, 130, 130, "circle", 5),
        photo("{galeri4}", 24, 452, 160, 210, "rounded", 5),
        photo("{galeri5}", 196, 494, 170, 230, "arch", 5),
        asset("sudut-mawar", -20, 690, 170, 170, rose, leaf),
      ], soft),
      page([
        text(cx(320), 60, 320, 60, "Tanda Kasih", { font: "display", size: 30 }),
        text(cx(310), 120, 310, 70, "Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, dapat melalui:", { size: 14, color: t.muted, lineHeight: 1.5 }),
        widget("gift", cx(340), 210, 340, 260, t),
        asset("karangan-setengah", cx(260), 520, 260, 139, rose, leaf),
        text(cx(320), 680, 320, 50, "Terima kasih", { font: "script", size: 44, color: gold }),
        text(cx(320), 740, 320, 30, "{pria} & {wanita}", { font: "display", size: 20 }),
      ], cream),
    ],
  };
  return dress(withMotion(doc), kremDress(rose, leaf, gold));
}

/** Gerak bawaan yang anggun: teks naik bergantian, bunga mekar lalu bergoyang, widget muncul pelan. */
function withMotion(doc: Doc): Doc {
  const anim = (p: Partial<Anim>): Anim => ({ ...DEFAULT_ANIM, ...p });
  return {
    ...doc,
    pages: doc.pages.map((page, pi) => ({
      ...page,
      transition: (["none", "fade", "rise", "zoom", "stack", "curtain", "rise", "fade", "zoom", "stack"] as const)[pi] ?? "fade",
      els: page.els.map((el, i) => {
        const delay = Math.min(1.6, i * 0.18);
        if (el.type === "text") return { ...el, anim: anim({ in: el.props.font === "script" ? "blur" : "rise", dur: 1.1, delay }) };
        if (el.type === "asset" && /buket|karangan/.test(el.props.asset)) return { ...el, anim: anim({ in: "bloom", dur: 1.4, delay, loop: "sway", speed: 0.7 }) };
        if (el.type === "asset") return { ...el, anim: anim({ in: el.props.asset.startsWith("pemisah") ? "wipe" : "fade", dur: 1.2, delay }) };
        if (el.type === "image") return { ...el, anim: anim({ in: el.props.mask === "arch" ? "wipe" : "zoom", dur: 1.3, delay, scroll: el.props.mask === "arch" ? "parallax" : "none", amount: 14 }) };
        return { ...el, anim: anim({ in: "rise", dur: 1, delay }) };
      }),
    })),
  };
}
