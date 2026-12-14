import { notFound } from "next/navigation";
import { autoFlexCanvas, canvasSource, exactCopy } from "@/lib/canvas/auto-flex";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";
import { invitationInclude, toInvitationEvent } from "@/lib/invitation";
import { sanitizeDoc } from "@/lib/canvas/schema";
import { StudioEntry } from "@/components/studio/editor/entry";
import { toLocalInput } from "@/lib/datetime";
import { InvitationSetup } from "@/components/admin/setup/invitation-setup";
import { isAutoFlexKey } from "@/components/invitation/auto-flex/catalog";

export const dynamic = "force-dynamic";

// Undangan dirancang di Javiera Studio. Admin dan staf anggota proyek boleh menyunting.
// Undangan lama (template) tetap tayang apa adanya sampai desain Studio diterbitkan.
export default async function InvitationTab({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ mode?: string; fresh?: string }> }) {
  const user = await requireSession();
  const { id } = await params;
  if (!(await canAccessEvent(user.id, user.role, id))) notFound();
  const event = await prisma.event.findUnique({ where: { id }, include: invitationInclude });
  if (!event) notFound();
  const invitation = toInvitationEvent(event);
  // Template Auto-Flex diedit lewat alur sederhana (desain + data). Kanvas hanya tersisa untuk undangan lama.
  const query = await searchParams;
  if (isAutoFlexKey(event.template) && query.mode !== "canvas") return <InvitationSetup eventId={event.id} title={event.title} event={invitation} mode="edit" initialStep={2}/>;

  // Kanvas selalu mengikuti template terpilih: draf dari template lain (atau "Muat ulang dari template") dibuat ulang dari template ini.
  const saved = event.canvasDraft ?? event.canvas;
  const savedDoc = saved ? sanitizeDoc(saved) : null;
  const autoFlex = isAutoFlexKey(event.template);
  const stale = autoFlex && savedDoc?.source !== undefined && savedDoc.source !== canvasSource(event.template);
  const rebuild = autoFlex && (!savedDoc || stale || query.fresh === "1");
  // Template yang didukung disalin persis di browser (StudioEntry); sisanya disusun di server seperti sebelumnya.
  const snapshot = rebuild && exactCopy(event.template);
  const initialDoc = snapshot ? null : rebuild ? autoFlexCanvas(invitation) : savedDoc;
  const photos = [...event.studioPhotos].reverse();
  return (
    <StudioEntry
      snapshot={snapshot}
      eventId={event.id}
      slug={event.slug}
      initial={initialDoc}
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
