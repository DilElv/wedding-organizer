// Model dokumen Javiera Studio: undangan sebagai tumpukan halaman berukuran HP,
// tiap halaman berisi elemen yang diposisikan bebas (x, y, lebar, tinggi, rotasi) seperti di Canva.
// Dipakai bersama oleh editor (client), renderer publik, dan server. Tanpa impor server-only.

/** Lebar dasar halaman dalam satuan desain. Semua koordinat memakai satuan ini, lalu diskalakan ke layar. */
import { parentDescription } from "../invitation-text";
import type { MapsVenue } from "../maps";

export const BASE_W = 390;
/** Tinggi satu layar HP dalam satuan desain. Halaman bisa dibuat lebih panjang dengan kelipatan bebas. */
export const BASE_H = 844;

export type FontRole = "display" | "body" | "script";

export type TextEffects = {
  outline: { enabled: boolean; width: number; color: string };
  shadow: { mode: "none" | "drop" | "glow"; color: string; blur: number; distance: number; angle: number };
  background: { enabled: boolean; color: string; opacity: number; radius: number; padding: number };
};
export const DEFAULT_TEXT_EFFECTS: TextEffects = {
  outline: { enabled: false, width: 1, color: "#ffffff" },
  shadow: { mode: "none", color: "#00000080", blur: 6, distance: 3, angle: 90 },
  background: { enabled: false, color: "#ffffff", opacity: 0.8, radius: 16, padding: 8 },
};

export type TextProps = {
  text: string;
  /** Peran font tema, atau nama keluarga font tertentu. */
  font: FontRole | string;
  size: number;
  color: string;
  weight: number;
  align: "left" | "center" | "right";
  lineHeight: number;
  letterSpacing: number;
  italic: boolean;
  upper: boolean;
  effects?: TextEffects;
  /** Tinggi baris persis seperti sumbernya (tanpa batas minimum keterbacaan). */
  exact?: boolean;
};

export type AssetProps = { asset: string; color: string; color2: string; flipX: boolean };

export type ImageMask = "none" | "rounded" | "circle" | "arch" | "oval" | "heart" | "frame";
/** Bingkai dekoratif yang menyatu dengan foto, bukan elemen terpisah. */
export type FrameStyle = "none" | "klasik" | "lengkung" | "ukir" | "floral" | "renda" | "polaroid" | "mawar" | "hati" | "oval" | "deco" | "daun" | "bulat" | "film";
/** Bingkai foto siap pakai: aset ornamen yang menutup tepi foto, bentuk potongan foto, dan ukuran awal. */
export const PHOTO_FRAMES: { style: Exclude<FrameStyle, "none">; label: string; asset: string; mask: ImageMask; w: number; h: number }[] = [
  { style: "polaroid", label: "Polaroid", asset: "bingkai-polaroid", mask: "none", w: 220, h: 264 },
  { style: "mawar", label: "Mawar", asset: "bingkai-mawar", mask: "none", w: 230, h: 291 },
  { style: "lengkung", label: "Lengkung", asset: "bingkai-lengkung", mask: "arch", w: 230, h: 320 },
  { style: "oval", label: "Oval emas", asset: "bingkai-oval-emas", mask: "oval", w: 220, h: 283 },
  { style: "hati", label: "Hati", asset: "bingkai-hati", mask: "heart", w: 240, h: 224 },
  { style: "daun", label: "Lingkar daun", asset: "bingkai-daun", mask: "circle", w: 240, h: 240 },
  { style: "bulat", label: "Bulat emas", asset: "bingkai-bulat", mask: "circle", w: 220, h: 220 },
  { style: "deco", label: "Art deco", asset: "bingkai-deco", mask: "none", w: 230, h: 291 },
  { style: "klasik", label: "Klasik", asset: "bingkai-ganda", mask: "none", w: 230, h: 300 },
  { style: "ukir", label: "Ukir", asset: "bingkai-ukir", mask: "none", w: 230, h: 300 },
  { style: "floral", label: "Floral", asset: "bingkai-bunga", mask: "none", w: 230, h: 322 },
  { style: "renda", label: "Renda", asset: "bingkai-renda", mask: "none", w: 230, h: 300 },
  { style: "film", label: "Film", asset: "bingkai-film", mask: "none", w: 220, h: 279 },
];
export type ImageProps = { src: string; mask: ImageMask; frameStyle: FrameStyle; radius: number; posX: number; posY: number; zoom: number; border: number; borderColor: string; /** Topeng gambar khusus (mis. cermin rokoko template), menggantikan `mask`. */ maskSrc?: string };

