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
import { BASE_H, BASE_W, newId, sanitizeAction, sanitizeDoc, type Anim, type AnimLoop, type Doc, type El, type ImageMask, type Page, type TextVars, type Theme, type WidgetKind } from "@/lib/canvas/schema";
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
type Ctx = { stage?: boolean; upload?: Uploader; section: HTMLElement; top: number; left: number; theme: Theme; fonts: { display: string; body: string; script: string }; tokens: [string, string][]; photos: Map<string, string>; out: { el: El; z: number[]; order: number }[]; order: number };

function push(ctx: Ctx, el: El, node: Element, zOverride?: number) {
  if (zOverride !== undefined) { ctx.out.push({ el, z: [zOverride], order: ctx.order++ }); return; }
  ctx.out.push({ el, z: stackKey(node, ctx.section), order: ctx.order++ });
}

/**
 * Urutan lukis seperti browser: satu angka per konteks tumpukan dari luar ke dalam.
 * Di tingkat terdalam, isi biasa (tak berposisi) di bawah elemen berposisi z auto/0.
 */
function stackKey(node: Element, stop: Element) {
  const chain: Element[] = [];
  for (let n: Element | null = node; n && n !== stop; n = n.parentElement) chain.unshift(n);
  const key: number[] = [];
  let positioned = false, ownContext = false;
  for (const n of chain) {
    const c = getComputedStyle(n);
    const zi = parseInt(c.zIndex, 10);
    const context = Number.isFinite(zi) || c.isolation === "isolate" || Number(c.opacity) < 1 || c.transform !== "none" || c.rotate !== "none" || c.scale !== "none" || c.translate !== "none" || c.filter !== "none" || c.mixBlendMode !== "normal";
    if (context) { key.push(Number.isFinite(zi) ? zi : 0); positioned = false; }
    else if (c.position !== "static") positioned = true;
    ownContext = context;
  }
  // Latar akar konteks di bawah semua isinya (termasuk z negatif).
  key.push(ownContext ? -1e6 : positioned ? 0 : -0.5);
  return key;
}
// Sama sampai salah satu habis = satu lapisan (atau akar dan isinya): urutan DOM yang menentukan.
const compareKeys = (a: number[], b: number[]) => {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
};

const base = (x: number, y: number, w: number, h: number, rot = 0, opacity = 1) => ({ id: newId(), x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, w: Math.max(4, Math.round(w * 10) / 10), h: Math.max(1, Math.round(h * 10) / 10), rot: Math.round(rot * 10) / 10, opacity, locked: false });

function opacityOf(el: Element, stop: Element) {
  let o = 1;
  for (let n: Element | null = el; n && n !== stop; n = n.parentElement) o *= Number(getComputedStyle(n).opacity) || 0;
  return Math.round(o * 100) / 100;
}

// Kotak tanpa transform: pusat dari rect (sudah termasuk transform), ukuran dari offset × skala.
/** Transform tanpa putaran berarti (kemiringan < 2°; 180° + cermin = cermin saja), atau null bila benar-benar diputar. */
function flat(xf: Xf) {
  const r = ((xf.rot % 360) + 360) % 360;
  if (r < 2 || r > 358) return { sx: Math.sign(xf.sx) || 1, sy: Math.sign(xf.sy) || 1 };
  if (Math.abs(r - 180) < 2) return { sx: -(Math.sign(xf.sx) || 1), sy: -(Math.sign(xf.sy) || 1) };
  return null;
}
/** Bentuk dari radius keempat sudut: lingkaran/oval, lengkung (atas bulat, bawah siku) atau sudut membulat. */
function cornerMask(c: CSSStyleDeclaration, w: number, h: number): { mask: ImageMask; radius: number } {
  const px = (v: string, side: number) => { const n = parseFloat(v) || 0; return v.includes("%") ? (n / 100) * side : n; };
  const [tl, tr, br, bl] = [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius].map((v) => px(v.split(" ")[0], w));
  const big = (r: number) => r >= Math.min(w, h) / 2 - 1;
  if (big(tl) && big(tr) && big(br) && big(bl)) return { mask: Math.abs(w - h) < 2 ? "circle" : "oval", radius: 0 };
  if (big(tl) && big(tr) && br < w * 0.15 && bl < w * 0.15) return { mask: "arch", radius: 0 };
  return tl > 0 ? { mask: "rounded", radius: tl } : { mask: "none", radius: 0 };
}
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

