"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowDown, CalendarDays, Check, Copy, Gift, Heart, Instagram, Mail, MapPin, Music2, Pause, Video } from "lucide-react";
import { designVars, googleFontsHref } from "../design";
import type { InvitationEvent, InvitationGuest } from "../types";
import { RsvpPanel } from "../rsvp-panel";
import { WishesPanel } from "../wishes-panel";
import { invitationTime, readableInk } from "@/lib/invitation-text";
import { mapsEmbedUrl, mapsOpenUrl } from "@/lib/maps";
import { AUTO_FLEX_THEMES } from "./themes";
import { isAutoFlexKey } from "./catalog";
import { AR_RUM, AUTO_FLEX_FLOW, WEDDING_PRAYER, autoFlexModel, countdownParts } from "./engine";
import { CornerFlowers, ThemeScene } from "./artwork";
import styles from "./invitation.module.css";

export type AutoFlexInvitationProps = { event: InvitationEvent; guest?: InvitationGuest | null; guestName?: string; preview?: boolean; initiallyOpen?: boolean };

function CopyValue({ value, label }: { value: string; label: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return <><button type="button" className={`${styles.button} ${styles.ghost}`} onClick={async () => {
    try {
      await navigator.clipboard.writeText(value); setStatus("copied");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setStatus("idle"), 2200);
    } catch { setStatus("error"); }
  }}>{status === "copied" ? <Check size={15}/> : <Copy size={15}/>} {status === "copied" ? "Berhasil disalin" : label}</button><span role="status" className={styles.notice}>{status === "error" ? "Tidak dapat menyalin otomatis. Silakan pilih dan salin teks di atas." : ""}</span></>;
}

function Countdown({ date }: { date: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, [date]);
  const parts = now === null ? [0, 0, 0, 0] : countdownParts(date, now);
  return <div className={styles.countdown} role="timer" aria-label="Hitung mundur acara">
    {parts.map((value, i) => <div key={i}><b>{String(value).padStart(2, "0")}</b><small>{["Days / Hari", "Hours / Jam", "Minutes / Menit", "Seconds / Detik"][i]}</small></div>)}
  </div>;
}

function Gallery({ images }: { images: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  if (!images.length) return <p className={styles.empty}>Setiap momen indah akan tersimpan dalam ingatan kami.</p>;
  return <><div className={styles.gallery}>{images.map((src, i) => <button key={`${src}-${i}`} type="button" aria-label={`Perbesar foto ${i + 1}`} onClick={() => { setSelected(i); dialog.current?.showModal(); }}><img src={src} alt={`Kenangan bersama ${i + 1}`} loading="lazy"/></button>)}</div>
    <dialog ref={dialog} className={styles.lightbox} aria-label="Foto galeri" onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}><button className={styles.button} type="button" onClick={() => dialog.current?.close()}>Tutup ×</button>{images[selected] && <img src={images[selected]} alt={`Kenangan bersama ${selected + 1}`}/>}</dialog></>;
}