export type ShapeProps = { shape: "rect" | "circle" | "line"; fill: string; stroke: string; strokeWidth: number; radius: number };

export type WidgetKind = "countdown" | "event" | "map" | "rsvp" | "wishes" | "gift" | "gallery" | "music" | "guest";
export type WidgetProps = { widget: WidgetKind; color: string; accent: string; surface: string; align: "left" | "center"; /** Peta tanpa tombol bawaan (salinan template punya tombolnya sendiri). */ bare?: true; variant?: "everlasting" };

export type CanvasAction =
  | { kind: "open" | "photo" }
  | { kind: "link"; href: string; newTab?: true }
  | { kind: "maps"; venue: MapsVenue; hit?: { x: number; y: number; w: number; h: number } };

// ---------- Gerak dan efek ----------
export const ANIM_IN = ["none", "fade", "rise", "drop", "left", "right", "zoom", "blur", "wipe", "bloom", "letters", "flip"] as const;
export const ANIM_LOOP = ["none", "float", "sway", "pulse", "spin", "shimmer", "twinkle", "swing"] as const;
export const ANIM_SCROLL = ["none", "parallax", "fade", "scale", "rotate", "slide", "depth", "unfold"] as const;
export const BLENDS = ["normal", "multiply", "screen", "overlay", "soft-light"] as const;
export const TRANSITIONS = ["none", "fade", "rise", "zoom", "curtain", "stack"] as const;
export const OPENINGS = ["none", "gerbang", "tirai", "amplop", "gunungan", "bunga", "kelopak", "anyaman"] as const;
export type AnimIn = (typeof ANIM_IN)[number];
export type AnimLoop = (typeof ANIM_LOOP)[number];
export type AnimScroll = (typeof ANIM_SCROLL)[number];
export type Anim = { in: AnimIn; dur: number; delay: number; loop: AnimLoop; speed: number; scroll: AnimScroll; amount: number };
export type Fx = { shadow: number; shadowColor: string; blur: number; blend: (typeof BLENDS)[number]; gold: boolean };
export type Transition = (typeof TRANSITIONS)[number];
export type Opening = { preset: (typeof OPENINGS)[number]; color: string; color2: string; ink: string; asset: string; title: string; button: string; photo: boolean };
export const DEFAULT_ANIM: Anim = { in: "none", dur: 0.9, delay: 0, loop: "none", speed: 1, scroll: "none", amount: 40 };
export const DEFAULT_FX: Fx = { shadow: 0, shadowColor: "#00000040", blur: 0, blend: "normal", gold: false };
export const DEFAULT_OPENING: Opening = { preset: "gerbang", color: "#3a2a22", color2: "#c9a24a", ink: "#fbf7f1", asset: "gunungan", title: "{pria} & {wanita}", button: "Buka Undangan", photo: false };

type Base = { id: string; x: number; y: number; w: number; h: number; rot: number; opacity: number; locked: boolean; anim?: Anim; fx?: Fx; action?: CanvasAction };
export type TextEl = Base & { type: "text"; props: TextProps };
export type AssetEl = Base & { type: "asset"; props: AssetProps };
export type ImageEl = Base & { type: "image"; props: ImageProps };
export type ShapeEl = Base & { type: "shape"; props: ShapeProps };
export type WidgetEl = Base & { type: "widget"; props: WidgetProps };
export type El = TextEl | AssetEl | ImageEl | ShapeEl | WidgetEl;
export type ElType = El["type"];

export type Background =
  | { kind: "color"; color: string }
  | { kind: "gradient"; color: string; color2: string; angle: number }
  | { kind: "pattern"; color: string; pattern: string; patternColor: string; scale: number; opacity: number }
  | { kind: "image"; color: string; image: string; overlay: number; overlayColor: string };

