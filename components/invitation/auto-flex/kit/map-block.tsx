import { MapPin } from "lucide-react";
import { mapsEmbedUrl, mapsOpenUrl } from "@/lib/maps";
import type { InvitationEvent } from "../../types";
import type { autoFlexModel } from "../engine";
import styles from "./kit.module.css";

export function EventMapLink({ event, item, className }: { event: InvitationEvent; item: ReturnType<typeof autoFlexModel>["events"][number]; className?: string }) {
  const url = mapsOpenUrl({ link: item.venue === event.venue && item.address === event.address ? event.mapsUrl : null, address: `${item.venue}, ${item.address}` });
  return url ? <a className={className} href={url} target="_blank" rel="noopener noreferrer"><MapPin size={15}/>Google Maps {item.title}</a> : null;
}

export function MapBlock({ event, className = "" }: { event: InvitationEvent; className?: string }) {
  const url = mapsEmbedUrl({ link: event.mapsUrl, address: `${event.venue}, ${event.address}` });
  return <div className={`${styles.map} ${className}`} data-af-maps="middle-lower" data-af-part="map-block"><h3>Temui Kami di Sini</h3><p>{event.venue}<br/>{event.address}</p>{url && <iframe title="Peta lokasi pernikahan" src={url} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/>}</div>;
}
