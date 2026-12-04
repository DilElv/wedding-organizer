import type { CSSProperties } from "react";
import type { TextEl } from "./schema";
import { textEffects, withOpacity } from "./text-effects";

const u = (n: number) => `calc(${n} * var(--u))`;

export function textBackgroundStyle(el: TextEl): CSSProperties {
  const bg = textEffects(el).background;
  return {
    backgroundColor: bg.enabled ? withOpacity(bg.color, bg.opacity) : "transparent",
    padding: bg.enabled ? u(bg.padding) : undefined,
    borderRadius: bg.enabled ? u(bg.radius) : undefined,
    display: "inline-block",
    maxWidth: "100%",
    boxSizing: "border-box",
  };
}

/** Stroke/shadow are applied to the glyphs, not to the bounding box/backdrop. */
export function textInkStyle(el: TextEl): CSSProperties {
  const { outline, shadow } = textEffects(el);
  const angle = shadow.angle * Math.PI / 180;
  const distance = shadow.mode === "glow" ? 0 : shadow.distance;
  const x = Math.round(Math.cos(angle) * distance * 100) / 100;
  const y = Math.round(Math.sin(angle) * distance * 100) / 100;
  const gold: CSSProperties = el.fx?.gold ? {
    backgroundImage: `linear-gradient(115deg, color-mix(in srgb, ${el.props.color} 75%, black), color-mix(in srgb, ${el.props.color} 55%, white) 38%, ${el.props.color} 55%, color-mix(in srgb, ${el.props.color} 70%, white) 75%, ${el.props.color})`,
    WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent",
  } : {};
  return {
    WebkitTextStrokeWidth: outline.enabled ? u(outline.width) : undefined,
    WebkitTextStrokeColor: outline.enabled ? outline.color : undefined,
    paintOrder: outline.enabled ? "stroke fill" : undefined,
    textShadow: shadow.mode === "none" ? undefined : `${u(x)} ${u(y)} ${u(shadow.blur)} ${shadow.color}`,
    filter: el.fx?.blur ? `blur(${u(el.fx.blur)})` : undefined,
    ...gold,
  };
}
