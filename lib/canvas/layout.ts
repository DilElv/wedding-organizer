import { idealTextLength } from "../invitation-text";
import { BASE_W, fillText, type El, type Page, type TextEl, type TextVars } from "./schema";
import { orderedElements } from "./layers";
import { textEffects } from "./text-effects";

export const SAFE_EDGE = 24;
export const CONTENT_GAP = 14;
export const isIllustration = (el: El) => el.type === "asset" && /ref-pasangan/.test(el.props.asset);
export const isContent = (el: El) => el.type === "text" || el.type === "image" || el.type === "widget" || isIllustration(el);
export const grows = (el: El) => el.type === "text" || (el.type === "widget" && !["map", "music", "countdown"].includes(el.props.widget));

export function textIdeal(el: TextEl, lines = 2) {
  return idealTextLength(el.w, el.props.size, lines, el.props.letterSpacing);
}

export function visualBleed(el: El) {
  if (el.type !== "image") return { x: 0, y: 0 };
  const angle = Math.abs(el.rot) * Math.PI / 180;
  return { x: Math.max(0, (Math.abs(Math.cos(angle)) * el.w + Math.abs(Math.sin(angle)) * el.h - el.w) / 2),
    y: Math.max(0, (Math.abs(Math.cos(angle)) * el.h + Math.abs(Math.sin(angle)) * el.w - el.h) / 2) };
}

function estimateText(el: TextEl, vars: TextVars) {
  const p = el.props;
  const bg = textEffects(el).background;
  const padding = bg.enabled ? bg.padding * 2 : 0;
  const capacity = Math.max(1, textIdeal({ ...el, w: Math.max(1, el.w - padding) }, 1));
  const lines = fillText(p.text, vars).split("\n").reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / capacity)), 0);
  return lines * p.size * Math.max(p.lineHeight, p.font === "script" ? 1.25 : 1.35) + padding;
}

/** Render-only reflow: never rewrites saved coordinates, IDs, authored copy or intentional photo collages. */
export function layoutPage(page: Page, vars: TextVars, measured: ReadonlyMap<string, number> = new Map()) {
  if (page.fixed) {
    // Keep imported positions verbatim, except when a live form grows beyond its
    // original slot (e.g. RSVP errors, QR result, or more wishes).
    const els = orderedElements(page);
    const growth = els.flatMap(el => {
      const extra = (measured.get(el.id) ?? 0) - el.h;
      return el.type === "widget" && grows(el) && extra > 1 ? [{ after: el.y + el.h, extra }] : [];
    });
    if (!growth.length) return { els, height: page.h };
    const shift = (y: number) => growth.reduce((sum, item) => sum + (y >= item.after - 1 ? item.extra : 0), 0);
    return { els: els.map(el => ({ ...el, y: el.y + shift(el.y) })), height: Math.max(page.h + shift(page.h), ...growth.map(item => item.after + shift(item.after) + 16)) };
  }
  const els = orderedElements(page).map((source) => {
    const el = { ...source };
    if (el.type === "text" || el.type === "widget") {
      el.w = Math.min(el.w, BASE_W - SAFE_EDGE * 2);
      el.x = Math.max(SAFE_EDGE, Math.min(el.x, BASE_W - SAFE_EDGE - el.w));
      el.rot = 0;
    }
    if (grows(el)) el.h = measured.get(el.id) ?? (el.type === "text" ? estimateText(el, vars) : el.h);
    if (el.type === "image") {
      const scale = Math.min(1, (BASE_W - 24) / (el.w + visualBleed(el).x * 2));
      el.w *= scale; el.h *= scale;
      const bleed = visualBleed(el).x;
      el.x = Math.max(12 + bleed, Math.min(el.x, BASE_W - 12 - bleed - el.w));
    }
    return el;
  });
  const content = els.filter(isContent).sort((a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id));
  const placed: El[] = [];
  for (const el of content) {
    for (const previous of placed) {
      const a = visualBleed(previous), b = visualBleed(el);
      if (previous.x - a.x >= el.x + el.w + b.x || el.x - b.x >= previous.x + previous.w + a.x) continue;
      // Photo collages may deliberately overlap each other; never let text or controls overlap.
      if (el.type === "image" && previous.type === "image") continue;
      el.y = Math.max(el.y, previous.y + previous.h + a.y + b.y + CONTENT_GAP);
    }
    placed.push(el);
  }
  // Keep ornamental photo frames attached when a wrapped heading pushes its portrait down.
  for (const el of els) if (el.type === "asset" && /bingkai|gerbang|doodle-heart|ukir-portal/.test(el.props.asset)) {
    const original = page.els.find(e => e.id === el.id)!;
    const anchors = page.els.filter(candidate => {
      if (candidate.type !== "image" && !(el.props.asset.includes("doodle-heart") && candidate.type === "text")) return false;
      const cx = candidate.x + candidate.w / 2, cy = candidate.y + candidate.h / 2;
      return cx >= original.x && cx <= original.x + original.w && cy >= original.y && cy <= original.y + original.h;
    });
    const anchor = anchors[0];
    const moved = anchor && els.find(e => e.id === anchor.id);
    if (anchor && moved) { el.x += moved.x - anchor.x; el.y += moved.y - anchor.y; }
  }
  const height = Math.max(page.h, ...content.map(el => el.y + el.h + visualBleed(el).y + SAFE_EDGE));
  const growth = height - page.h;
  if (growth > 0) for (const el of els) {
    if (isContent(el)) continue;
    if (el.y > page.h * .75) el.y += growth;
    else if (el.y < 50 && el.h > page.h * .85) el.h += growth;
  }
  return { els, height };
}
