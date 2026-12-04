// Mengganti tema sekaligus mewarnai ulang desain: setiap warna yang sama dengan warna tema lama
// (teks, aksen, latar, dll.) ikut berganti ke warna tema baru, termasuk latar halaman dan layar pembuka.

import type { Background, Doc, El, Theme } from "./schema";

const KEYS = ["ink", "muted", "accent", "bg", "surface", "btn", "onBtn"] as const;
const COLOR_PROPS = ["color", "color2", "accent", "fill", "stroke", "borderColor", "surface"] as const;

export function applyTheme(doc: Doc, patch: Partial<Theme>): Doc {
  const theme = { ...doc.theme, ...patch };
  const map = new Map<string, string>();
  for (const k of KEYS) {
    const from = doc.theme[k].slice(0, 7).toLowerCase(), to = patch[k];
    if (to && to.slice(0, 7).toLowerCase() !== from && !map.has(from)) map.set(from, to.slice(0, 7));
  }
  if (!map.size) return { ...doc, theme };
  // Sisa kanal alfa (mis. #ffffffcc) dipertahankan.
  const sw = (c: string) => { const r = map.get(c.slice(0, 7).toLowerCase()); return r ? r + c.slice(7) : c; };
  const recolorEl = (el: El): El => {
    const props = { ...el.props } as Record<string, unknown>;
    for (const k of COLOR_PROPS) if (typeof props[k] === "string") props[k] = sw(props[k] as string);
    if (el.type === "text" && el.props.effects) {
      const e = el.props.effects;
      props.effects = { outline: { ...e.outline, color: sw(e.outline.color) }, shadow: { ...e.shadow, color: sw(e.shadow.color) }, background: { ...e.background, color: sw(e.background.color) } };
    }
    const fx = el.fx ? { ...el.fx, shadowColor: sw(el.fx.shadowColor) } : el.fx;
    return { ...el, props, fx } as El;
  };
  const recolorBg = (b: Background): Background => {
    const n = { ...b, color: sw(b.color) } as Background;
    if (n.kind === "gradient") n.color2 = sw(n.color2);
    if (n.kind === "pattern") n.patternColor = sw(n.patternColor);
    return n;
  };
  return {
    ...doc,
    theme,
    opening: doc.opening && { ...doc.opening, color: sw(doc.opening.color), color2: sw(doc.opening.color2), ink: sw(doc.opening.ink) },
    pages: doc.pages.map((p) => ({ ...p, bg: recolorBg(p.bg), els: p.els.map(recolorEl) })),
  };
}
