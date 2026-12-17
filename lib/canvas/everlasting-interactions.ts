import { autoFlexModel } from "@/components/invitation/auto-flex/engine";
import type { InvitationEvent } from "@/components/invitation/types";
import type { MapsVenue } from "@/lib/maps";
import { sanitizeAction, type CanvasAction, type Doc, type El } from "./schema";

/** Older ceremony buttons were split into separate "Google Maps" and "Akad Nikah"/"Resepsi" text layers. */
function mapControl(el: El, els: El[]): CanvasAction | undefined {
  if (el.type !== "text" || (el.action && el.action.kind !== "link" && el.action.kind !== "maps")) return;
  if (el.action?.kind === "maps" && el.action.hit) return;
  const label = el.props.text.trim().toLowerCase().replace(/\s+/g, " ");
  if (!el.action || el.action.kind !== "maps") {
    if (!/^(?:buka (?:di )?)?google maps(?: (?:akad(?: nikah)?|resepsi))?$/.test(label) && label !== "petunjuk arah") return;
  }
  const adjacent = els.find(other => other.type === "text" && other.id !== el.id && Math.abs(other.y - el.y) < 8 &&
    Math.abs(other.x - (el.x + el.w)) < 24 && /^(?:akad(?: nikah)?|resepsi)$/i.test(other.props.text.trim()));
  const title = label === "google maps" && adjacent?.type === "text" ? adjacent.props.text.trim().toLowerCase() : label;
  const venue: MapsVenue = el.action?.kind === "maps" ? el.action.venue : /\bakad\b/.test(title) ? "akad" : /\bresepsi\b/.test(title) ? "reception" : "main";
  const cx = el.x + el.w / 2, cy = el.y + el.h / 2;
  const pill = els.filter(other => other.type === "shape" && other.props.shape === "rect" && other.props.radius >= 8 &&
    other.h >= 26 && other.h <= 100 && cx >= other.x && cx <= other.x + other.w && cy >= other.y && cy <= other.y + other.h)
    .sort((a, b) => a.w * a.h - b.w * b.h)[0];
  const hit = pill && { x: pill.x - el.x, y: pill.y - el.y, w: pill.w, h: pill.h };
  return { kind: "maps", venue, ...(hit ? { hit } : {}) };
}

/** The old snapshot stored buttons as paint only. Restore known controls in place, without rebuilding customer designs. */
export function restoreEverlastingInteractions(doc: Doc, event: InvitationEvent): Doc {
  if (doc.source !== "EVERLASTING_ROYAL_GARDEN__V2") return doc;
  const model = autoFlexModel(event);
  const people = [...model.people].reverse();
  const link = (href?: string | null, newTab = true) => href ? sanitizeAction({ kind: "link", href, newTab }) : undefined;
  return { ...doc, pages: doc.pages.map(page => {
    if (!page.fixed) return page;
    // Imported layers are in paint order, not reading order.
    const instagram = page.els.filter(el => el.type === "text" && el.props.text.trim().toLowerCase() === "instagram").sort((a, b) => a.y - b.y);
    const social = people.filter(person => person.instagram);
    return { ...page, els: page.els.map(el => {
      const maps = mapControl(el, page.els);
      if (maps) return { ...el, action: maps };
      if (page.anchors?.length) return el;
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
      return action ? { ...el, action } : el;
    }) };
  }) };
}
