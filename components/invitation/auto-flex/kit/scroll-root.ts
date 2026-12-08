/** The live invitation scrolls the document; the admin preview scrolls a dialog. */
export function invitationScrollRoot(element: HTMLElement): HTMLElement | null {
  for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    if (parent.hasAttribute("data-invitation-scroll")) return parent;
    const overflow = getComputedStyle(parent).overflowY;
    if (/^(auto|scroll)$/.test(overflow) && parent.scrollHeight > parent.clientHeight) return parent;
  }
  return null;
}

export function invitationViewport(root: HTMLElement | null) {
  if (!root) return { top: 0, bottom: window.innerHeight, height: window.innerHeight };
  const rect = root.getBoundingClientRect();
  const top = Math.max(0, rect.top + root.clientTop);
  const bottom = Math.min(window.innerHeight, rect.top + root.clientTop + root.clientHeight);
  return { top, bottom, height: Math.max(1, bottom - top) };
}
