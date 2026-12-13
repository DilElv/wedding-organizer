import { DEFAULT_STYLE, type Design, type SectionData, type SectionStyle, type SectionType, type TemplateKey } from "./design";
import { SECTION_DEFS } from "./registry";
import { LUXE_PRESETS } from "./luxe/presets";
import { LUXE_KEYS } from "./luxe/catalog";
import { orderSections } from "@/lib/invitation-order";
import { AUTO_FLEX_KEYS, isAutoFlexKey } from "./auto-flex/catalog";
import { AUTO_FLEX_THEMES } from "./auto-flex/themes";
import { autoFlexSections } from "./auto-flex/engine";

export type Preset = {
  key: TemplateKey;
  label: string;
  mood: string;
  tags: string[];
  design: Design;
  sections: Omit<SectionData, "id">[];
};

type Spec = [SectionType, string, Partial<SectionStyle>?, Record<string, string | boolean | number | null>?];

const build = (specs: Spec[]): Omit<SectionData, "id">[] =>
  specs.map(([type, variant, style, content]) => ({
    type, variant, visible: true,
    content: { ...SECTION_DEFS[type].defaults, ...content },
    style: { ...DEFAULT_STYLE, ...style },
  }));

const deep: Partial<SectionStyle> = { bg: "deep" };
const surface: Partial<SectionStyle> = { bg: "surface" };

