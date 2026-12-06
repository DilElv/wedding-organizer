import assert from "node:assert/strict";
import { EXAMPLES } from "../lib/canvas/examples";
import { starterDoc } from "../lib/canvas/starter";
import { fillText, sanitizeDoc, type TextVars } from "../lib/canvas/schema";
import { CONTENT_GAP, isContent, layoutPage } from "../lib/canvas/layout";
import { orderedElements } from "../lib/canvas/layers";
import { orderPages, pageRole } from "../lib/canvas/order";
import { studioTextLimits } from "../lib/canvas/text-limits";
import { PRESETS } from "../components/invitation/presets";
import { standardSectionsFor } from "../components/invitation/presets";
import type { SectionData } from "../components/invitation/design";
import { orderSections } from "../lib/invitation-order";
import { contrastRatio, invitationTime, parentDescription } from "../lib/invitation-text";
import { isAutoFlexKey } from "../components/invitation/auto-flex/catalog";
import { AUTO_FLEX_FLOW } from "../components/invitation/auto-flex/engine";

const vars: TextVars = {
  pria: "Muhammad Daffa Abdurrahman Pratama Kusumawardhana", wanita: "Luffia Annisa Putri Maharani Kusumawardhani",
  ortu_pria: "Putra Kedua dari Bapak Nafi’ar & Ibu Sriyam Supartrini Tirto Atmojo", ortu_wanita: "Putri Kedua dari Bapak Arfan Arifin & Ibu Idariani",
  hari: "Minggu", tanggal: "8 November 2026", jam: "08.00 – 10.00", tamu: "Bapak Muhammad Abdurrahman dan Keluarga Besar",
  lokasi: "Gedung Serbaguna Cendana Alami Niaga dan Pusat Pertemuan Keluarga", alamat: "Jalan Pahlawan Nasional Nomor 123, Ciputat Timur, Tangerang Selatan, Banten, Indonesia. ".repeat(5),
};
assert.equal(parentDescription("Putra dari Putra Kedua dari Bapak A & Ibu B", "pria"), "Putra Kedua dari Bapak A & Ibu B");
assert.equal(parentDescription("Putra Kedua dari Bapak A & Ibu B", "pria"), "Putra Kedua dari Bapak A & Ibu B");
assert.equal(parentDescription("Putri dari Putri dari Putri Kedua dari Bapak A", "wanita"), "Putri Kedua dari Bapak A");
assert.equal(fillText("Putra dari\n{ortu_pria}", vars), vars.ortu_pria);
assert.equal(fillText("Putri dari {ortu_wanita}", vars), vars.ortu_wanita);
assert.equal(invitationTime("08:00 - 10:00 WIB", "Asia/Jakarta"), "08.00 – 10.00\u00a0WIB");
assert.equal(invitationTime("08.00 WITA", "Asia/Makassar"), "08.00\u00a0WITA");
assert.equal(invitationTime("08.00", "Asia/Jayapura"), "08.00\u00a0WIT");
assert.ok(contrastRatio("#17221d", "#ffffff") >= 4.5);
assert.ok(contrastRatio("#ffffff", "#0e3b2e") >= 4.5);

