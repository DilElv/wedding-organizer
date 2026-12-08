import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AUTO_FLEX_KEYS, autoFlexOptions } from "../components/invitation/auto-flex/catalog";
import { AUTO_FLEX_FLOW, autoFlexModel, countdownParts } from "../components/invitation/auto-flex/engine";
import { PRESETS, standardSectionsFor } from "../components/invitation/presets";
import { resolveDesign, resolveSections, sanitizeSections, switchTemplate } from "../components/invitation/resolve";
import { parseAutoFlexForm } from "../lib/auto-flex-form";
import { contrastRatio } from "../lib/invitation-text";
import { autoFlexCanvas } from "../lib/canvas/auto-flex";
import { layoutPage, isContent, CONTENT_GAP } from "../lib/canvas/layout";
import { auditEvent } from "./fixtures/invitation";

assert.equal(AUTO_FLEX_KEYS.length, 4, "Only phase-one themes are advertised as ready");
for (const key of AUTO_FLEX_KEYS) {
  const event = auditEvent(key, true);
  event.design = { ...event.design, autoFlex: { ...autoFlexOptions(), photoMode: "without", groomNickname: "Muhammad Daffa Pratama", brideNickname: "Luffia Annisa Rahmawati", giftAddress: "Jalan Contoh No. 8" } };
  const before = JSON.stringify(event);
  assert.deepEqual(PRESETS[key].sections.map(s => s.type), [...AUTO_FLEX_FLOW]);
  assert.deepEqual(standardSectionsFor(key).map(s => s.type), [...AUTO_FLEX_FLOW]);
  const sections = sanitizeSections(event.sections);
  assert.ok(sections.every(s => s.variant === "autoflex"));
  assert.deepEqual(resolveSections(key, sections.map(s => ({ ...s, isVisible: s.visible }))).map(s => s.type), [...AUTO_FLEX_FLOW]);
  assert.deepEqual(switchTemplate(key, sections).map(s => s.type), [...AUTO_FLEX_FLOW]);
  const design = resolveDesign(key, JSON.parse(JSON.stringify(event.design)));
  assert.equal(design.autoFlex?.photoMode, "without");
  assert.equal(design.autoFlex?.giftAddress, "Jalan Contoh No. 8");
  assert.ok(contrastRatio(design.palette.ink, design.palette.surface) >= 4.5, "Guest card WCAG AA");
  assert.ok(contrastRatio(design.palette.onBtn, design.palette.btn) >= 4.5, "Button WCAG AA");
  const model = autoFlexModel(event);
  assert.equal(model.cover, null); assert.deepEqual(model.gallery, []);
  assert.equal(model.people[0].name, event.groomName);
  assert.equal(model.people[0].nickname, "Muhammad Daffa Pratama");
  assert.ok(!model.people[0].parents.includes("Putra dari Putra"));
  const photoModel = autoFlexModel({ ...event, design: { ...design, autoFlex: { ...design.autoFlex!, photoMode: "with" } } });
  assert.equal(photoModel.cover, event.coverImage); assert.equal(photoModel.gallery.length, 4);
  const doc = autoFlexCanvas(event);
  assert.equal(doc.pages.length, 10);
  assert.equal(doc.pageOrder, "manual", "Advanced fork preserves semantic ten-section order");
  const mapPages = doc.pages.flatMap((p, index) => p.els.some(e => e.type === "widget" && e.props.widget === "map") ? [index] : []);
  assert.deepEqual(mapPages, [5]);
  assert.ok(!doc.pages.flatMap(p => p.els).some(e => e.type === "image"), "No-photo canvas has no image slots");
  for (const page of doc.pages) {
    const content = layoutPage(page, { pria: event.groomName, wanita: event.brideName, ortu_pria: event.groomParents || "", ortu_wanita: event.brideParents || "", hari: "Minggu", tanggal: "6 Juni 2027", jam: "08.00", tamu: "Bapak Nama Tamu Panjang dan Keluarga", lokasi: event.venue, alamat: event.address }).els.filter(isContent).sort((a,b) => a.y - b.y);
    for (const [i, a] of content.entries()) for (const b of content.slice(i + 1)) {
      if (a.x >= b.x + b.w || b.x >= a.x + a.w) continue;
      assert.ok(b.y >= a.y + a.h + CONTENT_GAP - .01, `${key}: canvas content must flow without overlap`);
    }
  }
  assert.equal(JSON.stringify(event), before, "Conversion never mutates public source");
  console.log(`${key}: ten sections, photo modes, long names, contrast, serialization, canvas fork and map placement PASS`);
}
assert.deepEqual(countdownParts("2027-01-02T01:01:01Z", Date.parse("2027-01-01T00:00:00Z")), [1,1,1,1]);
assert.deepEqual(countdownParts("2020-01-01T00:00:00Z", Date.now()), [0,0,0,0]);
assert.deepEqual(countdownParts("invalid", Date.now()), [0,0,0,0]);
assert.equal(autoFlexOptions({ groomInstagram: "javascript:alert(1)", photoMode: "invalid" }).groomInstagram, "");
const form = new FormData();
for (const [k,v] of Object.entries({ template: "BLUSH_BLOSSOM", groomName: "Muhammad Daffa Pratama", brideName: "Luffia Annisa Rahmawati", eventDate: "2027-06-06T08:00", timezone: "Asia/Jakarta", venue: "Masjid", address: "Jalan Contoh", photoMode: "without" })) form.set(k,v);
assert.equal(parseAutoFlexForm(form).groomName, "Muhammad Daffa Pratama");
form.set("accounts", JSON.stringify([{ kind: "BANK", provider: "BCA", accountNumber: "", holder: "Daffa" }]));
assert.throws(() => parseAutoFlexForm(form));
form.set("accounts", "[]"); form.set("liveStreamUrl", "javascript:alert(1)"); assert.throws(() => parseAutoFlexForm(form));
console.log("PASS: form validation, incomplete accounts, safe links, expired countdown, four reference themes.");

