"use client";

import { ArrowDown, CalendarDays, Video } from "lucide-react";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { invitationTime } from "@/lib/invitation-text";
import { AR_RUM } from "../../engine";
import { Countdown } from "../../kit/countdown";
import { Gallery } from "../../kit/gallery";
import { EventMapLink, MapBlock } from "../../kit/map-block";
import { GiftAccount, GiftAddress, Monogram, PersonCopy, Prayer } from "../../kit/content";
import { Rsvp } from "../../kit/rsvp";
import { useMotion } from "../../kit/motion";
import type { ThemeLayoutProps } from "../../kit/types";
import { BlushSwans } from "./scene";
import { BlushCover } from "./cover";
import { BlushSection } from "./section";
import { BlushReveal } from "./reveal";
import { BlushPetals } from "./petals";
import { GardenArt } from "./garden-art";
import styles from "./theme.module.css";

function BlushNames({ model, className }: Pick<ThemeLayoutProps, "model"> & { className: string }) {
  const bride = model.people.find(person => person.gender === "wanita")!;
  const groom = model.people.find(person => person.gender === "pria")!;
  const name = (value: string) => <span style={{ "--name-scale": Math.max(.57, Math.min(1, 14 / Array.from(value.trim()).length)) } as CSSProperties}>{value}</span>;
  return <div className={className} data-af-part="names">{name(bride.nickname)}<em>&amp;</em>{name(groom.nickname)}</div>;
}

function BlushIntro({ model, date, heroRef }: Pick<ThemeLayoutProps, "model" | "date" | "heroRef">) {
  const { enabled, speed } = useMotion();
  const animateEntrance = useRef(enabled).current;
  return <BlushSection type="intro" part="blush-garden-foyer" className={styles.hero} sectionRef={heroRef} reveal={false}>
    {animateEntrance && enabled && <div className={styles.parallaxGate} data-af-part="blush-foyer-threshold" style={{ "--threshold-duration": `${.65 / speed}s` } as CSSProperties}>
      <GardenArt name="floral-arch" className={`${styles.foyerArch} ${styles.foyerArchExit}`}/>
      <GardenArt name="garden-border" className={`${styles.foyerForeground} ${styles.foyerForegroundExit}`}/>
    </div>}
    <div className={`${styles.heroCopy} ${enabled && animateEntrance ? styles.introMotion : ""}`} style={{ "--intro-duration": `${.6 / speed}s`, "--intro-delay": `${.12 / speed}s` } as CSSProperties}>
      <div className={styles.foyerPanel}>
        <GardenArt name="pressed-flowers" className={styles.foyerFlowers} ambient/>
        <GardenArt name="entrance-card" className={styles.foyerCard}/>
        <GardenArt name="silk-ribbon" className={styles.foyerRibbon} ambient/>
        <GardenArt name="wax-seal" className={styles.foyerSeal}/>
        <p className={styles.eyebrow}>A new chapter, together</p>
        <BlushNames model={model} className={styles.names}/>
        <p className={styles.date}>{date}</p>
      </div>
      <p className={styles.scroll}><ArrowDown size={14} aria-hidden="true"/>Gulir untuk cerita kami</p>
    </div>
  </BlushSection>;
}

