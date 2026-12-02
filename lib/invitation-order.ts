// Stable flow across all built-in templates, retaining IDs, copy, visibility and within-group order.
export const INVITATION_ORDER = ["cover", "greeting", "quote", "couple", "countdown", "event", "location", "story", "gallery", "video", "rsvp", "wishes", "gift", "contact", "closing"] as const;

export function orderSections<T extends { type: string }>(sections: T[]): T[] {
  const rank = (type: string) => {
    const index = (INVITATION_ORDER as readonly string[]).indexOf(type);
    return index < 0 ? 12 : index;
  };
  return [...sections].sort((a, b) => rank(a.type) - rank(b.type));
}
