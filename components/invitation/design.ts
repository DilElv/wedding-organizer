// Model desain undangan. Dipakai bersama oleh renderer (client), editor (client), dan server.
// Tidak boleh mengimpor apa pun dari server-only.

import type { ArtPack } from "./art";
import type { LuxeKey } from "./luxe/catalog";
import type { AutoFlexKey, AutoFlexOptions } from "./auto-flex/catalog";
import type { CanvasEdits } from "./auto-flex/canvas/edits";

export type TemplateKey =
  | AutoFlexKey
  | LuxeKey
  | "MINANGKABAU" | "JAVANESE" | "SUNDANESE" | "BETAWI" | "BALINESE" | "BUGIS"
  | "MINANG" | "BOTANICAL" | "NOIR" | "MINIMAL" | "ROYAL" | "GARDEN"
  | "CELESTIAL" | "BLOOM" | "ART_DECO";

export type MotionIntensity = "subtle" | "normal" | "dynamic";
export type OrnamentDensity = "minimal" | "balanced" | "rich";

export type Palette = {
  bg: string; surface: string; ink: string; muted: string; accent: string; deep: string; onDeep: string; btn: string; onBtn: string;
};

export type Design = {
  autoFlex?: AutoFlexOptions;
  /** Edit kanvas di atas template Auto-Flex; hanya berlaku bila `canvas.template` sama dengan template aktif. */
  canvas?: CanvasEdits;
  palette: Palette;
  fonts: { display: string; body: string; script: string };
  radius: "none" | "soft" | "round";
  ornament: "none" | "songket" | "leaf" | "noir" | "line" | "moon" | "petal" | "batik" | "fan";
  frame: boolean;
  motion: "fade" | "slide" | "zoom" | "none";
  labels: "caps" | "plain";
  button: "pill" | "soft" | "square";
  bgImage: string | null;
  art: ArtPack;
  foil: boolean;
  effects: { parallax: boolean; particles: boolean };
  // Nilai desain lama dinormalisasi oleh resolveDesign.
  motionIntensity: MotionIntensity;
  motionSpeed: number;
  openingDuration?: number;
  ornamentDensity: OrnamentDensity;
};

export type SectionType =
  | "cover" | "intro" | "greeting" | "quote" | "couple" | "countdown" | "event" | "location" | "story" | "gallery"
  | "video" | "livestream" | "rsvp" | "wishes" | "gift" | "contact" | "closing" | "finale" | "text" | "image";

export type SectionStyle = {
  bg: "page" | "surface" | "deep" | "accent" | "color" | "image";
  color: string;
  image: string | null;
  overlay: number;
  tone: "auto" | "light" | "dark";
  pad: "sm" | "md" | "lg";
  align: "center" | "left";
  motion: "inherit" | "fade" | "slide" | "zoom" | "none";
  width: "narrow" | "normal" | "wide";
  decor: boolean;
  // Warna manual per bagian. Kosong berarti mengikuti tema.
  ink: string;
  accent: string;
  card: string;
  btn: string;
};

export type SectionData = {
  id: string;
  type: SectionType;
  variant: string;
  visible: boolean;
  content: Record<string, string | boolean | number | null>;
  style: SectionStyle;
};

export const DEFAULT_STYLE: SectionStyle = { bg: "page", color: "#ffffff", image: null, overlay: 45, tone: "auto", pad: "md", align: "center", motion: "inherit", width: "normal", decor: true, ink: "", accent: "", card: "", btn: "" };

export const PALETTE_LABELS: [keyof Palette, string, string][] = [
  ["bg", "Latar halaman", "Warna dasar seluruh undangan"],
  ["surface", "Kartu", "Latar kartu dan kotak"],
  ["ink", "Teks utama", "Judul dan teks penting"],
  ["muted", "Teks pendukung", "Paragraf dan keterangan"],
  ["accent", "Aksen", "Garis, ikon, dan hiasan"],
  ["deep", "Latar gelap", "Bagian berlatar pekat"],
  ["onDeep", "Teks di latar gelap", "Teks pada bagian gelap"],
  ["btn", "Tombol", "Warna tombol utama"],
  ["onBtn", "Teks tombol", "Tulisan pada tombol"],
];