// Legacy pages keep their type-based stacking until the first explicit layer edit.
// With layerOrder="manual", els is the single source of truth: back to front.
export type Page = { id: string; h: number; bg: Background; els: El[]; transition?: Transition; layerOrder?: "manual"; /** Posisi persis (hasil salin template): tanpa reflow otomatis. */ fixed?: true; anchors?: string[] };

export type Theme = {
  display: string; body: string; script: string;
  ink: string; muted: string; accent: string; bg: string; surface: string; btn: string; onBtn: string;
};

export type Doc = { v: 1; theme: Theme; pages: Page[]; opening?: Opening; pageOrder?: "manual"; /** Berkas font milik template (@font-face lokal) yang dipakai teks salinan. */ fonts?: { family: string; src: string }[]; /** Template Auto-Flex asal dokumen; dipakai agar kanvas selalu mengikuti template terpilih. */ source?: string };

export const DEFAULT_THEME: Theme = {
  display: "Cormorant Garamond", body: "Mulish", script: "Pinyon Script",
  ink: "#3a2a22", muted: "#7a6a5e", accent: "#b08a4a", bg: "#fbf7f1", surface: "#ffffff", btn: "#3a2a22", onBtn: "#fbf7f1",
};

// ---------- Sanitasi ----------
// Dokumen datang dari klien, jadi setiap nilai dibatasi: angka dijepit, warna wajib hex, URL hanya unggahan sendiri atau https.

const HEX = /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/;
const LIMIT = { pages: 24, els: 320, text: 2000 };

