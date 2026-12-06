import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";
import { invitationInclude, toInvitationEvent } from "@/lib/invitation";
import { sanitizeDoc } from "@/lib/canvas/schema";
import { StudioEditor } from "@/components/studio/editor/editor";
import { toLocalInput } from "@/lib/datetime";
import { AutoFlexForm } from "@/components/admin/invite/auto-flex-form";
import { isAutoFlexKey } from "@/components/invitation/auto-flex/catalog";
import { autoFlexCanvas } from "@/lib/canvas/auto-flex";

export const dynamic = "force-dynamic";

// Undangan dirancang di Javiera Studio. Admin dan staf anggota proyek boleh menyunting.
// Undangan lama (template) tetap tayang apa adanya sampai desain Studio diterbitkan.
export default async function InvitationTab({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ mode?: string }> }) {
  const user = await requireSession();
  const { id } = await params;
  if (!(await canAccessEvent(user.id, user.role, id))) notFound();
  const event = await prisma.event.findUnique({ where: { id }, include: invitationInclude });
  if (!event) notFound();
  const invitation = toInvitationEvent(event);
  if (isAutoFlexKey(event.template) && (await searchParams).mode !== "canvas") return <AutoFlexForm event={invitation} eventId={event.id} hasCanvas={Boolean(event.canvas)}/>;

  const raw = event.canvasDraft ?? event.canvas;
  const photos = [...event.studioPhotos].reverse();
  return (
    <StudioEditor
      eventId={event.id}
      slug={event.slug}
      initial={raw ? sanitizeDoc(raw) : isAutoFlexKey(event.template) ? autoFlexCanvas(invitation) : null}
      published={Boolean(event.canvas)}
      event={invitation}
      photos={photos}
      data={{
        initial: {
          groomName: event.groomName, brideName: event.brideName, groomParents: event.groomParents ?? "", brideParents: event.brideParents ?? "",
          eventDate: toLocalInput(event.eventDate, event.timezone), timezone: event.timezone, akadTime: event.akadTime ?? "", receptionTime: event.receptionTime ?? "",
          venue: event.venue, address: event.address, akadVenue: event.akadVenue ?? "", akadAddress: event.akadAddress ?? "",
          receptionVenue: event.receptionVenue ?? "", receptionAddress: event.receptionAddress ?? "", mapsUrl: event.mapsUrl ?? "",
          coverImage: event.coverImage ?? "", groomPhoto: event.groomPhoto ?? "", bridePhoto: event.bridePhoto ?? "", galleryImages: event.galleryImages,
          musicUrl: event.musicUrl ?? "", musicTitle: event.musicTitle ?? "", videoUrl: event.videoUrl ?? "", liveStreamUrl: event.liveStreamUrl ?? "", instagramUrl: event.instagramUrl ?? "",
          coverNote: event.coverNote ?? "", closingMessage: event.closingMessage ?? "", quote: event.quote ?? "", quoteSource: event.quoteSource ?? "",
        },
        envelopes: event.envelopeAccounts.map((a) => ({ id: a.id, kind: a.kind === "EWALLET" ? "EWALLET" : "BANK", provider: a.provider, accountNumber: a.accountNumber, holder: a.holder })),
        story: event.loveStoryItems.map((s) => ({ id: s.id, dateLabel: s.dateLabel ?? "", title: s.title, description: s.description })),
      }}
    />
  );
}
