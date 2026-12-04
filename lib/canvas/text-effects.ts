import { DEFAULT_TEXT_EFFECTS, type TextEffects, type TextEl } from "./schema";

/** Preserve old text shadows without adding a default background or outline. */
export function textEffects(el: TextEl): TextEffects {
  if (el.props.effects) return el.props.effects;
  const d = DEFAULT_TEXT_EFFECTS;
  return {
    ...d,
    shadow: el.fx?.shadow ? { ...d.shadow, mode: "drop", color: el.fx.shadowColor, blur: el.fx.shadow, distance: el.fx.shadow / 3 } : d.shadow,
  };
}

/** Multiply, rather than discard, any alpha already present in the selected colour. */
export function withOpacity(color: string, opacity: number) {
  const alpha = color.length === 9 ? parseInt(color.slice(7, 9), 16) / 255 : 1;
  return color.slice(0, 7) + Math.round(alpha * Math.max(0, Math.min(1, opacity)) * 255).toString(16).padStart(2, "0");
}
