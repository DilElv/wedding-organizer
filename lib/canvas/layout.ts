import { idealTextLength } from "../invitation-text";
import { BASE_W, fillText, type El, type Page, type TextEl, type TextVars } from "./schema";

export const SAFE_EDGE = 24;
export const CONTENT_GAP = 14;
export const isIllustration = (el: El) => el.type === "asset" && /ref-pasangan/.test(el.props.asset);
export const isContent = (el: El) => el.type === "text" || el.type === "image" || el.type === "widget" || isIllustration(el);
export const layerOf = (el: El) => el.type === "asset" ? 0 : el.type === "shape" ? 1 : el.type === "image" ? 2 : 3;
export const grows = (el: El) => el.type === "text" || (el.type === "widget" && !["map", "music", "countdown"].includes(el.props.widget));
export const needsQuietZone = (el: El) => el.type === "asset" || (el.type === "shape" && (el.props.shape === "line" || el.props.fill.endsWith("00")));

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
  const capacity = Math.max(1, textIdeal(el, 1));
  const lines = fillText(p.text, vars).split("\n").reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / capacity)), 0);
  return lines * p.size * Math.max(p.lineHeight, p.font === "script" ? 1.25 : 1.35);
}

/** Render-only reflow: never rewrites saved coordinates, IDs, authored copy or intentional photo collages. */
export function layoutPage(page: Page, vars: TextVars, measured: ReadonlyMap<string, number> = new Map()) {
  const els = page.els.map((source) => {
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
  const content = els.filter(isContent).sort((a, b) => a.y - b.y || a.x - b.x);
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

/** Cut out quiet zones from each decorative SVG, including its animation travel envelope. */
export function ornamentCutout(el: El, content: El[]) {
  // Filled panels are contrast surfaces, not line art.
  if (el.type === "asset" && /panel|tirai|paper-folds|tekstur|foto-latar/.test(el.props.asset)) return "M-10 -10h21v21h-21Z";
  const holes = content.filter(c => c.type === "text" || (c.type === "widget" && c.props.widget !== "music"));
  const travel = (el.anim?.scroll === "parallax" ? el.anim.amount : el.anim?.scroll === "depth" ? el.anim.amount * .6 : 0) + 12;
  const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
  const boxes = holes.map(c => ({ x: c.x - travel, y: c.y - travel, right: c.x + c.w + travel, bottom: c.y + c.h + travel }));
  // Union intersecting holes first: even/odd paths must not cancel each other at shared edges.
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (a.right < b.x || b.right < a.x || a.bottom < b.y || b.bottom < a.y) continue;
      boxes[i] = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom) };
      boxes.splice(j, 1); i = -1; break;
    }
  }
  return rect(-10, -10, 21, 21) + boxes.map(c => rect((c.x - el.x) / el.w, (c.y - el.y) / el.h, (c.right - c.x) / el.w, (c.bottom - c.y) / el.h)).join("");
}
