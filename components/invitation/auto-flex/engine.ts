import { DEFAULT_STYLE, type SectionData } from "../design";
import { SECTION_DEFS } from "../registry";
import type { InvitationEvent } from "../types";
import { parentDescription } from "@/lib/invitation-text";
import { autoFlexOptions } from "./catalog";
export const AUTO_FLEX_FLOW = ["cover", "intro", "quote", "couple", "countdown", "event", "livestream", "gallery", "gift", "finale"] as const;
export const AR_RUM = "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.";
export const WEDDING_PRAYER = { arabic: "بَارَكَ اللَّهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ", translation: "Semoga Allah memberkahimu, melimpahkan berkah atasmu, dan menyatukan kalian berdua dalam kebaikan.", source: "HR. Abu Dawud no. 2130" };
type Seed = Omit<SectionData, "id"> & { id?: string };
export function autoFlexSections(current: readonly Seed[] = []): Seed[] {
  return AUTO_FLEX_FLOW.map(type => { const saved = current.find(section => section.type === type); return { id: saved?.id, type, variant: "autoflex", visible: saved?.visible ?? true, style: { ...DEFAULT_STYLE, ...saved?.style }, content: { ...SECTION_DEFS[type].defaults, ...saved?.content } }; });
}
export function autoFlexModel(event: InvitationEvent) {
  const options = autoFlexOptions(event.design.autoFlex);
  const people = [
    { nickname: options.groomNickname || event.groomName, name: event.groomName, parents: parentDescription(event.groomParents, "pria"), photo: event.groomPhoto, instagram: options.groomInstagram, gender: "pria" },
    { nickname: options.brideNickname || event.brideName, name: event.brideName, parents: parentDescription(event.brideParents, "wanita"), photo: event.bridePhoto, instagram: options.brideInstagram, gender: "wanita" },
  ];
  const withPhotos = options.photoMode === "with";
  return { options, people, withPhotos, initials: people.map(person => Array.from(person.nickname.trim())[0]?.toLocaleUpperCase("id-ID") || "♡"), cover: withPhotos ? event.coverImage : null, gallery: withPhotos ? event.galleryImages : [], events: [
    { title: "Akad Nikah", time: event.akadTime, venue: event.akadVenue || event.venue, address: event.akadAddress || event.address },
    { title: "Resepsi", time: event.receptionTime, venue: event.receptionVenue || event.venue, address: event.receptionAddress || event.address },
  ] };
}
export function countdownParts(date: string, now: number) { const difference = new Date(date).getTime() - now; const seconds = Number.isFinite(difference) ? Math.max(0, Math.floor(difference / 1000)) : 0; return [Math.floor(seconds / 86400), Math.floor(seconds % 86400 / 3600), Math.floor(seconds % 3600 / 60), seconds % 60]; }