export const PRESETS: Record<TemplateKey, Preset> = {
  BLUSH_BLOSSOM: { ...AUTO_FLEX_THEMES.BLUSH_BLOSSOM, sections: autoFlexSections() },
  ROMANTIC_01: { ...AUTO_FLEX_THEMES.ROMANTIC_01, sections: autoFlexSections() },
  SUNFLOWER_GRACE: { ...AUTO_FLEX_THEMES.SUNFLOWER_GRACE, sections: autoFlexSections() },
  ISLAMIC_NABAWI: { ...AUTO_FLEX_THEMES.ISLAMIC_NABAWI, sections: autoFlexSections() },
  EVERLASTING_ROYAL_GARDEN: { ...AUTO_FLEX_THEMES.EVERLASTING_ROYAL_GARDEN, sections: autoFlexSections() },
  ROYAL_MALAY_HERITAGE: { ...AUTO_FLEX_THEMES.ROYAL_MALAY_HERITAGE, sections: autoFlexSections() },
  ...LUXE_PRESETS,
  MINANGKABAU: {
    key: "MINANGKABAU", label: "Minangkabau Royal Heritage", mood: "Marun, emas antik, dan gading dengan gonjong Rumah Gadang serta songket yang tenang.", tags: ["Gonjong", "Songket", "Marun dan emas"],
    design: {
      palette: { bg: "#3E0A0F", surface: "#521016", ink: "#F2E6C9", muted: "#CDBB9C", accent: "#C9A24B", deep: "#260609", onDeep: "#F5E8CE", btn: "#C9A24B", onBtn: "#2A080B" },
      fonts: { display: "Cormorant Garamond", body: "Plus Jakarta Sans", script: "Great Vibes" },
      radius: "soft", ornament: "songket", frame: true, motion: "fade", labels: "caps", button: "pill", bgImage: null, art: "minang", foil: true, effects: { parallax: true, particles: false },
      motionIntensity: "normal", motionSpeed: 1, ornamentDensity: "rich",
    },
    sections: build([
      ["cover", "minang", deep], ["greeting", "center"], ["quote", "card", deep], ["couple", "heritage", surface], ["countdown", "boxes", deep],
      ["event", "heritage", surface], ["location", "banner", deep], ["story", "timeline", surface], ["gallery", "editorial", deep],
      ["rsvp", "card", surface], ["wishes", "a", deep], ["gift", "cards", surface], ["contact", "pills", deep], ["closing", "heritage", { bg: "deep", pad: "lg" }],
    ]),
  },
  JAVANESE: {
    key: "JAVANESE", label: "Javanese Royal Elegance", mood: "Kayu jati gelap, champagne, dan pintu gebyok yang membuka perlahan.", tags: ["Gebyok", "Joglo", "Kawung"],
    design: {
      palette: { bg: "#1B120D", surface: "#2A1B12", ink: "#F3E7CE", muted: "#C8B79A", accent: "#D6B36A", deep: "#120B07", onDeep: "#F6EBD4", btn: "#D6B36A", onBtn: "#1A1008" },
      fonts: { display: "Gilda Display", body: "Source Serif 4", script: "Pinyon Script" },
      radius: "none", ornament: "noir", frame: false, motion: "fade", labels: "caps", button: "soft", bgImage: null, art: "jawa", foil: true, effects: { parallax: true, particles: false },
      motionIntensity: "normal", motionSpeed: 0.9, ornamentDensity: "balanced",
    },
    sections: build([
      ["cover", "jawa", deep], ["greeting", "center"], ["quote", "big", deep], ["couple", "side", surface], ["countdown", "line", deep],
      ["event", "timeline", surface], ["location", "card", deep], ["story", "cards", surface], ["gallery", "masonry"],
      ["rsvp", "plain", surface], ["wishes", "a", deep], ["gift", "compact", surface], ["contact", "list", deep], ["closing", "heritage", { bg: "deep", pad: "lg" }],
    ]),
  },
  SUNDANESE: {
    key: "SUNDANESE", label: "Sundanese Floral Harmony", mood: "Sage, gading, dan melati dengan siger serta taman yang tumbuh lembut.", tags: ["Siger", "Melati", "Sage"],
    design: {
      palette: { bg: "#F4F5EC", surface: "#FFFFFF", ink: "#2C3A2C", muted: "#6F7C67", accent: "#B08A4A", deep: "#3E513D", onDeep: "#F6F4E8", btn: "#778B62", onBtn: "#FFFDF4" },
      fonts: { display: "Playfair Display", body: "Figtree", script: "Parisienne" },
      radius: "round", ornament: "leaf", frame: false, motion: "slide", labels: "plain", button: "pill", bgImage: null, art: "sunda", foil: false, effects: { parallax: true, particles: true },
      motionIntensity: "normal", motionSpeed: 0.9, ornamentDensity: "rich",
    },
    sections: build([
      ["cover", "sunda"], ["greeting", "center"], ["couple", "heritage", surface], ["quote", "card"], ["countdown", "boxes", deep],
      ["event", "cards", surface], ["location", "card"], ["story", "cards", surface], ["gallery", "masonry"],
      ["rsvp", "card"], ["wishes", "a", deep], ["gift", "compact", surface], ["contact", "pills"], ["closing", "heritage", { bg: "deep", pad: "lg" }],
    ]),
  },
  BETAWI: {
    key: "BETAWI", label: "Betawi Heritage Celebration", mood: "Terracotta, hijau redup, dan cream dengan gigi balang serta rumah kebaya.", tags: ["Gigi balang", "Rumah kebaya", "Terracotta"],
    design: {
      palette: { bg: "#6E3524", surface: "#7E4230", ink: "#F7EAD6", muted: "#E0C9AE", accent: "#D6A653", deep: "#3E1C12", onDeep: "#F8ECDA", btn: "#D6A653", onBtn: "#3A1A10" },
      fonts: { display: "Marcellus", body: "Manrope", script: "Great Vibes" },
      radius: "soft", ornament: "line", frame: true, motion: "fade", labels: "caps", button: "soft", bgImage: null, art: "betawi", foil: false, effects: { parallax: true, particles: false },
      motionIntensity: "dynamic", motionSpeed: 1.1, ornamentDensity: "rich",
    },
    sections: build([
      ["cover", "betawi", deep], ["greeting", "center"], ["couple", "side", surface], ["quote", "card"], ["countdown", "boxes", deep],
      ["event", "cards", surface], ["location", "banner"], ["story", "cards"], ["gallery", "grid"],
      ["rsvp", "card"], ["wishes", "a", surface], ["gift", "cards"], ["contact", "pills"], ["closing", "center", { bg: "deep", pad: "lg" }],
    ]),
  },
  BALINESE: {
    key: "BALINESE", label: "Balinese Sacred Elegance", mood: "Batu pasir hangat, cream, dan charcoal dengan gapura candi bentar serta kamboja.", tags: ["Candi bentar", "Kamboja", "Batu pasir"],
    design: {
      palette: { bg: "#EDE3D2", surface: "#F7F0E4", ink: "#2B2620", muted: "#6E6558", accent: "#A77B3F", deep: "#1E1C18", onDeep: "#F2E8D6", btn: "#2B2620", onBtn: "#F7F0E4" },
      fonts: { display: "Cormorant Garamond", body: "Source Serif 4", script: "Italianno" },
      radius: "soft", ornament: "line", frame: true, motion: "zoom", labels: "caps", button: "square", bgImage: null, art: "bali", foil: false, effects: { parallax: true, particles: true },
      motionIntensity: "subtle", motionSpeed: 0.85, ornamentDensity: "balanced",
    },
    sections: build([
      ["cover", "bali", deep], ["greeting", "editorial"], ["couple", "arch", surface], ["quote", "card"], ["countdown", "line", deep],
      ["event", "timeline"], ["location", "card"], ["story", "timeline"], ["gallery", "slider"],
      ["rsvp", "plain"], ["wishes", "a", surface], ["gift", "compact"], ["contact", "list"], ["closing", "heritage", { bg: "deep", pad: "lg" }],
    ]),
  },
  BUGIS: {
    key: "BUGIS", label: "Bugis Makassar Regal", mood: "Hijau zamrud, emas, dan geometri sulapa eppa dengan rumah panggung.", tags: ["Sulapa eppa", "Rumah panggung", "Zamrud"],
    design: {
      palette: { bg: "#0E3B2E", surface: "#14503E", ink: "#F4E9CC", muted: "#CDBF9E", accent: "#CBA95D", deep: "#08271E", onDeep: "#F6EDD4", btn: "#CBA95D", onBtn: "#0A2A20" },
      fonts: { display: "Bodoni Moda", body: "Manrope", script: "Pinyon Script" },
      radius: "none", ornament: "noir", frame: true, motion: "fade", labels: "caps", button: "square", bgImage: null, art: "bugis", foil: true, effects: { parallax: true, particles: false },
      motionIntensity: "normal", motionSpeed: 1, ornamentDensity: "balanced",
    },
    sections: build([
      ["cover", "bugis", deep], ["greeting", "center"], ["quote", "big", deep], ["couple", "heritage", surface], ["countdown", "boxes", deep],
      ["event", "heritage", surface], ["location", "banner", deep], ["story", "timeline"], ["gallery", "editorial", deep],
      ["rsvp", "card"], ["wishes", "a", surface], ["gift", "cards"], ["contact", "pills", deep], ["closing", "heritage", { bg: "deep", pad: "lg" }],
    ]),
  },
  MINANG: {
    key: "MINANG", label: "Minang Marawa Olive", mood: "Marun dominan dengan tipografi olive dan detail songket modern.", tags: ["Marun heritage", "Olive typography", "Songket modern"],
    design: {
      palette: { bg: "#4B0D12", surface: "#5A1218", ink: "#A7B579", muted: "#C0CA91", accent: "#A7B579", deep: "#270609", onDeep: "#E0E8BD", btn: "#78894C", onBtn: "#FFF9E8" },
      fonts: { display: "Cormorant Garamond", body: "Plus Jakarta Sans", script: "Great Vibes" },
      radius: "soft", ornament: "songket", frame: true, motion: "fade", labels: "caps", button: "pill", bgImage: null, art: "songket", foil: true, effects: { parallax: false, particles: false },
      motionIntensity: "normal", motionSpeed: 1, ornamentDensity: "balanced",
    },
    sections: build([
      ["cover", "full", { bg: "deep" }], ["greeting", "center"], ["quote", "card"], ["couple", "side", deep], ["countdown", "boxes"],
      ["event", "cards", surface], ["location", "banner", deep], ["rsvp", "card", surface], ["story", "timeline", deep], ["gallery", "grid"], ["video", "a", deep],
      ["wishes", "a", surface], ["gift", "cards", deep], ["contact", "pills", surface], ["closing", "center", { bg: "deep", pad: "lg" }],
    ]),
  },
  BOTANICAL: {
    key: "BOTANICAL", label: "Botanical Ivory", mood: "Tenang dan alami, gading dengan hijau zaitun.", tags: ["Serif ramping", "Ornamen daun", "Hijau dan gading"],
    design: {
      palette: { bg: "#faf9f4", surface: "#ffffff", ink: "#233029", muted: "#6a7468", accent: "#8a7448", deep: "#2f4036", onDeep: "#f5f2e9", btn: "#3d5245", onBtn: "#f7f5ec" },
      fonts: { display: "Cormorant Garamond", body: "Plus Jakarta Sans", script: "Great Vibes" },
      radius: "round", ornament: "leaf", frame: false, motion: "fade", labels: "caps", button: "pill", bgImage: null, art: "botanical", foil: false, effects: { parallax: true, particles: false },
      motionIntensity: "normal", motionSpeed: 1, ornamentDensity: "balanced",
    },
    sections: build([
      ["cover", "frame"], ["greeting", "center"], ["quote", "card"], ["couple", "arch", { bg: "color", color: "#eef1e8" }], ["countdown", "line"],
      ["event", "list", surface], ["rsvp", "card"], ["story", "cards", { bg: "color", color: "#eef1e8" }], ["gallery", "masonry"], ["video", "a", { bg: "color", color: "#eef1e8" }],
      ["wishes", "a"], ["gift", "compact", { bg: "color", color: "#eef1e8" }], ["contact", "list", surface], ["closing", "center", { bg: "deep", pad: "lg" }],
    ]),
  },
  NOIR: {
    key: "NOIR", label: "Modern Noir", mood: "Dramatis dan modern, hitam pekat dengan emas.", tags: ["Serif tajam", "Hitam dan emas", "Sudut tegas"],
    design: {
      palette: { bg: "#0c0c0c", surface: "#141414", ink: "#f6f1e6", muted: "#a5a099", accent: "#c9a86a", deep: "#080808", onDeep: "#f7f2e7", btn: "#c9a86a", onBtn: "#141008" },
      fonts: { display: "Playfair Display", body: "Montserrat", script: "Pinyon Script" },
      radius: "none", ornament: "noir", frame: false, motion: "fade", labels: "caps", button: "square", bgImage: null, art: "deco", foil: true, effects: { parallax: true, particles: true },
      motionIntensity: "normal", motionSpeed: 1, ornamentDensity: "balanced",
    },
    sections: build([
      ["cover", "full", { bg: "deep" }], ["greeting", "editorial"], ["couple", "side", deep], ["countdown", "line"], ["event", "timeline"], ["location", "banner", deep],
      ["gallery", "slider"], ["quote", "big", deep], ["rsvp", "card"], ["story", "timeline"], ["wishes", "a", deep], ["gift", "cards"], ["contact", "pills", deep],
      ["closing", "split", { bg: "deep", pad: "lg" }],
    ]),
  },
  MINIMAL: {
    key: "MINIMAL", label: "Minimal Editorial", mood: "Bersih seperti majalah, putih dengan satu aksen merah bata.", tags: ["Bodoni", "Putih dan hitam", "Tanpa hiasan"],
    design: {
      palette: { bg: "#ffffff", surface: "#f5f4f1", ink: "#111111", muted: "#666666", accent: "#b9421f", deep: "#111111", onDeep: "#ffffff", btn: "#111111", onBtn: "#ffffff" },
      fonts: { display: "Bodoni Moda", body: "Manrope", script: "Bodoni Moda" },
      radius: "none", ornament: "line", frame: false, motion: "fade", labels: "plain", button: "square", bgImage: null, art: "editorial", foil: false, effects: { parallax: true, particles: false },
      motionIntensity: "normal", motionSpeed: 1, ornamentDensity: "balanced",
    },
    sections: build([
      ["cover", "split"], ["greeting", "editorial"], ["couple", "stack", surface], ["quote", "big"], ["countdown", "line", deep], ["event", "list"],
      ["location", "banner", surface], ["gallery", "masonry"], ["story", "cards", surface], ["rsvp", "plain"], ["wishes", "a", surface], ["gift", "compact"],
      ["contact", "list", surface], ["closing", "split", { bg: "deep", pad: "lg" }],
    ]),
  },
  ROYAL: {
    key: "ROYAL", label: "Royal Navy", mood: "Anggun dan berwibawa, biru malam dengan emas.", tags: ["Cinzel", "Biru dan emas", "Bingkai klasik"],
    design: {
      palette: { bg: "#0f1b33", surface: "#16264a", ink: "#f5ecd2", muted: "#b9b3a1", accent: "#d6b25e", deep: "#0a1328", onDeep: "#f5ecd2", btn: "#d6b25e", onBtn: "#0a1328" },
      fonts: { display: "Cinzel", body: "Lato", script: "Pinyon Script" },
      radius: "soft", ornament: "noir", frame: true, motion: "zoom", labels: "caps", button: "soft", bgImage: null, art: "royal", foil: true, effects: { parallax: true, particles: true },
      motionIntensity: "normal", motionSpeed: 1, ornamentDensity: "balanced",
    },
    sections: build([
      ["cover", "arch", deep], ["greeting", "center"], ["couple", "arch", surface], ["countdown", "boxes"], ["quote", "card", deep], ["event", "timeline"],
      ["location", "card", surface], ["story", "timeline"], ["gallery", "slider", deep], ["rsvp", "card"], ["wishes", "a", surface], ["gift", "cards"],
      ["contact", "pills", deep], ["closing", "center", { bg: "deep", pad: "lg" }],
    ]),
  },
  GARDEN: {
    key: "GARDEN", label: "Romantic Garden", mood: "Lembut dan romantis, merah muda debu dengan hijau sage.", tags: ["Tulisan tangan", "Pink dan sage", "Sudut bulat"],
    design: {
      palette: { bg: "#fdf3f0", surface: "#ffffff", ink: "#5a3a3f", muted: "#8d6b70", accent: "#c0848a", deep: "#4f6552", onDeep: "#f6efe9", btn: "#c0848a", onBtn: "#ffffff" },
      fonts: { display: "Playfair Display", body: "Nunito Sans", script: "Parisienne" },
      radius: "round", ornament: "leaf", frame: false, motion: "slide", labels: "plain", button: "pill", bgImage: null, art: "garden", foil: false, effects: { parallax: true, particles: true },
      motionIntensity: "normal", motionSpeed: 1, ornamentDensity: "balanced",
    },
    sections: build([
      ["cover", "arch"], ["greeting", "center"], ["couple", "arch", surface], ["quote", "card"], ["countdown", "boxes", deep], ["event", "cards"],
      ["location", "card", surface], ["gallery", "masonry"], ["story", "timeline", surface], ["rsvp", "card"], ["wishes", "a", deep], ["gift", "cards"],
      ["contact", "pills", surface], ["closing", "center", { bg: "deep", pad: "lg" }],
    ]),
  },
  // ---------- template premium: tiap template punya sampul, hiasan, pemisah, partikel, dan susunan sendiri ----------
  CELESTIAL: {
    key: "CELESTIAL", label: "Celestial Moonlight", mood: "Malam berbintang: biru tengah malam, perak, dan bulan sabit. Fase bulan, orbit, dan bintang berkelip.", tags: ["Premium", "Bulan & bintang", "Navy dan perak"],
    design: {
      palette: { bg: "#0b1230", surface: "#121b42", ink: "#eef0f8", muted: "#aab2cf", accent: "#d9dcef", deep: "#060a1f", onDeep: "#f2f3fa", btn: "#e6e8f5", onBtn: "#0b1230" },
      fonts: { display: "Cinzel Decorative", body: "Jost", script: "Pinyon Script" },
      radius: "round", ornament: "moon", frame: false, motion: "fade", labels: "caps", button: "pill", bgImage: null, art: "celestial", foil: true, effects: { parallax: true, particles: true },
      motionIntensity: "normal", motionSpeed: 1, ornamentDensity: "balanced",
    },
    sections: build([
      ["cover", "celestial", deep], ["greeting", "center"], ["couple", "arch", surface], ["quote", "big", deep], ["countdown", "boxes"],
      ["event", "timeline", surface], ["location", "card"], ["story", "timeline", deep], ["gallery", "slider"], ["rsvp", "card", surface],
      ["wishes", "a", deep], ["gift", "cards"], ["contact", "pills", surface], ["closing", "center", { bg: "deep", pad: "lg" }],
    ]),
  },
  BLOOM: {
    key: "BLOOM", label: "Peony Bloom", mood: "Taman peony cat air: blush, krem, dan hijau sage. Rangkaian bunga berlapis dan kelopak yang jatuh pelan.", tags: ["Premium", "Peony & mawar", "Blush dan sage"],
    design: {
      palette: { bg: "#fbf4f0", surface: "#ffffff", ink: "#4a3237", muted: "#86686d", accent: "#b9767f", deep: "#6c7f69", onDeep: "#fbf6f1", btn: "#b9767f", onBtn: "#ffffff" },
      fonts: { display: "Playfair Display", body: "Mulish", script: "Great Vibes" },
      radius: "round", ornament: "petal", frame: false, motion: "slide", labels: "plain", button: "pill", bgImage: null, art: "bloom", foil: false, effects: { parallax: true, particles: true },
      motionIntensity: "normal", motionSpeed: 1, ornamentDensity: "balanced",
    },
    sections: build([
      ["cover", "bloom"], ["quote", "card"], ["greeting", "center", { bg: "color", color: "#f6e9e4" }], ["couple", "stack"], ["countdown", "line", { bg: "color", color: "#f6e9e4" }],
      ["event", "cards"], ["location", "card", { bg: "color", color: "#f6e9e4" }], ["gallery", "masonry"], ["story", "cards", { bg: "color", color: "#f6e9e4" }],
      ["rsvp", "card"], ["wishes", "a", deep], ["gift", "compact"], ["contact", "list", { bg: "color", color: "#f6e9e4" }], ["closing", "center", { bg: "deep", pad: "lg" }],
    ]),
  },
  ART_DECO: {
    key: "ART_DECO", label: "Gatsby Art Deco", mood: "Glamor 1920-an: hitam pekat dan emas foil. Bingkai oktagon, kipas sinar, pilar chevron, dan kilau emas.", tags: ["Premium", "Art deco", "Hitam dan emas foil"],
    design: {
      palette: { bg: "#0d0d0f", surface: "#16161a", ink: "#f3e9d2", muted: "#b5a98c", accent: "#d4af5a", deep: "#070708", onDeep: "#f6edd6", btn: "#d4af5a", onBtn: "#0d0d0f" },
      fonts: { display: "Poiret One", body: "Raleway", script: "Italianno" },
      radius: "none", ornament: "fan", frame: false, motion: "zoom", labels: "caps", button: "square", bgImage: null, art: "artdeco", foil: true, effects: { parallax: true, particles: true },
      motionIntensity: "normal", motionSpeed: 1, ornamentDensity: "balanced",
    },
    sections: build([
      ["cover", "deco", deep], ["greeting", "editorial"], ["couple", "side", surface], ["countdown", "line", deep], ["event", "list"],
      ["quote", "big", surface], ["location", "banner", deep], ["gallery", "grid"], ["story", "cards", surface], ["rsvp", "plain", deep],
      ["wishes", "a"], ["gift", "cards", surface], ["contact", "list", deep], ["closing", "split", { bg: "deep", pad: "lg" }],
    ]),
  },
};

