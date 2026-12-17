import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DEFAULT_FX, DEFAULT_TEXT_EFFECTS, DEFAULT_THEME, sanitizeDoc, type Doc, type El, type TextEl } from "../lib/canvas/schema";
import { appendElements, orderedElements, reorderLayers, type LayerAction } from "../lib/canvas/layers";
import { layoutPage } from "../lib/canvas/layout";
import { textEffects, withOpacity } from "../lib/canvas/text-effects";
import { textBackgroundStyle, textInkStyle } from "../lib/canvas/text-style";
import { applyTheme } from "../lib/canvas/recolor";
import { ElementBody, elementBox, makeVars, PageCanvas } from "../components/studio/render";
import { auditEvent } from "./fixtures/invitation";
import { autoFlexOptions } from "../components/invitation/auto-flex/catalog";
import { restoreEverlastingInteractions } from "../lib/canvas/everlasting-interactions";
import { eventMapsUrl } from "../lib/maps";

const initial = sanitizeDoc({ pages: [{ id: "page", h: 1000, els: [
  { id: "text", type: "text", x: 40, y: 100, w: 300, h: 100, props: { text: "Save the\ndate", size: 40 } },
  { id: "flower", type: "asset", x: 40, y: 100, w: 300, h: 200, props: { asset: "ref-doodle-heart" } },
  { id: "shape", type: "shape", x: 60, y: 100, w: 200, h: 200, props: { fill: "#ff000033" } },
  { id: "photo", type: "image", x: 50, y: 400, w: 200, h: 100, props: { src: "{sampul}" } },
  { id: "guest", type: "widget", x: 50, y: 600, w: 280, h: 100, props: { widget: "guest" } },
] }] });
const ctx = { event: auditEvent(), editing: true };
const vars = makeVars(ctx);
const everlasting = auditEvent("EVERLASTING_ROYAL_GARDEN");
everlasting.design = { ...everlasting.design, autoFlex: { ...autoFlexOptions(), brideInstagram: "https://www.instagram.com/example_bride/" } };
const oldCopy = sanitizeDoc({ source: "EVERLASTING_ROYAL_GARDEN__V2", pages: [
  { id: "cover", fixed: true, els: [{ id: "open", type: "text", x: 100, y: 600, props: { text: "Open Invitation" } }] },
  { id: "social", fixed: true, els: [{ id: "instagram", type: "text", props: { text: "Instagram" } }] },
  { id: "date", fixed: true, els: [{ id: "countdown", type: "widget", props: { widget: "countdown" } }, { id: "calendar", type: "text", props: { text: "Simpan ke Kalender" } }] },
] });
const restored = sanitizeDoc(restoreEverlastingInteractions(oldCopy, everlasting));
assert.deepEqual(restored.pages[0].els[0].action, { kind: "open" });
assert.equal(restored.pages[0].els[0].y, 600);
assert.deepEqual(restored.pages[1].els[0].action, { kind: "link", href: "https://www.instagram.com/example_bride/", newTab: true });
assert.deepEqual(restored.pages[2].els[1].action, { kind: "link", href: "/api/calendar/layout-audit-only" });
const timer = restored.pages[2].els[0];
assert(timer.type === "widget" && timer.props.variant === "everlasting");
const mapsEvent = { ...everlasting, mapsUrl: "https://maps.app.goo.gl/example", akadVenue: "Lokasi Akad Uji", akadAddress: "Jalan Uji Akad 1" };
const mapsDoc = sanitizeDoc({ source: "EVERLASTING_ROYAL_GARDEN__V2", pages: [{ fixed: true, anchors: ["af-event"], els: [
  { id: "pill", type: "shape", x: 84.5, y: 780.6, w: 221, h: 41, props: { radius: 50 } },
  { id: "maps", type: "text", x: 124.2, y: 793.1, w: 89.4, h: 14.2, props: { text: "Google Maps" } },
  { id: "ceremony", type: "text", x: 211.6, y: 793.1, w: 77.5, h: 14.2, props: { text: "Akad Nikah" } },
  { id: "main", type: "text", props: { text: "Buka Google Maps" }, action: { kind: "link", href: "https://maps.app.goo.gl/old" } },
] }] });
const mapEls = sanitizeDoc(restoreEverlastingInteractions(mapsDoc, mapsEvent)).pages[0].els;
assert.deepEqual(mapEls[1].action, { kind: "maps", venue: "akad", hit: { x: -39.7, y: -12.5, w: 221, h: 41 } });
assert.deepEqual(mapEls[3].action, { kind: "maps", venue: "main" });
assert.equal(eventMapsUrl(mapsEvent, "main"), mapsEvent.mapsUrl);
assert.equal(new URL(eventMapsUrl(mapsEvent, "akad")!).searchParams.get("query"), "Lokasi Akad Uji, Jalan Uji Akad 1");
const unsafeDoc = sanitizeDoc({ pages: [{ els: [{ type: "text", action: { kind: "link", href: "javascript:alert(1)" } }] }] });
assert.equal(unsafeDoc.pages[0].els[0].action, undefined);
const livePage = sanitizeDoc({ pages: [{ h: 300, fixed: true, els: [
  { id: "form", type: "widget", y: 20, h: 200, props: { widget: "rsvp" } },
  { id: "divider", type: "shape", y: 240, h: 20 },
] }] }).pages[0];
const grown = layoutPage(livePage, vars, new Map([["form", 350]]));
assert.equal(grown.els.find(el => el.id === "divider")?.y, 390);
assert.equal(grown.height, 450);
const page = initial.pages[0];
const before = JSON.stringify(initial);
const ids = (els: El[]) => els.map(el => el.id);
assert.deepEqual(ids(orderedElements(page)), ["flower", "shape", "photo", "text", "guest"]);

