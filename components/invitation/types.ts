import type { Design, SectionData, TemplateKey } from "./design";

export type InvitationWish = { id: string; name: string; message: string; createdAt: string };
export type InvitationEnvelope = { id: string; kind: string; provider: string; accountNumber: string; holder: string };
export type InvitationStory = { id: string; dateLabel: string | null; title: string; description: string };

export type InvitationEvent = {
  slug: string;
  title: string;
  groomName: string;
  brideName: string;
  groomParents: string | null;
  brideParents: string | null;
  eventDate: string;
  akadTime: string | null;
  receptionTime: string | null;
  timezone: string;
  venue: string;
  address: string;
  akadVenue: string | null;
  akadAddress: string | null;
  receptionVenue: string | null;
  receptionAddress: string | null;
  coverNote: string | null;
  quote: string | null;
  quoteSource: string | null;
  template: TemplateKey;
  design: Design;
  sections: SectionData[];
  coverImage: string | null;
  coverFocus: string | null;
  groomPhoto: string | null;
  bridePhoto: string | null;
  galleryImages: string[];
  mapsUrl: string | null;
  videoUrl: string | null;
  musicUrl: string | null;
  musicTitle: string | null;
  instagramUrl: string | null;
  liveStreamUrl: string | null;
  loveStory: string | null;
  closingMessage: string | null;
  isPublished: boolean;
  activeUntil: string | null;
  envelopeAccounts: InvitationEnvelope[];
  loveStoryItems: InvitationStory[];
  wishes: InvitationWish[];
};

export type InvitationGuest = {
  name: string;
  phone: string | null;
  token: string;
  rsvp: "PENDING" | "ATTENDING" | "DECLINED";
  pax: number;
  qrDataUrl: string | null;
  checkedIn: boolean;
};
