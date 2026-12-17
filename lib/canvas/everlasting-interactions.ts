import { autoFlexModel } from "@/components/invitation/auto-flex/engine";
import type { InvitationEvent } from "@/components/invitation/types";
import { mapsOpenUrl } from "@/lib/maps";
import { sanitizeAction, type CanvasAction, type Doc } from "./schema";

/** The old snapshot stored buttons as paint only. Restore known controls in place, without rebuilding customer designs. */
export function restoreEverlastingInteractions(doc: Doc, event: InvitationEvent): Doc {
  if (doc.source !== "EVERLASTING_ROYAL_GARDEN__V2") return doc;
  const model = autoFlexModel(event);
  const people = [...model.people].reverse();
  const timed = model.events.filter(item => item.time?.trim());
  const events = timed.length ? timed : model.events;
  const link = (href?: string | null, newTab = true) => href ? sanitizeAction({ kind: "link", href, newTab }) : undefined;
  return { ...doc, pages: doc.pages.map(page => {
    if (!page.fixed || page.anchors?.length) return page;
    // Imported layers are in paint order, not reading order.
    const instagram = page.els.filter(el => el.type === "text" && el.props.text.trim().toLowerCase() === "instagram").sort((a, b) => a.y - b.y);
    const social = people.filter(person => person.instagram);
    return { ...page, els: page.els.map(el => {
      if (el.type === "widget" && ["countdown", "gift"].includes(el.props.widget))
        return { ...el, props: { ...el.props, variant: "everlasting" as const } };
      if (el.action || el.type !== "text") return el;
      const label = el.props.text.trim().toLowerCase();
      if (["show gift details", "hide gift details"].includes(label) && !page.els.some(item => item.type === "widget" && item.props.widget === "gift")) {
        return { ...el, x: 32, w: 326, h: Math.max(40, el.h), type: "widget" as const,
          props: { widget: "gift" as const, variant: "everlasting" as const, color: doc.theme.ink, accent: doc.theme.accent, surface: doc.theme.surface, align: "center" as const } };
      }
      let action: CanvasAction | undefined;
      if (label === "open invitation" || label === "buka undangan") action = { kind: "open" };
      if (label === "simpan ke kalender") action = link(`/api/calendar/${event.slug}`, false);
      if (label === "tonton siaran langsung") action = link(event.liveStreamUrl);
      if (label === "instagram") action = link(social[instagram.indexOf(el)]?.instagram);
      if (label === "buka google maps") action = link(mapsOpenUrl({ link: event.mapsUrl, address: `${event.venue}, ${event.address}` }));
      const item = events.find(item => label === `google maps ${item.title.toLowerCase()}`);
      if (item) action = link(mapsOpenUrl({ link: item.venue === event.venue && item.address === event.address ? event.mapsUrl : null, address: `${item.venue}, ${item.address}` }));
      return action ? { ...el, action } : el;
    }) };
  }) };
}
