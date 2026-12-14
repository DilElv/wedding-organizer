import { DEFAULT_STYLE, FONTS, HEX, isUrl, type Design, type Palette, type SectionData, type SectionStyle, type TemplateKey } from "./design";
import { PRESETS, standardSectionsFor } from "./presets";
import { ART_PACKS } from "./art";
import { SECTION_DEFS, isSectionType } from "./registry";
import { autoFlexOptions, isAutoFlexKey } from "./auto-flex/catalog";
import { sanitizeCanvas } from "./auto-flex/canvas/edits";

const FONT_SET = new Set(FONTS.map((font) => font.family));
const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(value as T) ? (value as T) : fallback);
const obj = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});

export function presetFor(template: string) {
  return PRESETS[(Object.hasOwn(PRESETS, template) ? template : "BOTANICAL") as TemplateKey];
}

// A template changes presentation, never a project's authored content.
export function switchTemplate(template: TemplateKey, current: SectionData[]): SectionData[] {
  const sections = standardSectionsFor(template, current).map((section, index) => ({
    ...section,
    id: section.id ?? `s${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}-${index}`,
  }));
  const custom = current.filter((section) => section.type === "text" || section.type === "image");
  const finale = sections.findIndex((section) => section.type === "finale");
  sections.splice(finale < 0 ? sections.length : finale, 0, ...custom);
  return sections;
}

export function resolveDraft(raw: unknown) {
  const draft = obj(raw);
  if (typeof draft.template !== "string" || !Object.hasOwn(PRESETS, draft.template) || !Array.isArray(draft.sections)) return null;
  const template = draft.template as TemplateKey;
  const legacy = sanitizeSections(draft.sections);
  return { template, design: resolveDesign(template, draft.design), sections: standardSectionsFor(template, legacy).map((section, i) => ({ ...section, id: section.id ?? `draft-${i}-${crypto.randomUUID().slice(0, 8)}` })) };
}

// Desain tersimpan digabung di atas preset template, jadi data lama atau kosong tetap tampil utuh.
export function resolveDesign(template: string, raw: unknown): Design {
  const base = presetFor(template).design;
  const input = obj(raw);
  const palette = obj(input.palette);
  const fonts = obj(input.fonts);
  const merged: Palette = { ...base.palette };
  for (const key of Object.keys(merged) as (keyof Palette)[]) if (typeof palette[key] === "string" && HEX.test(palette[key] as string)) merged[key] = palette[key] as string;
  const font = (value: unknown, fallback: string) => (typeof value === "string" && FONT_SET.has(value) ? value : fallback);
  return {
    ...(isAutoFlexKey(template) ? { autoFlex: autoFlexOptions(input.autoFlex) } : {}),
    ...(isAutoFlexKey(template) && sanitizeCanvas(input.canvas)?.template === template ? { canvas: sanitizeCanvas(input.canvas) } : {}),
    palette: merged,
    fonts: { display: font(fonts.display, base.fonts.display), body: font(fonts.body, base.fonts.body), script: font(fonts.script, base.fonts.script) },
    radius: pick(input.radius, ["none", "soft", "round"], base.radius),
    ornament: pick(input.ornament, ["none", "songket", "leaf", "noir", "line", "moon", "petal", "batik", "fan"], base.ornament),
    frame: typeof input.frame === "boolean" ? input.frame : base.frame,
    motion: pick(input.motion, ["fade", "slide", "zoom", "none"], base.motion),
    labels: pick(input.labels, ["caps", "plain"], base.labels),
    button: pick(input.button, ["pill", "soft", "square"], base.button),
    bgImage: isUrl(input.bgImage) ? input.bgImage : null,
    art: pick(input.art, ART_PACKS, base.art),
    foil: typeof input.foil === "boolean" ? input.foil : base.foil,
    effects: {
      parallax: typeof obj(input.effects).parallax === "boolean" ? (obj(input.effects).parallax as boolean) : base.effects.parallax,
      particles: typeof obj(input.effects).particles === "boolean" ? (obj(input.effects).particles as boolean) : base.effects.particles,
    },
    motionIntensity: pick(input.motionIntensity, ["subtle", "normal", "dynamic"], base.motionIntensity ?? "normal"),
    motionSpeed: Math.min(1.6, Math.max(0.7, Number(input.motionSpeed) || base.motionSpeed || 1)),
    openingDuration: Math.min(3, Math.max(0.3, Number(input.openingDuration) || base.openingDuration || 1.15)),
    ornamentDensity: pick(input.ornamentDensity, ["minimal", "balanced", "rich"], base.ornamentDensity ?? "balanced"),
  };
}

