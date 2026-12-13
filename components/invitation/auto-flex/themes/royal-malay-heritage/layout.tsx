"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, DoorOpen, ExternalLink, MapPin, Menu, RotateCcw, X } from "lucide-react";
import { invitationTime } from "@/lib/invitation-text";
import { AR_RUM } from "../../engine";
import { Monogram, Names } from "../../kit/content";
import { Countdown } from "../../kit/countdown";
import { CopyValue } from "../../kit/copy-value";
import { EventMapLink, MapBlock } from "../../kit/map-block";
import { Gallery } from "../../kit/gallery";
import { Particles } from "../../kit/particles";
import { RsvpPanel } from "../../../rsvp-panel";
import { WishesPanel } from "../../../wishes-panel";
import type { ThemeLayoutProps } from "../../kit/types";
import { Gates, sceneOrder, shots, World, type Scene } from "./world";
import styles from "./theme.module.css";

const number = (value: number) => String(value).padStart(2, "0");

function Flourish() {
  return <svg aria-hidden="true" className={styles.flourish} viewBox="0 0 140 20" fill="none" stroke="currentColor">
    <path d="M0 10h43q9 0 13-5l5 5-5 5q-4-5-13-5m97 0H97q-9 0-13-5l-5 5 5 5q4-5 13-5M61 10l9-9 9 9-9 9Z"/>
    <path d="m70 5 5 5-5 5-5-5zM24 10l4-2 4 2-4 2zm84 0 4-2 4 2-4 2z" fill="currentColor"/>
  </svg>;
}

