import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { invitationInclude, toInvitationEvent } from "@/lib/invitation";
import { Invitation } from "@/components/invitation/invitation";
import { InvitationClosed } from "@/components/invitation/closed";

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
    const dark = event.template === "NOIR" ? "#c9a86a" : event.template === "MINANG" ? "#4a0a0c" : "#2f4036";
    qrDataUrl = await QRCode.toDataURL(guest.qrToken, { width: 400, margin: 2, color: { dark, light: "#ffffff" }, errorCorrectionLevel: "M" });
  }

  return (
    <Invitation
      event={toInvitationEvent(event)}
      guest={{ name: guest.name, phone: guest.phone, token: guest.qrToken, rsvp: guest.rsvp, pax: guest.pax, qrDataUrl, checkedIn: Boolean(guest.checkin) }}
    />
  );
}