/** Potongan gambar (object-fit diperhitungkan) yang jatuh di dalam `view`, sebagai PNG yang diunggah. */
async function cropImage(img: HTMLImageElement, b: { x: number; y: number; w: number; h: number; xf: Xf }, view: { x: number; y: number; w: number; h: number }, upload: Uploader) {
  // Salinan segar yang pasti sudah termuat (elemen aslinya bisa lazy/belum terurai).
  const fresh = new Image();
  fresh.src = img.currentSrc || img.src;
  try { await fresh.decode(); } catch { return null; }
  const nw = fresh.naturalWidth, nh = fresh.naturalHeight;
  if (!nw || !nh) return null;
  const fit = getComputedStyle(img).objectFit;
  let dw = b.w, dh = b.h;
  if (fit === "cover" || fit === "contain") {
    const k = fit === "cover" ? Math.max(b.w / nw, b.h / nh) : Math.min(b.w / nw, b.h / nh);
    dw = nw * k; dh = nh * k;
  }
  const scale = Math.min(2, 2400 / Math.max(view.w, view.h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(view.w * scale); canvas.height = Math.round(view.h * scale);
  const g = canvas.getContext("2d")!;
  g.scale(scale, scale);
  g.translate(b.x - view.x + b.w / 2, b.y - view.y + b.h / 2);
  const f = flat(b.xf) ?? { sx: 1, sy: 1 };
  g.scale(f.sx, f.sy);
  g.beginPath(); g.rect(-b.w / 2, -b.h / 2, b.w, b.h); g.clip();
  g.drawImage(fresh, -dw / 2, -dh / 2, dw, dh);
  const blob = await new Promise<Blob | null>((r) => { try { canvas.toBlob(r, "image/png"); } catch { r(null); } });
  return blob ? upload(new File([blob], "potongan.png", { type: "image/png" })) : null;
}

/** SVG mandiri: gaya terhitung, gambar <image> dan rujukan url(#id) dibawa masuk agar bisa dirender sebagai gambar. */
const dataUrlCache = new Map<string, Promise<string | null>>();
function dataUrl(url: string) {
  let job = dataUrlCache.get(url);
  if (!job) {
    job = fetch(url).then((r) => (r.ok ? r.blob() : null)).then((blob) => blob && new Promise<string | null>((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => res(null); fr.readAsDataURL(blob); })).catch(() => null);
    dataUrlCache.set(url, job);
  }
  return job;
}
const SVG_PROPS = ["fill", "stroke", "stroke-width", "opacity", "fill-opacity", "stroke-opacity", "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "display", "visibility", "transform", "transform-origin", "transform-box", "mix-blend-mode", "filter"];
async function svgMarkup(svg: SVGSVGElement, w: number, h: number) {
  const doc = svg.ownerDocument;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const src = [svg, ...Array.from(svg.querySelectorAll("*"))], dst = [clone, ...Array.from(clone.querySelectorAll("*"))];
  src.forEach((node, i) => {
    const cs = getComputedStyle(node);
    // Akar: transform dan opacity sudah dibawa elemen kanvasnya sendiri.
    const props = i === 0 ? SVG_PROPS.filter((p) => !/^(transform|opacity|filter|mix-blend-mode)/.test(p)) : SVG_PROPS;
    (dst[i] as SVGElement).setAttribute("style", props.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(";"));
  });
  // Rujukan url(#id) ke <defs> di luar SVG ini ikut disalin.
  const defs = doc.createElementNS("http://www.w3.org/2000/svg", "defs");
  const ids = new Set<string>();
  const collect = (text: string) => { for (const m of text.matchAll(/url\(["']?#([^"')]+)["']?\)/g)) ids.add(m[1]); };
  collect(new XMLSerializer().serializeToString(clone));
  for (const id of ids) if (!clone.querySelector(`#${CSS.escape(id)}`)) { const ref = doc.getElementById(id); if (ref) defs.appendChild(ref.cloneNode(true)); }
  if (defs.childNodes.length) clone.insertBefore(defs, clone.firstChild);
  for (const image of Array.from(clone.querySelectorAll("image"))) {
    const href = image.getAttribute("href") ?? image.getAttributeNS("http://www.w3.org/1999/xlink", "href");
    if (!href || href.startsWith("data:")) continue;
    const data = await dataUrl(new URL(href, doc.baseURI).href);
    if (data) { image.setAttribute("href", data); image.removeAttributeNS("http://www.w3.org/1999/xlink", "href"); }
  }
  const color = getComputedStyle(svg).color;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(w)); clone.setAttribute("height", String(h));
  clone.setAttribute("color", color);
  return new XMLSerializer().serializeToString(clone).replace(/currentColor/g, color);
}

/** Seluruh latar elemen (warna + lapisan url/gradasi + blend + radius + clip-path) → PNG lewat SVG foreignObject. */
async function rasterBackground(el: HTMLElement, w: number, h: number, upload: Uploader) {
  const c = getComputedStyle(el);
  let image = c.backgroundImage;
  for (const m of Array.from(image.matchAll(/url\(["']?([^"')]+)["']?\)/g))) {
    const data = await dataUrl(new URL(m[1], el.ownerDocument.baseURI).href);
    image = image.replace(m[0], data ? `url("${data}")` : "none");
  }
  const W = Math.max(1, Math.round(w)), H = Math.max(1, Math.round(h));
  const css = [
    `width:${W}px`, `height:${H}px`, `background-color:${c.backgroundColor}`, `background-image:${image}`,
    `background-size:${c.backgroundSize}`, `background-position:${c.backgroundPosition}`, `background-repeat:${c.backgroundRepeat}`,
    `background-blend-mode:${c.backgroundBlendMode}`, `border-radius:${c.borderRadius}`, `clip-path:${c.clipPath}`,
  ].join(";").replace(/"/g, "'").replace(/&/g, "&amp;");
  const scale = Math.min(2, 2400 / Math.max(W, H));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * scale}" height="${H * scale}"><foreignObject width="${W}" height="${H}" transform="scale(${scale})"><div xmlns="http://www.w3.org/1999/xhtml" style="${css}"></div></foreignObject></svg>`;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  try { await img.decode(); } catch { return null; }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0);
  const blob = await new Promise<Blob | null>((r) => { try { canvas.toBlob(r, "image/png"); } catch { r(null); } });
  return blob ? upload(new File([blob], "latar.png", { type: "image/png" })) : null;
}

function range(start: number, step: number, total: number) {
  const out: number[] = [];
  let s = start; while (s > 0) s -= step;
  for (; s < total && out.length < 12; s += step) out.push(s);
  return out;
}

// ---------- teks ----------
function fontRole(family: string, ctx: Ctx) {
  let name = family.split(",")[0].trim().replace(/^["']|["']$/g, "");
  // next/font: "__Great_Vibes_3a5b1c" → "Great Vibes" (dimuat Studio dari Google Fonts).
  const hashed = name.match(/^__(.+?)(?:_Fallback)?_[0-9a-f]{5,8}$/);
  if (hashed) name = hashed[1].replace(/_/g, " ");
  // Auto-Flex mendaftarkan font desain dengan nama perannya sendiri.
  if (name === "script" || name === "display" || name === "body") return name;
  // Font situs (app/layout.tsx) → nama Google Fonts yang sama, agar bisa dimuat Studio.
  const site: Record<string, string> = { siteScript: "Pinyon Script", siteSans: "Manrope" };
  if (site[name]) return site[name];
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
  const mapsCaptured = new Set<HTMLAnchorElement>();
  const everlasting = section.getAttribute("data-af-part")?.startsWith("everlasting-") ?? false;
  const anchors = [section.id, ...Array.from(section.querySelectorAll<HTMLElement>("[id^='ev-'], [id^='af-']"), el => el.id)]
    .filter(id => /^(af|ev)-[\w-]{1,60}$/.test(id));
  const sectionTiles = await backgroundTiles(section, { x: 0, y: 0, w: BASE_W, h }, ctx, true);
  // Latar section selalu paling bawah (di bawah elemen ber-z-index negatif juga).
  sectionTiles.forEach((el) => push(ctx, el, section, -1e9));

  const walk = async (node: Element) => {
    for (const child of Array.from(node.children)) {
      if (consumed.has(child)) continue;
      const ccs = getComputedStyle(child);
      if (ccs.display === "none" || (!ctx.stage && (ccs.position === "fixed" || child.tagName === "SECTION" && child !== section))) continue;
      // Navigasi adegan, dialog menu dan teks khusus pembaca layar bukan bagian tampilan.
      if (ctx.stage && (child.tagName === "NAV" || child.tagName === "DIALOG" || /\bsr-only\b/.test(child.getAttribute("class") ?? ""))) continue;
      if ((everlasting ? /petal|particle/i : /petal|particle|scrollCue/i).test(child.getAttribute("class") ?? "")) continue;
      if (!isVisible(child) && !child.querySelector("img")) continue;
      if (child.tagName === "IMG") {
        if (isVisible(child)) {
          const start = ctx.out.length;
          await imageEl(child as HTMLImageElement, ctx);
          if (everlasting && child.closest("button[data-studio-photo]")) {
            const captured = ctx.out.slice(start).find(layer => layer.el.type === "image");
            if (captured) captured.el.action = { kind: "photo" };
          }
        }
        continue;
      }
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
    // Hanya wadah hitung mundur terluar (sel-selnya juga bernama "countdown…").
    if (kind === "countdown" && n.parentElement?.closest("[class*='countdown' i]")) return;
    if (everlasting && kind === "countdown" && !n.matches("[data-af-part='countdown-timer']")) return;
    const holder = widgetBox(n, kind, ctx);
    const b = box(holder as HTMLElement, ctx);
    if (!b.w || !b.h) return;
    const trigger = kind === "gift" && section.querySelector<HTMLElement>("[aria-controls$='gift-details']");
    const y = everlasting && trigger ? box(trigger, ctx).y : b.y;
    push(ctx, { ...base(b.x, y, b.w, b.h + b.y - y), type: "widget", props: { widget: kind, color: ctx.theme.ink, accent: ctx.theme.accent, surface: ctx.theme.surface, align: "center",
      ...(kind === "map" ? { bare: true as const } : {}), ...(everlasting && (kind === "countdown" || kind === "gift") ? { variant: "everlasting" as const } : {}) } }, holder);
    consumed.add(holder);
    if (kind === "gift") section.querySelectorAll("[aria-controls$='gift-details']").forEach((t) => consumed.add(t));
  });
  await walk(section);

  const els = ctx.out.sort((a, b) => compareKeys(a.z, b.z) || a.order - b.order).map((o) => o.el);
  return { id: newId(), h, bg: { kind: "color", color: pageColor.slice(0, 7) }, els, transition: "fade", layerOrder: "manual", fixed: true, ...(anchors.length ? { anchors } : {}) };

  async function imageEl(img: HTMLImageElement, ctx: Ctx) {
    const raw = img.currentSrc || img.src;
    if (!raw) return;
    const src = localSrc(raw);
    const b = box(img, ctx);
    if (b.w < 2 || b.h < 2) return;
    const opacity = opacityOf(img, ctx.section);
    const anim = motionOf(img);
    // Gambar raksasa yang menjulur jauh keluar halaman (latar "kamera" yang di-zoom): simpan bagian terlihatnya saja.
    if (ctx.upload && flat(b.xf) && (b.x < -BASE_W / 2 || b.x + b.w > BASE_W * 1.5 || b.w > BASE_W * 2.5 || b.y < -BASE_H / 2)) {
      const pageH = ctx.section.getBoundingClientRect().height;
      const ix = Math.max(0, b.x), iy = Math.max(0, b.y);
      const iw = Math.min(BASE_W, b.x + b.w) - ix, ih = Math.min(pageH, b.y + b.h) - iy;
      if (iw < 2 || ih < 2) return;
      const cropped = await cropImage(img, b, { x: ix, y: iy, w: iw, h: ih }, ctx.upload);
      if (cropped) push(ctx, { ...base(ix, iy, iw, ih, 0, opacity), anim, type: "image", props: { src: cropped, mask: "none", frameStyle: "none", radius: 0, zoom: 1, posX: 50, posY: 50, border: 0, borderColor: "#ffffff" } }, img);
      return;
    }
    // Gambar di dalam jendela terpotong (oval, cermin): ukuran = jendela, foto dipotong cover.
    let clip: HTMLElement | null = null;
    for (let n = img.parentElement; n && n !== ctx.section; n = n.parentElement) {
      const c = getComputedStyle(n);
      if (c.overflow !== "visible" || c.maskImage !== "none" || c.webkitMaskImage && c.webkitMaskImage !== "none" || clips(c)) { clip = n; break; }
    }
    // Hiasan (bukan foto acara) di jendela persegi biasa: utuh di dalam = posisinya sendiri; menjulur keluar = dipotong.
    if (clip && !ctx.photos.has(src) && !ctx.photos.has(raw)) {
      const c = getComputedStyle(clip);
      const plain = c.maskImage === "none" && !(c.webkitMaskImage && c.webkitMaskImage !== "none") && !clips(c) && !(parseFloat(c.borderTopLeftRadius) > 0);
      const cb = box(clip, ctx);
      const inside = b.x >= cb.x - 2 && b.y >= cb.y - 2 && b.x + b.w <= cb.x + cb.w + 2 && b.y + b.h <= cb.y + cb.h + 2;
      if (inside) clip = null;
      else if (plain && ctx.upload && flat(b.xf) && flat(cb.xf)) {
        const pageH = ctx.section.getBoundingClientRect().height;
        const vx = Math.max(0, b.x, cb.x), vy = Math.max(0, b.y, cb.y);
        const view = { x: vx, y: vy, w: Math.min(BASE_W, b.x + b.w, cb.x + cb.w) - vx, h: Math.min(pageH, b.y + b.h, cb.y + cb.h) - vy };
        if (view.w < 2 || view.h < 2) return;
        const cropped = await cropImage(img, b, view, ctx.upload);
        if (cropped) push(ctx, { ...base(view.x, view.y, view.w, view.h, 0, opacity), anim, type: "image", props: { src: cropped, mask: "none", frameStyle: "none", radius: 0, zoom: 1, posX: 50, posY: 50, border: 0, borderColor: "#ffffff" } }, img);
        return;
      }
    }
    // Foto yang jauh lebih kecil dari jendelanya (mis. potret di dalam latar "dunia"): pakai kotaknya sendiri.
    if (clip) { const cb = box(clip, ctx); if (b.w * b.h < cb.w * cb.h * 0.8) clip = null; }
    const asset = ASSET_BY_SRC.get(src);
    if (asset && !clip) {
      let rot = b.xf.rot, flipX = b.xf.sx < 0;
      if (b.xf.sy < 0) { rot += 180; flipX = !flipX; }
      push(ctx, { ...base(b.x, b.y, b.w, b.h, ((rot + 540) % 360) - 180, opacity), anim, type: "asset", props: { asset: asset.id, color: "#b08a4a", color2: "#7d8f6a", flipX } }, img);
      return;
    }
    let target = b, mask: ImageMask = "none", radius = 0, maskSrc: string | undefined;
    if (!clip) {
      // Sudut membulat milik gambar itu sendiri.
      ({ mask, radius } = cornerMask(getComputedStyle(img), b.w, b.h));
    }
    if (clip) {
      const cb = box(clip, ctx), c = getComputedStyle(clip);
      target = cb;
      const maskUrl = (c.maskImage !== "none" ? c.maskImage : c.webkitMaskImage || "").match(/url\(["']?([^"')]+)["']?\)/)?.[1];
      if (maskUrl) maskSrc = localSrc(maskUrl);
      else if (c.maskImage !== "none" || (c.webkitMaskImage && c.webkitMaskImage !== "none")) mask = "oval";
      else ({ mask, radius } = cornerMask(c, cb.w, cb.h));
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
    if (b.w < 2 || b.h < 2) return;
    const pageH = ctx.section.getBoundingClientRect().height;
    const vx = Math.max(0, b.x), vy = Math.max(0, b.y);
    const view = { x: vx, y: vy, w: Math.min(BASE_W, b.x + b.w) - vx, h: Math.min(pageH, b.y + b.h) - vy };
    if (view.w < 2 || view.h < 2) return;
    const markup = await svgMarkup(svg, b.w, b.h);
    const key = `svg|${markup}|${Math.round(b.x - view.x)},${Math.round(b.y - view.y)},${Math.round(view.w)}x${Math.round(view.h)}`;
    let job = gradientCache.get(key);
    if (!job) {
      job = (async () => {
        const img = new Image();
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
        try { await img.decode(); } catch { return null; }
        const scale = Math.min(3, 2400 / Math.max(view.w, view.h));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(view.w * scale); canvas.height = Math.round(view.h * scale);
        canvas.getContext("2d")!.drawImage(img, (b.x - view.x) * scale, (b.y - view.y) * scale, b.w * scale, b.h * scale);
        const blob = await new Promise<Blob | null>((r) => { try { canvas.toBlob(r, "image/png"); } catch { r(null); } });
        return blob ? ctx.upload!(new File([blob], "ikon.png", { type: "image/png" })) : null;
      })();
      gradientCache.set(key, job);
    }
    const src = await job;
    const whole = view.w === b.w && view.h === b.h;
    if (src) push(ctx, { ...base(view.x, view.y, view.w, view.h, whole ? b.xf.rot : 0, opacityOf(svg, ctx.section)), anim: motionOf(svg as unknown as HTMLElement), type: "image", props: { src, mask: "none", frameStyle: "none", radius: 0, zoom: 1, posX: 50, posY: 50, border: 0, borderColor: "#ffffff" } }, svg);
  }

  async function decorate(el: HTMLElement, ctx: Ctx) {
    const c = getComputedStyle(el);
    const b = box(el, ctx);
    if (b.w < 1 || b.h < 1) return;
    const opacity = opacityOf(el, ctx.section);
    // Jendela bertopeng (mask/clip) tidak bisa dibentuk ulang sebagai kotak: isinya saja yang disalin.
    const maskImg = c.maskImage !== "none" || (c.webkitMaskImage && c.webkitMaskImage !== "none");
    const masked = maskImg || clips(c);
    // Latar rumit (gradasi, potongan clip-path, campuran blend): dirender utuh oleh browser jadi satu gambar.
    const complex = !!ctx.upload && !maskImg && c.backgroundImage !== "none" && (c.backgroundImage.includes("gradient") || clips(c) || /\.svg\b/i.test(c.backgroundImage) || /round|space/.test(c.backgroundRepeat) || c.backgroundBlendMode.split(",").some((m) => m.trim() !== "normal"));
    if (complex && flat(b.xf)) {
      const src = await rasterBackground(el, b.w, b.h, ctx.upload!);
      if (src) push(ctx, { ...base(b.x, b.y, b.w, b.h, b.xf.rot, opacity), type: "image", props: { src, mask: "none", frameStyle: "none", radius: 0, zoom: 1, posX: 50, posY: 50, border: 0, borderColor: "#ffffff" } }, el);
    }
    const painted = complex && flat(b.xf);
    const fill = masked || painted ? null : hex(c.backgroundColor) ?? (c.backgroundImage.includes("gradient") && !c.backgroundImage.includes("url(") ? firstColor(c.backgroundImage) : null);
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
    if (!painted && c.backgroundImage.includes("url(")) {
      const pageH = ctx.section.getBoundingClientRect().height;
      (await backgroundTiles(el, { x: b.x, y: b.y, w: b.w, h: b.h }, ctx, false))
        .filter((t) => t.x < BASE_W && t.x + t.w > 0 && t.y < pageH && t.y + t.h > 0)
        .forEach((t) => push(ctx, { ...t, opacity }, el));
    }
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
    const link = el.closest<HTMLAnchorElement>("a[href]");
    const href = link?.getAttribute("href");
    const mapsVenue = link?.dataset.studioMaps;
    const action = link && href && !mapsVenue
      ? sanitizeAction({ kind: "link", href: href.startsWith("#") ? href : localSrc(link.href), newTab: link.target === "_blank" })
      : everlasting && el.closest("button[data-studio-open]") ? { kind: "open" as const } : undefined;
    const addText = (text: El | null) => {
      if (!text) return;
      if (link && mapsVenue && !mapsCaptured.has(link)) {
        const b = box(link, ctx);
        const maps = sanitizeAction({ kind: "maps", venue: mapsVenue, hit: { x: b.x - text.x, y: b.y - text.y, w: b.w, h: b.h } });
        if (maps) { text.action = maps; mapsCaptured.add(link); }
      } else if (action) text.action = action;
      push(ctx, text, el);
    };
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
        addText(t);
        return;
      }
      if (c.display.includes("flex") || c.display.includes("grid")) text = text.replace(/\n/g, " ");
      // Tinggi/posisi tegak dari teks sebenarnya (grid/flex bisa memusatkan teks di kotak yang jauh lebih tinggi).
      let ty = b.y + pt + bt, th = b.h;
      if (!xf.rot) {
        const range = el.ownerDocument.createRange(); range.selectNodeContents(el);
        const rr = range.getBoundingClientRect();
        if (rr.height > 0 && rr.height < b.h - pt - bt - 2) { ty = rr.top - ctx.top; th = rr.height; }
      }
      const t = textEl(text, el, { x: b.x + pl + bl, y: ty, w: b.w - pl - pr - bl - br, h: th }, xf.rot, ctx, c.display.includes("flex") && c.justifyContent === "center" ? "center" : undefined);
      addText(t);
      return;
    }
    for (const node of texts) {
      const range = el.ownerDocument.createRange(); range.selectNodeContents(node);
      const rr = range.getBoundingClientRect();
      if (rr.width < 1) continue;
      const t = textEl(collapse(node.textContent!).trim(), el, { x: rr.left - ctx.left, y: rr.top - ctx.top, w: rr.width, h: rr.height }, xf.rot, ctx, "left");
      addText(t);
    }
  }
}

/** Tangkap seluruh template menjadi dokumen Studio. */
/**
 * Semua bab dianggap sudah terlihat, gambar lazy dipaksa muat, lalu setiap animasi dilompatkan ke
 * keadaan akhirnya (animasi berulang dihentikan di pose awal) agar yang tersalin = pose diam template.
 */
/** Lompatkan animasi berhingga (perjalanan kamera, pembuka) ke akhirnya; yang berulang dihentikan di pose awal. */
function fastForward(doc: Document) {
  for (const a of doc.getAnimations()) {
    const timing = a.effect?.getComputedTiming();
    if (timing && timing.iterations === Infinity) { a.pause(); a.currentTime = 0; } else { try { a.finish(); } catch { a.cancel(); } }
  }
}

async function settle(root: HTMLElement) {
  const doc = root.ownerDocument;
  // Gift sections mount after Open Invitation; expand them before measuring the
  // live widget's slot rather than capturing the closed, zero-height details.
  root.querySelectorAll<HTMLButtonElement>("button[aria-controls$='gift-details'][aria-expanded='false']").forEach(button => button.click());
  root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((n) => { n.dataset.reveal = "visible"; });
  await Promise.all(Array.from(root.querySelectorAll("img")).map((img) => {
    img.loading = "eager";
    return img.complete && img.naturalWidth ? null : Promise.race([img.decode().catch(() => null), new Promise((r) => setTimeout(r, 8000))]);
  }));
  const frame = () => new Promise((r) => doc.defaultView!.requestAnimationFrame(() => r(null)));
  await frame(); await frame();
  fastForward(doc);
  await frame();
  materializePseudos(root);
  await frame();
}

/**
 * ::before/::after tak bisa diukur atau dipilih langsung. Tiap pseudo yang tampil diganti elemen
 * sungguhan bergaya terhitung sama (pseudo aslinya dimatikan), lalu ikut tersalin seperti elemen biasa.
 */
const PSEUDO_SKIP = new Set(["IMG", "INPUT", "TEXTAREA", "SELECT", "IFRAME", "VIDEO", "AUDIO", "CANVAS", "BR", "HR"]);
function materializePseudos(root: HTMLElement) {
  const doc = root.ownerDocument;
  if (!doc.getElementById("snap-pseudo-off")) {
    const style = doc.createElement("style");
    style.id = "snap-pseudo-off";
    style.textContent = "[data-snap-b]::before{content:none!important}[data-snap-a]::after{content:none!important}";
    doc.head.appendChild(style);
  }
  for (const el of Array.from(root.querySelectorAll<HTMLElement>("*"))) {
    if (PSEUDO_SKIP.has(el.tagName) || el.namespaceURI !== "http://www.w3.org/1999/xhtml" || el.hasAttribute("data-snap-pseudo")) continue;
    for (const which of ["::before", "::after"] as const) {
      const flag = which === "::before" ? "data-snap-b" : "data-snap-a";
      if (el.hasAttribute(flag)) continue;
      const cs = getComputedStyle(el, which);
      if (cs.content === "none" || cs.content === "normal" || cs.display === "none") continue;
      const span = doc.createElement("span");
      span.setAttribute("data-snap-pseudo", which);
      for (let i = 0; i < cs.length; i++) { const prop = cs[i]; span.style.setProperty(prop, cs.getPropertyValue(prop)); }
      span.style.setProperty("animation", "none");
      span.style.setProperty("transition", "none");
      // Isi teks (tanda kutip, simbol); url()/counter tidak dibawa.
      const text = cs.content.match(/^"((?:[^"\\]|\\.)*)"$/)?.[1];
      if (text) span.textContent = text.replace(/\\(.)/g, "$1");
      el.setAttribute(flag, "");
      if (which === "::before") el.prepend(span); else el.append(span);
    }
  }
}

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
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const pages: Page[] = [];
  const base0 = { upload, theme, fonts, tokens, photos };
  const stage = root.querySelector<HTMLElement>("[data-scene]");
  let opened = false;
  // Sampul dibuka seperti tamu: klik tombol buka, tunggu sampai bab-bab tampil dan diam.
  const open = async (ready: () => boolean) => {
    const button = Array.from(root.querySelectorAll<HTMLButtonElement>("button")).find((b) => !b.disabled && /buka|open|lihat undangan|lanjutkan membaca|masuk/i.test(b.textContent ?? "") && b.offsetParent !== null);
    opened = true;
    if (!button) return false;
    button.click();
    // Sebagian tema mempertahankan tombol sampul (“Lanjutkan Membaca”) setelah bab tampil.
    for (let i = 0; i < 60 && !ready(); i++) {
      if (i > 2) fastForward(root.ownerDocument);
      await new Promise((r) => setTimeout(r, 200));
    }
    await new Promise((r) => setTimeout(r, 600));
    await settle(root);
    return true;
  };
  if (stage) {
    // Template berbasis adegan (satu layar, tombol "Lanjut"): tiap adegan = satu halaman.
    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const scene = stage.getAttribute("data-scene") ?? String(i);
      if (seen.has(scene) || scene === "end") break;
      seen.add(scene);
      pages.push(await captureSection(stage, { ...base0, stage: true }));
      const nextButton = () => stage.querySelector<HTMLButtonElement>("button[aria-label*='berikut' i], button[aria-label*='next' i]");
      const next = nextButton();
      if (!next && !opened) { if (await open(() => !!nextButton())) continue; break; }
      if (!next || next.disabled) break;
      next.click();
      await new Promise((r) => setTimeout(r, 400));
      // Perjalanan kamera antar-adegan: tunggu sampai teks tidak lagi inert/tersembunyi.
      for (let k = 0; k < 40 && (stage.hasAttribute("data-to") || stage.querySelector("[inert]") || stage.getAttribute("data-opening") === "true"); k++) {
        fastForward(root.ownerDocument);
        await new Promise((r) => setTimeout(r, 150));
      }
      await settle(root);
    }
  } else {
    const visible = () => Array.from(root.querySelectorAll<HTMLElement>("section")).filter((s) => !s.parentElement?.closest("section") && s.offsetHeight > 0);
    // Sampul tertutup disalin dulu (beberapa template melipatnya setelah dibuka).
    const cover = visible()[0];
    const before = visible().length;
    if (cover) pages.push(await captureSection(cover, base0));
    await open(() => visible().length > before);
    // Sampul yang dipasang ulang setelah dibuka (elemen baru, kelas sama) tidak disalin dua kali.
    for (const section of visible()) if (section !== cover && !(cover && section.className === cover.className)) pages.push(await captureSection(section, base0));
  }
  // Font berkas milik template (@font-face lokal) yang dipakai teks: dibawa ke dokumen.
  const used = new Set(pages.flatMap((p) => p.els.flatMap((e) => (e.type === "text" ? [e.props.font] : []))));
  const faces: { family: string; src: string }[] = [];
  for (const sheet of Array.from(root.ownerDocument.styleSheets)) {
    let rules: CSSRuleList;
    try { rules = sheet.cssRules; } catch { continue; }
    for (const rule of Array.from(rules)) {
      if (!(rule instanceof root.ownerDocument.defaultView!.CSSFontFaceRule)) continue;
      const family = rule.style.getPropertyValue("font-family").trim().replace(/^["']|["']$/g, "");
      const src = rule.style.getPropertyValue("src").match(/url\(["']?(\/[^"')]+)["']?\)/)?.[1];
      if (src && used.has(family) && !faces.some((f) => f.family === family)) faces.push({ family, src });
    }
  }
  return { ...sanitizeDoc({ v: 1, theme, pageOrder: "manual", fonts: faces, opening: { preset: "none", color: theme.bg, color2: theme.accent, ink: theme.ink, asset: "", title: "", button: "Buka Undangan", photo: false }, pages }), source: canvasSource(event.template) };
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
      // Variabel font next/font (--font-site-script, dst.) dipasang sebagai kelas di <html>/<body> induk.
      doc.documentElement.className = document.documentElement.className;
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
      for (let i = 0; i < 60 && !host()?.querySelector("section, [data-scene]"); i++) await new Promise((r) => setTimeout(r, 100));
      // Tunggu stylesheet + gambar latar termuat.
      await Promise.all(Array.from(body.ownerDocument.querySelectorAll<HTMLLinkElement>("link[rel='stylesheet']")).map((l) => l.sheet ? null : new Promise((r) => { l.onload = l.onerror = r; setTimeout(r, 3000); })));
      await new Promise((r) => setTimeout(r, 500));
      const root = host();
      if (cancelled || !root) return;
      await settle(root);
      try {
        const doc = await captureTemplate(root, event, vars, upload);
        if (!cancelled) done.current(doc);
      } catch (error) {
        if (!cancelled) { console.error(error); done.current(null); }
      }
    };
    void run();
    return () => { cancelled = true; };
  }, [body, event, vars, upload]);
  const still: InvitationEvent = { ...event, design: { ...event.design, motion: event.design.motion === "none" ? "fade" : event.design.motion, effects: { parallax: false, particles: false } } };
  return <>
    <iframe ref={frame} title="Salinan template" aria-hidden="true" tabIndex={-1} style={{ position: "fixed", left: 0, top: 0, width: BASE_W, height: BASE_H, border: 0, opacity: 0, pointerEvents: "none" }} />
    {body && createPortal(<div data-snapshot-host style={{ width: BASE_W }}><AutoFlexInvitation event={still} /></div>, body)}
  </>;
}
