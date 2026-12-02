import { notFound } from "next/navigation";
import { EXAMPLES } from "@/lib/canvas/examples";
import { starterDoc } from "@/lib/canvas/starter";
import { StudioInvitation } from "@/components/studio/invitation";
import { Invitation } from "@/components/invitation/invitation";
import { PRESETS, TEMPLATE_KEYS } from "@/components/invitation/presets";
import type { TemplateKey } from "@/components/invitation/design";
import { auditEvent } from "@/scripts/fixtures/invitation";

export const dynamic = "force-dynamic";

/** Local regression harness. Always 404 in a production build; no database or real guest data. */
export default async function InvitationAudit({ searchParams }: { searchParams: Promise<{ template?: string; width?: string; stress?: string; opening?: string }> }) {
  if (process.env.NODE_ENV !== "development") notFound();
  const params = await searchParams;
  const key = params.template ?? "renda-merah";
  const legacy = Object.hasOwn(PRESETS, key);
  const doc = key === "starter" ? starterDoc() : EXAMPLES.find(example => example.id === key)?.build();
  if (!legacy && !doc) notFound();
  const event = auditEvent(legacy ? key as TemplateKey : "BOTANICAL", params.stress === "1");
  const width = Math.max(280, Math.min(1440, Number(params.width) || 390));
  if (doc && params.opening !== "1") doc.opening = undefined;
  // Reproducible measuring mode; opening=1 keeps the real entry interaction and animations.
  if (doc && params.opening !== "1") for (const page of doc.pages) {
    page.transition = "none";
    for (const el of page.els) el.anim = undefined;
  }
  return <>
    <aside className="bg-slate-100 p-3 text-xs" data-audit-menu>
      <p className="mb-2 font-semibold">Audit lokal · {key} · {width}px · {params.stress === "1" ? "teks panjang" : "contoh klien"}</p>
      <div className="flex flex-wrap gap-2">{[...EXAMPLES.map(example => example.id), "starter", ...TEMPLATE_KEYS].map(id => <a key={id} href={`?template=${id}&width=${width}&stress=${params.stress ?? "0"}`} className="underline">{id}</a>)}</div>
    </aside>
    <div data-audit-width style={{ width, maxWidth: "100%", margin: "auto" }}>
      {doc ? <StudioInvitation doc={doc} event={event} guestName="Bapak Muhammad Abdurrahman dan Keluarga Besar" /> : <Invitation event={event} preview />}
    </div>
  </>;
}
