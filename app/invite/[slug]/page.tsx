import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canAccessEvent } from "@/lib/access";
import { invitationInclude, toInvitationEvent } from "@/lib/invitation";
import { Invitation } from "@/components/invitation/invitation";
import { InvitationClosed } from "@/components/invitation/closed";
import { Track } from "@/components/track";
import { resolveDraft, switchTemplate } from "@/components/invitation/resolve";
import { PRESETS } from "@/components/invitation/presets";
import type { TemplateKey } from "@/components/invitation/design";
import { StudioInvitation } from "@/components/studio/invitation";
import { sanitizeDoc } from "@/lib/canvas/schema";
import { autoFlexOptions, isAutoFlexKey } from "@/components/invitation/auto-flex/catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const event = await prisma.event.findUnique({ where: { slug }, select: { title: true, groomName: true, brideName: true, coverImage: true, eventDate: true, template: true, design: true } });
  if (!event) return { title: "Undangan tidak ditemukan" };
  return {
    title: `${event.groomName} & ${event.brideName} — Undangan Pernikahan`,
    description: `Undangan pernikahan ${event.groomName} & ${event.brideName}. Kami menantikan kehadiran dan doa restu Anda.`,
    openGraph: { title: `${event.groomName} & ${event.brideName}`, images: event.coverImage && (!isAutoFlexKey(event.template) || autoFlexOptions((event.design as Record<string, unknown> | null)?.autoFlex).photoMode === "with") ? [event.coverImage] : undefined },
  };
}

export default async function InvitePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ preview?: string; template?: string; to?: string }> }) {
  const { slug } = await params;
  const event = await prisma.event.findUnique({ where: { slug }, include: invitationInclude });
  if (!event) notFound();

  // Pratinjau editor: hanya untuk pengguna yang berhak atas proyek ini, dan boleh membuka undangan yang belum tayang.
  if ((await searchParams).preview === "1") {
    const session = await getSession();
    if (session && (await canAccessEvent(session.id, session.role, event.id))) {
      // Desain Studio: pratinjau memakai draf terbaru.
      const studio = event.canvasDraft ?? event.canvas;
      if (studio) return <StudioInvitation doc={sanitizeDoc(studio)} event={toInvitationEvent(event)} preview />;
      const draft = session.role === "ADMIN" ? resolveDraft(event.invitationDraft) : null;
      const previewEvent = { ...toInvitationEvent(event), ...draft };
      const requested = (await searchParams).template;
      if (session.role === "ADMIN" && requested && Object.hasOwn(PRESETS, requested)) {
        const key = requested as TemplateKey;
        return <Invitation event={{ ...previewEvent, template: key, design: PRESETS[key].design, sections: switchTemplate(key, previewEvent.sections) }} preview />;
      }
      return <Invitation event={previewEvent} preview />;
    }
  }

  if (event.archivedAt) notFound();
  if (!event.isPublished) return <InvitationClosed event={{ ...event, eventDate: event.eventDate.toISOString() }} reason="unpublished" />;
  if (event.activeUntil && event.activeUntil.getTime() < Date.now()) return <InvitationClosed event={{ ...event, eventDate: event.eventDate.toISOString() }} reason="expired" />;
  if (event.canvas) return <><StudioInvitation doc={sanitizeDoc(event.canvas)} event={toInvitationEvent(event)} guestName={String((await searchParams).to ?? "").slice(0, 80) || undefined} /><Track /></>;
  return <><Invitation event={toInvitationEvent(event)} guestName={String((await searchParams).to ?? "").slice(0, 100) || undefined} /><Track /></>;
}
