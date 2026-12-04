import type { El, Page } from "./schema";

export type LayerAction = "front" | "back" | "up" | "down";

/** Only for legacy pages: preserve existing templates until the user edits their layers. */
export const legacyLayerOf = (el: El) => el.type === "asset" ? 0 : el.type === "shape" ? 1 : el.type === "image" ? 2 : 3;

export function orderedElements(page: Page): El[] {
  return page.layerOrder === "manual" ? page.els : [...page.els].sort((a, b) => legacyLayerOf(a) - legacyLayerOf(b));
}

/** Immutable, multi-selection aware; selected elements retain their relative order. */
export function reorderLayers(page: Page, ids: readonly string[], action: LayerAction): Page {
  const selected = new Set(ids);
  const els = [...orderedElements(page)];
  if (!els.some(el => selected.has(el.id))) return page;
  if (action === "front" || action === "back") {
    const picked = els.filter(el => selected.has(el.id));
    const rest = els.filter(el => !selected.has(el.id));
    return { ...page, layerOrder: "manual", els: action === "front" ? [...rest, ...picked] : [...picked, ...rest] };
  }
  // Walk toward the back when raising, and toward the front when lowering.
  // Each selected run moves one unselected neighbour, without reversing the run.
  if (action === "up") {
    for (let i = els.length - 2; i >= 0; i--) {
      if (selected.has(els[i].id) && !selected.has(els[i + 1].id)) [els[i], els[i + 1]] = [els[i + 1], els[i]];
    }
  } else {
    for (let i = 1; i < els.length; i++) {
      if (selected.has(els[i].id) && !selected.has(els[i - 1].id)) [els[i], els[i - 1]] = [els[i - 1], els[i]];
    }
  }
  return { ...page, layerOrder: "manual", els };
}

/** Newly inserted elements go above the current stack, regardless of their type. */
export function appendElements(page: Page, added: El[]): Page {
  return { ...page, layerOrder: "manual", els: [...orderedElements(page), ...added] };
}
