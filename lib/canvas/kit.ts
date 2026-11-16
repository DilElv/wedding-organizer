// Alat bantu menyusun template contoh: elemen dengan animasi dan efek dalam satu baris.

import { BASE_H, BASE_W, DEFAULT_ANIM, newId, type Anim, type Background, type El, type Fx, type ImageMask, type Page, type TextProps, type Theme, type WidgetKind } from "./schema";

export type Extra = { anim?: Partial<Anim>; fx?: Partial<Fx>; rot?: number; opacity?: number; flipX?: boolean };
export const A = (a?: Partial<Anim>): Anim | undefined => (a ? { ...DEFAULT_ANIM, ...a } : undefined);
export const F = (f?: Partial<Fx>): Fx | undefined => (f ? { shadow: 0, shadowColor: "#00000040", blur: 0, blend: "normal", gold: false, ...f } : undefined);
export const cx = (w: number) => (BASE_W - w) / 2;

export function kit(t: Theme, surface: string) {
  const text = (x: number, y: number, w: number, s: string, p: Partial<TextProps> = {}, e: Extra = {}): El => ({
    id: newId(), type: "text", x, y, w, h: 40, rot: e.rot ?? 0, opacity: e.opacity ?? 1, locked: false, anim: A(e.anim), fx: F(e.fx),
    props: { text: s, font: "body", size: 16, color: t.ink, weight: 400, align: "center", lineHeight: 1.4, letterSpacing: 0, italic: false, upper: false, ...p },
  });
  const asset = (id: string, x: number, y: number, w: number, h: number, c1: string, c2: string, e: Extra = {}): El => ({
    id: newId(), type: "asset", x, y, w, h, rot: e.rot ?? 0, opacity: e.opacity ?? 1, locked: false, anim: A(e.anim), fx: F(e.fx),
    props: { asset: id, color: c1, color2: c2, flipX: e.flipX ?? false },
  });
  const widget = (kind: WidgetKind, x: number, y: number, w: number, h: number, e: Extra = {}): El => ({
    id: newId(), type: "widget", x, y, w, h, rot: 0, opacity: 1, locked: false, anim: A(e.anim), fx: F(e.fx),
    props: { widget: kind, color: t.ink, accent: t.accent, surface, align: "center" },
  });
  const shape = (x: number, y: number, w: number, h: number, stroke: string, e: Extra = {}): El => ({
    id: newId(), type: "shape", x, y, w, h, rot: e.rot ?? 0, opacity: e.opacity ?? 1, locked: false, anim: A(e.anim),
    props: { shape: "rect", fill: "#ffffff00", stroke, strokeWidth: 1, radius: 0 },
  });
  const photo = (src: string, x: number, y: number, w: number, h: number, mask: ImageMask, border: number, borderColor: string, e: Extra = {}): El => ({
    id: newId(), type: "image", x, y, w, h, rot: e.rot ?? 0, opacity: e.opacity ?? 1, locked: false, anim: A(e.anim), fx: F(e.fx ?? { shadow: 18, shadowColor: "#00000070" }),
    props: { src, mask, frameStyle: "none", radius: 20, posX: 50, posY: 40, zoom: 1, border, borderColor },
  });
  const page = (els: El[], bg: Background, transition: Page["transition"] = "none", h = BASE_H): Page => ({ id: newId(), h, bg, els, transition });
  return { text, asset, widget, shape, photo, page };
}
