import { IDEAL_INVITATION_LENGTHS, type InvitationTextField } from "../invitation-text";
import { textIdeal } from "./layout";
import type { Doc } from "./schema";

export function studioTextLimits(doc?: Doc) {
  const limits: Record<InvitationTextField, number> = { ...IDEAL_INVITATION_LENGTHS };
  if (!doc) return limits;
  const tokens = { pria: "nickname", wanita: "nickname", ortu_pria: "parents", ortu_wanita: "parents", lokasi: "venue", alamat: "address" } as const;
  for (const page of doc.pages) for (const el of page.els) {
    if (el.type !== "text") continue;
    for (const [token, field] of Object.entries(tokens)) {
      if (!el.props.text.includes(`{${token}}`)) continue;
      const lines = field === "parents" || field === "address" ? 4 : 2;
      // Composite blocks share space between multiple variables, not the whole line budget each.
      const shared = (el.props.text.match(/\{(?:pria|wanita|ortu_pria|ortu_wanita|lokasi|alamat)\}/g) ?? []).length;
      const ideal = Math.max(12, Math.floor(textIdeal(el, lines) / Math.max(1, shared)));
      limits[field] = Math.min(limits[field], ideal);
      if (field === "nickname") {
        const nameShared = (el.props.text.match(/\{(?:pria|wanita)\}/g) ?? []).length;
        const fullNameIdeal = Math.min(160, Math.max(16, Math.floor(textIdeal(el, 3) / Math.max(1, nameShared))));
        limits.fullName = Math.min(limits.fullName, fullNameIdeal);
      }
    }
  }
  return limits;
}