export type FontOption = { family: string; kind: "display" | "body" | "script"; note: string };

// Daftar font terkurasi (Google Fonts) yang aman dibaca dan cocok untuk undangan.
export const FONTS: FontOption[] = [
  { family: "Cormorant Garamond", kind: "display", note: "Klasik, ramping" },
  { family: "Playfair Display", kind: "display", note: "Kontras tinggi, elegan" },
  { family: "Gilda Display", kind: "display", note: "Mewah, tenang" },
  { family: "Marcellus", kind: "display", note: "Romawi, hangat" },
  { family: "Bodoni Moda", kind: "display", note: "Editorial, tegas" },
  { family: "DM Serif Display", kind: "display", note: "Tebal, modern" },
  { family: "Lora", kind: "display", note: "Lembut, mudah dibaca" },
  { family: "Libre Baskerville", kind: "display", note: "Buku klasik" },
  { family: "Italiana", kind: "display", note: "Tipis, anggun" },
  { family: "Cinzel", kind: "display", note: "Prasasti, megah" },
  { family: "Montserrat", kind: "display", note: "Sans geometris" },
  { family: "Josefin Sans", kind: "display", note: "Sans tipis, art deco" },
  { family: "Cinzel Decorative", kind: "display", note: "Prasasti berhias, langit malam" },
  { family: "Poiret One", kind: "display", note: "Art deco 1920-an" },
  { family: "Marcellus SC", kind: "display", note: "Kapital klasik, adat" },
  { family: "Raleway", kind: "body", note: "Sans ramping, deco" },
  { family: "Mulish", kind: "body", note: "Sans lembut, rapi" },
  { family: "Plus Jakarta Sans", kind: "body", note: "Sans modern, jelas" },
  { family: "Figtree", kind: "body", note: "Sans ramah" },
  { family: "Manrope", kind: "body", note: "Sans bersih" },
  { family: "Lato", kind: "body", note: "Sans netral" },
  { family: "Jost", kind: "body", note: "Sans geometris" },
  { family: "Nunito Sans", kind: "body", note: "Sans lembut" },
  { family: "Source Serif 4", kind: "body", note: "Serif untuk paragraf" },
  { family: "EB Garamond", kind: "body", note: "Serif klasik Victoria" },
  { family: "Great Vibes", kind: "script", note: "Tulisan tangan anggun" },
  { family: "Pinyon Script", kind: "script", note: "Kaligrafi formal" },
  { family: "Allura", kind: "script", note: "Mengalir" },
  { family: "Parisienne", kind: "script", note: "Romantis" },
  { family: "Sacramento", kind: "script", note: "Santai, modern" },
  { family: "Italianno", kind: "script", note: "Halus, ramping" },
  { family: "Alex Brush", kind: "script", note: "Kuas tegas" },
  { family: "Dancing Script", kind: "script", note: "Ceria" },
  { family: "Tangerine", kind: "script", note: "Kaligrafi tipis" },
  { family: "Monsieur La Doulaise", kind: "script", note: "Kaligrafi mewah" },
];

export const fontKinds = (kind: FontOption["kind"]) => FONTS.filter((font) => font.kind === kind);
const known = new Set(FONTS.map((font) => font.family));
const singleWeight = new Set([
  ...FONTS.filter(font => font.kind === "script" && !["Dancing Script", "Tangerine"].includes(font.family)).map(font => font.family),
  "DM Serif Display", "Italiana", "Poiret One", "Marcellus SC",
]);

export function googleFontQuery(family: string, italic = false) {
  const name = family.replace(/ /g, "+");
  if (singleWeight.has(family)) return name;
  if (family === "Tangerine" || family === "Cinzel Decorative") return `${name}:wght@400;700`;
  const italics = italic && ["Cormorant Garamond", "EB Garamond", "Playfair Display", "Lora", "Source Serif 4", "Mulish", "Lato", "Raleway", "Montserrat"].includes(family);
  if (family === "Lato") return `${name}:${italics ? "ital,wght@0,400;0,700;1,400" : "wght@400;700"}`;
  return `${name}:${italics ? "ital,wght@0,400;0,500;0,600;0,700;1,400" : "wght@400;500;600;700"}`;
}

