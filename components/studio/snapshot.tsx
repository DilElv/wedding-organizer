"use client";

// Salin template Auto-Flex apa adanya ke dokumen Studio.
// Template asli dirender di luar layar (lebar 390, tanpa animasi), lalu setiap elemen yang terlihat
// diubah menjadi elemen kanvas pada posisi, ukuran, rotasi, warna, dan font yang sama persis:
// gambar → aset/gambar, teks → teks, kotak/tombol/garis → bentuk, latar CSS → gambar latar,
// formulir/peta/hitung mundur/hadiah → widget Studio. Halaman ditandai `fixed` agar tidak di-reflow.

import { canvasSource } from "@/lib/canvas/auto-flex";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AutoFlexInvitation } from "@/components/invitation/auto-flex/invitation";
import type { InvitationEvent } from "@/components/invitation/types";
import { BASE_H, BASE_W, newId, sanitizeDoc, type Anim, type AnimLoop, type Doc, type El, type ImageMask, type Page, type TextVars, type Theme, type WidgetKind } from "@/lib/canvas/schema";
import { ASSETS } from "./assets";

const ASSET_BY_SRC = new Map(ASSETS.filter((a) => a.src).map((a) => [a.src!, a]));
const MAX_PAGE_H = BASE_H * 6;

// ---------- warna ----------
/** Warna CSS apa pun (rgb, color(srgb …), oklab, color-mix) → rgb(a) lewat kanvas 1×1. */
let probe: CanvasRenderingContext2D | null = null;
function toRgb(color: string) {
  probe ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  if (!probe) return null;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000"; probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  return `rgba(${r}, ${g}, ${b}, ${a / 255})`;
}
function hex(color: string): string | null {
  if (!color || color === "transparent" || color === "none") return null;
  if (!/^(rgba?\(|#)/.test(color)) { const rgb = toRgb(color); if (!rgb) return null; color = rgb; }
  const m = color.match(/rgba?\(([^)]+)\)/);
  if (!m) return color.startsWith("#") ? color : null;
  const [r, g, b, a = "1"] = m[1].split(/[\s,/]+/).filter(Boolean);
  const alpha = Number(a);
  if (alpha <= 0.01) return null;
  const h = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
  return `#${h(+r)}${h(+g)}${h(+b)}${alpha < 0.995 ? h(alpha * 255) : ""}`;
}
const firstColor = (gradient: string) => { const m = gradient.match(/rgba?\([^)]+\)/); return m ? hex(m[0]) : null; };

// ---------- transform kumulatif ----------
type Xf = { rot: number; sx: number; sy: number };
function ownTransform(cs: CSSStyleDeclaration): Xf {
  let rot = 0, sx = 1, sy = 1;
  if (cs.transform && cs.transform !== "none") {
    const m = new DOMMatrixReadOnly(cs.transform);
    sx = Math.hypot(m.a, m.b); sy = Math.hypot(m.c, m.d);
    if (m.a * m.d - m.b * m.c < 0) sy = -sy;
    rot = (Math.atan2(m.b, m.a) * 180) / Math.PI;
  }
  if (cs.rotate && cs.rotate !== "none") { const d = parseFloat(cs.rotate.split(" ").pop()!); if (Number.isFinite(d)) rot += cs.rotate.includes("rad") ? (d * 180) / Math.PI : d; }
  if (cs.scale && cs.scale !== "none") { const [a, b = a] = cs.scale.split(" ").map(Number); sx *= a; sy *= b; }
  return { rot, sx, sy };
}
function cumulative(el: Element, stop: Element): Xf {
  const out = { rot: 0, sx: 1, sy: 1 };
  for (let n: Element | null = el; n && n !== stop; n = n.parentElement) {
    const t = ownTransform(getComputedStyle(n));
    out.rot += t.rot; out.sx *= t.sx; out.sy *= t.sy;
  }
  return out;
}

// ---------- gerak ----------
const LOOP: Record<string, AnimLoop> = { swing: "swing", float: "float", glow: "pulse", tilt: "sway", shimmer: "shimmer", sway: "sway" };
function motionOf(el: Element): Anim | undefined {
  const classes = (el.getAttribute("class") ?? "").split(/\s+/);
  const loop = classes.map((c) => c.match(/(?:^|[_-])(swing|float|glow|tilt|shimmer|sway)(?:[_-]|$)/)?.[1]).find(Boolean);
  const rise = Boolean(el.closest("[class*='rise']"));
  if (!loop && !rise) return undefined;
  return { in: rise ? "rise" : "fade", dur: 0.8, delay: 0, loop: loop ? LOOP[loop] : "none", speed: 1, scroll: "none", amount: 40 };
}

/** clip-path yang benar-benar memotong (inset(0) sisa animasi tidak dihitung). */
const clips = (c: CSSStyleDeclaration) => c.clipPath !== "none" && !/^inset\((\s*0(px|%)?)+\s*\)$/.test(c.clipPath);
const isVisible = (el: Element) => (el as HTMLElement).checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;

export type Uploader = (file: File) => Promise<string | null>;
type Ctx = { upload?: Uploader; section: HTMLElement; top: number; left: number; theme: Theme; fonts: { display: string; body: string; script: string }; tokens: [string, string][]; photos: Map<string, string>; out: { el: El; z: number; order: number }[]; order: number };

function push(ctx: Ctx, el: El, node: Element, zOverride?: number) {
  if (zOverride !== undefined) { ctx.out.push({ el, z: zOverride, order: ctx.order++ }); return; }
  let z = 0;
  for (let n: Element | null = node; n && n !== ctx.section; n = n.parentElement) {
    const zi = parseInt(getComputedStyle(n).zIndex, 10);
    if (Number.isFinite(zi)) { z = zi; break; }
  }
  ctx.out.push({ el, z, order: ctx.order++ });
}

const base = (x: number, y: number, w: number, h: number, rot = 0, opacity = 1) => ({ id: newId(), x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, w: Math.max(4, Math.round(w * 10) / 10), h: Math.max(1, Math.round(h * 10) / 10), rot: Math.round(rot * 10) / 10, opacity, locked: false });

function opacityOf(el: Element, stop: Element) {
  let o = 1;
  for (let n: Element | null = el; n && n !== stop; n = n.parentElement) o *= Number(getComputedStyle(n).opacity) || 0;
  return Math.round(o * 100) / 100;
}

// Kotak tanpa transform: pusat dari rect (sudah termasuk transform), ukuran dari offset × skala.
function box(el: HTMLElement | SVGElement, ctx: Ctx) {
  const r = el.getBoundingClientRect();
  const xf = cumulative(el, ctx.section);
  const w = ((el as HTMLElement).offsetWidth ?? r.width) * Math.abs(xf.sx) || r.width;
  const h = ((el as HTMLElement).offsetHeight ?? r.height) * Math.abs(xf.sy) || r.height;
  const cx = r.left + r.width / 2 - ctx.left, cy = r.top + r.height / 2 - ctx.top;
  return { x: cx - w / 2, y: cy - h / 2, w, h, xf };
}

// ---------- latar CSS (url berlapis) ----------
const naturalCache = new Map<string, Promise<{ w: number; h: number }>>();
function natural(src: string) {
  let p = naturalCache.get(src);
  if (!p) { p = new Promise((res) => { const i = new Image(); i.onload = () => res({ w: i.naturalWidth, h: i.naturalHeight }); i.onerror = () => res({ w: 0, h: 0 }); i.src = src; }); naturalCache.set(src, p); }
  return p;
}
const splitLayers = (v: string) => { const out: string[] = []; let depth = 0, cur = ""; for (const ch of v) { if (ch === "(") depth++; if (ch === ")") depth--; if (ch === "," && !depth) { out.push(cur.trim()); cur = ""; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
const localSrc = (url: string) => { try { const u = new URL(url, location.href); return u.origin === location.origin ? u.pathname + u.search : u.href; } catch { return url; } };

async function backgroundTiles(node: HTMLElement, rect: { x: number; y: number; w: number; h: number }, ctx: Ctx, pageLevel: boolean) {
  const cs = getComputedStyle(node);
  const images = splitLayers(cs.backgroundImage);
  const sizes = splitLayers(cs.backgroundSize), positions = splitLayers(cs.backgroundPosition), repeats = splitLayers(cs.backgroundRepeat);
  const els: El[] = [];
  // Lapisan pertama paling atas: susun dari bawah ke atas.
  for (let i = images.length - 1; i >= 0; i--) {
    const layer = images[i];
    const url = layer.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
    if (!url) {
      if (!layer.includes("gradient") || !ctx.upload) continue;
      const src = await rasterGradient(layer, sizes[i % sizes.length] ?? "auto", positions[i % positions.length] ?? "0% 0%", repeats[i % repeats.length] ?? "repeat", rect.w, rect.h, ctx.upload);
      if (src) els.push({ ...base(rect.x, rect.y, rect.w, rect.h), ...(pageLevel ? { locked: true } : {}), type: "image", props: { src, mask: "none", frameStyle: "none", radius: 0, zoom: 1, posX: 50, posY: 50, border: 0, borderColor: "#ffffff" } });
      continue;
    }
    const src = localSrc(url);
    const nat = await natural(src);
    if (!nat.w) continue;
    const size = sizes[i % sizes.length] ?? "auto", pos = (positions[i % positions.length] ?? "0% 0%").split(" "), rep = repeats[i % repeats.length] ?? "repeat";
    let tw = nat.w, th = nat.h;
    const [sw, sh = "auto"] = size.split(" ");
    const len = (v: string, total: number) => v.endsWith("%") ? (parseFloat(v) / 100) * total : parseFloat(v);
    if (size === "cover" || size === "contain") { const s = (size === "cover" ? Math.max : Math.min)(rect.w / nat.w, rect.h / nat.h); tw = nat.w * s; th = nat.h * s; }
    else if (sw !== "auto") { tw = len(sw, rect.w); th = sh === "auto" ? (tw * nat.h) / nat.w : len(sh, rect.h); }
    else if (sh !== "auto") { th = len(sh, rect.h); tw = (th * nat.w) / nat.h; }
    const px = (v: string, free: number) => v.endsWith("%") ? (parseFloat(v) / 100) * free : parseFloat(v) || 0;
    const ox = px(pos[0] ?? "0%", rect.w - tw), oy = px(pos[1] ?? "0%", rect.h - th);
    const repX = rep.includes("repeat-x") || rep === "repeat" || rep === "repeat repeat", repY = rep.includes("repeat-y") || rep === "repeat" || rep === "repeat repeat";
    const xs = repX ? range(ox, tw, rect.w) : [ox], ys = repY ? range(oy, th, rect.h) : [oy];
    for (const ty of ys) for (const tx of xs) {
      // Potong ubin agar tidak keluar dari kotak elemen (bagian atas/kiri tetap).
      const x0 = Math.max(tx, 0), y0 = Math.max(ty, 0), x1 = Math.min(tx + tw, rect.w), y1 = Math.min(ty + th, rect.h);
      if (x1 - x0 < 1 || y1 - y0 < 1) continue;
      const clipped = x0 !== tx || y0 !== ty || x1 !== tx + tw || y1 !== ty + th;
      const cover = Math.max((x1 - x0) / tw, (y1 - y0) / th);
      const zoom = clipped ? Math.min(4, 1 / cover) : 1;
      els.push({ ...base(rect.x + x0, rect.y + y0, x1 - x0, y1 - y0), ...(pageLevel ? { locked: true } : {}), type: "image", props: {
        src, mask: "none", frameStyle: "none", radius: 0, zoom: Math.max(1, zoom),
        posX: clipped && tw > x1 - x0 ? Math.round(((x0 - tx) / Math.max(1, tw - (x1 - x0))) * 100) : 50,
        posY: clipped && th > y1 - y0 ? Math.round(((y0 - ty) / Math.max(1, th - (y1 - y0))) * 100) : 50,
        border: 0, borderColor: "#ffffff" } });
    }
  }
  return els;
}
/** Gradasi CSS → PNG (dirender browser lewat SVG foreignObject), lalu diunggah. */
const gradientCache = new Map<string, Promise<string | null>>();
function rasterGradient(layer: string, size: string, position: string, repeat: string, w: number, h: number, upload: Uploader) {
  const W = Math.max(1, Math.round(w)), H = Math.max(1, Math.round(h));
  const key = `${layer}|${size}|${position}|${repeat}|${W}x${H}`;
  let job = gradientCache.get(key);
  if (!job) {
    job = (async () => {
      const style = `width:${W}px;height:${H}px;background-image:${layer};background-size:${size};background-position:${position};background-repeat:${repeat}`.replace(/"/g, "'");
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="${style.replace(/&/g, "&amp;")}"></div></foreignObject></svg>`;
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
      try { await img.decode(); } catch { return null; }
      const canvas = document.createElement("canvas");
      canvas.width = W; canvas.height = H;
      canvas.getContext("2d")!.drawImage(img, 0, 0);
      const blob = await new Promise<Blob | null>((r) => { try { canvas.toBlob(r, "image/png"); } catch { r(null); } });
      return blob ? upload(new File([blob], "gradasi.png", { type: "image/png" })) : null;
    })();
    gradientCache.set(key, job);
  }
  return job;
}

/** Bingkai border-image (9-slice, round/stretch/repeat) → PNG seukuran elemen, lalu diunggah. */
const frameCache = new Map<string, Promise<string | null>>();
function rasterBorderImage(url: string, c: CSSStyleDeclaration, w: number, h: number, bw: number[], upload: Uploader) {
  const W = Math.round(w), H = Math.round(h);
  const sliceRaw = c.borderImageSlice.replace("fill", "").trim().split(/\s+/);
  const repeat = c.borderImageRepeat.split(/\s+/)[0] ?? "stretch";
  const key = `${url}|${sliceRaw.join(",")}|${repeat}|${W}x${H}|${bw.join(",")}`;
  let job = frameCache.get(key);
  if (!job) {
    job = (async () => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = url;
      try { await img.decode(); } catch { return null; }
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const sv = (v: string | undefined, total: number) => !v ? NaN : v.endsWith("%") ? (parseFloat(v) / 100) * total : parseFloat(v);
      const [t0, r0, b0, l0] = [sliceRaw[0], sliceRaw[1] ?? sliceRaw[0], sliceRaw[2] ?? sliceRaw[0], sliceRaw[3] ?? sliceRaw[1] ?? sliceRaw[0]];
      const st = sv(t0, ih), sr = sv(r0, iw), sb = sv(b0, ih), sl = sv(l0, iw);
      const [dt, dr, db, dl] = bw;
      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = W * scale; canvas.height = H * scale;
      const g = canvas.getContext("2d")!;
      g.scale(scale, scale);
      // Satu ruas tepi: digambar ulang (round/repeat) atau direntang (stretch).
      const edge = (sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number, horizontal: boolean) => {
        if (dw <= 0 || dh <= 0 || sw <= 0 || sh <= 0) return;
        if (repeat === "stretch") { g.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh); return; }
        const tile = horizontal ? sw * (dh / sh) : sh * (dw / sw);
        const n = Math.max(1, Math.round((horizontal ? dw : dh) / tile));
        const step = (horizontal ? dw : dh) / n;
        for (let i = 0; i < n; i++) horizontal ? g.drawImage(img, sx, sy, sw, sh, dx + i * step, dy, step, dh) : g.drawImage(img, sx, sy, sw, sh, dx, dy + i * step, dw, step);
      };
      g.drawImage(img, 0, 0, sl, st, 0, 0, dl, dt);
      g.drawImage(img, iw - sr, 0, sr, st, W - dr, 0, dr, dt);
      g.drawImage(img, 0, ih - sb, sl, sb, 0, H - db, dl, db);
      g.drawImage(img, iw - sr, ih - sb, sr, sb, W - dr, H - db, dr, db);
      edge(sl, 0, iw - sl - sr, st, dl, 0, W - dl - dr, dt, true);
      edge(sl, ih - sb, iw - sl - sr, sb, dl, H - db, W - dl - dr, db, true);
      edge(0, st, sl, ih - st - sb, 0, dt, dl, H - dt - db, false);
      edge(iw - sr, st, sr, ih - st - sb, W - dr, dt, dr, H - dt - db, false);
      const blob = await new Promise<Blob | null>((r) => { try { canvas.toBlob(r, "image/png"); } catch { r(null); } });
      return blob ? upload(new File([blob], "bingkai.png", { type: "image/png" })) : null;
    })();
    frameCache.set(key, job);
  }
  return job;
}

/** Pecah daftar box-shadow pada koma di luar kurung. */
function splitShadows(value: string) {
  const out: string[] = [];
  let depth = 0, start = 0;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === "," && depth === 0) { out.push(value.slice(start, i).trim()); start = i + 1; }
  }
  if (value.trim()) out.push(value.slice(start).trim());
  return out;
}

function range(start: number, step: number, total: number) {
  const out: number[] = [];
  let s = start; while (s > 0) s -= step;
  for (; s < total && out.length < 12; s += step) out.push(s);
  return out;
}

// ---------- teks ----------
function fontRole(family: string, ctx: Ctx) {
  const name = family.split(",")[0].trim().replace(/^["']|["']$/g, "");
  if (name === ctx.fonts.script) return "script";
  if (name === ctx.fonts.display) return "display";
  if (name === ctx.fonts.body) return "body";
  return /^[A-Za-z0-9 ]{2,40}$/.test(name) ? name : "body";
}
function tokenize(text: string, ctx: Ctx) {
  let out = text;
  for (const [value, token] of ctx.tokens) if (value.length >= 4 && out.includes(value)) out = out.split(value).join(token);
  return out;
}
function textEl(text: string, styleNode: Element, r: { x: number; y: number; w: number; h: number }, rot: number, ctx: Ctx, align?: string): El | null {
  const cs = getComputedStyle(styleNode);
  const size = parseFloat(cs.fontSize) || 16;
  let color = hex(cs.color);
  if (!color || cs.webkitTextFillColor === "transparent" || hex(cs.webkitTextFillColor || "") === null && cs.webkitTextFillColor) color = firstColor(cs.backgroundImage) ?? ctx.theme.accent;
  const lh = cs.lineHeight === "normal" ? 1.2 : parseFloat(cs.lineHeight) / size;
  const ls = cs.letterSpacing === "normal" ? 0 : (parseFloat(cs.letterSpacing) / size) * 100;
  const a = (align ?? cs.textAlign) as string;
  return { ...base(r.x - 1, r.y, r.w + 2, r.h, rot, opacityOf(styleNode, ctx.section)), anim: motionOf(styleNode), type: "text", props: {
    text: tokenize(text, ctx), font: fontRole(cs.fontFamily, ctx), size: Math.round(size * 10) / 10, color: color ?? "#3a2a22", weight: Number(cs.fontWeight) || 400,
    align: a === "left" || a === "start" ? "left" : a === "right" || a === "end" ? "right" : "center", lineHeight: Math.round(lh * 100) / 100,
    letterSpacing: Math.round(ls * 10) / 10, italic: cs.fontStyle === "italic", upper: cs.textTransform === "uppercase", exact: true,
  } };
}
const collapse = (s: string) => s.replace(/\s+/g, " ");

// ---------- widget ----------
function widgetFor(node: Element, ctx: Ctx): WidgetKind | null {
  const part = ctx.section.getAttribute("data-af-part") ?? "", type = ctx.section.getAttribute("data-af-section") ?? "";
  if (node.tagName === "IFRAME") return "map";
  if (node.id?.endsWith("gift-details")) return "gift";
  const cls = node.getAttribute("class") ?? "";
  if (/countdown/i.test(cls)) return "countdown";
  if (node.tagName === "FORM") return /wish/i.test(part) || type === "wishes" ? "wishes" : "rsvp";
  return null;
}
/** Wadah widget: naik dari node sampai tepat di bawah section/kolom bab. */
function widgetBox(node: Element, kind: WidgetKind, ctx: Ctx): Element {
  if (kind === "countdown" || kind === "gift") return node;
  // Peta: hanya iframe-nya; judul, alamat dan kartu pembungkus disalin sebagai elemen biasa.
  if (kind === "map") return node;
  let n: Element = node;
  while (n.parentElement && n.parentElement !== ctx.section && !(n.parentElement.getAttribute("class") ?? "").match(/letter|chapter|people/i)) n = n.parentElement;
  return n;
}

async function captureSection(section: HTMLElement, base0: Omit<Ctx, "section" | "top" | "left" | "out" | "order">): Promise<Page> {
  const sr = section.getBoundingClientRect();
  const ctx: Ctx = { ...base0, section, top: sr.top, left: sr.left, out: [], order: 0 };
  const h = Math.min(MAX_PAGE_H, Math.max(200, Math.round(sr.height)));
  const cs = getComputedStyle(section);
  const pageColor = hex(cs.backgroundColor) ?? firstColor(cs.backgroundImage) ?? ctx.theme.bg;
  const consumed = new Set<Element>();
  const sectionTiles = await backgroundTiles(section, { x: 0, y: 0, w: BASE_W, h }, ctx, true);
  // Latar section selalu paling bawah (di bawah elemen ber-z-index negatif juga).
  sectionTiles.forEach((el) => push(ctx, el, section, -1e9));

  const walk = async (node: Element) => {
    for (const child of Array.from(node.children)) {
      if (consumed.has(child)) continue;
      const ccs = getComputedStyle(child);
      if (ccs.display === "none" || ccs.position === "fixed" || child.tagName === "SECTION" && child !== section) continue;
      if (/petal|particle|scrollCue|anchor/i.test(child.getAttribute("class") ?? "")) continue;
      if (!isVisible(child) && !child.querySelector("img")) continue;
      if (child.tagName === "IMG") { if (isVisible(child)) imageEl(child as HTMLImageElement, ctx); continue; }
      if (child.tagName === "svg") { if (isVisible(child)) await svgEl(child as unknown as SVGSVGElement, ctx); continue; }
      if (child.tagName === "IFRAME" || child.tagName === "VIDEO" || child.tagName === "AUDIO") continue;
      const el = child as HTMLElement;
      if (isVisible(el)) {
        await decorate(el, ctx);
        textOf(el, ctx);
      }
      if (!consumed.has(child)) await walk(child);
    }
  };
  // Widget ditandai lebih dulu agar teks di dalamnya tidak ikut tersalin.
  section.querySelectorAll("form, iframe, [class*='countdown' i], [id$='gift-details']").forEach((n) => {
    const kind = widgetFor(n, ctx);
    if (!kind) return;
    const holder = widgetBox(n, kind, ctx);
    const b = box(holder as HTMLElement, ctx);
    if (!b.w || !b.h) return;
    push(ctx, { ...base(b.x, b.y, b.w, Math.max(b.h, kind === "gift" ? 220 : 80)), type: "widget", props: { widget: kind, color: ctx.theme.ink, accent: ctx.theme.accent, surface: ctx.theme.surface, align: "center", ...(kind === "map" ? { bare: true as const } : {}) } }, holder);
    consumed.add(holder);
    if (kind === "gift") section.querySelectorAll("[aria-controls$='gift-details']").forEach((t) => consumed.add(t));
  });
  await walk(section);

  const els = ctx.out.sort((a, b) => a.z - b.z || a.order - b.order).map((o) => o.el);
  return { id: newId(), h, bg: { kind: "color", color: pageColor.slice(0, 7) }, els, transition: "fade", layerOrder: "manual", fixed: true };

  function imageEl(img: HTMLImageElement, ctx: Ctx) {
    const raw = img.currentSrc || img.src;
    if (!raw) return;
    const src = localSrc(raw);
    const b = box(img, ctx);
    if (b.w < 2 || b.h < 2) return;
    const opacity = opacityOf(img, ctx.section);
    const anim = motionOf(img);
    // Gambar di dalam jendela terpotong (oval, cermin): ukuran = jendela, foto dipotong cover.
    let clip: HTMLElement | null = null;
    for (let n = img.parentElement; n && n !== ctx.section; n = n.parentElement) {
      const c = getComputedStyle(n);
      if (c.overflow !== "visible" || c.maskImage !== "none" || c.webkitMaskImage && c.webkitMaskImage !== "none" || clips(c)) { clip = n; break; }
    }
    const asset = ASSET_BY_SRC.get(src);
    if (asset && !clip) {
      let rot = b.xf.rot, flipX = b.xf.sx < 0;
      if (b.xf.sy < 0) { rot += 180; flipX = !flipX; }
      push(ctx, { ...base(b.x, b.y, b.w, b.h, ((rot + 540) % 360) - 180, opacity), anim, type: "asset", props: { asset: asset.id, color: "#b08a4a", color2: "#7d8f6a", flipX } }, img);
      return;
    }
    let target = b, mask: ImageMask = "none", radius = 0, maskSrc: string | undefined;
    if (clip) {
      const cb = box(clip, ctx), c = getComputedStyle(clip);
      target = cb;
      const r = parseFloat(c.borderTopLeftRadius) || 0;
      const maskUrl = (c.maskImage !== "none" ? c.maskImage : c.webkitMaskImage || "").match(/url\(["']?([^"')]+)["']?\)/)?.[1];
      if (maskUrl) maskSrc = localSrc(maskUrl);
      else if (c.maskImage !== "none" || (c.webkitMaskImage && c.webkitMaskImage !== "none")) mask = "oval";
      else if (c.borderTopLeftRadius.includes("%") ? parseFloat(c.borderTopLeftRadius) >= 50 : r >= Math.min(cb.w, cb.h) / 2 - 1) mask = Math.abs(cb.w - cb.h) < 2 ? "circle" : "oval";
      else if (r > 0) { mask = "rounded"; radius = r; }
    }
    const pos = getComputedStyle(img).objectPosition.split(" ").map((v) => (v.endsWith("%") ? parseFloat(v) : 50));
    const token = ctx.photos.get(src) ?? ctx.photos.get(raw);
    push(ctx, { ...base(target.x, target.y, target.w, target.h, b.xf.rot, opacity), anim, type: "image", props: {
      src: token ?? src, mask, frameStyle: "none", radius, posX: pos[0] ?? 50, posY: pos[1] ?? 50, zoom: 1, border: 0, borderColor: "#ffffff", ...(maskSrc ? { maskSrc } : {}) } }, img);
  }

  /** Ikon SVG sebaris (lucide dsb.) → PNG 3× dengan warna terhitung, lalu jadi gambar. */
  async function svgEl(svg: SVGSVGElement, ctx: Ctx) {
    if (!ctx.upload) return;
    const b = box(svg, ctx);
    if (b.w < 2 || b.h < 2 || b.w * b.h > 160000) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    const color = getComputedStyle(svg).color;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", String(b.w)); clone.setAttribute("height", String(b.h));
    clone.setAttribute("color", color);
    clone.style.color = color;
    const markup = new XMLSerializer().serializeToString(clone).replace(/currentColor/g, color);
    const key = `svg|${markup}`;
    let job = gradientCache.get(key);
    if (!job) {
      job = (async () => {
        const img = new Image();
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
        try { await img.decode(); } catch { return null; }
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(b.w * 3); canvas.height = Math.round(b.h * 3);
        canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise<Blob | null>((r) => { try { canvas.toBlob(r, "image/png"); } catch { r(null); } });
        return blob ? ctx.upload!(new File([blob], "ikon.png", { type: "image/png" })) : null;
      })();
      gradientCache.set(key, job);
    }
    const src = await job;
    if (src) push(ctx, { ...base(b.x, b.y, b.w, b.h, b.xf.rot, opacityOf(svg, ctx.section)), anim: motionOf(svg as unknown as HTMLElement), type: "image", props: { src, mask: "none", frameStyle: "none", radius: 0, zoom: 1, posX: 50, posY: 50, border: 0, borderColor: "#ffffff" } }, svg);
  }

  async function decorate(el: HTMLElement, ctx: Ctx) {
    const c = getComputedStyle(el);
    const b = box(el, ctx);
    if (b.w < 1 || b.h < 1) return;
    const opacity = opacityOf(el, ctx.section);
    // Jendela bertopeng (mask/clip) tidak bisa dibentuk ulang sebagai kotak: isinya saja yang disalin.
    const masked = c.maskImage !== "none" || (c.webkitMaskImage && c.webkitMaskImage !== "none") || clips(c);
    const fill = masked ? null : hex(c.backgroundColor) ?? (c.backgroundImage.includes("gradient") && !c.backgroundImage.includes("url(") ? firstColor(c.backgroundImage) : null);
    const bw = ["Top", "Right", "Bottom", "Left"].map((s) => parseFloat(c.getPropertyValue(`border-${s.toLowerCase()}-width`)) || 0);
    const bc = ["top", "right", "bottom", "left"].map((s) => hex(c.getPropertyValue(`border-${s}-color`)));
    const uniform = bw.every((w) => w === bw[0]) && bc.every((x) => x === bc[0]);
    const r = parseFloat(c.borderTopLeftRadius) || 0;
    const radius = c.borderTopLeftRadius.includes("%") ? Math.min(b.w, b.h) / 2 : r;
    const shadow = c.boxShadow !== "none" ? c.boxShadow : "";
    // Cincin box-shadow tanpa blur (0 0 0 Npx warna) = garis bingkai ganda; yang luar digambar lebih dulu.
    const rings = splitShadows(shadow).map((part) => {
      const color = part.match(/((?:rgba?|color|oklab|oklch|lab|lch|hsla?)\([^)]+\)|#[0-9a-f]{3,8})/i)?.[0] ?? "";
      const nums = part.replace(color, "").match(/-?\d+(?:\.\d+)?px|\b0\b/g)?.map((n) => parseFloat(n)) ?? [];
      return { inset: /\binset\b/.test(part), color: hex(color), x: nums[0] ?? 0, y: nums[1] ?? 0, blur: nums[2] ?? 0, spread: nums[3] ?? 0 };
    }).filter((ring) => ring.color && !ring.x && !ring.y && !ring.blur && ring.spread > 0);
    rings.filter((ring) => !ring.inset).sort((p, q) => q.spread - p.spread).forEach((ring) => {
      const g = ring.spread;
      push(ctx, { ...base(b.x - g, b.y - g, b.w + g * 2, b.h + g * 2, b.xf.rot, opacity), type: "shape", props: { shape: "rect", fill: ring.color!, stroke: "#00000000", strokeWidth: 0, radius: Math.round(radius + g) } }, el);
    });
    if (fill || (uniform && bw[0] > 0 && bc[0])) {
      push(ctx, { ...base(b.x, b.y, b.w, b.h, b.xf.rot, opacity), ...(shadow ? { fx: { shadow: Math.min(40, parseFloat(shadow.match(/(\d+(?:\.\d+)?)px\s+(\d+(?:\.\d+)?)px\s+(\d+(?:\.\d+)?)px/)?.[3] ?? "8")), shadowColor: hex(shadow.match(/rgba?\([^)]+\)/)?.[0] ?? "") ?? "#00000040", blur: 0, blend: "normal", gold: false } } : {}),
        type: "shape", props: { shape: radius >= Math.min(b.w, b.h) / 2 - 0.5 && Math.abs(b.w - b.h) < 1 ? "circle" : "rect", fill: fill ?? "#ffffff00", stroke: uniform && bw[0] ? bc[0] ?? "#00000000" : "#00000000", strokeWidth: uniform ? bw[0] : 0, radius: Math.round(radius) } }, el);
    }
    rings.filter((ring) => ring.inset).forEach((ring) => {
      const g = ring.spread;
      push(ctx, { ...base(b.x + bw[3], b.y + bw[0], b.w - bw[1] - bw[3], b.h - bw[0] - bw[2], b.xf.rot, opacity), type: "shape", props: { shape: "rect", fill: "#ffffff00", stroke: ring.color!, strokeWidth: g, radius: Math.round(radius) } }, el);
    });
    if (!uniform) bw.forEach((w, i) => {
      if (!w || !bc[i]) return;
      const side = i === 0 ? base(b.x, b.y, b.w, w) : i === 2 ? base(b.x, b.y + b.h - w, b.w, w) : i === 1 ? base(b.x + b.w - w, b.y, w, b.h) : base(b.x, b.y, w, b.h);
      push(ctx, { ...side, opacity, type: "shape", props: { shape: "rect", fill: bc[i]!, stroke: "#00000000", strokeWidth: 0, radius: 0 } }, el);
    });
    if (c.backgroundImage.includes("url(")) (await backgroundTiles(el, { x: b.x, y: b.y, w: b.w, h: b.h }, ctx, false)).forEach((t) => push(ctx, { ...t, opacity }, el));
    const frameUrl = c.borderImageSource.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
    if (frameUrl && ctx.upload) {
      const src = await rasterBorderImage(frameUrl, c, b.w, b.h, bw, ctx.upload);
      if (src) push(ctx, { ...base(b.x, b.y, b.w, b.h, b.xf.rot, opacity), type: "image", props: { src, mask: "none", frameStyle: "none", radius: 0, zoom: 1, posX: 50, posY: 50, border: 0, borderColor: "#ffffff" } }, el);
    }
  }

  function textOf(el: HTMLElement, ctx: Ctx) {
    const nodes = Array.from(el.childNodes);
    const texts = nodes.filter((n) => n.nodeType === 3 && n.textContent!.trim());
    if (!texts.length) return;
    const textOnly = nodes.every((n) => n.nodeType === 3 || (n as Element).tagName === "BR");
    const xf = cumulative(el, ctx.section);
    if (textOnly) {
      const c = getComputedStyle(el);
      const b = box(el, ctx);
      const pl = parseFloat(c.paddingLeft) || 0, pr = parseFloat(c.paddingRight) || 0, pt = parseFloat(c.paddingTop) || 0;
      const bl = parseFloat(c.borderLeftWidth) || 0, br = parseFloat(c.borderRightWidth) || 0, bt = parseFloat(c.borderTopWidth) || 0;
      let text = nodes.map((n) => (n.nodeType === 3 ? collapse(n.textContent!) : "\n")).join("").replace(/ *\n */g, "\n").trim();
      if (c.display.startsWith("inline") && c.display !== "inline-block" && c.display !== "inline-flex") {
        const range = el.ownerDocument.createRange(); range.selectNodeContents(el);
        const rr = range.getBoundingClientRect();
        const t = textEl(text, el, { x: rr.left - ctx.left, y: rr.top - ctx.top, w: rr.width, h: rr.height }, xf.rot, ctx);
        if (t) push(ctx, t, el);
        return;
      }
      if (c.display.includes("flex") || c.display.includes("grid")) text = text.replace(/\n/g, " ");
      const t = textEl(text, el, { x: b.x + pl + bl, y: b.y + pt + bt, w: b.w - pl - pr - bl - br, h: b.h }, xf.rot, ctx, c.display.includes("flex") && c.justifyContent === "center" ? "center" : undefined);
      if (t) push(ctx, t, el);
      return;
    }
    for (const node of texts) {
      const range = el.ownerDocument.createRange(); range.selectNodeContents(node);
      const rr = range.getBoundingClientRect();
      if (rr.width < 1) continue;
      const t = textEl(collapse(node.textContent!).trim(), el, { x: rr.left - ctx.left, y: rr.top - ctx.top, w: rr.width, h: rr.height }, xf.rot, ctx, "left");
      if (t) push(ctx, t, el);
    }
  }
}

/** Tangkap seluruh template menjadi dokumen Studio. */
export async function captureTemplate(root: HTMLElement, event: InvitationEvent, vars: TextVars, upload?: Uploader): Promise<Doc> {
  await root.ownerDocument.fonts.ready;
  const fonts = event.design.fonts;
  const theme: Theme = { ...fonts, ...event.design.palette };
  const tokens: [string, string][] = ([[`${vars.hari}, ${vars.tanggal}`, "{hari}, {tanggal}"], [vars.pria, "{pria}"], [vars.wanita, "{wanita}"], [vars.tamu, "{tamu}"], [vars.alamat, "{alamat}"], [vars.lokasi, "{lokasi}"]] as [string, string][])
    .filter(([v]) => v && v.trim().length >= 4).sort((a, b) => b[0].length - a[0].length);
  const photos = new Map<string, string>();
  if (event.coverImage) photos.set(event.coverImage, "{sampul}");
  if (event.groomPhoto) photos.set(event.groomPhoto, "{foto_pria}");
  if (event.bridePhoto) photos.set(event.bridePhoto, "{foto_wanita}");
  event.galleryImages.slice(0, 9).forEach((src, i) => photos.set(src, `{galeri${i + 1}}`));
  // Buka detail hadiah agar rekening ikut terukur.
  root.querySelectorAll<HTMLElement>("[id$='gift-details']").forEach((n) => { n.dataset.open = "true"; n.removeAttribute("inert"); });
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const sections = Array.from(root.querySelectorAll<HTMLElement>("section")).filter((s) => !s.parentElement?.closest("section") && s.offsetHeight > 0);
  const pages: Page[] = [];
  for (const section of sections) pages.push(await captureSection(section, { upload, theme, fonts, tokens, photos }));
  return { ...sanitizeDoc({ v: 1, theme, pageOrder: "manual", opening: { preset: "none", color: theme.bg, color2: theme.accent, ink: theme.ink, asset: "", title: "", button: "Buka Undangan", photo: false }, pages }), source: canvasSource(event.template) };
}

/**
 * Render template di iframe 390×844 (viewport HP sungguhan: vh/svh benar), tangkap, lalu kembalikan dokumennya.
 * Stylesheet halaman induk disalin ke iframe agar CSS modul template ikut berlaku.
 */
export function TemplateSnapshot({ event, vars, upload, onDone }: { event: InvitationEvent; vars: TextVars; upload?: Uploader; onDone: (doc: Doc | null) => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [body, setBody] = useState<HTMLElement | null>(null);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const iframe = frame.current;
    if (!iframe) return;
    const setup = () => {
      const doc = iframe.contentDocument;
      if (!doc) return;
      document.querySelectorAll("style, link[rel='stylesheet']").forEach((n) => doc.head.appendChild(n.cloneNode(true)));
      doc.body.style.margin = "0";
      setBody(doc.body);
    };
    if (iframe.contentDocument?.readyState === "complete") setup(); else iframe.addEventListener("load", setup, { once: true });
  }, []);
  useEffect(() => {
    if (!body) return;
    let cancelled = false;
    const run = async () => {
      const host = () => body.querySelector<HTMLElement>("[data-snapshot-host]");
      for (let i = 0; i < 60 && !host()?.querySelectorAll("section")[1]; i++) await new Promise((r) => setTimeout(r, 100));
      // Tunggu stylesheet + gambar latar termuat.
      await Promise.all(Array.from(body.ownerDocument.querySelectorAll<HTMLLinkElement>("link[rel='stylesheet']")).map((l) => l.sheet ? null : new Promise((r) => { l.onload = l.onerror = r; setTimeout(r, 3000); })));
      await new Promise((r) => setTimeout(r, 500));
      const root = host();
      if (cancelled || !root) return;
      // Semua bab dianggap sudah terlihat, lalu setiap animasi dilompatkan ke keadaan akhirnya
      // (animasi berulang dihentikan di pose awal) agar posisi yang tersalin = posisi diam template.
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((n) => { n.dataset.reveal = "visible"; });
      // Gambar lazy di luar layar iframe tidak pernah dimuat: paksa muat semuanya dulu.
      await Promise.all(Array.from(root.querySelectorAll("img")).map((img) => {
        img.loading = "eager";
        return img.complete && img.naturalWidth ? null : Promise.race([img.decode().catch(() => null), new Promise((r) => setTimeout(r, 8000))]);
      }));
      const frame = () => new Promise((r) => body.ownerDocument.defaultView!.requestAnimationFrame(() => r(null)));
      await frame(); await frame();
      for (const a of body.ownerDocument.getAnimations()) {
        const timing = a.effect?.getComputedTiming();
        if (timing && timing.iterations === Infinity) { a.pause(); a.currentTime = 0; } else { try { a.finish(); } catch { a.cancel(); } }
      }
      await frame();
      try { done.current(await captureTemplate(root, event, vars, upload)); }
      catch (error) { console.error(error); done.current(null); }
    };
    void run();
    return () => { cancelled = true; };
  }, [body, event, vars, upload]);
  const still: InvitationEvent = { ...event, design: { ...event.design, motion: event.design.motion === "none" ? "fade" : event.design.motion, effects: { parallax: false, particles: false } } };
  return <>
    <iframe ref={frame} title="Salinan template" aria-hidden="true" tabIndex={-1} style={{ position: "fixed", left: -20000, top: 0, width: BASE_W, height: BASE_H, border: 0, pointerEvents: "none" }} />
    {body && createPortal(<div data-snapshot-host data-invitation-scroll style={{ width: BASE_W }}><AutoFlexInvitation event={still} initiallyOpen /></div>, body)}
  </>;
}
