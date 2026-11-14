import assert from "node:assert/strict";
import { CULTURAL_KEYS } from "../components/invitation/presets";
import { resolveDesign, resolveDraft, sanitizeSections, switchTemplate } from "../components/invitation/resolve";
import { DEFAULT_STYLE, type SectionData } from "../components/invitation/design";

const authored: SectionData[] = [
  { id: "authored-cover", type: "cover", variant: "full", visible: true, style: DEFAULT_STYLE, content: { kicker: "Our own words", image: "/uploads/ours.webp", showGuest: false } },
  { id: "authored-extra", type: "text", variant: "a", visible: false, style: DEFAULT_STYLE, content: { title: "Private family note", text: "Keep this content" } },
];
let current = authored;
for (const key of CULTURAL_KEYS) {
  current = switchTemplate(key, current);
  for (const original of authored) {
    const retained = current.find((section) => section.id === original.id);
    assert.deepEqual(retained?.content, original.content, `${key} lost authored content`);
    assert.equal(retained?.visible, original.visible);
  }
  const draft = resolveDraft({ template: key, design: resolveDesign(key, {}), sections: current });
  assert.equal(draft?.template, key);
  assert.equal(draft?.sections.length, current.length);
  assert.equal(sanitizeSections(current).length, current.length);
  assert.equal(new Set(current.map((section) => section.id)).size, current.length);
}
assert.equal(resolveDraft({ template: "__proto__", sections: [] }), null);
assert.equal(resolveDraft({ template: "MINANGKABAU" }), null);
console.log("All six template switches preserve authored content and visibility; draft round-trips pass.");
