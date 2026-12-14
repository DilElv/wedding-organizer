// Edit kanvas di atas template Auto-Flex. Template tetap menjadi sumber tata letak;
// edit hanya menggeser, mengubah ukuran, memutar, mewarnai, menyembunyikan, atau mengganti teks
// elemen yang sudah ada. Edit terikat pada satu template: berganti template berarti edit diabaikan.

export type CanvasItem = {
  /** Geser horizontal/vertikal, dalam persen lebar kolom undangan (ikut menyesuaikan layar). */
  x?: number; y?: number;
  /** Pengali ukuran (lebar gambar / ukuran huruf). */
  s?: number;
  /** Rotasi tambahan, derajat. */
  r?: number;
  /** Warna teks, hex. */
  c?: string;
  /** Disembunyikan. */
  h?: boolean;
  /** Teks pengganti (hanya elemen teks). */
  t?: string;
};
export type CanvasEdits = { template: string; items: Record<string, CanvasItem> };

const HEX = /^#[0-9a-f]{6}$/i;
const MAX_ITEMS = 400;
const num = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v * 100) / 100)) : undefined;

/** Bersihkan data kanvas dari klien/DB. Mengembalikan undefined bila kosong atau tidak valid. */
export function sanitizeCanvas(raw: unknown): CanvasEdits | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const value = raw as Record<string, unknown>;
  if (typeof value.template !== "string" || !value.items || typeof value.items !== "object") return undefined;
  const items: Record<string, CanvasItem> = {};
  for (const [key, entry] of Object.entries(value.items as Record<string, unknown>).slice(0, MAX_ITEMS)) {
    if (!/^[\w:.\-|]{1,160}$/.test(key) || !entry || typeof entry !== "object") continue;
    const e = entry as Record<string, unknown>;
    const item: CanvasItem = {
      x: num(e.x, -100, 100), y: num(e.y, -300, 300), s: num(e.s, 0.3, 4), r: num(e.r, -180, 180),
      c: typeof e.c === "string" && HEX.test(e.c) ? e.c : undefined,
      h: e.h === true ? true : undefined,
      t: typeof e.t === "string" ? e.t.slice(0, 600) : undefined,
    };
    const clean = Object.fromEntries(Object.entries(item).filter(([, v]) => v !== undefined && v !== 0)) as CanvasItem;
    if (clean.s === 1) delete clean.s;
    if (Object.keys(clean).length) items[key] = clean;
  }
  return { template: value.template.slice(0, 60), items };
}

export const isEmptyItem = (item: CanvasItem | undefined) => !item || Object.keys(item).length === 0;

const SKIP = "form,input,textarea,select,iframe,option,label,[data-canvas-ui]";

/** Elemen yang bisa diedit: gambar, ikon svg, dan elemen yang punya teks langsung. */
export function isCandidate(el: Element): boolean {
  if (el.closest(SKIP)) return false;
  const tag = el.tagName;
  if (tag === "IMG") return true;
  if (tag === "svg") return !el.parentElement?.closest("svg");
  if (tag === "SCRIPT" || tag === "STYLE" || tag === "LINK" || tag === "AUDIO" || tag === "SECTION") return false;
  for (const node of el.childNodes) if (node.nodeType === 3 && node.textContent!.trim()) return true;
  return false;
}

/** Elemen teks murni: semua anaknya node teks, aman untuk diganti isinya. */
export const isTextOnly = (el: Element) => el.tagName !== "IMG" && el.tagName !== "svg" && Array.from(el.childNodes).every((n) => n.nodeType === 3 || (n.nodeType === 1 && (n as Element).tagName === "BR"));

/**
 * Beri setiap elemen kandidat kunci stabil: `bagian|tag.kelas#urutan`.
 * Bagian = data-af-part milik <section> terdekat, jadi sisipan/hilangnya bagian lain tidak menggeser kunci.
 */
export function tagElements(root: Element) {
  const counters = new Map<string, number>();
  for (const el of root.querySelectorAll("*")) {
    if (!isCandidate(el)) continue;
    const section = el.closest("section[data-af-part]")?.getAttribute("data-af-part") ?? "root";
    const cls = (typeof el.className === "string" ? el.className : el.getAttribute("class") ?? "").split(/\s+/)[0]?.replace(/[^\w-]/g, "").slice(0, 60) ?? "";
    const sig = `${section}|${el.tagName.toLowerCase()}.${cls}`;
    const n = counters.get(sig) ?? 0;
    counters.set(sig, n + 1);
    el.setAttribute("data-cv", `${sig}#${n}`);
  }
}

