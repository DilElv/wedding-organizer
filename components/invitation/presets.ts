import { DEFAULT_STYLE, type Design, type SectionData, type SectionStyle, type SectionType, type TemplateKey } from "./design";
import { SECTION_DEFS } from "./registry";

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
  MINANG: {
    key: "MINANG", label: "Minang Marawa Olive", mood: "Marun dominan dengan tipografi olive dan detail songket modern.", tags: ["Marun heritage", "Olive typography", "Songket modern"],
    design: {
      palette: { bg: "#4B0D12", surface: "#5A1218", ink: "#A7B579", muted: "#C0CA91", accent: "#A7B579", deep: "#270609", onDeep: "#E0E8BD", btn: "#78894C", onBtn: "#FFF9E8" },
      fonts: { display: "Cormorant Garamond", body: "Plus Jakarta Sans", script: "Great Vibes" },
      radius: "soft", ornament: "songket", frame: true, motion: "fade", labels: "caps", button: "pill", bgImage: null, art: "songket", foil: true, effects: { parallax: false, particles: false },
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
    },
    sections: build([
      ["cover", "bloom"], ["quote", "card"], ["greeting", "center", { bg: "color", color: "#f6e9e4" }], ["couple", "stack"], ["countdown", "line", { bg: "color", color: "#f6e9e4" }],
      ["event", "cards"], ["location", "card", { bg: "color", color: "#f6e9e4" }], ["gallery", "masonry"], ["story", "cards", { bg: "color", color: "#f6e9e4" }],
      ["rsvp", "card"], ["wishes", "a", deep], ["gift", "compact"], ["contact", "list", { bg: "color", color: "#f6e9e4" }], ["closing", "center", { bg: "deep", pad: "lg" }],
    ]),
  },
  JAVANESE: {
    key: "JAVANESE", label: "Kraton Jawa", mood: "Adat Jawa klasik: sogan cokelat, emas, dan krem. Gunungan wayang, kawung, parang, dan melati.", tags: ["Premium", "Adat Jawa", "Sogan dan emas"],
    design: {
      palette: { bg: "#f5ecdc", surface: "#fbf5ea", ink: "#3b2414", muted: "#7a5c43", accent: "#a87a2c", deep: "#3a2213", onDeep: "#f6ead2", btn: "#7b4a22", onBtn: "#fbf2df" },
      fonts: { display: "Marcellus SC", body: "Nunito Sans", script: "Alex Brush" },
      radius: "soft", ornament: "batik", frame: true, motion: "fade", labels: "caps", button: "soft", bgImage: null, art: "javanese", foil: true, effects: { parallax: true, particles: true },
    },
    sections: build([
      ["cover", "javanese", deep], ["greeting", "center"], ["quote", "card", surface], ["couple", "side"], ["event", "cards", deep],
      ["countdown", "boxes"], ["location", "banner", deep], ["story", "timeline"], ["gallery", "grid", surface], ["rsvp", "card"],
      ["wishes", "a", surface], ["gift", "cards", deep], ["contact", "pills"], ["closing", "center", { bg: "deep", pad: "lg" }],
    ]),
  },
  ART_DECO: {
    key: "ART_DECO", label: "Gatsby Art Deco", mood: "Glamor 1920-an: hitam pekat dan emas foil. Bingkai oktagon, kipas sinar, pilar chevron, dan kilau emas.", tags: ["Premium", "Art deco", "Hitam dan emas foil"],
    design: {
      palette: { bg: "#0d0d0f", surface: "#16161a", ink: "#f3e9d2", muted: "#b5a98c", accent: "#d4af5a", deep: "#070708", onDeep: "#f6edd6", btn: "#d4af5a", onBtn: "#0d0d0f" },
      fonts: { display: "Poiret One", body: "Raleway", script: "Italianno" },
      radius: "none", ornament: "fan", frame: false, motion: "zoom", labels: "caps", button: "square", bgImage: null, art: "artdeco", foil: true, effects: { parallax: true, particles: true },
    },
    sections: build([
      ["cover", "deco", deep], ["greeting", "editorial"], ["couple", "side", surface], ["countdown", "line", deep], ["event", "list"],
      ["quote", "big", surface], ["location", "banner", deep], ["gallery", "grid"], ["story", "cards", surface], ["rsvp", "plain", deep],
      ["wishes", "a"], ["gift", "cards", surface], ["contact", "list", deep], ["closing", "split", { bg: "deep", pad: "lg" }],
    ]),
  },
};

export const TEMPLATE_KEYS = Object.keys(PRESETS) as TemplateKey[];
export const templateLabels = Object.fromEntries(TEMPLATE_KEYS.map((key) => [key, PRESETS[key].label])) as Record<TemplateKey, string>;