export function googleFontsHref(fonts: Design["fonts"]) {
  const families = Array.from(new Set(Object.values(fonts).filter((family) => known.has(family))));
  if (!families.length) return null;
  const query = families.map((family) => `family=${googleFontQuery(family, true)}`).join("&");
  return `https://fonts.googleapis.com/css2?${query}&display=swap`;
}

const RADIUS = { none: "0px", soft: "14px", round: "28px" } as const;
const BUTTON = { pill: "999px", soft: "12px", square: "0px" } as const;

// Variabel CSS yang dipasang pada pembungkus undangan. Warna turunan dihitung dari palet.
export function designVars(design: Design): Record<string, string> {
  const p = design.palette;
  const intensity = design.motionIntensity ?? "normal";
  const speed = Math.min(1.6, Math.max(0.7, Number(design.motionSpeed) || 1));
  const motion = intensity === "subtle" ? { shift: "16px", blur: "3px", scale: "0.985" } : intensity === "dynamic" ? { shift: "56px", blur: "10px", scale: "0.9" } : { shift: "38px", blur: "7px", scale: "0.93" };
  return {
    "--inv-bg": p.bg, "--inv-surface": p.surface, "--inv-ink": p.ink, "--inv-muted": p.muted, "--inv-accent": p.accent,
    "--inv-deep": p.deep, "--inv-on-deep": p.onDeep, "--inv-btn": p.btn, "--inv-on-btn": p.onBtn,
    "--inv-accent-soft": `color-mix(in srgb, ${p.accent} 14%, ${p.bg})`,
    // Aksen yang dilunakkan agar tetap terbaca di atas latar gelap.
    "--inv-accent-deep": `color-mix(in srgb, ${p.accent} 62%, ${p.onDeep})`,
    "--inv-line": `color-mix(in srgb, ${p.accent} 38%, transparent)`,
    "--inv-display": `"${design.fonts.display}", Georgia, serif`,
    "--inv-body": `"${design.fonts.body}", system-ui, sans-serif`,
    "--inv-script": `"${design.fonts.script}", cursive`,
    "--inv-radius": RADIUS[design.radius], "--inv-btn-radius": BUTTON[design.button],
    // Irama gerak dipakai CSS untuk reveal, opening budaya, dan stagger teks.
    "--inv-motion-speed": String(speed),
    "--inv-opening-duration": `${(design.openingDuration ?? 1.15) / speed}s`,
    "--inv-motion-shift": motion.shift,
    "--inv-motion-blur": motion.blur,
    "--inv-motion-scale": motion.scale,
    "--inv-dur": `${(1 / speed).toFixed(2)}s`,
    "--inv-dur-slow": `${(1.8 / speed).toFixed(2)}s`,
    "--inv-stagger": `${Math.round(170 / speed)}ms`,
  };
}

// Bagian berlatar gelap membalik token teks dan kartu, jadi komponen tidak perlu tahu latarnya.
export function toneVars(dark: boolean): Record<string, string> {
  return dark
    ? { "--inv-accent": "var(--inv-accent-deep)", "--inv-ink": "var(--inv-on-deep)", "--inv-muted": "color-mix(in srgb, var(--inv-on-deep) 72%, transparent)", "--inv-surface": "color-mix(in srgb, var(--inv-on-deep) 8%, transparent)", "--inv-accent-soft": "color-mix(in srgb, var(--inv-on-deep) 10%, transparent)" }
    : {};
}

export const HEX = /^#[0-9a-fA-F]{6}$/;
export const isUrl = (value: unknown): value is string => typeof value === "string" && /^(https?:\/\/|\/uploads\/|\/media\/)/.test(value);

export const SECTION_PAD = { sm: "py-10 sm:py-14", md: "py-16 sm:py-24", lg: "py-24 sm:py-36" } as const;
export const SECTION_WIDTH = { narrow: "max-w-xl", normal: "max-w-3xl", wide: "max-w-5xl" } as const;
