import { notFound } from "next/navigation";
import { EXAMPLES } from "@/lib/canvas/examples";
import { starterDoc } from "@/lib/canvas/starter";
import { StudioInvitation } from "@/components/studio/invitation";
import { Invitation } from "@/components/invitation/invitation";
import { PRESETS, TEMPLATE_KEYS } from "@/components/invitation/presets";
import type { TemplateKey } from "@/components/invitation/design";
import { auditEvent } from "@/scripts/fixtures/invitation";
import { isAutoFlexKey, autoFlexOptions } from "@/components/invitation/auto-flex/catalog";
import { AutoFlexForm } from "@/components/admin/invite/auto-flex-form";
import { StudioSnapshotAudit } from "./studio-snapshot-audit";

export const dynamic = "force-dynamic";

/** Local regression harness. Always 404 in a production build; no database or real guest data. */
export default async function InvitationAudit({ searchParams }: { searchParams: Promise<{ template?: string; width?: string; stress?: string; opening?: string; photos?: string; form?: string; only?: string; snapshot?: string }> }) {
  if (process.env.NODE_ENV !== "development") notFound();
  const params = await searchParams;
  const only = new Set((params.only ?? "").split(",").filter((type) => /^[a-z]+$/.test(type)));
  const key = params.template ?? "renda-merah";
  const legacy = Object.hasOwn(PRESETS, key);
  const doc = key === "starter" ? starterDoc() : EXAMPLES.find(example => example.id === key)?.build();
  if (!legacy && !doc) notFound();
  const event = auditEvent(legacy ? key as TemplateKey : "BOTANICAL", params.stress === "1");
  if (isAutoFlexKey(key)) event.design = { ...event.design, autoFlex: { ...autoFlexOptions(), photoMode: params.photos === "without" ? "without" : "with", giftAddress: "Nama penerima · Jalan Cendana No. 8, Tangerang Selatan" } };
  if (key === "ROYAL_MALAY_HERITAGE" && event.design.autoFlex) {
    event.design.autoFlex.groomInstagram = "https://example.org/groom";
    event.design.autoFlex.brideInstagram = "https://example.org/bride";
    event.eventDate = "2028-12-16T01:00:00.000Z";
    if (params.stress !== "1") {
      event.design.autoFlex.groomNickname = "Daffa";
      event.design.autoFlex.brideNickname = "Luffia";
    }
  }
  if (params.form === "1") return <div className="mx-auto max-w-7xl p-5"><AutoFlexForm/></div>;
  if (params.snapshot === "1" && key === "EVERLASTING_ROYAL_GARDEN" && event.design.autoFlex) {
    event.eventDate = "2034-12-16T01:00:00.000Z";
    event.design.autoFlex.groomInstagram = "https://www.instagram.com/example_groom/";
    event.design.autoFlex.brideInstagram = "https://www.instagram.com/example_bride/";
    return <StudioSnapshotAudit event={event} />;
  }
  const width = Math.max(280, Math.min(1440, Number(params.width) || 390));
  if (doc && params.opening !== "1") doc.opening = undefined;
  // Reproducible measuring mode; opening=1 keeps the real entry interaction and animations.
  if (doc && params.opening !== "1") for (const page of doc.pages) {
    page.transition = "none";
    for (const el of page.els) el.anim = undefined;
  }
  return <>
    {only.size > 0 && <style>{`[data-af-section]{display:none!important}${[...only].map((type) => `[data-af-section="${type}"]{display:block!important}`).join("")}[data-audit-menu]{display:none!important}`}</style>}
    <aside className="bg-slate-100 p-3 text-xs" data-audit-menu>
      <p className="mb-2 font-semibold">Audit lokal · {key} · {width}px · {params.stress === "1" ? "teks panjang" : "contoh klien"}</p>
      <div className="flex flex-wrap gap-2">{[...EXAMPLES.map(example => example.id), "starter", ...TEMPLATE_KEYS].map(id => <a key={id} href={`?template=${id}&width=${width}&stress=${params.stress ?? "0"}`} className="underline">{id}</a>)}</div>
    </aside>
    <div data-audit-width style={{ width, maxWidth: "100%", margin: "auto" }}>
      {doc ? <StudioInvitation doc={doc} event={event} guestName="Bapak Muhammad Abdurrahman dan Keluarga Besar" /> : <Invitation event={event} preview initiallyOpen={isAutoFlexKey(key) && params.opening !== "1"} guestName="Bapak Muhammad Abdurrahman dan Keluarga Besar"/>}
    </div>
  </>;
}
