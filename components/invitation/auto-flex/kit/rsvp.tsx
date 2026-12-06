import { RsvpPanel } from "../../rsvp-panel";
import { WishesPanel } from "../../wishes-panel";
import type { AutoFlexInvitationProps } from "./types";

/** Adapter only: public RSVP/wishes components and actions remain untouched. */
export function Rsvp({ event, guest, guestName, preview }: AutoFlexInvitationProps) {
  return <div data-af-part="rsvp-wishes">{preview ? <p>Form RSVP hadir/tidak hadir dan ucapan aktif pada undangan publik. Pratinjau tidak mengirim data tamu.</p> : <><RsvpPanel event={event} guest={guest}/><WishesPanel slug={event.slug} initial={event.wishes} defaultName={guest?.name || guestName}/></>}</div>;
}
