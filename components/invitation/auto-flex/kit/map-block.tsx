import { MapPin } from "lucide-react";
import { eventMapsUrl, mapsEmbedUrl, mapsOpenUrl, type MapsVenue } from "@/lib/maps";
import type { InvitationEvent } from "../../types";
import type { autoFlexModel } from "../engine";
import styles from "./kit.module.css";

export function EventMapLink({ event, item, className, mapsVenue }: { event: InvitationEvent; item: ReturnType<typeof autoFlexModel>["events"][number]; className?: string; mapsVenue?: MapsVenue }) {
  const url = mapsVenue ? eventMapsUrl(event, mapsVenue) : mapsOpenUrl({ link: item.venue === event.venue && item.address === event.address ? event.mapsUrl : null, address: `${item.venue}, ${item.address}` });
  return url ? <a className={className} href={url} data-studio-maps={mapsVenue} target={mapsVenue ? undefined : "_blank"} rel={mapsVenue ? undefined : "noopener noreferrer"}><MapPin size={15}/>Google Maps {item.title}</a> : null;
}

export function MapBlock({ event, className = "" }: { event: InvitationEvent; className?: string }) {
  const url = mapsEmbedUrl({ link: event.mapsUrl, address: `${event.venue}, ${event.address}` });
  return <div className={`${styles.map} ${className}`} data-af-maps="middle-lower" data-af-part="map-block"><h3>Temui Kami di Sini</h3><p>{event.venue}<br/>{event.address}</p>{url && <iframe title="Peta lokasi pernikahan" src={url} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/>}</div>;
}