type Base = { pos: string; ml: number; mt: number; w: number; fs: number; rot: number; text: string | null };
const bases = new WeakMap<HTMLElement, Base>();

function baseOf(el: HTMLElement): Base {
  let base = bases.get(el);
  if (!base) {
    const cs = getComputedStyle(el);
    const rot = parseFloat(cs.rotate);
    base = {
      pos: cs.position, ml: parseFloat(cs.marginLeft) || 0, mt: parseFloat(cs.marginTop) || 0,
      w: el.tagName === "svg" ? el.getBoundingClientRect().width : el.offsetWidth, fs: parseFloat(cs.fontSize) || 16,
      rot: Number.isFinite(rot) ? rot : 0, text: isTextOnly(el) ? el.textContent : null,
    };
    bases.set(el, base);
  }
  return base;
}

const PROPS = ["position", "left", "top", "margin-left", "margin-top", "width", "height", "font-size", "rotate", "color", "visibility", "opacity", "outline"];

function reset(el: HTMLElement) {
  const base = bases.get(el);
  for (const p of PROPS) el.style.removeProperty(p);
  if (el.hasAttribute("data-cv-text") && base?.text != null) el.textContent = base.text;
  el.removeAttribute("data-cv-text");
  el.removeAttribute("data-cv-edited");
}

/** Terapkan semua edit pada akar undangan. `width` = lebar kolom untuk mengonversi persen ke px. */
export function applyEdits(root: HTMLElement, items: Record<string, CanvasItem>, editing = false) {
  const width = root.getBoundingClientRect().width || 400;
  for (const el of root.querySelectorAll<HTMLElement>("[data-cv-edited]")) if (!items[el.dataset.cv!]) reset(el);
  for (const [key, item] of Object.entries(items)) {
    const el = root.querySelector<HTMLElement>(`[data-cv="${CSS.escape(key)}"]`);
    if (!el) continue;
    const base = baseOf(el);
    el.setAttribute("data-cv-edited", "");
    const dx = ((item.x ?? 0) / 100) * width, dy = ((item.y ?? 0) / 100) * width;
    for (const p of ["position", "left", "top", "margin-left", "margin-top"]) el.style.removeProperty(p);
    if (dx || dy) {
      if (base.pos === "absolute" || base.pos === "fixed") { el.style.setProperty("margin-left", `${base.ml + dx}px`); el.style.setProperty("margin-top", `${base.mt + dy}px`); }
      else { if (base.pos === "static") el.style.setProperty("position", "relative"); el.style.setProperty("left", `${dx}px`); el.style.setProperty("top", `${dy}px`); }
    }
    const s = item.s ?? 1;
    if (el.tagName === "IMG" || el.tagName === "svg") {
      if (s !== 1) { el.style.setProperty("width", `${base.w * s}px`); el.style.setProperty("height", "auto"); }
      else { el.style.removeProperty("width"); el.style.removeProperty("height"); }
    } else if (s !== 1) el.style.setProperty("font-size", `${base.fs * s}px`);
    else el.style.removeProperty("font-size");
    if (item.r) el.style.setProperty("rotate", `${base.rot + item.r}deg`); else el.style.removeProperty("rotate");
    if (item.c) el.style.setProperty("color", item.c); else el.style.removeProperty("color");
    for (const p of ["visibility", "opacity", "outline"]) el.style.removeProperty(p);
    if (item.h && editing) { el.style.setProperty("opacity", ".25"); el.style.setProperty("outline", "1px dashed #0ea5e9"); }
    else if (item.h) el.style.setProperty("visibility", "hidden");
    if (base.text != null) {
      if (item.t != null) { if (!el.hasAttribute("data-cv-text")) base.text = el.textContent; if (el.textContent !== item.t) el.textContent = item.t; el.setAttribute("data-cv-text", ""); }
      else if (el.hasAttribute("data-cv-text")) { el.textContent = base.text; el.removeAttribute("data-cv-text"); }
    }
  }
}

/** Label manusiawi untuk panel inspektor. */
export function describe(el: Element): string {
  if (el.tagName === "IMG") return "Gambar / dekorasi";
  if (el.tagName === "svg") return "Ikon";
  const text = (el.textContent ?? "").trim().replace(/\s+/g, " ");
  return `Teks: “${text.length > 32 ? text.slice(0, 32) + "…" : text}”`;
}
