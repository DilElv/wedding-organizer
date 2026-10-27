import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { invitationInclude, toInvitationEvent } from "@/lib/invitation";
import { Invitation } from "@/components/invitation/invitation";
import { InvitationClosed } from "@/components/invitation/closed";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const event = await prisma.event.findUnique({ where: { slug }, select: { title: true, groomName: true, brideName: true, coverImage: true, eventDate: true } });
  if (!event) return { title: "Undangan tidak ditemukan" };
  return {
    title: `${event.groomName} & ${event.brideName} — Undangan Pernikahan`,
    description: `Undangan pernikahan ${event.groomName} & ${event.brideName}. Kami menantikan kehadiran dan doa restu Anda.`,
    openGraph: { title: `${event.groomName} & ${event.brideName}`, images: event.coverImage ? [event.coverImage] : undefined },
  };
}

export default async function InvitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await prisma.event.findUnique({ where: { slug }, include: invitationInclude });
  if (!event || event.archivedAt) notFound();
  if (!event.isPublished) return <InvitationClosed event={{ ...event, eventDate: event.eventDate.toISOString() }} reason="unpublished" />;
  if (event.activeUntil && event.activeUntil.getTime() < Date.now()) return <InvitationClosed event={{ ...event, eventDate: event.eventDate.toISOString() }} reason="expired" />;
  return <Invitation event={toInvitationEvent(event)} />;
}
