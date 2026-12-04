// Stable flow across all built-in templates, retaining IDs, copy, visibility and within-group order.
export const INVITATION_ORDER = ["cover", "intro", "countdown", "event", "location", "finale", "greeting", "quote", "couple", "story", "gallery", "video", "rsvp", "wishes", "gift", "contact", "closing"] as const;

export function orderSections<T extends { type: string }>(sections: T[]): T[] {
  const grouped = sections.some((section) => section.type === "intro" || section.type === "finale");
  const legacy = ["cover", "greeting", "quote", "couple", "countdown", "event", "location", "story", "gallery", "video", "rsvp", "wishes", "gift", "contact", "closing"] as const;
  const rank = (type: string) => {
    const order = grouped ? INVITATION_ORDER : legacy;
    const index = (order as readonly string[]).indexOf(type);
    return index < 0 ? order.length : index;
  };
  return [...sections].sort((a, b) => rank(a.type) - rank(b.type));
}
