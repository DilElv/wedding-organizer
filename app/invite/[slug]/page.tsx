import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canAccessEvent } from "@/lib/access";
import { invitationInclude, toInvitationEvent } from "@/lib/invitation";
import { Invitation } from "@/components/invitation/invitation";
import { InvitationClosed } from "@/components/invitation/closed";
import { Track } from "@/components/track";
import { resolveDraft } from "@/components/invitation/resolve";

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

export default async function InvitePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ preview?: string }> }) {
  const { slug } = await params;
  const event = await prisma.event.findUnique({ where: { slug }, include: invitationInclude });
  if (!event) notFound();

  // Pratinjau editor: hanya untuk pengguna yang berhak atas proyek ini, dan boleh membuka undangan yang belum tayang.
  if ((await searchParams).preview === "1") {
    const session = await getSession();
    if (session && (await canAccessEvent(session.id, session.role, event.id))) {
      const draft = session.role === "ADMIN" ? resolveDraft(event.invitationDraft) : null;
      return <Invitation event={{ ...toInvitationEvent(event), ...draft }} preview />;
    }
  }

  if (event.archivedAt) notFound();
  if (!event.isPublished) return <InvitationClosed event={{ ...event, eventDate: event.eventDate.toISOString() }} reason="unpublished" />;
  if (event.activeUntil && event.activeUntil.getTime() < Date.now()) return <InvitationClosed event={{ ...event, eventDate: event.eventDate.toISOString() }} reason="expired" />;
  return <><Invitation event={toInvitationEvent(event)} /><Track /></>;
}