const v2Themes = [
  { key: "BLUSH_BLOSSOM", folder: "blush", layout: "blush-v2", parts: ["blush-layered-cover", "blush-garden-hero", "blush-stacked-ovals", "blush-vine-story"] },
  { key: "ROMANTIC_01", folder: "romantic", layout: "romantic-v2", parts: ["romantic-mirror-cover", "romantic-editorial-intro", "romantic-alternating-capsules", "romantic-night-countdown", "romantic-blue-event", "romantic-blue-stream", "romantic-editorial-gallery", "romantic-editorial-story", "romantic-gift-cards", "romantic-lavender-finale"] },
  { key: "SUNFLOWER_GRACE", folder: "sunflower", layout: "sunflower-v2", parts: ["sunflower-stone-arch-cover", "sunflower-arch-hero", "sunflower-wreath-quote", "sunflower-capsule-profiles", "sunflower-olive-countdown", "sunflower-garden-event", "sunflower-stream-cards", "sunflower-tight-gallery", "sunflower-story-panel", "sunflower-garden-gifts", "sunflower-meadow-finale"] },
  { key: "ISLAMIC_NABAWI", folder: "nabawi", layout: "nabawi-v2", parts: ["nabawi-stepped-cover", "nabawi-garden-hero", "nabawi-panel-quote", "nabawi-arched-profiles", "nabawi-arched-profile", "nabawi-sage-countdown", "nabawi-garden-event", "nabawi-stream-panels", "nabawi-framed-gallery", "nabawi-story-panel", "nabawi-gold-gift-panel", "nabawi-garden-finale"] },
];
for (const { key, folder, parts } of v2Themes) {
  const layout = readFileSync(`components/invitation/auto-flex/themes/${folder}/layout.tsx`, "utf8");
  const cover = key === "BLUSH_BLOSSOM" ? readFileSync("components/invitation/auto-flex/themes/blush/cover.tsx", "utf8") : "";
  const shellSource = cover + layout;
  assert.deepEqual([...shellSource.matchAll(/<(?:SectionShell|BlushSection) type="([a-z]+)"/g)].map(match => match[1]), [...AUTO_FLEX_FLOW], `${key}: semantic data mapping remains intact`);
  for (const part of parts) assert.ok(shellSource.includes(`data-af-part="${part}"`) || shellSource.includes(`part="${part}"`), `${key} includes ${part}`);
  assert.ok(layout.indexOf('<MapBlock event=') > layout.indexOf('data-af-part="event-cards"'), `${key}: Map remains below the two event cards`);
  assert.ok(!/style=\{\{[^}]*position/.test(layout), `${key}: no inline absolutely positioned text`);
}
const shell = readFileSync("components/invitation/auto-flex/invitation.tsx", "utf8");
for (const { key, layout } of v2Themes) {
  assert.ok(shell.includes(`${key}: {`), `${key} is registered in the shell`);
  assert.ok(shell.includes(`layout: "${layout}"`), `${key} has its own layout marker`);
}
for (const flag of ["effects.parallax", "effects.particles", "motionIntensity", "prefers-reduced-motion"]) assert.ok(shell.includes(flag), `Shell consumes ${flag}`);
const blushCss = readFileSync("components/invitation/auto-flex/themes/blush/cover.module.css", "utf8");
const blushLayout = readFileSync("components/invitation/auto-flex/themes/blush/layout.tsx", "utf8");
assert.ok(blushCss.includes("min-height: max(44px"), "Blush cover preserves a 44px touch target");
assert.ok(contrastRatio("#54283a", "#eaa3ba") >= 4.5, "Blush cover button meets AA contrast");
assert.ok(contrastRatio("#54283a", "#e497b0") >= 4.5, "Blush cover hover meets AA contrast");
assert.ok(blushCss.includes(".motion.opened .copy > * { animation: none; }"), "Blush cover entrance cannot restart after opening");
assert.ok(blushLayout.includes("function BlushIntro("), "Blush parallax mounts with its intro");
assert.ok(blushLayout.includes("focus({ preventScroll: true })"), "Blush opening transfers keyboard focus without a second scroll");
console.log("PASS: Blush, Romantic, Sunflower and Nabawi v2 compositions, semantic parts, Maps placement, persisted motion settings.");

const thumbnail = readFileSync("components/invitation/auto-flex/themes/blush/thumbnail.tsx", "utf8");
assert.ok(thumbnail.includes('data-blush-thumbnail="living-garden-2"'), "Thumbnail identifies the actual current artwork");
assert.ok(!thumbnail.includes('preserveAspectRatio="none"'), "Landscape thumbnail never stretches portrait artwork");
assert.ok(!blushLayout.includes("setTimeout"), "The Blush layout does not race the shell opening timer");
const parallax = readFileSync("components/invitation/auto-flex/kit/use-parallax.ts", "utf8");
assert.ok(parallax.includes("invitationScrollRoot(element)"), "Parallax uses the preview's actual scroll container");
console.log("PASS: Blush current thumbnail, proportional art, single opening clock and dialog scroll root.");