/** Temporary fallback while each theme passes its own v2 gate. */
export function CompatibilityInvitation({ event, guest, guestName, preview = false, initiallyOpen = false }: AutoFlexInvitationProps) {
  const theme = AUTO_FLEX_THEMES[isAutoFlexKey(event.template) ? event.template : "BLUSH_BLOSSOM"];
  const model = autoFlexModel(event);
  const [opened, setOpened] = useState(initiallyOpen);
  const [opening, setOpening] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState("");
  const hero = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollOnOpen = useRef(false);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => { if (opened && scrollOnOpen.current) { scrollOnOpen.current = false; hero.current?.scrollIntoView({ behavior: "auto", block: "start" }); } }, [opened]);
  useEffect(() => {
    const pause = () => { if (document.hidden && audio.current) { audio.current.pause(); setPlaying(false); } };
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, []);
  const play = () => { if (!audio.current) return; audio.current.volume = .55; setAudioError(""); void audio.current.play().then(() => setPlaying(true)).catch(() => { setPlaying(false); setAudioError("Musik belum dapat diputar. Ketuk tombol musik untuk mencoba lagi."); }); };
  const open = () => {
    if (opening || opened) return;
    play(); setOpening(true); scrollOnOpen.current = true;
    const duration = event.design.motion === "none" || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : (event.design.openingDuration ?? 1.4) * 1000;
    if (!duration) { setOpened(true); setOpening(false); }
    else timer.current = setTimeout(() => { setOpened(true); setOpening(false); }, duration);
  };
  const date = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: event.timezone }).format(new Date(event.eventDate));
  const fonts = googleFontsHref(event.design.fonts);
  const recipient = guest?.name || guestName || "Tamu Undangan";
  const names = (heading = false) => heading ? <h1 className={styles.names}><span>{model.people[0].nickname}</span><em>&amp;</em><span>{model.people[1].nickname}</span></h1> : <div className={styles.names}><span>{model.people[0].nickname}</span><em>&amp;</em><span>{model.people[1].nickname}</span></div>;
  const title = (kicker: string, label: string) => <><p className={styles.eyebrow}>{kicker}</p><h2 className={styles.heading}>{label}</h2></>;
  const section = (type: typeof AUTO_FLEX_FLOW[number], children: ReactNode, className = "") => <section id={`af-${type}`} data-af-section={type} className={`${styles.section} ${className}`} key={type} ref={type === "intro" ? hero : undefined} aria-label={type === "intro" ? "Hero undangan" : undefined}>
    {theme.scene !== "romantic" && <><CornerFlowers scene={theme.scene} className={`${styles.corner} ${styles.cornerTop}`}/><CornerFlowers scene={theme.scene} className={`${styles.corner} ${styles.cornerBottom}`}/></>}
    <div className={styles.content}>{children}</div>
  </section>;
  const guestInk = readableInk(event.design.palette.ink, event.design.palette.surface);
  return <div className={styles.root} data-autoflex="1" data-theme={theme.scene} data-photo-mode={model.options.photoMode} style={{ ...designVars(event.design), "--af-duration": `${event.design.openingDuration ?? 1.4}s` } as CSSProperties}>
    {fonts && <link rel="stylesheet" href={fonts} precedence="default"/>}
    {event.musicUrl && <audio ref={audio} src={event.musicUrl} loop preload="none" onPause={() => setPlaying(false)} onError={() => { setPlaying(false); setAudioError("File musik tidak dapat dimuat."); }}/>} 
    <div className={styles.column}>
      <section id="af-cover" data-af-section="cover" className={`${styles.section} ${styles.cover} ${styles.closeCover}`} data-opening={opening}>
        <ThemeScene scene={theme.scene} className={styles.coverScene}/>
        <div className={styles.content}>
          <p className={styles.eyebrow}>THE WEDDING OF</p>{names(true)}<span className={styles.rule} aria-hidden="true"/><p className={styles.date}>{date}</p>
          <div className={styles.guest} style={{ color: guestInk }}><p>Kepada Yth.<br/>Bapak/Ibu/Saudara/i</p><strong>{recipient}</strong></div>
          <button type="button" className={styles.button} onClick={opened ? () => hero.current?.scrollIntoView({ behavior: "smooth" }) : open} aria-busy={opening}><Mail size={16}/>{opening ? "Membuka undangan…" : opened ? "Lihat Undangan" : "Buka Undangan"}</button>
        </div>
        {theme.opening !== "fade" && <div className={`${styles.curtain} ${theme.opening === "gate" ? styles.gate : ""}`} aria-hidden="true"><i/><i/></div>}
      </section>
      {opened && <div className={event.design.motion !== "none" ? styles.arrive : ""}>
        {section("intro", <>
          {model.cover ? <img className={styles.heroImage} src={model.cover} alt={`${model.people[0].nickname} & ${model.people[1].nickname}`} style={{ objectPosition: event.coverFocus || "50% 35%" }} fetchPriority="high"/> : <ThemeScene scene={theme.scene} className={styles.scene}/>}
          <p className={styles.eyebrow}>A new chapter, together</p>{names()}<p className={styles.date}>{date}</p><a className={`${styles.button} ${styles.ghost}`} href="#af-quote"><ArrowDown size={15}/>Gulir untuk cerita kami</a>
        </>, styles.hero)}
        {section("quote", <>
          <div className={styles.monogram} aria-label={`Inisial ${model.initials.join(" dan ")}`}><span>{model.initials[0]}</span><i>&amp;</i><span>{model.initials[1]}</span></div>
          <blockquote className={styles.quote}>{event.quote || AR_RUM}</blockquote><p className={styles.eyebrow}>{event.quoteSource || "QS. Ar-Rum: 21"}</p>
        </>)}
        {section("couple", <>
          {title("Bismillahirrahmanirrahim", "Kedua Mempelai")}<h3 className={styles.display}>Assalamualaikum Warahmatullahi Wabarakatuh</h3><p>{(event.coverNote || "Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami.").replaceAll("{nama}", recipient)}</p>
          <div className={styles.people}>{model.people.map((person, i) => <article className={styles.person} key={person.gender}>
            <div className={styles.portrait} data-frame={theme.frame}>{model.withPhotos && person.photo ? <img src={person.photo} alt={person.name} loading="lazy"/> : <div className={styles.initialPortrait} role="img" aria-label={`Monogram ${person.nickname}`}><Heart/><span>{model.initials[i]}</span></div>}</div>
            <div className={styles.personCopy}><p className={styles.eyebrow}>{i === 0 ? "The Groom" : "The Bride"}</p><h3>{person.nickname}</h3><strong>{person.name}</strong>{person.parents && <p>{person.parents}</p>}{person.instagram && <a href={person.instagram} className={`${styles.button} ${styles.ghost}`} target="_blank" rel="noopener noreferrer"><Instagram size={14}/>Instagram {person.nickname}</a>}</div>
          </article>)}</div>
        </>)}
        {section("countdown", <>{title("Save the date", "Menuju Hari Bahagia")}<p className={styles.date}>{date}</p><Countdown date={event.eventDate}/><a className={styles.button} href={`/api/calendar/${event.slug}`}><CalendarDays size={16}/>Simpan ke Kalender</a></>)}
        {section("event", <>
          {title("Our celebration", "Rangkaian Acara")}<div className={styles.cards}>{model.events.map((item, i) => <article className={styles.card} key={item.title}>
            <span className={styles.eyebrow}>0{i + 1}</span><h3>{item.title}</h3><p>{date}</p><strong className={styles.time}>{item.time ? invitationTime(item.time, event.timezone) : "Waktu mengikuti konfirmasi keluarga"}</strong><span className={styles.rule}/><strong>{item.venue}</strong><p>{item.address}</p>
            <a className={`${styles.button} ${styles.ghost}`} href={mapsOpenUrl({ link: (item.venue === event.venue && item.address === event.address) ? event.mapsUrl : null, address: `${item.venue}, ${item.address}` }) ?? undefined} target="_blank" rel="noopener noreferrer"><MapPin size={15}/>Google Maps {item.title}</a>
          </article>)}</div>
          <div className={styles.mapBlock} data-af-maps="middle-lower"><h3 className={styles.display}>Temui Kami di Sini</h3><p>{event.venue}<br/>{event.address}</p>{mapsEmbedUrl({ link: event.mapsUrl, address: `${event.venue}, ${event.address}` }) && <iframe title="Peta lokasi pernikahan" src={mapsEmbedUrl({ link: event.mapsUrl, address: `${event.venue}, ${event.address}` })!} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/>}</div>
        </>)}
        {section("livestream", <>
          {title("Celebrate from anywhere", "Live Streaming")}<div className={styles.card}><Video size={32} strokeWidth={1}/><p>Bagi keluarga dan sahabat yang berhalangan hadir, bergabunglah secara virtual melalui siaran langsung kami.</p>{event.liveStreamUrl ? <a href={event.liveStreamUrl} className={styles.button} target="_blank" rel="noopener noreferrer"><Video size={15}/>Saksikan Live Streaming</a> : <p className={styles.empty}>Tautan siaran akan dibagikan oleh kedua mempelai.</p>}</div>
          <h3 className={styles.heading}>Doa Pengantin</h3><p lang="ar" dir="rtl" className={styles.arabic}>{WEDDING_PRAYER.arabic}</p><p>{WEDDING_PRAYER.translation}</p><p className={styles.eyebrow}>{WEDDING_PRAYER.source}</p>
        </>)}
        {section("gallery", <>
          {title("Our moments", "Our Gallery")}<Gallery images={model.gallery}/><span className={styles.rule}/><h3 className={styles.heading}>Love Story</h3><div className={styles.story}>{event.loveStoryItems.length ? event.loveStoryItems.map(item => <article key={item.id}><p className={styles.eyebrow}>{item.dateLabel}</p><h3>{item.title}</h3><p>{item.description}</p></article>) : <p className={styles.empty}>{event.loveStory || "Dua perjalanan dipertemukan, lalu memilih melangkah bersama. Dengan doa dan restu keluarga, kami memulai babak baru dalam ikatan pernikahan."}</p>}</div>
        </>)}
        {section("gift", <>
          {title("A little token of love", "Wedding Gift")}<Gift size={30} strokeWidth={1}/><p>Doa restu dan kehadiran Anda adalah hadiah terindah. Jika berkenan berbagi tanda kasih, silakan gunakan pilihan berikut.</p>
          {event.envelopeAccounts.map(account => <details className={styles.details} key={account.id}><summary>{account.provider} · {account.holder}</summary><div className={styles.card}><p>{account.provider}</p><strong className={styles.account}>{account.accountNumber}</strong><p>a.n. {account.holder}</p><CopyValue value={account.accountNumber} label="Copy Nomor Rekening"/></div></details>)}
          {model.options.giftAddress && <details className={styles.details}><summary>Kirim Kado Fisik</summary><div className={styles.card}><p style={{ whiteSpace: "pre-line" }}>{model.options.giftAddress}</p><CopyValue value={model.options.giftAddress} label="Copy Alamat Kado"/></div></details>}
          {!event.envelopeAccounts.length && !model.options.giftAddress && <p className={styles.empty}>Doa tulus Anda sudah menjadi hadiah yang sangat berarti bagi kami.</p>}
        </>)}
        {section("finale", <>
          {title("Your presence means so much", "Wishes & RSVP")}
          {preview ? <div className={styles.card}><p>Form RSVP hadir/tidak hadir dan ucapan aktif pada undangan publik. Pratinjau tidak mengirim data tamu.</p></div> : <><RsvpPanel event={event} guest={guest}/><WishesPanel slug={event.slug} initial={event.wishes} defaultName={guest?.name || guestName}/></>}
          <span className={styles.rule}/><h3 className={styles.heading}>Terima Kasih</h3><p>{event.closingMessage || "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."}</p><p className={styles.eyebrow}>Kami Yang Berbahagia</p>{names()}<p>Beserta keluarga besar</p>
        </>)}
      </div>}
    </div>
    {event.musicUrl && <button type="button" className={styles.music} data-playing={playing} aria-label={playing ? "Jeda musik" : "Putar musik"} aria-pressed={playing} title={event.musicTitle || "Musik latar"} onClick={() => { if (playing) { audio.current?.pause(); setPlaying(false); } else play(); }}>{playing ? <Pause size={19}/> : <Music2 size={19}/>}</button>}
    {audioError && <p role="status" className="fixed bottom-20 right-4 z-50 max-w-64 rounded-xl bg-white p-3 text-xs text-slate-800 shadow-lg">{audioError}</p>}
  </div>;
}
