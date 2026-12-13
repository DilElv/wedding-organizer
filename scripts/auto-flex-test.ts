import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AUTO_FLEX_KEYS, SUPPORTED_AUTO_FLEX_KEYS, autoFlexChoices, autoFlexOptions } from "../components/invitation/auto-flex/catalog";
import { createHash } from "node:crypto";
import { AUTO_FLEX_FLOW, autoFlexModel, countdownParts } from "../components/invitation/auto-flex/engine";
import { PRESETS, standardSectionsFor } from "../components/invitation/presets";
import { resolveDesign, resolveSections, sanitizeSections, switchTemplate } from "../components/invitation/resolve";
import { parseAutoFlexForm } from "../lib/auto-flex-form";
import { contrastRatio } from "../lib/invitation-text";
import { autoFlexCanvas } from "../lib/canvas/auto-flex";
import { layoutPage, isContent, CONTENT_GAP } from "../lib/canvas/layout";
import { auditEvent } from "./fixtures/invitation";

assert.deepEqual([...AUTO_FLEX_KEYS], ["BLUSH_BLOSSOM", "EVERLASTING_ROYAL_GARDEN", "ROYAL_MALAY_HERITAGE"], "Only active Auto-Flex templates are advertised");
for (const key of SUPPORTED_AUTO_FLEX_KEYS) {
  assert.ok(autoFlexChoices(key).includes(key), "An existing project can keep its original theme");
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
console.log("PASS: form validation, incomplete accounts, safe links, expired countdown, active themes.");

const v2Themes = [
  { key: "EVERLASTING_ROYAL_GARDEN", folder: "everlasting", layout: "everlasting-v1", parts: ["everlasting-royal-letter", "everlasting-velvet-hero", "everlasting-storybook", "everlasting-two-souls", "everlasting-save-our-date", "everlasting-palace-ceremony", "everlasting-venue-journey", "everlasting-love-story", "everlasting-royal-memories", "everlasting-letter", "everlasting-rsvp", "everlasting-book-of-wishes", "everlasting-token-of-love", "everlasting-forever-garden"] },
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
// Stage3 locked target replaces the legacy Living Garden CSS. Test active sources.
const blushCss = readFileSync("components/invitation/auto-flex/themes/blush/reference.module.css", "utf8");
const blushOpening = readFileSync("components/invitation/auto-flex/themes/blush/reference-opening.tsx", "utf8");
const blushManifest = JSON.parse(readFileSync("public/auto-flex/blush/reference/asset-manifest.json", "utf8"));
const blushLayout = readFileSync("components/invitation/auto-flex/themes/blush/layout.tsx", "utf8");
assert.equal(blushManifest.assets.length, 29, "All artwork slots are tracked");
assert.equal(blushManifest.positioning.coverLiveStackReferenceY.button, 611);
assert.ok(blushCss.includes("grid-template-columns:repeat(2,minmax(0,1fr))!important"), "S08 countdown is 2×2");
assert.ok(blushCss.includes("#ffdfd9") && blushCss.includes("#fbdfe1") && blushCss.includes("#f6e9e1"), "Distinct locked grounds");
for (const [foreground, background] of [["#0c090c", "#eaa4b7"], ["#0c090c", "#4c9e69"], ["#fcfaf8", "#da1a22"], ["#625154", "#fcfaf8"]]) assert.ok(contrastRatio(foreground, background) >= 4.5, "Authorized reference-control exception meets text AA");
assert.ok(blushCss.includes('color:#0c090c!important'), 'Reference rose fills retain accessible dark labels');
assert.ok(blushOpening.includes('Lewati animasi'), "The compressed opening remains skippable");
assert.ok(blushLayout.includes("function BlushIntro("), "Blush parallax mounts with its intro");
assert.ok(blushLayout.includes("focus({ preventScroll: true })"), "Blush opening transfers keyboard focus without a second scroll");
form.set("template", "ROYAL_MALAY_HERITAGE");
form.set("liveStreamUrl", "");
form.set("groomInstagram", "https://example.org/groom");
form.set("giftAddress", "Jalan Cendana 8");
const malay = parseAutoFlexForm(form);
const options = resolveDesign(malay.template, {autoFlex: autoFlexOptions(malay)}).autoFlex;
assert.equal(options?.groomInstagram, "https://example.org/groom");
assert.equal(options?.giftAddress, "Jalan Cendana 8");
const folder = "public/auto-flex/royal-malay-heritage/";
const manifest = JSON.parse(readFileSync(folder + "asset-manifest.json", "utf8"));
assert.equal(manifest.assets.length, 11);
for (const asset of manifest.assets) {
  const digest = createHash("sha256").update(readFileSync(folder + asset.file)).digest("hex");
  assert.equal(digest, asset.sha256, asset.id);
}
console.log("PASS: Royal Malay Heritage editor data and integrity of all 11 delivery assets.");

const thumbnail = readFileSync("components/invitation/auto-flex/themes/blush/thumbnail.tsx", "utf8");
assert.ok(thumbnail.includes('data-blush-thumbnail="reference-preview-8"'), "Thumbnail identifies the active reference preview artwork");
assert.ok(!thumbnail.includes('garden-gazebo') && !thumbnail.includes('pond-garden'), 'Picker does not advertise retired non-reference scenes');
assert.ok(!thumbnail.includes('preserveAspectRatio="none"'), "Landscape thumbnail never stretches portrait artwork");
assert.ok(!blushLayout.includes("setTimeout"), "The Blush layout does not race the shell opening timer");
const parallax = readFileSync("components/invitation/auto-flex/kit/use-parallax.ts", "utf8");
assert.ok(parallax.includes("invitationScrollRoot(element)"), "Parallax uses the preview's actual scroll container");
console.log("PASS: Blush current thumbnail, proportional art, single opening clock and dialog scroll root.");
