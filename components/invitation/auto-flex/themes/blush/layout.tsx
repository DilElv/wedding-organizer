"use client";

import { ArrowDown, CalendarDays, Gift, Heart, Video } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { invitationTime } from "@/lib/invitation-text";
import { AR_RUM } from "../../engine";
import { Countdown } from "../../kit/countdown";
import { Gallery } from "../../kit/gallery";
import { EventMapLink, MapBlock } from "../../kit/map-block";
import { GiftAccount, GiftAddress, Monogram, PersonCopy, Prayer } from "../../kit/content";
import { Rsvp } from "../../kit/rsvp";
import { Divider } from "../../kit/section";
import { useParallax } from "../../kit/use-parallax";
import { useMotion } from "../../kit/motion";
import type { ThemeLayoutProps } from "../../kit/types";
import { BlushBouquet, BlushDivider, BlushSwans } from "./scene";
import { BlushCover, BlushGardenArt } from "./cover";
import { BlushSection } from "./section";
import { BlushReveal } from "./reveal";
import { BlushPetals } from "./petals";
import styles from "./theme.module.css";

function BlushNames({ model, className }: Pick<ThemeLayoutProps, "model"> & { className: string }) {
  const bride = model.people.find(person => person.gender === "wanita")!;
  const groom = model.people.find(person => person.gender === "pria")!;
  const name = (value: string) => <span style={{ "--name-scale": Math.max(.57, Math.min(1, 14 / Array.from(value.trim()).length)) } as CSSProperties}>{value}</span>;
  return <div className={className} data-af-part="names">{name(bride.nickname)}<em>&amp;</em>{name(groom.nickname)}</div>;
}

function BlushIntro({ model, date, heroRef }: Pick<ThemeLayoutProps, "model" | "date" | "heroRef">) {
  const gate = useParallax(24);
  const { enabled, speed } = useMotion();
  return <BlushSection type="intro" part="blush-garden-hero" className={styles.hero} sectionRef={heroRef} reveal={false} ornament={false}>
    <div ref={gate} className={styles.parallaxGate} data-af-part="parallax-gate"><BlushGardenArt settled/></div>
    <div className={`${styles.heroCopy} ${enabled ? styles.introMotion : ""}`} style={{ "--intro-duration": `${.7 / speed}s` } as CSSProperties}>
      <p className={styles.eyebrow}>A new chapter, together</p>
      <BlushNames model={model} className={styles.names}/>
      <p className={styles.date}>{date}</p><BlushSwans className={styles.swans}/>
      <a href="#af-quote" className={styles.scroll}><ArrowDown size={16}/>Gulir untuk cerita kami</a>
    </div>
  </BlushSection>;
}