const expectations: Record<LayerAction, string[]> = {
  front: ["shape", "photo", "text", "guest", "flower"],
  up: ["shape", "flower", "photo", "text", "guest"],
  back: ["flower", "shape", "photo", "text", "guest"],
  down: ["flower", "shape", "photo", "text", "guest"],
};
for (const action of ["front", "up", "back", "down"] as const) {
  const changed = reorderLayers(page, ["flower"], action);
  assert.deepEqual(ids(changed.els), expectations[action], action);
  const roundTrip = sanitizeDoc(JSON.parse(JSON.stringify({ ...initial, pages: [changed] })));
  assert.equal(roundTrip.pages[0].layerOrder, "manual");
  assert.deepEqual(ids(roundTrip.pages[0].els), expectations[action]);
  assert.deepEqual(ids(layoutPage(roundTrip.pages[0], vars).els), expectations[action]);
  const html = renderToStaticMarkup(createElement(PageCanvas, { page: roundTrip.pages[0], vars, ctx, measure: false }));
  const painted = [...html.matchAll(/data-el="([^"]+)"[^>]+style="([^"]+)"/g)];
  assert.deepEqual(painted.map(m => m[1]), expectations[action]);
  painted.forEach((m, i) => assert.ok(m[2].includes(`z-index:${i + 1}`)));
  assert.ok(!html.includes("quiet-"), "No implicit rectangular ornament cutouts");
}
const front = reorderLayers(page, ["flower"], "front");
assert.deepEqual(ids(reorderLayers(front, ["flower"], "down").els), ["shape", "photo", "text", "flower", "guest"]);
assert.deepEqual(ids(reorderLayers(front, ["flower"], "back").els), ids(orderedElements(page)));
assert.deepEqual(ids(reorderLayers(page, ["flower", "shape"], "up").els), ["photo", "flower", "shape", "text", "guest"]);
assert.deepEqual(ids(reorderLayers(page, ["text", "guest"], "down").els), ["flower", "shape", "text", "guest", "photo"]);
assert.deepEqual(ids(reorderLayers(page, ["flower", "text"], "front").els), ["shape", "photo", "guest", "flower", "text"]);
assert.equal(reorderLayers(page, ["missing"], "up"), page);
assert.deepEqual(ids(reorderLayers({ ...page, els: [] }, ["missing"], "down").els), []);
const added = appendElements(page, [{ ...page.els[1], id: "new-flower" }]);
assert.equal(added.layerOrder, "manual");
assert.equal(added.els.at(-1)?.id, "new-flower");
assert.equal(JSON.stringify(initial), before, "Layer edits must not mutate undo snapshots");

