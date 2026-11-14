import assert from "node:assert/strict";
import { PRESETS, TEMPLATE_KEYS } from "../components/invitation/presets";
import { LUXE_KEYS, LUXE_VARIANTS } from "../components/invitation/luxe/catalog";
import { resolveDesign, resolveDraft, switchTemplate } from "../components/invitation/resolve";
import { DEFAULT_STYLE, type SectionData } from "../components/invitation/design";

const original: SectionData[] = [
  { id: "cover-authored", type: "cover", variant: "full", visible: true, style: DEFAULT_STYLE, content: { image: "/uploads/private.webp", kicker: "Authored cover", showGuest: false } },
  { id: "event-authored", type: "event", variant: "cards", visible: true, style: DEFAULT_STYLE, content: { akadTitle: "Family ceremony", receptionTitle: "Celebration", extra: "Dinner | 19.00", showCalendar: false } },
  { id: "hidden-story", type: "story", variant: "cards", visible: false, style: DEFAULT_STYLE, content: { title: "Private story" } },
  { id: "extra-note", type: "text", variant: "plain", visible: true, style: DEFAULT_STYLE, content: { body: "Do not discard" } },
];
const before = JSON.stringify(original);
let sections = original;
for (const key of [...LUXE_KEYS, ...TEMPLATE_KEYS.filter(key => !LUXE_KEYS.includes(key as never))]) {
  sections = switchTemplate(key, sections);
  const draft = resolveDraft({ template: key, design: resolveDesign(key, PRESETS[key].design), sections });
  assert.ok(draft);
  for (const saved of original) {
    const result = draft.sections.find(row => row.id === saved.id);
    for (const [field, value] of Object.entries(saved.content)) assert.deepEqual(result?.content[field], value, `${key} changed ${field}`);
    assert.equal(result?.visible, saved.visible, `${key} changed visibility`);
  }
  assert.equal(new Set(draft.sections.map(s => s.id)).size, draft.sections.length);
  if (LUXE_KEYS.includes(key as never)) {
    for (const type of ["cover", "couple", "event", "story", "gallery"]) {
      assert.ok(LUXE_VARIANTS.includes(draft.sections.find(s => s.type === type)!.variant as never), `${key} lost ${type} variant during sanitization`);
    }
  }
}
assert.equal(JSON.stringify(original), before, "Switch mutated original input");
assert.equal(new Set(LUXE_KEYS.map(key => PRESETS[key].sections[0].variant)).size, 6);
console.log("Luxe + legacy switching: authored fields, visibility, IDs and draft presentation variants preserved.");
