import { DEFAULT_STYLE, type Design, type SectionType } from "../design";
import { SECTION_DEFS } from "../registry";
import type { Preset } from "../presets";
import type { LuxeKey, LuxeVariant } from "./catalog";

type Entry = { key: LuxeKey; variant: LuxeVariant; label: string; mood: string; tags: string[]; colors: string[]; fonts: Design["fonts"]; order: SectionType[]; motion: Design["motion"] };
const entries: Entry[] = [
  { key: "ROYAL_JAVANESE", variant: "luxe-java", label: "Royal Javanese Heritage", mood: "Gebyok berlapis, ukiran emas, ivory dan maroon. Sebuah prosesi yang tenang.", tags: ["Adat Jawa", "Gebyok", "Premium"], colors: ["#faf3e5", "#fffaf1", "#392719", "#796250", "#9e773b", "#351c18", "#fff5e3", "#722d36", "#fff9ef"], fonts: { display: "Cormorant Garamond", body: "Source Serif 4", script: "Pinyon Script" }, order: ["cover", "greeting", "quote", "couple", "event", "countdown", "location", "story", "gallery", "rsvp", "wishes", "gift", "closing"], motion: "fade" },
  { key: "FLORAL_ROMANCE", variant: "luxe-floral", label: "Elegant Floral Romance", mood: "Mawar burgundy, kelopak dusty pink dan bingkai oval dengan kedalaman berlapis.", tags: ["Romantic", "Floral", "Premium"], colors: ["#faf0ea", "#fff8f2", "#632a39", "#85636b", "#a67c50", "#562335", "#fff0e8", "#762b42", "#fff6ee"], fonts: { display: "Playfair Display", body: "Figtree", script: "Great Vibes" }, order: ["cover", "quote", "couple", "greeting", "countdown", "event", "location", "gallery", "story", "rsvp", "gift", "wishes", "closing"], motion: "zoom" },
  { key: "MINIMALIST_LUXE", variant: "luxe-minimal", label: "Modern Minimalist Luxe", mood: "Tipografi monumental, bidang putih dan potret geometris. Sedikit elemen, komposisi tegas.", tags: ["Modern", "Editorial", "Minimal"], colors: ["#f8f7f3", "#ffffff", "#20201e", "#69675f", "#847154", "#24231f", "#faf8f0", "#24231f", "#ffffff"], fonts: { display: "Bodoni Moda", body: "Manrope", script: "Bodoni Moda" }, order: ["cover", "couple", "quote", "event", "location", "countdown", "gallery", "story", "rsvp", "wishes", "gift", "closing"], motion: "fade" },
  { key: "EDITORIAL_CINEMATIC", variant: "luxe-editorial", label: "Luxury Editorial Cinematic", mood: "Potret layar penuh, headline majalah dan cerita berbab dalam nuansa mocha.", tags: ["Photography", "Cinematic", "Editorial"], colors: ["#eae0d3", "#f4ece1", "#403127", "#776454", "#93734a", "#33271f", "#fff4e5", "#4a3529", "#fff5e7"], fonts: { display: "Gilda Display", body: "Manrope", script: "Gilda Display" }, order: ["cover", "quote", "story", "couple", "gallery", "event", "countdown", "location", "rsvp", "gift", "wishes", "closing"], motion: "slide" },
  { key: "GARDEN_ROMANCE", variant: "luxe-garden", label: "Garden Botanical Romance", mood: "Taman ilustratif berlapis, siluet organik, sage dan olive yang hangat.", tags: ["Garden", "Botanical", "Natural"], colors: ["#f4f1e4", "#fbf9ed", "#394734", "#6c7562", "#7a8451", "#35422e", "#f9f3e2", "#52613c", "#fffbea"], fonts: { display: "Marcellus", body: "Figtree", script: "Parisienne" }, order: ["cover", "greeting", "couple", "story", "quote", "event", "location", "gallery", "countdown", "rsvp", "wishes", "gift", "closing"], motion: "slide" },
  { key: "ISLAMIC_NUSANTARA", variant: "luxe-islamic", label: "Islamic Elegant Nusantara", mood: "Arch berlapis, geometri delapan sudut, emerald dan emas antik yang khidmat.", tags: ["Islamic", "Architectural", "Nusantara"], colors: ["#f7f0df", "#fff9ec", "#183d32", "#637367", "#a88745", "#123d31", "#fff4d9", "#1b513e", "#fff7e4"], fonts: { display: "Cormorant Garamond", body: "Plus Jakarta Sans", script: "Pinyon Script" }, order: ["cover", "greeting", "quote", "couple", "event", "countdown", "location", "story", "gallery", "rsvp", "wishes", "gift", "closing"], motion: "fade" },
];

export const LUXE_PRESETS = Object.fromEntries(entries.map((entry) => {
  const [bg, surface, ink, muted, accent, deep, onDeep, btn, onBtn] = entry.colors;
  const custom = new Set(["cover", "couple", "event", "story", "gallery"]);
  const preset: Preset = {
    key: entry.key, label: entry.label, mood: entry.mood, tags: entry.tags,
    design: { palette: { bg, surface, ink, muted, accent, deep, onDeep, btn, onBtn }, fonts: entry.fonts,
      radius: "soft", ornament: "none", frame: false, motion: entry.motion, labels: "caps", button: "soft", bgImage: null,
      art: "editorial", foil: false, effects: { parallax: true, particles: true }, motionIntensity: "subtle", motionSpeed: 1, openingDuration: 1.4, ornamentDensity: "balanced" },
    sections: entry.order.map((type) => ({ type, variant: custom.has(type) ? entry.variant : SECTION_DEFS[type].variants[0].value,
      visible: true, content: { ...SECTION_DEFS[type].defaults }, style: { ...DEFAULT_STYLE, decor: false, width: "wide", pad: "lg" } })),
  };
  return [entry.key, preset];
})) as Record<LuxeKey, Preset>;