const num = (v: unknown, min: number, max: number, d: number) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n * 100) / 100)) : d;
};
const hex = (v: unknown, d: string) => (typeof v === "string" && HEX.test(v) ? v : d);
const str = (v: unknown, max: number, d = "") => (typeof v === "string" ? v.slice(0, max) : d);
const bool = (v: unknown) => v === true;
const oneOf = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);
const id = (v: unknown) => (typeof v === "string" && /^[a-zA-Z0-9_-]{1,40}$/.test(v) ? v : newId());
/** Hanya berkas unggahan situs ini atau https. Menolak javascript:, data:, dan lainnya. */
export const safeUrl = (v: unknown) => (typeof v === "string" && (PHOTO_TOKEN.test(v) || (/^(\/uploads\/[\w./-]+|\/auto-flex\/[\w./-]+|https:\/\/[^\s"'<>]+)$/.test(v) && !v.includes(".."))) ? v : "");

/** Foto otomatis: diisi dari data acara (sampul, foto mempelai, galeri) saat ditampilkan. */
export const PHOTO_TOKEN = /^\{(foto|sampul|foto_pria|foto_wanita|galeri[1-9])\}$/;
export const PHOTO_SLOTS: { token: string; label: string }[] = [
  { token: "{foto}", label: "Pilih foto" }, { token: "{sampul}", label: "Foto sampul" }, { token: "{foto_pria}", label: "Foto mempelai pria" }, { token: "{foto_wanita}", label: "Foto mempelai wanita" },
  ...Array.from({ length: 6 }, (_, i) => ({ token: `{galeri${i + 1}}`, label: `Galeri ${i + 1}` })),
];
export function resolvePhoto(src: string, photos: { cover?: string | null; groom?: string | null; bride?: string | null; gallery: string[] }): string | null {
  const m = PHOTO_TOKEN.exec(src);
  if (!m) return src;
  const k = m[1];
  if (k === "foto") return null;
  if (k === "sampul") return photos.cover || null;
  if (k === "foto_pria") return photos.groom || null;
  if (k === "foto_wanita") return photos.bride || null;
  return photos.gallery[Number(k.slice(6)) - 1] || null;
}
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

export function newId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

const FONT_NAME = /^[A-Za-z0-9 ]{2,40}$/;
const font = (v: unknown, d: string) => (typeof v === "string" && FONT_NAME.test(v) ? v : d);
const WIDGETS: WidgetKind[] = ["countdown", "event", "map", "rsvp", "wishes", "gift", "gallery", "music", "guest"];
const MASKS: ImageMask[] = ["none", "rounded", "circle", "arch", "oval", "heart", "frame"];
const FRAME_STYLES: FrameStyle[] = ["none", ...PHOTO_FRAMES.map((f) => f.style)];

function sanitizeAnim(input: unknown): Anim | undefined {
  if (!input) return undefined;
  const a = obj(input);
  return {
    in: oneOf(a.in, ANIM_IN, "none"), dur: num(a.dur, 0.2, 4, 0.9), delay: num(a.delay, 0, 6, 0),
    loop: oneOf(a.loop, ANIM_LOOP, "none"), speed: num(a.speed, 0.25, 4, 1), scroll: oneOf(a.scroll, ANIM_SCROLL, "none"), amount: num(a.amount, 0, 200, 40),
  };
}

function sanitizeFx(input: unknown): Fx | undefined {
  if (!input) return undefined;
  const f = obj(input);
  return { shadow: num(f.shadow, 0, 40, 0), shadowColor: hex(f.shadowColor, "#00000040"), blur: num(f.blur, 0, 20, 0), blend: oneOf(f.blend, BLENDS, "normal"), gold: bool(f.gold) };
}

function sanitizeTextEffects(input: unknown): TextEffects | undefined {
  if (!input) return undefined;
  const e = obj(input), o = obj(e.outline), s = obj(e.shadow), b = obj(e.background);
  const d = DEFAULT_TEXT_EFFECTS;
  return {
    outline: { enabled: bool(o.enabled), width: num(o.width, 0, 12, d.outline.width), color: hex(o.color, d.outline.color) },
    shadow: { mode: oneOf(s.mode, ["none", "drop", "glow"] as const, "none"), color: hex(s.color, d.shadow.color),
      blur: num(s.blur, 0, 40, d.shadow.blur), distance: num(s.distance, 0, 40, d.shadow.distance), angle: num(s.angle, -180, 180, d.shadow.angle) },
    background: { enabled: bool(b.enabled), color: hex(b.color, d.background.color), opacity: num(b.opacity, 0, 1, d.background.opacity),
      radius: num(b.radius, 0, 200, d.background.radius), padding: num(b.padding, 0, 32, d.background.padding) },
  };
}

function sanitizeOpening(input: unknown): Opening | undefined {
  if (!input) return undefined;
  const o = obj(input);
  const asset = str(o.asset, 60);
  return {
    preset: oneOf(o.preset, OPENINGS, "none"), color: hex(o.color, DEFAULT_OPENING.color), color2: hex(o.color2, DEFAULT_OPENING.color2), ink: hex(o.ink, DEFAULT_OPENING.ink),
    asset: /^[a-z0-9-]*$/.test(asset) ? asset : "", title: str(o.title, 120, DEFAULT_OPENING.title), button: str(o.button, 40, DEFAULT_OPENING.button) || DEFAULT_OPENING.button, photo: bool(o.photo),
  };
}

export function sanitizeAction(input: unknown): CanvasAction | undefined {
  const a = obj(input);
  if (a.kind === "open" || a.kind === "photo") return { kind: a.kind };
  if (a.kind === "maps" && (a.venue === "main" || a.venue === "akad" || a.venue === "reception")) {
    const h = obj(a.hit);
    const hit = h.w && h.h ? { x: num(h.x, -BASE_W, BASE_W, 0), y: num(h.y, -200, 200, 0), w: num(h.w, 4, BASE_W, 100), h: num(h.h, 4, 200, 44) } : undefined;
    return { kind: "maps", venue: a.venue, ...(hit ? { hit } : {}) };
  }
  if (a.kind !== "link") return;
  const href = str(a.href, 2048).trim();
  if (!/^(?:#[\w-]{1,64}|\/api\/calendar\/[\w-]+|https:\/\/[^\s"'<>\\]+)$/i.test(href)) return;
  return { kind: "link", href, ...(a.newTab === true && href.startsWith("https://") ? { newTab: true as const } : {}) };
}

function sanitizeEl(input: unknown): El | null {
  const e = obj(input);
  const p = obj(e.props);
  const action = sanitizeAction(e.action);
  const base = {
    id: id(e.id),
    x: num(e.x, -BASE_W, BASE_W * 2, 0), y: num(e.y, -BASE_H, 20000, 0),
    w: num(e.w, 4, BASE_W * 3, 100), h: num(e.h, 1, 20000, 100),
    rot: num(e.rot, -360, 360, 0), opacity: num(e.opacity, 0, 1, 1), locked: bool(e.locked),
    anim: sanitizeAnim(e.anim), fx: sanitizeFx(e.fx), ...(action ? { action } : {}),
  };
  switch (e.type) {
    case "text":
      return { ...base, type: "text", props: {
        text: str(p.text, LIMIT.text, "Teks"), font: p.font === "display" || p.font === "body" || p.font === "script" ? p.font : font(p.font, "body"),
        size: num(p.size, 6, 200, 18), color: hex(p.color, "#3a2a22"), weight: num(p.weight, 100, 900, 400),
        align: oneOf(p.align, ["left", "center", "right"] as const, "center"), lineHeight: num(p.lineHeight, 0.7, 3, 1.3),
        letterSpacing: num(p.letterSpacing, -10, 80, 0), italic: bool(p.italic), upper: bool(p.upper),
        effects: sanitizeTextEffects(p.effects), ...(p.exact === true ? { exact: true } : {}),
      } };
    case "asset": {
      const asset = str(p.asset, 60);
      if (!/^[a-z0-9-]+$/.test(asset)) return null;
      return { ...base, type: "asset", props: { asset, color: hex(p.color, "#b08a4a"), color2: hex(p.color2, "#7d8f6a"), flipX: bool(p.flipX) } };
    }
    case "image": {
      const src = safeUrl(p.src);
      if (!src) return null;
      return { ...base, type: "image", props: {
        src, mask: oneOf(p.mask, MASKS, "none"), frameStyle: oneOf(p.frameStyle, FRAME_STYLES, "none"), radius: num(p.radius, 0, 200, 0), posX: num(p.posX, 0, 100, 50), posY: num(p.posY, 0, 100, 50),
        zoom: num(p.zoom, 1, 4, 1), border: num(p.border, 0, 40, 0), borderColor: hex(p.borderColor, "#ffffff"), ...(safeUrl(p.maskSrc) && !PHOTO_TOKEN.test(String(p.maskSrc)) ? { maskSrc: String(p.maskSrc) } : {}),
      } };
    }
    case "shape":
      return { ...base, type: "shape", props: {
        shape: oneOf(p.shape, ["rect", "circle", "line"] as const, "rect"), fill: hex(p.fill, "#00000000"), stroke: hex(p.stroke, "#b08a4a"),
        strokeWidth: num(p.strokeWidth, 0, 40, 1), radius: num(p.radius, 0, 400, 0),
      } };
    case "widget":
      return { ...base, type: "widget", props: {
        widget: oneOf(p.widget, WIDGETS, "event"), color: hex(p.color, "#3a2a22"), accent: hex(p.accent, "#b08a4a"),
        surface: hex(p.surface, "#ffffffcc"), align: oneOf(p.align, ["left", "center"] as const, "center"), ...(p.bare === true ? { bare: true as const } : {}),
        ...(p.variant === "everlasting" ? { variant: "everlasting" as const } : {}),
      } };
    default:
      return null;
  }
}

function sanitizeBg(input: unknown): Background {
  const b = obj(input);
  const color = hex(b.color, "#fbf7f1");
  if (b.kind === "gradient") return { kind: "gradient", color, color2: hex(b.color2, "#f1e4d3"), angle: num(b.angle, 0, 360, 180) };
  if (b.kind === "pattern") return { kind: "pattern", color, pattern: str(b.pattern, 40, "kawung").replace(/[^a-z0-9-]/g, ""), patternColor: hex(b.patternColor, "#b08a4a"), scale: num(b.scale, 0.3, 4, 1), opacity: num(b.opacity, 0, 1, 0.18) };
  if (b.kind === "image") {
    const image = safeUrl(b.image);
    if (image) return { kind: "image", color, image, overlay: num(b.overlay, 0, 0.95, 0.25), overlayColor: hex(b.overlayColor, "#000000") };
  }
  return { kind: "color", color };
}

export function sanitizeDoc(input: unknown): Doc {
  const d = obj(input);
  const t = obj(d.theme);
  const theme: Theme = {
    display: font(t.display, DEFAULT_THEME.display), body: font(t.body, DEFAULT_THEME.body), script: font(t.script, DEFAULT_THEME.script),
    ink: hex(t.ink, DEFAULT_THEME.ink), muted: hex(t.muted, DEFAULT_THEME.muted), accent: hex(t.accent, DEFAULT_THEME.accent),
    bg: hex(t.bg, DEFAULT_THEME.bg), surface: hex(t.surface, DEFAULT_THEME.surface), btn: hex(t.btn, DEFAULT_THEME.btn), onBtn: hex(t.onBtn, DEFAULT_THEME.onBtn),
  };
  const pages: Page[] = (Array.isArray(d.pages) ? d.pages : []).slice(0, LIMIT.pages).map((raw) => {
    const pg = obj(raw);
    const els = (Array.isArray(pg.els) ? pg.els : []).slice(0, LIMIT.els).map(sanitizeEl).filter((e): e is El => e !== null);
    const anchors = (Array.isArray(pg.anchors) ? pg.anchors : []).filter((a): a is string => typeof a === "string" && /^(af|ev)-[\w-]{1,60}$/.test(a)).slice(0, 12);
    return { id: id(pg.id), h: num(pg.h, 200, BASE_H * 6, BASE_H), bg: sanitizeBg(pg.bg), els, transition: oneOf(pg.transition, TRANSITIONS, "none"),
      ...(pg.layerOrder === "manual" ? { layerOrder: "manual" as const } : {}), ...(pg.fixed === true ? { fixed: true as const } : {}), ...(anchors.length ? { anchors } : {}) };
  });
  if (!pages.length) pages.push({ id: newId(), h: BASE_H, bg: { kind: "color", color: theme.bg }, els: [] });
  // Hanya berkas font dari folder template/unggahan sendiri.
  const fonts = (Array.isArray(d.fonts) ? d.fonts : []).slice(0, 12).map((f) => obj(f))
    .filter((f) => typeof f.family === "string" && FONT_NAME.test(f.family) && typeof f.src === "string" && /^\/(auto-flex|uploads)\/[\w./-]+\.(ttf|otf|woff2?)$/i.test(f.src) && !f.src.includes(".."))
    .map((f) => ({ family: f.family as string, src: f.src as string }));
  return { v: 1, theme, pages, opening: sanitizeOpening(d.opening), ...(d.pageOrder === "manual" ? { pageOrder: "manual" as const } : {}), ...(fonts.length ? { fonts } : {}), ...(typeof d.source === "string" && /^[A-Z0-9_]{2,60}$/.test(d.source) ? { source: d.source } : {}) };
}

/** Isi teks dinamis: {pria}, {wanita}, {tanggal}, {tamu}, {lokasi} diganti data acara saat ditampilkan. */
export type TextVars = Record<"pria" | "wanita" | "tanggal" | "hari" | "jam" | "tamu" | "lokasi" | "alamat" | "ortu_pria" | "ortu_wanita", string>;
export const TEXT_TOKENS: { token: string; label: string }[] = [
  { token: "{pria}", label: "Nama pria" }, { token: "{wanita}", label: "Nama wanita" }, { token: "{tanggal}", label: "Tanggal" },
  { token: "{hari}", label: "Hari" }, { token: "{jam}", label: "Jam" }, { token: "{tamu}", label: "Nama tamu" },
  { token: "{lokasi}", label: "Lokasi" }, { token: "{alamat}", label: "Alamat" },
  { token: "{ortu_pria}", label: "Orang tua pria" }, { token: "{ortu_wanita}", label: "Orang tua wanita" },
];
export function fillText(text: string, vars: TextVars) {
  const parents = text.replace(/(?:Putra|Putri)\s+dari\s*\{(ortu_pria|ortu_wanita)\}/gi,
    (_, key: "ortu_pria" | "ortu_wanita") => parentDescription(vars[key], key === "ortu_pria" ? "pria" : "wanita"));
  return parents.replace(/\{(pria|wanita|tanggal|hari|jam|tamu|lokasi|alamat|ortu_pria|ortu_wanita)\}/g, (_, key: keyof TextVars) => key.startsWith("ortu_") ? parentDescription(vars[key]) : vars[key] ?? "");
}