export function BlushLayout(props: ThemeLayoutProps) {
  const { event, model, recipient, date, heroRef } = props;
  const { enabled, speed } = useMotion();
  // Visual timing is Blush-local; the existing shell still starts audio and
  // owns its public opened state. No design settings or customer data change.
  const [opened, setOpened] = useState(props.opened);
  const [opening, setOpening] = useState(false);
  const activated = useRef(props.opened);
  const pendingScroll = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const duration = enabled ? Math.max(1200, Math.min(1600, (event.design.openingDuration ?? 1.4) * 1000 / speed)) : 250;
  const onOpen = () => {
    if (opening) return;
    setOpening(true);
    pendingScroll.current = true;
    if (!activated.current) { activated.current = true; props.onOpen(); }
    timer.current = setTimeout(() => { setOpened(true); setOpening(false); }, duration);
  };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useLayoutEffect(() => {
    if (opened && !opening && pendingScroll.current && heroRef.current) {
      pendingScroll.current = false;
      heroRef.current.tabIndex = -1;
      heroRef.current.focus({ preventScroll: true });
      heroRef.current.scrollIntoView({ behavior: "instant", block: "start" });
    }
  }, [opened, opening, heroRef]);

  return <div className={styles.theme} data-blush-opening={opening}>
    <BlushCover {...props} opened={opened} opening={opening} onOpen={onOpen}/>
    {opened && <>
      <BlushPetals count={34}/>
      <BlushIntro model={model} date={date} heroRef={heroRef}/>
      <BlushSection type="quote" part="blush-ivory-quote" className={styles.paper}>
        <div className={styles.stack}>
          {model.cover && <BlushReveal variant="clip" className={styles.keepsakeFrame}><img src={model.cover} alt={`${model.people[0].nickname} & ${model.people[1].nickname}`} width={600} height={720} loading="lazy" decoding="async" className={styles.keepsake} style={{ objectPosition: event.coverFocus || "50% 35%" }}/></BlushReveal>}
          <div className={styles.seal}><BlushDivider className={styles.divider}/><Monogram model={model} className={styles.monogram}/></div>
          <h2 className={styles.heading}>We Found Love</h2><blockquote className={styles.quote}>{event.quote || AR_RUM}</blockquote>
          <p className={styles.eyebrow}>{event.quoteSource || "QS. Ar-Rum: 21"}</p>
        </div>
      </BlushSection>
      <BlushSection type="couple" part="blush-stacked-ovals" className={styles.paper}>
        <div className={styles.stack}>
          <p className={styles.eyebrow}>Bismillahirrahmanirrahim</p><h2 className={styles.heading}>Kedua Mempelai</h2>
          <h3 className={styles.salutation}>Assalamualaikum Warahmatullahi Wabarakatuh</h3>
          <p>{(event.coverNote || "Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami.").replaceAll("{nama}", recipient)}</p>
        </div>
        <div className={styles.people}>{model.people.map((person, index) => <BlushReveal key={person.gender} className={styles.person}>
          <article data-af-part="blush-oval-profile">
            <div className={styles.portrait}>
              <BlushReveal variant="clip" className={styles.oval}>{model.withPhotos && person.photo ? <img src={person.photo} alt={person.name} width={480} height={640} loading="lazy" decoding="async"/> : <div className={styles.initialPortrait} role="img" aria-label={`Monogram ${person.nickname}`}><Heart strokeWidth={.7}/><span>{model.initials[index]}</span></div>}</BlushReveal>
              <BlushBouquet className={styles.profileBouquet}/>
            </div>
            <PersonCopy person={person} index={index} className={styles.bio} buttonClassName={styles.button}/>
          </article>
          {index === 0 && <Divider className={styles.divider}><BlushDivider/></Divider>}
        </BlushReveal>)}</div>
      </BlushSection>
      <BlushSection type="countdown" part="blush-ivory-countdown" className={styles.roseBand}>
        <div className={styles.ivoryCard}>
          <BlushDivider className={styles.divider}/><p className={styles.eyebrow}>Save the date</p>
          <h2 className={styles.heading}>Menuju Hari Bahagia</h2><p className={styles.date}>{date}</p>
          <Countdown date={event.eventDate}/><a className={styles.button} href={`/api/calendar/${event.slug}`}><CalendarDays size={16}/>Simpan ke Kalender</a>
        </div>
      </BlushSection>
      <BlushSection type="event" part="blush-rose-event" className={styles.roseBand}>
        <div className={styles.stack}><p className={styles.eyebrow}>Our celebration</p><h2 className={styles.heading}>Rangkaian Acara</h2></div>
        <div className={styles.eventCards} data-af-part="event-cards">{model.events.map((item, index) => <BlushReveal key={item.title} variant="scale" delay={index * .12}>
          <article className={styles.eventCard} data-af-part="event-card">
            <BlushBouquet className={styles.eventBouquet}/><p className={styles.eyebrow}>0{index + 1} · With love</p><h3>{item.title}</h3><p>{date}</p>
            <strong>{item.time ? invitationTime(item.time, event.timezone) : "Waktu mengikuti konfirmasi keluarga"}</strong><span className={styles.rule} aria-hidden="true"/>
            <strong>{item.venue}</strong><p>{item.address}</p><EventMapLink event={event} item={item} className={styles.button}/>
          </article>
        </BlushReveal>)}</div>
        <MapBlock event={event} className={styles.map}/>
      </BlushSection>
      <BlushSection type="livestream" part="blush-glow-stream" className={styles.paper}>
        <div className={styles.streamCard} data-af-part="blush-stream-card">
          <Video size={42} strokeWidth={1}/><p className={styles.eyebrow}>Celebrate from anywhere</p><h2 className={styles.heading}>Live Streaming</h2>
          <p>Bagi keluarga dan sahabat yang berhalangan hadir, bergabunglah secara virtual melalui siaran langsung kami.</p>
          {event.liveStreamUrl ? <a href={event.liveStreamUrl} className={styles.button} target="_blank" rel="noopener noreferrer"><Video size={15}/>Saksikan Live Streaming</a> : <p>Tautan siaran akan dibagikan oleh kedua mempelai.</p>}
        </div>
        <BlushDivider className={styles.divider}/><Prayer className={styles.prayer}/>
      </BlushSection>
      <BlushSection type="gallery" part="blush-vine-memories" className={styles.roseBand}>
        <div className={styles.stack}><p className={styles.eyebrow}>Our moments</p><h2 className={styles.heading}>Our Gallery</h2></div>
        <Gallery images={model.gallery} className={styles.gallery} empty={<><BlushSwans className={styles.swans}/><p>Kenangan terindah tumbuh di dalam hati, bersama setiap langkah yang kami lalui.</p></>}/>
        <div className={styles.storyPanel} data-af-part="blush-vine-story">
          <BlushDivider className={styles.divider}/><h3 className={styles.heading}>Love Story</h3>
          <div className={styles.timeline}>{event.loveStoryItems.length ? event.loveStoryItems.map(item => <BlushReveal key={item.id}>
            <article><span className={styles.vineBud} aria-hidden="true"/><div><p className={styles.eyebrow}>{item.dateLabel}</p><h4>{item.title}</h4><p>{item.description}</p></div></article>
          </BlushReveal>) : <article><span className={styles.vineBud} aria-hidden="true"/><div><p>{event.loveStory || "Dua perjalanan dipertemukan, lalu memilih melangkah bersama. Dengan doa dan restu keluarga, kami memulai babak baru dalam ikatan pernikahan."}</p></div></article>}</div>
        </div>
      </BlushSection>
      <BlushSection type="gift" part="blush-ivory-gifts" className={styles.paper}>
        <div className={styles.ivoryCard}>
          <Gift size={32} strokeWidth={1}/><p className={styles.eyebrow}>A little token of love</p><h2 className={styles.heading}>Wedding Gift</h2>
          <p>Doa restu dan kehadiran Anda adalah hadiah terindah. Jika berkenan berbagi tanda kasih, silakan gunakan pilihan berikut.</p>
          {event.envelopeAccounts.map(account => <GiftAccount key={account.id} account={account} className={styles.account} buttonClassName={styles.button}/>)}
          <GiftAddress address={model.options.giftAddress} className={styles.account} buttonClassName={styles.button}/>
          {!event.envelopeAccounts.length && !model.options.giftAddress && <p>Doa tulus Anda sudah menjadi hadiah yang sangat berarti bagi kami.</p>}
        </div>
      </BlushSection>
      <BlushSection type="finale" part="blush-garden-finale" className={styles.paper}>
        <div className={styles.ivoryCard}><p className={styles.eyebrow}>Your presence means so much</p><h2 className={styles.heading}>Wishes &amp; RSVP</h2><Rsvp {...props}/></div>
        <div className={styles.closing} data-af-part="closing">
          <BlushDivider className={styles.divider}/><Monogram model={model} className={`${styles.monogram} ${styles.finaleMonogram}`}/>
          <h3 className={styles.heading}>Terima Kasih</h3><p>{event.closingMessage || "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."}</p>
          <p className={styles.eyebrow}>Kami Yang Berbahagia</p><BlushNames model={model} className={styles.closingNames}/><p>Beserta keluarga besar</p><BlushSwans className={styles.swans}/>
        </div>
      </BlushSection>
    </>}
  </div>;
}