function contacts({ event, model }: ThemeLayoutProps) {
  const links = model.people.map(person => ({ label: person.nickname, url: person.instagram }));
  if (event.instagramUrl) links.push({ label: "Keluarga", url: event.instagramUrl });
  return links.filter(link => /^https?:\/\//i.test(link.url));
}

function Chapter({ scene, invitation }: { scene: Scene; invitation: ThemeLayoutProps }) {
  const { event, model, recipient, date } = invitation;
  const { greeting, introText, giftAddress } = model.options;
  const names = <Names model={model} className={styles.names}/>;
  switch (scene) {
    case "welcome": return <>
      <p className={styles.eyebrow}>Selamat Datang</p><Flourish/>
      {names}
      <p className={styles.dateline}>{date}</p>
    </>;
    case "house": return <>
      <p className={styles.eyebrow}>Majlis Perkahwinan</p><Flourish/>
      <p className={styles.letter}>{(event.coverNote || "Dengan penuh rasa syukur, kami menjemput Bapak/Ibu/Saudara/i untuk meraikan hari istimewa kami bersama keluarga.").replaceAll("{nama}", recipient)}</p>
    </>;
    case "invitation": return <>
      {greeting !== "-" && <p className={styles.greeting}>{greeting || "Assalamualaikum"}</p>}
      {introText !== "-" && <p>{(introText || "Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Anda ke pernikahan putra dan putri kami.").replaceAll("{nama}", recipient)}</p>}
      <Flourish/>
      {model.people.map(person => <div className={styles.family} key={person.gender}>
        <h2 className={styles.script}>{person.name}</h2>{person.parents && <p>{person.parents}</p>}
      </div>)}
    </>;
    case "groom":
    case "bride": {
      const person = model.people[scene === "groom" ? 0 : 1];
      return <>
        <p className={styles.eyebrow}>Mempelai {person.gender}</p>
        <h2 className={styles.script}>{person.nickname}</h2>
        {person.name !== person.nickname && <strong>{person.name}</strong>}
        {person.parents && <p>{person.parents}</p>}
        {person.instagram && <a className={styles.link} href={person.instagram} target="_blank" rel="noopener noreferrer">Instagram<ExternalLink size={14}/></a>}
      </>;
    }
    case "date": return <>
      <p className={styles.eyebrow}>Simpan Tarikh</p>
      <h2 className={styles.letter}>{date}</h2><Flourish/>
      <Countdown date={event.eventDate} className={styles.countdown}/>
      <a href={`/api/calendar/${event.slug}`} className={styles.action}><CalendarDays size={16}/>Simpan ke kalender</a>
    </>;
    case "schedule": return <>
      <h2 className={styles.script}>Rangkaian Acara</h2>
      <p className={styles.dateline}>{date}</p>
      {model.events.map(item => <article key={item.title} className={styles.event}>
        <h3>{item.title}</h3><strong>{item.time ? invitationTime(item.time, event.timezone) : "Waktu menyusul"}</strong>
        <p>{item.venue}</p><p>{item.address}</p>
        <EventMapLink event={event} item={item} className={styles.link}/>
      </article>)}
      {event.liveStreamUrl && <a className={styles.action} href={event.liveStreamUrl} target="_blank" rel="noopener noreferrer">Siaran langsung<ExternalLink size={15}/></a>}
    </>;
    case "contact": return <>
      <h2 className={styles.script}>Hubungi Kami</h2><Flourish/>
      <p className={styles.eyebrow}>Instagram</p>
      {contacts(invitation).map(({ label, url }, index) => <a key={index} className={styles.action} href={url} target="_blank" rel="noopener noreferrer">{label}<ExternalLink size={14}/></a>)}
    </>;
    case "location": return <>
      <MapPin size={23} strokeWidth={1.5}/><h2 className={styles.script}>Lokasi Majlis</h2>
      <strong>{event.venue}</strong><p>{event.address}</p>
      <details className={styles.directions}>
        <summary>Lihat peta di sini</summary>
        <MapBlock event={event} className={styles.map}/>
      </details>
      {model.events.map(item => <EventMapLink key={item.title} event={event} item={item} className={styles.action}/>)}
    </>;
    case "gallery": return <>
      <h2 className={styles.script}>Kenangan Kami</h2>
      <Gallery images={model.gallery} className={styles.gallery} empty={<Monogram model={model} className={styles.seal}/>}/>
      {event.loveStoryItems.length ? event.loveStoryItems.map(story => <article key={story.id} className={styles.event}>
        {story.dateLabel && <p className={styles.eyebrow}>{story.dateLabel}</p>}
        <h3>{story.title}</h3><p>{story.description}</p>
      </article>) : (event.loveStory || !model.gallery.length) && <p>{event.loveStory || date}</p>}
    </>;
    case "gift": return <>
      <p className={styles.eyebrow}>Tanda Kasih</p><h2 className={styles.script}>Wedding Gift</h2>
      <p>Doa restu dan kehadiran Anda sudah menjadi hadiah yang sangat bermakna bagi kami.</p>
      {event.envelopeAccounts.map(account => <details key={account.id} className={styles.gift}>
        <summary>{account.provider} · {account.holder}</summary>
        <strong>{account.accountNumber}</strong>
        <CopyValue value={account.accountNumber} label="Salin nomor rekening" className={styles.action}/>
      </details>)}
      {giftAddress && <details className={styles.gift}>
        <summary>Alamat kirim hadiah</summary><p>{giftAddress}</p>
        <CopyValue value={giftAddress} label="Salin alamat" className={styles.action}/>
      </details>}
    </>;
    case "closing": return <>
      <h2 className={styles.script}>Salam Kasih</h2>
      <blockquote>{event.quote || AR_RUM}</blockquote>
      <cite>{event.quoteSource || (!event.quote || event.quote === AR_RUM ? "QS. Ar-Rum: 21" : "")}</cite>
      <Flourish/>
      <p>{event.closingMessage || "Terima kasih atas doa, restu dan kesudian meluangkan masa bersama kami."}</p>
    </>;
    case "final": return <>
      <p className={styles.eyebrow}>Dengan Kasih</p>{names}<Flourish/>
      <p className={styles.dateline}>{date}</p>
    </>;
  }
}

function Guestbook({ event, guest, guestName, preview }: ThemeLayoutProps) {
  return <>
    <h2 className={styles.script}>Kehadiran & Doa</h2>
    {preview && <p className={styles.preview}>Pratinjau · Pengiriman RSVP dan ucapan dinonaktifkan.</p>}
    <fieldset className={styles.guestbook} disabled={preview} onSubmitCapture={preview ? e => { e.preventDefault(); e.stopPropagation(); } : undefined}>
      <RsvpPanel event={event} guest={guest} guestName={guestName} inlineResult/>
      <WishesPanel slug={event.slug} initial={event.wishes} defaultName={guest?.name || guestName}/>
    </fieldset>
  </>;
}

export function RoyalMalayLayout(props: ThemeLayoutProps) {
  const { event, model, recipient, opened, opening, onOpen, heroRef } = props;
  const [selected, setSelected] = useState<Scene>("welcome");
  const [visitedRsvp, setVisitedRsvp] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const hasGift = event.envelopeAccounts.length > 0 || !!model.options.giftAddress;
  const order = sceneOrder.filter(id => (id !== "contact" || contacts(props).length > 0) && (id !== "gift" || hasGift));
  // A host can delete the last account or contact during a live preview.
  const scene = !opened && !opening ? "gate" : order.includes(selected) ? selected : "welcome";
  const index = order.indexOf(scene);
  const closed = scene === "gate" || scene === "end";
  const reading = !closed && opened && !opening;
  const next = order[index + 1];

  useEffect(() => {
    if (reading) heading.current?.focus({ preventScroll: true });
    if (scene === "end") replay.current?.focus({ preventScroll: true });
  }, [scene, reading]);

  const navigate = (id: Scene) => {
    menu.current?.close();
    if (id === "rsvp") setVisitedRsvp(true);
    setSelected(id);
  };

  return <main ref={heroRef} className={styles.stage} aria-label="Undangan Royal Malay Heritage"
    data-scene={scene} data-opening={opening} data-gates={closed ? "closed" : "open"} data-labels={event.design.labels}
    data-long-names={model.people.some(person => person.nickname.length > 18)}>
    <World scene={scene} model={model} focus={event.coverFocus}/>
    <Particles kind="gold" count={12}/>
    <Gates/>

    {(closed || opening) && <section className={styles.cover} aria-label="Sampul undangan" data-af-part="gate-cover">
      <p className={styles.eyebrow}>{scene === "end" ? "Sampai Bertemu" : "Undangan Pernikahan"}</p>
      <Monogram model={model} className={styles.monogram}/><Flourish/>
      {scene === "end" ? <p className={styles.letter}>Terima kasih</p> : <div className={styles.recipient}>
        <p>Kepada Yth. Bapak/Ibu/Saudara/i</p><strong>{recipient}</strong>
      </div>}
      <button ref={replay} className={styles.open} type="button" disabled={opening} onClick={() => { navigate("welcome"); onOpen(); }}>
        {scene === "end" ? <><RotateCcw size={17}/>Ulangi Undangan</> : <><DoorOpen size={17}/>Buka Undangan</>}
      </button>
    </section>}
    {opening && <button type="button" className={styles.skip} onClick={onOpen}>Lewati animasi</button>}

    {reading && <>
      <h1 className="sr-only" ref={heading} tabIndex={-1}>{shots[scene][0]}, bab {index + 1} dari {order.length}</h1>
      {scene !== "rsvp" && <section key={scene} className={styles.panel} data-af-part="chapter" aria-label={shots[scene][0]}>
        <div className={styles.paper}><Chapter scene={scene} invitation={props}/></div>
      </section>}
      <nav className={styles.navigation} aria-label="Navigasi undangan">
        <button type="button" disabled={index <= 1} aria-label="Bab sebelumnya" onClick={() => navigate(order[index - 1])}><ArrowLeft size={17}/>Kembali</button>
        <button type="button" aria-haspopup="dialog" aria-label="Menu undangan" onClick={() => menu.current?.showModal()}><Menu size={16}/>{number(index + 1)} / {number(order.length)}</button>
        <button type="button" aria-label="Bab berikutnya" onClick={() => navigate(next)}>{next === "end" ? "Tutup" : "Lanjut"}<ArrowRight size={17}/></button>
      </nav>
      <dialog ref={menu} className={styles.menu} aria-label="Daftar bab undangan" onClick={e => { if (e.target === e.currentTarget) menu.current?.close(); }}>
        <div>
          <header><h2>Jelajah Undangan</h2><button type="button" aria-label="Tutup menu" onClick={() => menu.current?.close()}><X size={18}/></button></header>
          <ol>{order.slice(1).map((id, i) => <li key={id}>
            <button type="button" aria-current={scene === id ? "step" : undefined} onClick={() => navigate(id)}>
              <span>{number(i + 2)}</span>{shots[id][0]}{scene === id && <Check size={14}/>}
            </button>
          </li>)}</ol>
        </div>
      </dialog>
    </>}
    {/* Keep typed messages, submission results and QR codes across chapter changes. */}
    {visitedRsvp && <section hidden={scene !== "rsvp"} className={styles.panel} data-af-part="guestbook" aria-label={shots.rsvp[0]}>
      <div className={styles.paper}><Guestbook {...props}/></div>
    </section>}
  </main>;
}