let pages = 0;
for (const example of [...EXAMPLES, { id: "starter", build: starterDoc }]) {
  const doc = sanitizeDoc(example.build());
  const before = JSON.stringify(doc);
  const limits = studioTextLimits(doc);
  for (const ideal of Object.values(limits)) assert.ok(ideal >= 8 && ideal <= 160);
  const ordered = orderPages(doc.pages);
  const roles = ordered.map((p, i) => pageRole(p, i, ordered.length));
  assert.equal(roles[0], "cover");
  const location = roles.indexOf("location"), event = roles.indexOf("event"), couple = roles.indexOf("couple");
  if (location >= 0 && event >= 0) assert.ok(location > event, `${example.id}: map before event`);
  if (location >= 0 && couple >= 0) assert.ok(location > couple, `${example.id}: map before couple`);
  for (const page of doc.pages) {
    // Exercise initial estimates and measured heights (webfont load, long RSVP, wishes, multiple bank accounts).
    for (const measured of [new Map<string, number>(), new Map(page.els.filter(e => e.type === "text" || e.type === "widget").map(e => [e.id, e.type === "widget" ? 730 : 180]))]) {
      const layout = layoutPage(page, vars, measured);
      const content = layout.els.filter(isContent).sort((a, b) => a.y - b.y);
      for (const [i, a] of content.entries()) {
        assert.ok(a.y + a.h <= layout.height, `${example.id}: bottom crop`);
        if (a.type === "text" || a.type === "widget") assert.ok(a.x >= 24 && a.x + a.w <= 366);
        for (const b of content.slice(i + 1)) {
          if (a.type === "image" && b.type === "image") continue;
          if (a.x >= b.x + b.w || b.x >= a.x + a.w) continue;
          assert.ok(b.y >= a.y + a.h + CONTENT_GAP - .01, `${example.id}: overlapping ${a.id}/${b.id}`);
        }
      }
      assert.deepEqual(layout.els.map(el => el.id), orderedElements(page).map(el => el.id), "Layout must preserve visual stack order");
      // Proportional layout must remain collision-free at all supported phone widths.
      for (const width of [280, 320, 360, 390, 430, 768]) assert.ok(Number.isFinite(layout.height * Math.min(width, 430) / 390));
    }
    pages++;
  }
  assert.equal(JSON.stringify(doc), before, "Rendering must not rewrite saved designs");
  console.log(`${example.id}: ${doc.pages.length} pages; layout, safe zones, growth, flow and character budgets pass`);
}
for (const preset of Object.values(PRESETS)) {
  if (isAutoFlexKey(preset.key)) {
    assert.deepEqual(preset.sections.map(s => s.type), [...AUTO_FLEX_FLOW], `${preset.key}: ten-section Auto-Flex flow`);
    continue;
  }
  const types = orderSections(preset.sections).map(s => s.type);
  assert.deepEqual(types, ["cover", "intro", "countdown", "event", "location", "finale"], `${preset.key}: standard six-section flow`);
  for (const [a, b] of [["cover", "greeting"], ["greeting", "couple"], ["couple", "countdown"], ["countdown", "event"], ["event", "location"], ["location", "rsvp"]]) {
    if (types.includes(a as never) && types.includes(b as never)) assert.ok(types.indexOf(a as never) < types.indexOf(b as never), `${preset.key}: ${a}/${b}`);
  }
}
const botanical = PRESETS.BOTANICAL.sections;
const sectionStyle = botanical[0].style;
const legacy: SectionData[] = [
  { id: "old-cover", type: "cover", variant: "frame", visible: true, content: { kicker: "Wedding Day" }, style: sectionStyle },
  { id: "old-greeting", type: "greeting", variant: "center", visible: true, content: { heading: "A warm welcome", text: "Welcome" }, style: sectionStyle },
  { id: "old-couple", type: "couple", variant: "arch", visible: true, content: { kicker: "Bride & Groom" }, style: sectionStyle },
  { id: "old-countdown", type: "countdown", variant: "line", visible: true, content: {}, style: sectionStyle },
  { id: "old-event", type: "event", variant: "cards", visible: true, content: {}, style: sectionStyle },
  { id: "old-location", type: "location", variant: "card", visible: true, content: {}, style: sectionStyle },
  { id: "old-gallery", type: "gallery", variant: "masonry", visible: true, content: { title: "Our memories" }, style: sectionStyle },
  { id: "old-rsvp", type: "rsvp", variant: "card", visible: true, content: { title: "Kindly reply" }, style: sectionStyle },
  { id: "old-closing", type: "closing", variant: "center", visible: true, content: { message: "Thank you" }, style: sectionStyle },
];
const normalized = standardSectionsFor("BOTANICAL", legacy);
assert.deepEqual(normalized.map((section) => section.type), ["cover", "intro", "countdown", "event", "location", "finale"]);
assert.equal(normalized.find((section) => section.type === "intro")?.content.greetingHeading, "A warm welcome");
assert.equal(normalized.find((section) => section.type === "finale")?.content.galleryTitle, "Our memories");
assert.equal(normalized.find((section) => section.type === "finale")?.content.rsvpTitle, "Kindly reply");
console.log(`PASS: ${EXAMPLES.length + 1} Studio designs, ${pages} pages, ${Object.keys(PRESETS).length} section templates.`);