export function BlushLayout(props: ThemeLayoutProps) {
  const { event, model, recipient, date, heroRef, opened, opening, onOpen } = props;
  useLayoutEffect(() => {
    if (opened && !opening && heroRef.current) {
      heroRef.current.tabIndex = -1;
      heroRef.current.focus({ preventScroll: true });
    }
  }, [opened, opening, heroRef]);

  return <div className={styles.theme} data-blush-opening={opening} data-blush-version="living-garden-4">
    <BlushCover {...props} opened={opened} opening={opening} onOpen={onOpen}/>
    {opened && <>
      <BlushPetals count={24}/>
      <BlushIntro model={model} date={date} heroRef={heroRef}/>

      <BlushSection type="quote" part="blush-garden-window" className={styles.quoteScene}>
        <BlushReveal variant="arch" className={styles.gardenWindow}>
          <div className={styles.windowView}>
            <BlushReveal variant="scale" delay={.12} className={styles.windowImage}>
              {model.cover ? <img src={model.cover} alt={`${model.people[0].nickname} & ${model.people[1].nickname}`} width={600} height={720} loading="lazy" decoding="async" style={{ objectPosition: event.coverFocus || "50% 35%" }}/>
                : <div className={styles.monogramGarden}><GardenArt name="garden-gazebo" className={styles.windowGazebo}/><Monogram model={model} className={styles.monogram}/><span>A love in bloom</span></div>}
            </BlushReveal>
          </div>
          <GardenArt name="window-relief" className={styles.windowRelief} ambient/>
          <GardenArt name="climbing-roses" className={styles.windowRoses} ambient/>
          <GardenArt name="hanging-branches" className={styles.windowBranch} ambient/>
        </BlushReveal>
        <BlushReveal delay={.15} className={styles.versePaper}>
          <p className={styles.eyebrow}>The garden window</p><h2 className={styles.heading}>We Found Love</h2>
          <blockquote className={styles.quote}>{event.quote || AR_RUM}</blockquote>
          <p className={styles.eyebrow}>{event.quoteSource || "QS. Ar-Rum: 21"}</p>
        </BlushReveal>
      </BlushSection>

      <BlushSection type="couple" part="blush-portrait-pavilion" className={styles.pavilion}>
        <GardenArt name="garden-gazebo" className={styles.pavilionDistance}/>
        <BlushReveal className={styles.stack}><p className={styles.eyebrow}>Bismillahirrahmanirrahim</p><h2 className={styles.heading}>Kedua Mempelai</h2>
          <h3 className={styles.salutation}>Assalamualaikum Warahmatullahi Wabarakatuh</h3>
          <p>{(event.coverNote || "Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami.").replaceAll("{nama}", recipient)}</p>
        </BlushReveal>
        <div className={styles.people}>{model.people.map((person, index) => <BlushReveal key={person.gender} variant="paper" className={styles.person}>
          <article data-af-part="blush-pavilion-profile">
            <div className={styles.portrait}>
              <div className={styles.portraitFrame}>{model.withPhotos && person.photo ? <img src={person.photo} alt={person.name} width={480} height={640} loading="lazy" decoding="async"/>
                : <div className={styles.initialPortrait} role="img" aria-label={`Monogram ${person.nickname}`}><span>{model.initials[index]}</span><small>In full bloom</small></div>}</div>
              <span className={styles.pedestal} aria-hidden="true"/>
              <GardenArt name={index === 0 ? "bouquet-mauve" : "bouquet-ivory"} className={styles.profileBouquet} ambient/>
              <GardenArt name="silk-ribbon" className={styles.portraitRibbon} ambient/>
            </div>
            <PersonCopy person={person} index={index} className={styles.bio} buttonClassName={styles.button}/>
          </article>
          {index === 0 && <span className={styles.coupleAmp} aria-hidden="true">&amp;</span>}
        </BlushReveal>)}</div>
      </BlushSection>

      <BlushSection type="countdown" part="blush-save-the-date" className={styles.dateScene}>
        <GardenArt name="pressed-flowers" className={styles.dateBotanical}/>
        <BlushReveal variant="flip" className={styles.stationery}>
          <GardenArt name="silk-ribbon" className={styles.dateRibbon} ambient/>
          <p className={styles.eyebrow}>Save the date</p>
          <div className={styles.calendarLeaf}><span>{new Intl.DateTimeFormat("id-ID", { month: "long", timeZone: event.timezone }).format(new Date(event.eventDate))}</span><b>{new Intl.DateTimeFormat("id-ID", { day: "2-digit", timeZone: event.timezone }).format(new Date(event.eventDate))}</b><span>{new Intl.DateTimeFormat("id-ID", { year: "numeric", timeZone: event.timezone }).format(new Date(event.eventDate))}</span></div>
          <h2 className={styles.heading}>Menuju Hari Bahagia</h2><p className={styles.date}>{date}</p>
          <Countdown date={event.eventDate}/><a className={styles.button} href={`/api/calendar/${event.slug}`}><CalendarDays size={16}/>Simpan ke Kalender</a>
        </BlushReveal>
        <GardenArt name="garden-border" className={styles.lowFlowers} ambient/>
      </BlushSection>

      <BlushSection type="event" part="blush-celebration-garden" className={styles.celebration}>
        <GardenArt name="hanging-branches" className={styles.eventCanopy} ambient/>
        <BlushReveal className={styles.stack}><p className={styles.eyebrow}>Meet us in the garden</p><h2 className={styles.heading}>Rangkaian Acara</h2></BlushReveal>
        <div className={styles.eventCards} data-af-part="event-cards">{model.events.map((item, index) => <article key={item.title} className={`${styles.eventCard} ${index === 1 ? styles.reception : ""}`} data-af-part="event-card">
          <BlushReveal variant="pocket" className={styles.venueIllustration}>
            <GardenArt name={index === 0 ? "floral-arch" : "garden-gazebo"}/>
            {index === 0 && <Monogram model={model} className={styles.archMonogram}/>}
            <span className={styles.venuePocket} aria-hidden="true"/>
          </BlushReveal>
          <BlushReveal delay={.12} className={styles.eventDetails}><p className={styles.eyebrow}>0{index + 1} · The celebration</p><h3>{item.title}</h3><p>{date}</p>
            <strong>{item.time ? invitationTime(item.time, event.timezone) : "Waktu mengikuti konfirmasi keluarga"}</strong><span className={styles.rule} aria-hidden="true"/>
            <strong>{item.venue}</strong><p>{item.address}</p><EventMapLink event={event} item={item} className={styles.button}/>
          </BlushReveal>
        </article>)}</div>
        <BlushReveal className={styles.mapPaper}><p className={styles.eyebrow}>A place to celebrate</p><MapBlock event={event} className={styles.map}/></BlushReveal>
      </BlushSection>

      <BlushSection type="livestream" part="blush-streaming-window" className={styles.streamScene}>
        <BlushReveal variant="stroke" className={styles.streamWindow}>
        <GardenArt name="window-relief" className={styles.streamRelief} ambient/>
          <span className={styles.drawnFrame} aria-hidden="true"><i/><i/><i/><i/></span>
          <GardenArt name="hanging-branches" className={styles.streamFlowers} ambient/>
          <span className={`${styles.curtainTrack} ${styles.curtainLeft}`} aria-hidden="true"><i className={styles.sheerCurtain}/></span><span className={`${styles.curtainTrack} ${styles.curtainRight}`} aria-hidden="true"><i className={styles.sheerCurtain}/></span>
          <div className={styles.streamCopy}><p className={styles.eyebrow}>Through the garden window</p><h2 className={styles.heading}>Live Streaming</h2>
            <p>Bagi keluarga dan sahabat yang berhalangan hadir, bergabunglah secara virtual melalui siaran langsung kami.</p>
            {event.liveStreamUrl ? <a href={event.liveStreamUrl} className={styles.button} target="_blank" rel="noopener noreferrer"><Video size={16}/>Saksikan Live Streaming</a> : <p className={styles.streamNote}>Tautan siaran akan dibagikan oleh kedua mempelai.</p>}
          </div>
        </BlushReveal>
        <BlushReveal className={styles.prayerSpace}><Prayer className={styles.prayer}/></BlushReveal>
      </BlushSection>

      <BlushSection type="gallery" part="blush-memory-album" className={styles.memoryScene}>
        <BlushReveal className={styles.stack}><p className={styles.eyebrow}>Collected with love</p><h2 className={styles.heading}>The Memory Album</h2></BlushReveal>
        <BlushReveal variant="album" className={styles.album}>
          <GardenArt name="silk-ribbon" className={styles.albumRibbon} ambient/><GardenArt name="pressed-flowers" className={styles.albumFlowers} ambient/>
          <Gallery images={model.gallery} className={styles.gallery} empty={<div className={styles.emptyAlbum}><GardenArt name="pond-garden"/><Monogram model={model} className={styles.monogram}/><p>Ruang untuk kenangan indah.</p><span>Setiap momen akan selalu tersimpan di hati.</span></div>}/>
          <p className={styles.albumCaption}>{model.gallery.length ? "Our moments, forever in bloom · Sentuh foto untuk memperbesar" : "A little keepsake of our day"}</p>
        </BlushReveal>
        <div className={styles.storyPanel} data-af-part="blush-vine-story">
          <BlushReveal className={styles.stack}><p className={styles.eyebrow}>The growing vine</p><h3 className={styles.heading}>Love Story</h3></BlushReveal>
        <div className={styles.timeline} data-blush-timeline>{event.loveStoryItems.length ? event.loveStoryItems.map((item, index) => <BlushReveal key={item.id} variant={index % 2 ? "right" : "left"}>
            <article><span className={styles.vineBud} aria-hidden="true"/><div>{item.dateLabel && <p className={styles.eyebrow}>{item.dateLabel}</p>}<h4>{item.title}</h4><p>{item.description}</p></div><GardenArt name={index % 2 ? "bouquet-ivory" : "pressed-flowers"} className={styles.milestoneFlower}/></article>
          </BlushReveal>) : <BlushReveal><article><span className={styles.vineBud} aria-hidden="true"/><div><p>{event.loveStory || "Cerita perjalanan kami akan dibagikan oleh kedua mempelai."}</p></div></article></BlushReveal>}</div>
        </div>
      </BlushSection>

      <BlushSection type="gift" part="blush-letters-of-love" className={styles.letterScene}>
        <GardenArt name="pressed-flowers" className={styles.letterFlowers} ambient/>
        <BlushReveal variant="pocket" className={styles.envelope}>
          <span className={styles.envelopeBack} aria-hidden="true"/>
          <div className={styles.letterPaper}><p className={styles.eyebrow}>Letters of love</p><h2 className={styles.heading}>Wedding Gift</h2>
            <GardenArt name="entrance-card" className={styles.giftCardArt}/>
            <p>Doa restu dan kehadiran Anda adalah hadiah terindah. Jika berkenan berbagi tanda kasih, silakan buka pilihan berikut.</p>
            {event.envelopeAccounts.map(account => <GiftAccount key={account.id} account={account} className={styles.account} buttonClassName={styles.button}/>)}
            <GiftAddress address={model.options.giftAddress} className={styles.account} buttonClassName={styles.button}/>
            {!event.envelopeAccounts.length && !model.options.giftAddress && <p>Doa tulus Anda sudah menjadi hadiah yang sangat berarti bagi kami.</p>}
          </div>
          <span className={styles.envelopePocket} aria-hidden="true"/><GardenArt name="silk-ribbon" className={styles.letterRibbon} ambient/>
          <div className={styles.waxSeal}><GardenArt name="wax-seal"/><Monogram model={model} className={styles.sealMonogram}/></div>
        </BlushReveal>
      </BlushSection>

      <BlushSection type="finale" part="blush-garden-finale" className={styles.finaleScene}>
        <BlushReveal variant="postcard" className={styles.correspondence} part="blush-rsvp-card">
          <GardenArt name="pressed-flowers" className={styles.correspondenceFlower}/>
          <div className={styles.correspondenceHeading}><p className={styles.eyebrow}>A note for the happy couple</p><h2 className={styles.heading}>Wishes &amp; RSVP</h2><p>Sepucuk pesan dan kabar kehadiran Anda.</p></div>
          <Rsvp {...props}/>
        </BlushReveal>
        <BlushReveal variant="garden" className={styles.finaleGarden} part="closing">
          <BlushReveal variant="scale" className={styles.finaleArch}><GardenArt name="floral-arch"/></BlushReveal>
          <GardenArt name="climbing-roses" className={styles.finaleRoses} ambient/>
          <div className={styles.closing}>
            <BlushReveal variant="scale" className={styles.finaleSeal}><Monogram model={model} className={styles.finaleMonogram}/></BlushReveal>
            <BlushReveal delay={.1} className={styles.stack}><p className={styles.eyebrow}>Kami yang berbahagia</p><BlushNames model={model} className={styles.closingNames}/><h3 className={styles.heading}>Terima Kasih</h3></BlushReveal>
            <BlushReveal delay={.15} className={styles.closingNote}><p>{event.closingMessage || "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."}</p><p>Beserta keluarga besar</p></BlushReveal>
          </div>
          <div className={styles.finalePond}><GardenArt name="pond-garden"/><BlushSwans className={styles.finaleSwans}/></div>
          <GardenArt name="garden-border" className={styles.finaleForeground} ambient/>
        </BlushReveal>
      </BlushSection>
    </>}
  </div>;
}
