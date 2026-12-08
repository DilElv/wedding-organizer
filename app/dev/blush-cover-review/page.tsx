import { notFound } from "next/navigation";
import { AutoFlexInvitation } from "@/components/invitation/auto-flex/invitation";
import { autoFlexOptions } from "@/components/invitation/auto-flex/catalog";
import { auditEvent } from "@/scripts/fixtures/invitation";

export const dynamic = "force-dynamic";

/** Local Blush QA only. Synthetic data; no database or customer media. */
export default async function BlushCoverReview({ searchParams }: { searchParams: Promise<{ stress?: string; guest?: string; photos?: string; width?: string; motion?: string; speed?: string; duration?: string; opened?: string }> }) {
  if (process.env.NODE_ENV !== "development") notFound();
  const params = await searchParams;
  const stress = params.stress === "1";
  const event = auditEvent("BLUSH_BLOSSOM", stress);
  event.brideName = stress ? event.brideName : "Nadia";
  event.groomName = stress ? event.groomName : "Faris";
  event.eventDate = "2027-12-12T01:00:00.000Z";
  const speed = Number(params.speed);
  const duration = Number(params.duration);
  event.design = {
    ...event.design,
    motion: params.motion === "none" ? "none" : event.design.motion,
    motionSpeed: params.speed !== undefined && Number.isFinite(speed) ? Math.max(.5, Math.min(2, speed)) : event.design.motionSpeed,
    openingDuration: params.duration !== undefined && Number.isFinite(duration) ? Math.max(0, Math.min(10, duration)) : event.design.openingDuration,
    autoFlex: { ...autoFlexOptions(), photoMode: params.photos === "with" ? "with" : "without" },
  };
  const width = Math.max(280, Math.min(704, Number(params.width) || 416));
  return <main style={{ width, maxWidth: "100%", margin: "auto" }} data-blush-review="stage-3">
    <AutoFlexInvitation event={event} preview initiallyOpen={params.opened === "1"} guestName={params.guest === "1" ? "Bapak Muhammad Abdurrahman dan Keluarga Besar" : undefined}/>
  </main>;
}