const text = page.els[0] as TextEl;
assert.equal(textBackgroundStyle(text).backgroundColor, "transparent");
assert.equal(textBackgroundStyle(text).display, "inline-block");
assert.equal(textBackgroundStyle(text).maxWidth, "100%");
assert.equal(textInkStyle(text).WebkitTextStrokeWidth, undefined);
assert.equal(textInkStyle(text).textShadow, undefined);
const defaultTextHtml = renderToStaticMarkup(createElement(ElementBody, { el: text, vars, ctx }));
assert.match(defaultTextHtml, /background-color:transparent/);
assert.doesNotMatch(defaultTextHtml, /background-color:#ffffff/);
const styled: TextEl = { ...text, props: { ...text.props, effects: {
  outline: { enabled: true, width: 2.5, color: "#112233" },
  shadow: { mode: "drop", color: "#aabbcc80", blur: 7, distance: 8, angle: 90 },
  background: { enabled: true, color: "#ffffff", opacity: 0.5, radius: 32, padding: 12 },
} } };
const styledDoc: Doc = { ...initial, pages: [{ ...page, els: [styled] }] };
const saved = sanitizeDoc(JSON.parse(JSON.stringify(styledDoc)));
assert.deepEqual((saved.pages[0].els[0] as TextEl).props.effects, styled.props.effects);
const styledHtml = renderToStaticMarkup(createElement(ElementBody, { el: styled, vars, ctx }));
assert.match(styledHtml, /background-color:#ffffff80/);
assert.match(styledHtml, /border-radius:calc\(32 \* var\(--u\)\)/);
assert.match(styledHtml, /-webkit-text-stroke-width:calc\(2\.5 \* var\(--u\)\)/);
assert.match(styledHtml, /text-shadow:calc\(0 \* var\(--u\)\) calc\(8 \* var\(--u\)\) calc\(7 \* var\(--u\)\) #aabbcc80/);
assert.equal(textInkStyle(styled).WebkitTextStrokeWidth, "calc(2.5 * var(--u))");
assert.equal(textInkStyle(styled).paintOrder, "stroke fill");
assert.equal(textInkStyle(styled).textShadow, "calc(0 * var(--u)) calc(8 * var(--u)) calc(7 * var(--u)) #aabbcc80");
assert.equal(textBackgroundStyle(styled).backgroundColor, "#ffffff80");
assert.equal(textBackgroundStyle(styled).borderRadius, "calc(32 * var(--u))");
assert.equal(textBackgroundStyle(styled).padding, "calc(12 * var(--u))");
assert.equal(withOpacity("#ffffff80", 0.5), "#ffffff40");
assert.equal(withOpacity("#ffffff", 0), "#ffffff00");
const glow = { ...styled, props: { ...styled.props, effects: { ...styled.props.effects!, shadow: { ...styled.props.effects!.shadow, mode: "glow" as const } } } };
assert.equal(textInkStyle(glow).textShadow, "calc(0 * var(--u)) calc(0 * var(--u)) calc(7 * var(--u)) #aabbcc80");
const removed = { ...styled, props: { ...styled.props, effects: DEFAULT_TEXT_EFFECTS } };
assert.equal(textBackgroundStyle(removed).backgroundColor, "transparent");
assert.equal(textInkStyle(removed).textShadow, undefined);
assert.equal(textInkStyle(removed).WebkitTextStrokeWidth, undefined);
const legacy = { ...text, fx: { ...DEFAULT_FX, shadow: 12 } };
assert.equal(textEffects(legacy).shadow.mode, "drop");
assert.equal(textBackgroundStyle(legacy).backgroundColor, "transparent");
assert.equal(elementBox(legacy).filter, undefined, "Text shadow must not shadow the bounding box");
assert.ok(textInkStyle(legacy).textShadow);
assert.equal(elementBox({ ...page.els[1], fx: { ...DEFAULT_FX, shadow: 12 } }).filter?.startsWith("drop-shadow"), true);
const recolored = applyTheme(styledDoc, { bg: "#ededed", surface: "#eeeeee" });
assert.equal((recolored.pages[0].els[0] as TextEl).props.effects?.background.color, "#eeeeee");
assert.equal(styled.props.effects?.background.color, "#ffffff", "Theme change is immutable");

const hostile = sanitizeDoc({ pages: [{ els: [{ ...styled, props: { ...styled.props, effects: {
  outline: { enabled: true, width: 10000, color: "url(https://evil)" },
  shadow: { mode: "invalid", color: "red;display:none", blur: -5, distance: Infinity, angle: 999 },
  background: { enabled: true, color: "bad", opacity: 40, padding: -5, radius: 999 },
} } }] }] });
const clean = (hostile.pages[0].els[0] as TextEl).props.effects!;
assert.equal(clean.outline.width, 12); assert.equal(clean.outline.color, DEFAULT_TEXT_EFFECTS.outline.color);
assert.equal(clean.shadow.mode, "none"); assert.equal(clean.shadow.blur, 0); assert.equal(clean.shadow.angle, 180);
assert.equal(clean.background.opacity, 1); assert.equal(clean.background.padding, 0); assert.equal(clean.background.radius, 200);
assert.equal(DEFAULT_THEME.bg, initial.theme.bg);
console.log("PASS: four layer controls, multi-selection, immutable snapshots, save/reload, renderer z-index, transparent text, outline, drop/glow, backdrop, legacy effects and sanitization.");