export const CULTURAL_KEYS: TemplateKey[] = ["MINANGKABAU", "JAVANESE", "SUNDANESE", "BETAWI", "BALINESE", "BUGIS"];
export const TEMPLATE_KEYS = [...AUTO_FLEX_KEYS, ...LUXE_KEYS, ...CULTURAL_KEYS, "MINANG", "BOTANICAL", "NOIR", "MINIMAL", "ROYAL", "GARDEN", "CELESTIAL", "BLOOM", "ART_DECO"] as TemplateKey[];
export const isCulturalTemplate = (key: string): boolean => CULTURAL_KEYS.includes(key as TemplateKey);
export const templateLabels = Object.fromEntries(Object.values(PRESETS).map(preset => [preset.key, preset.label])) as Record<TemplateKey, string>;

type SectionSeed = Omit<SectionData, "id"> & { id?: string };
const SOURCE_SECTIONS = Object.fromEntries(Object.entries(PRESETS).map(([key, preset]) => [key, orderSections(preset.sections)])) as Record<TemplateKey, SectionSeed[]>;

/** Convert every built-in visual preset into the same six user-facing sections. */
export function standardSectionsFor(template: TemplateKey, current?: readonly SectionSeed[]): SectionSeed[] {
  if (isAutoFlexKey(template)) return autoFlexSections(current);
  const base = SOURCE_SECTIONS[template];
  const saved = current ?? [];
  const at = (list: readonly SectionSeed[], type: SectionType) => list.find((section) => section.type === type);
  const baseAt = (type: SectionType) => at(base, type);
  const savedAt = (type: SectionType) => at(saved, type);
  const seed = (type: SectionType, fallback: SectionType = type) => baseAt(type) ?? baseAt(fallback) ?? SOURCE_SECTIONS.MINANG.find((section) => section.type === type)!;
  const defaults = (type: SectionType) => SECTION_DEFS[type].defaults;
  const merged = (type: SectionType, ...values: (SectionData["content"] | undefined)[]) => Object.assign({}, defaults(type), ...values.filter(Boolean));
  const oldValue = (oldType: SectionType, key: string, fallback: SectionData["content"][string]): SectionData["content"][string] => savedAt(oldType)?.content[key] ?? baseAt(oldType)?.content[key] ?? fallback;
  const currentIntro = savedAt("intro");
  const currentFinale = savedAt("finale");
  const anyVisible = (...types: SectionType[]) => {
    const existing = types.map(savedAt).filter((section): section is SectionSeed => Boolean(section));
    return existing.length ? existing.some((section) => section.visible !== false) : true;
  };

  const coverBase = seed("cover");
  const coupleBase = seed("couple");
  const greetingBase = seed("greeting");
  const quoteBase = seed("quote");
  const countdownBase = seed("countdown");
  const eventBase = seed("event");
  const locationBase = seed("location");
  const galleryBase = seed("gallery");
  const closingBase = seed("closing");
  const rsvpBase = seed("rsvp");
  const wishesBase = seed("wishes");
  const giftBase = seed("gift");

  const introContent = merged("intro", {
    greetingTitle: oldValue("greeting", "title", defaults("greeting").title),
    greetingHeading: oldValue("greeting", "heading", defaults("greeting").heading),
    greetingText: oldValue("greeting", "text", defaults("greeting").text),
    quoteText: oldValue("quote", "text", defaults("quote").text),
    quoteSource: oldValue("quote", "source", defaults("quote").source),
    coupleKicker: oldValue("couple", "kicker", defaults("intro").coupleKicker),
    coupleTitle: oldValue("couple", "title", defaults("intro").coupleTitle),
    greetingVariant: savedAt("greeting")?.variant ?? greetingBase.variant,
    quoteVariant: savedAt("quote")?.variant ?? quoteBase.variant,
  }, currentIntro?.content);
  const finaleContent = merged("finale", {
    galleryTitle: oldValue("gallery", "title", defaults("gallery").title),
    rsvpTitle: oldValue("rsvp", "title", defaults("rsvp").title),
    rsvpDescription: oldValue("rsvp", "description", defaults("rsvp").description),
    wishesTitle: oldValue("wishes", "title", defaults("wishes").title),
    wishesDescription: oldValue("wishes", "description", defaults("wishes").description),
    giftTitle: oldValue("gift", "title", defaults("gift").title),
    giftText: oldValue("gift", "text", defaults("gift").text),
    closingKicker: oldValue("closing", "kicker", defaults("closing").kicker),
    closingTitle: oldValue("closing", "title", defaults("closing").title),
    closingMessage: oldValue("closing", "message", defaults("closing").message),
    galleryVariant: savedAt("gallery")?.variant ?? galleryBase.variant,
  }, currentFinale?.content);

  const introSource = coupleBase;
  const finaleSource = closingBase;
  const introVariant = currentIntro?.variant ?? coupleBase.variant;
  const finaleVariant = currentFinale?.variant ?? closingBase.variant;

  return [
    { ...coverBase, type: "cover", ...(savedAt("cover") ? { id: savedAt("cover")!.id, visible: savedAt("cover")!.visible } : {}), content: merged("cover", coverBase.content, savedAt("cover")?.content) },
    { ...coupleBase, ...introSource, id: currentIntro?.id ?? savedAt("couple")?.id, visible: currentIntro?.visible ?? anyVisible("greeting", "quote", "couple"), type: "intro", variant: SECTION_DEFS.intro.variants.some((v) => v.value === introVariant) ? introVariant : "side", content: introContent },
    { ...countdownBase, type: "countdown", ...(savedAt("countdown") ? { id: savedAt("countdown")!.id, visible: savedAt("countdown")!.visible } : {}), content: merged("countdown", countdownBase.content, savedAt("countdown")?.content) },
    { ...eventBase, type: "event", ...(savedAt("event") ? { id: savedAt("event")!.id, visible: savedAt("event")!.visible } : {}), content: merged("event", eventBase.content, savedAt("event")?.content) },
    { ...locationBase, type: "location", ...(savedAt("location") ? { id: savedAt("location")!.id, visible: savedAt("location")!.visible } : {}), content: merged("location", locationBase.content, savedAt("location")?.content) },
    { ...closingBase, ...finaleSource, id: currentFinale?.id ?? savedAt("closing")?.id, visible: currentFinale?.visible ?? anyVisible("gallery", "rsvp", "wishes", "gift", "closing"), type: "finale", variant: SECTION_DEFS.finale.variants.some((v) => v.value === finaleVariant) ? finaleVariant : "center", content: finaleContent },
  ] as SectionSeed[];
}

for (const key of TEMPLATE_KEYS) PRESETS[key].sections = standardSectionsFor(key);
