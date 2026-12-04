import type { InvitationEvent, InvitationEnvelope } from "@/components/invitation/types";
import type { TemplateKey } from "@/components/invitation/design";
import { resolveDesign, resolveSections } from "@/components/invitation/resolve";

type EventRecord = {
  slug: string; title: string; groomName: string; brideName: string; groomParents: string | null; brideParents: string | null;
  eventDate: Date; akadTime: string | null; receptionTime: string | null; timezone: string; venue: string; address: string;
  akadVenue: string | null; akadAddress: string | null; receptionVenue: string | null; receptionAddress: string | null;
  coverNote: string | null; quote: string | null; quoteSource: string | null; template: string; coverImage: string | null; coverFocus: string | null;
  groomPhoto: string | null; bridePhoto: string | null; galleryImages: string[]; mapsUrl: string | null; videoUrl: string | null; musicUrl: string | null;
  musicTitle: string | null; instagramUrl: string | null; liveStreamUrl: string | null; loveStory: string | null; closingMessage: string | null;
  envelopeBank: string | null; envelopeNumber: string | null; envelopeName: string | null; isPublished: boolean; activeUntil: Date | null;
  envelopeAccounts: { id: string; kind: string; provider: string; accountNumber: string; holder: string }[];
  loveStoryItems: { id: string; dateLabel: string | null; title: string; description: string }[];
  wishes: { id: string; name: string; message: string; createdAt: Date }[];
  design: unknown;
  sections: { id: string; type: string; variant: string; isVisible: boolean; content: unknown; style: unknown }[];
};

export function toInvitationEvent(event: EventRecord): InvitationEvent {
  const accounts: InvitationEnvelope[] = event.envelopeAccounts.map((account) => ({
    id: account.id, kind: account.kind, provider: account.provider, accountNumber: account.accountNumber, holder: account.holder,
  }));
  if (!accounts.length && event.envelopeNumber) {
    accounts.push({ id: "legacy", kind: "BANK", provider: event.envelopeBank || "Rekening", accountNumber: event.envelopeNumber, holder: event.envelopeName || "" });
  }
  return {
    slug: event.slug, title: event.title, groomName: event.groomName, brideName: event.brideName,
    groomParents: event.groomParents, brideParents: event.brideParents,
    eventDate: event.eventDate.toISOString(), akadTime: event.akadTime, receptionTime: event.receptionTime, timezone: event.timezone,
    venue: event.venue, address: event.address, akadVenue: event.akadVenue, akadAddress: event.akadAddress,
    receptionVenue: event.receptionVenue, receptionAddress: event.receptionAddress,
    coverNote: event.coverNote, quote: event.quote, quoteSource: event.quoteSource,
    template: event.template as TemplateKey,
    design: resolveDesign(event.template, event.design),
    sections: resolveSections(event.template, event.sections),
    coverImage: event.coverImage, coverFocus: event.coverFocus, groomPhoto: event.groomPhoto, bridePhoto: event.bridePhoto,
    galleryImages: event.galleryImages.slice(0, 16), mapsUrl: event.mapsUrl, videoUrl: event.videoUrl, musicUrl: event.musicUrl,
    musicTitle: event.musicTitle, instagramUrl: event.instagramUrl, liveStreamUrl: event.liveStreamUrl, loveStory: event.loveStory,
    closingMessage: event.closingMessage, isPublished: event.isPublished, activeUntil: event.activeUntil?.toISOString() ?? null,
    envelopeAccounts: accounts,
    loveStoryItems: event.loveStoryItems.map((item) => ({ id: item.id, dateLabel: item.dateLabel, title: item.title, description: item.description })),
    wishes: event.wishes.map((wish) => ({ id: wish.id, name: wish.name, message: wish.message, createdAt: wish.createdAt.toISOString() })),
  };
}

export const invitationInclude = {
  envelopeAccounts: { orderBy: { sortOrder: "asc" as const } },
  loveStoryItems: { orderBy: { sortOrder: "asc" as const } },
  wishes: { where: { isHidden: false }, orderBy: { createdAt: "desc" as const }, take: 60 },
  sections: { orderBy: { sortOrder: "asc" as const } },
};
