import { notFound, redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { toLocalInput } from "@/lib/datetime";
import { InviteEditor } from "@/components/admin/invite/editor";
import { presetFor, resolveDesign, resolveSections, resolveDraft } from "@/components/invitation/resolve";

export const dynamic = "force-dynamic";

export default async function InvitationTab({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSession();
  if (user.role !== "ADMIN") redirect("/events");
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
    include: { envelopeAccounts: { orderBy: { sortOrder: "asc" } }, loveStoryItems: { orderBy: { sortOrder: "asc" } }, sections: { orderBy: { sortOrder: "asc" } } },
  });
  if (!event) notFound();
  const profile = await prisma.companyProfile.findFirst({ select: { hiddenTemplates: true } });

  // Undangan lama belum punya bagian tersimpan: salin susunan dari template-nya supaya bisa langsung diedit.
  let rows = event.sections;
  if (rows.length === 0) {
    const preset = presetFor(event.template);
    await prisma.eventSection.createMany({ data: preset.sections.map((sec, sortOrder) => ({ eventId: id, type: sec.type, variant: sec.variant, isVisible: true, sortOrder, content: sec.content as Prisma.InputJsonValue, style: sec.style as unknown as Prisma.InputJsonValue })) });
    rows = await prisma.eventSection.findMany({ where: { eventId: id }, orderBy: { sortOrder: "asc" } });
  }

  const draft = resolveDraft(event.invitationDraft);
  return (
    <InviteEditor
      eventId={event.id}
      slug={event.slug}
      initialTemplate={draft?.template ?? event.template}
      initialDesign={draft?.design ?? resolveDesign(event.template, event.design)}
      initialSections={draft?.sections ?? resolveSections(event.template, rows)}
      eventData={{
        groomName: event.groomName, brideName: event.brideName, groomParents: event.groomParents ?? "", brideParents: event.brideParents ?? "",
        eventDate: toLocalInput(event.eventDate, event.timezone), timezone: event.timezone, akadTime: event.akadTime ?? "", receptionTime: event.receptionTime ?? "",
        venue: event.venue, address: event.address, mapsUrl: event.mapsUrl ?? "",
        coverImage: event.coverImage ?? "", groomPhoto: event.groomPhoto ?? "", bridePhoto: event.bridePhoto ?? "", galleryImages: event.galleryImages,
        musicUrl: event.musicUrl ?? "", musicTitle: event.musicTitle ?? "", videoUrl: event.videoUrl ?? "", liveStreamUrl: event.liveStreamUrl ?? "", instagramUrl: event.instagramUrl ?? "",
        coverNote: event.coverNote ?? "", closingMessage: event.closingMessage ?? "", quote: event.quote ?? "", quoteSource: event.quoteSource ?? "",
      }}
      envelopes={event.envelopeAccounts.map((a) => ({ id: a.id, kind: a.kind === "EWALLET" ? "EWALLET" : "BANK", provider: a.provider, accountNumber: a.accountNumber, holder: a.holder }))}
      story={event.loveStoryItems.map((s) => ({ id: s.id, dateLabel: s.dateLabel ?? "", title: s.title, description: s.description }))}
      hiddenTemplates={profile?.hiddenTemplates ?? []}
    />
  );
}
