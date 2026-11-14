import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { invitationInclude, toInvitationEvent } from "@/lib/invitation";
import { Invitation } from "@/components/invitation/invitation";
import { InvitationClosed } from "@/components/invitation/closed";
import { Track } from "@/components/track";
import { resolveDesign } from "@/components/invitation/resolve";
import { StudioInvitation } from "@/components/studio/invitation";
import { sanitizeDoc } from "@/lib/canvas/schema";

export const dynamic = "force-dynamic";

export default async function GuestInvitationPage({ params }: { params: Promise<{ slug: string; token: string }> }) {
  const { slug, token } = await params;
  const guest = await prisma.guest.findFirst({ where: { qrToken: token, event: { slug } }, include: { checkin: true, event: { include: invitationInclude } } });
  if (!guest) notFound();
  const event = guest.event;
  if (!event.isPublished) return <InvitationClosed event={{ ...event, eventDate: event.eventDate.toISOString() }} reason="unpublished" />;
  if (event.activeUntil && event.activeUntil.getTime() < Date.now()) return <InvitationClosed event={{ ...event, eventDate: event.eventDate.toISOString() }} reason="expired" />;

  let qrDataUrl: string | null = null;
  if (guest.rsvp === "ATTENDING") {
    const dark = resolveDesign(event.template, event.design).palette.deep;
    qrDataUrl = await QRCode.toDataURL(guest.qrToken, { width: 400, margin: 2, color: { dark, light: "#ffffff" }, errorCorrectionLevel: "M" });
  }

  const guestProps = { name: guest.name, phone: guest.phone, token: guest.qrToken, rsvp: guest.rsvp, pax: guest.pax, qrDataUrl, checkedIn: Boolean(guest.checkin) };
  if (event.canvas) return <><StudioInvitation doc={sanitizeDoc(event.canvas)} event={toInvitationEvent(event)} guest={guestProps} /><Track /></>;
  return (
    <>
      <Invitation
        event={toInvitationEvent(event)}
        guest={{ name: guest.name, phone: guest.phone, token: guest.qrToken, rsvp: guest.rsvp, pax: guest.pax, qrDataUrl, checkedIn: Boolean(guest.checkin) }}
      />
      <Track />
    </>
  );
}