const optHex = (value: unknown) => (typeof value === "string" && HEX.test(value) ? value : "");

export function sanitizeStyle(raw: unknown): SectionStyle {
  const s = obj(raw);
  return {
    bg: pick(s.bg, ["page", "surface", "deep", "accent", "color", "image"], DEFAULT_STYLE.bg),
    color: typeof s.color === "string" && HEX.test(s.color) ? s.color : DEFAULT_STYLE.color,
    image: isUrl(s.image) ? s.image : null,
    overlay: Math.min(90, Math.max(0, Math.round(Number(s.overlay ?? DEFAULT_STYLE.overlay)) || 0)),
    tone: pick(s.tone, ["auto", "light", "dark"], DEFAULT_STYLE.tone),
    pad: pick(s.pad, ["sm", "md", "lg"], DEFAULT_STYLE.pad),
    align: pick(s.align, ["center", "left"], DEFAULT_STYLE.align),
    motion: pick(s.motion, ["inherit", "fade", "slide", "zoom", "none"], DEFAULT_STYLE.motion),
    width: pick(s.width, ["narrow", "normal", "wide"], DEFAULT_STYLE.width),
    decor: typeof s.decor === "boolean" ? s.decor : DEFAULT_STYLE.decor,
    ink: optHex(s.ink), accent: optHex(s.accent), card: optHex(s.card), btn: optHex(s.btn),
  };
}

function sanitizeContent(type: SectionData["type"], raw: unknown): SectionData["content"] {
  const def = SECTION_DEFS[type];
  const input = obj(raw);
  const out: SectionData["content"] = { ...def.defaults };
  for (const field of def.fields) {
    const value = input[field.key];
    if (field.type === "bool") { out[field.key] = typeof value === "boolean" ? value : Boolean(def.defaults[field.key]); continue; }
    if (input[`hide_${field.key}`] === true) out[`hide_${field.key}`] = true;
    if (field.type === "image") { out[field.key] = isUrl(value) ? value : null; continue; }
    if (value === undefined || value === null) continue;
    const limit = field.type === "lines" || field.type === "textarea" ? Math.max(field.max ?? 800, 400) : field.max ?? 300;
    out[field.key] = String(value).slice(0, limit);
  }
  return out;
}

export function sanitizeSection(raw: unknown, index: number): SectionData | null {
  const s = obj(raw);
  if (!isSectionType(s.type)) return null;
  const def = SECTION_DEFS[s.type];
  const id = typeof s.id === "string" && /^[A-Za-z0-9_-]{4,40}$/.test(s.id) ? s.id : `sec-${index}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id, type: s.type,
    variant: def.variants.some((v) => v.value === s.variant) ? (s.variant as string) : def.variants[0].value,
    visible: s.visible !== false,
    content: sanitizeContent(s.type, s.content),
    style: sanitizeStyle(s.style),
  };
}

export function sanitizeSections(raw: unknown): SectionData[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: SectionData[] = [];
  raw.slice(0, 40).forEach((item, index) => {
    const section = sanitizeSection(item, index);
    if (!section || seen.has(section.id)) return;
    seen.add(section.id);
    out.push(section);
  });
  return out;
}

type Row = { id: string; type: string; variant: string; isVisible: boolean; content: unknown; style: unknown };

// Undangan lama belum punya bagian tersimpan: pakai susunan preset template-nya sampai admin mengubahnya.
export function resolveSections(template: string, rows: Row[]): SectionData[] {
  if (rows.length) {
    const legacy = rows.map((row, index) => sanitizeSection({ id: row.id, type: row.type, variant: row.variant, visible: row.isVisible, content: row.content, style: row.style }, index)).filter((s): s is SectionData => Boolean(s));
    const standard = standardSectionsFor(presetFor(template).key, legacy);
    return standard.map((section, index) => ({ ...section, id: section.id ?? `section-${index}-${crypto.randomUUID().slice(0, 8)}` }));
  }
  return presetFor(template).sections.map((s, index) => ({ ...s, id: `preset-${index}` }));
}

export const safeHref = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const v = value.trim();
  return /^https?:\/\//i.test(v) ? v : null;
};

export const waHref = (value: unknown, message?: string) => {
  const digits = String(value ?? "").replace(/[^0-9]/g, "").replace(/^0/, "62");
  return digits.length >= 8 ? `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}` : null;
};
