"use client";

import { ArrowDown, CalendarDays, Camera, Gift, Mail } from "lucide-react";
import { invitationTime, readableInk } from "@/lib/invitation-text";
import { AR_RUM } from "../../engine";
import { CopyValue } from "../../kit/copy-value";
import { Countdown } from "../../kit/countdown";
import { Gallery } from "../../kit/gallery";
import { EventMapLink, MapBlock } from "../../kit/map-block";
import { Monogram, Names, PersonCopy, Prayer } from "../../kit/content";
import { Particles } from "../../kit/particles";
import { Rsvp } from "../../kit/rsvp";
import { Divider, Reveal, SectionShell } from "../../kit/section";
import { useParallax } from "../../kit/use-parallax";
import type { ThemeLayoutProps } from "../../kit/types";
import { NabawiBouquet, NabawiDivider, NabawiFrame, NabawiGarden, NabawiMeadow } from "./scene";
import styles from "./theme.module.css";

export function NabawiLayout(props: ThemeLayoutProps) {
  const { event, model, recipient, date, opened, opening, onOpen, heroRef } = props;
  const gate = useParallax(12);
  return <div className={styles.theme} data-photo={model.withPhotos ? "with" : "without"}>
    <SectionShell type="cover" part="nabawi-stepped-cover" className={`${styles.section} ${styles.cover}`} reveal={false} opening={opening}>
      <div ref={gate} className={styles.parallaxGate} data-af-part="parallax-gate"><NabawiGarden className={styles.garden}/></div>
      <div className={styles.coverPanel}><NabawiFrame className={styles.frame}/><div className={styles.coverCopy} data-af-part="cover-copy"><p className={styles.kicker}>The Wedding Of</p><Names model={model} heading className={styles.coverNames}/><p className={styles.date}>{date}</p><div className={styles.guest} data-af-part="guest-card" style={{ color: readableInk(event.design.palette.ink, event.design.palette.surface) }}><p>Kepada Yth.<br/>Bapak/Ibu/Saudara/i</p><strong>{recipient}</strong></div><button type="button" className={styles.button} onClick={onOpen} disabled={opening} aria-busy={opening}><Mail size={16}/>{opening ? "Membuka undangan…" : opened ? "Lihat Undangan" : "Buka Undangan"}</button></div></div>
    </SectionShell>
    {opened && <>
      <SectionShell type="intro" part="nabawi-garden-hero" className={`${styles.section} ${styles.hero}`} sectionRef={heroRef} reveal={false}>
        <Particles kind="gold" count={14}/>
        <div className={styles.heroGrid}>
          <div className={styles.heroPortrait}>{model.withPhotos && model.cover ? <img src={model.cover} alt={`${model.people[0].nickname} & ${model.people[1].nickname}`} width={600} height={720} loading="lazy" decoding="async" style={{ objectPosition: event.coverFocus || "50% 35%" }}/> : <div className={styles.heroFallback} role="img" aria-label={`Monogram ${model.initials.join(" dan ")}`}><NabawiBouquet className={styles.heroBouquet}/><Monogram model={model} className={styles.heroMonogram}/></div>}</div>
          <div className={styles.heroCopy}><p className={styles.kicker}>Ahlan wa Sahlan</p><h2 className={styles.scriptTitle}>Bismillahirrahmanirrahim</h2><Names model={model} className={styles.heroNames}/><p className={styles.date}>{date}</p><p className={styles.lede}>Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami.</p><a href="#af-quote" className={styles.scroll}><ArrowDown size={15}/>Gulir untuk cerita kami</a></div>
        </div>
      </SectionShell>
      <SectionShell type="quote" part="nabawi-panel-quote" className={`${styles.section} ${styles.paper}`}>
        <div className={styles.quotePanel}><NabawiFrame className={styles.frame}/><div className={styles.quoteInner}><Monogram model={model} className={styles.monogram}/><NabawiDivider className={styles.divider}/><h2 className={styles.scriptTitle}>We Found Love</h2><blockquote className={styles.quote}>{event.quote || AR_RUM}</blockquote><p className={styles.kicker}>{event.quoteSource || "QS. Ar-Rum: 21"}</p></div></div>
      </SectionShell>
      <SectionShell type="couple" part="nabawi-arched-profiles" className={`${styles.section} ${styles.couple}`}>
        <div className={styles.stack}><p className={styles.kicker}>The Bride &amp; Groom</p><h2 className={styles.title}>Kedua Mempelai</h2><p className={styles.lede}>Dengan penuh rasa syukur, kami mempersembahkan dua hati yang dipersatukan dalam doa dan restu keluarga.</p></div>
        <div className={styles.people}>{model.people.map((person, index) => <Reveal key={person.gender} className={styles.person}><article className={styles.profilePanel} data-af-part="nabawi-arched-profile"><div className={styles.profilePhoto}>{model.withPhotos && person.photo ? <img src={person.photo} alt={person.name} width={480} height={720} loading="lazy" decoding="async"/> : <div className={styles.profileFallback} role="img" aria-label={`Monogram ${person.nickname}`}><NabawiBouquet className={styles.profileBouquet}/><span>{model.initials[index]}</span></div>}</div><PersonCopy person={person} index={index} className={styles.bio} buttonClassName={styles.button}/></article>{index === 0 && <Divider className={styles.ampersand}><span aria-hidden="true">&amp;</span></Divider>}</Reveal>)}</div>
      </SectionShell>
      <SectionShell type="countdown" part="nabawi-sage-countdown" className={`${styles.section} ${styles.countdownSection}`}>
        <div className={styles.countdownInner}><NabawiBouquet className={styles.countdownBouquet}/><p className={styles.kicker}>Save The Date</p><h2 className={styles.scriptTitle}>Menuju Hari Bahagia</h2><p className={styles.date}>{date}</p><Countdown date={event.eventDate} className={styles.countdown}/><a className={styles.button} href={`/api/calendar/${event.slug}`}><CalendarDays size={16}/>Simpan ke Kalender</a></div>
      </SectionShell>
      <SectionShell type="event" part="nabawi-garden-event" className={`${styles.section} ${styles.event}`}>
        <div className={styles.stack}><p className={styles.kicker}>Our Celebration</p><h2 className={styles.title}>Rangkaian Acara</h2><p className={styles.lede}>Kami menantikan kehadiran Anda di hari bahagia kami.</p></div>
        <div className={styles.eventCards} data-af-part="event-cards">{model.events.map((item, index) => <article className={styles.eventCard} key={item.title} data-af-part="event-card"><NabawiBouquet className={styles.eventBouquet}/><p className={styles.kicker}>0{index + 1} · With Love</p><h3>{item.title}</h3><p className={styles.date}>{date}</p><strong>{item.time ? invitationTime(item.time, event.timezone) : "Waktu mengikuti konfirmasi keluarga"}</strong><NabawiDivider className={styles.divider}/><strong>{item.venue}</strong><p>{item.address}</p><EventMapLink event={event} item={item} className={styles.button}/></article>)}</div>
        <MapBlock event={event} className={styles.map}/>
      </SectionShell>
      <SectionShell type="livestream" part="nabawi-stream-panels" className={`${styles.section} ${styles.paper}`}>
        <div className={styles.streamPanel}><NabawiFrame className={styles.frame}/><div className={styles.streamInner} data-af-part="nabawi-stream-card"><span className={styles.streamIcon}><Camera size={32} strokeWidth={1.1}/></span><p className={styles.kicker}>Celebrate From Anywhere</p><h2 className={styles.scriptTitle}>Live Streaming</h2><p>Bagi keluarga dan sahabat yang berhalangan hadir, bergabunglah secara virtual melalui siaran langsung kami.</p>{event.liveStreamUrl ? <a href={event.liveStreamUrl} className={styles.button} target="_blank" rel="noopener noreferrer"><Camera size={15}/>Saksikan Live Streaming</a> : <p className={styles.note}>Tautan siaran akan dibagikan oleh kedua mempelai.</p>}</div></div>
        <div className={styles.prayerPanel}><p className={styles.kicker}>Doa Pengantin</p><NabawiDivider className={styles.divider}/><Prayer className={styles.prayer}/></div>
      </SectionShell>
      <SectionShell type="gallery" part="nabawi-framed-gallery" className={`${styles.section} ${styles.gallerySection}`}>
        <div className={styles.stack}><p className={styles.kicker}>Our Moments</p><h2 className={styles.title}>Our Gallery</h2><NabawiDivider className={styles.divider}/></div>
        <div className={styles.galleryFrame}><Gallery images={model.gallery} className={styles.gallery} empty={<div className={styles.emptyGallery}><NabawiMeadow className={styles.emptyArt}/><p>Kenangan terindah kami tumbuh di dalam hati, bersama setiap langkah yang kami lalui.</p></div>}/></div>
        <div className={styles.storyPanel} data-af-part="nabawi-story-panel"><p className={styles.kicker}>Our Journey</p><h3 className={styles.scriptTitle}>Love Story</h3><div className={styles.timeline}>{event.loveStoryItems.length ? event.loveStoryItems.map(item => <article key={item.id}><p className={styles.kicker}>{item.dateLabel}</p><h4>{item.title}</h4><p>{item.description}</p></article>) : <article><p>Dua perjalanan dipertemukan, lalu memilih melangkah bersama. Dengan doa dan restu keluarga, kami memulai babak baru dalam ikatan pernikahan.</p></article>}</div></div>
      </SectionShell>
      <SectionShell type="gift" part="nabawi-gold-gift-panel" className={`${styles.section} ${styles.giftSection}`}>
        <div className={styles.giftPanel}><NabawiFrame className={styles.frame}/><div className={styles.giftInner}><Gift size={34} strokeWidth={1.2}/><p className={styles.kicker}>A Token Of Love</p><h2 className={styles.scriptTitle}>Wedding Gift</h2><p className={styles.lede}>Doa restu dan kehadiran Anda adalah hadiah terindah. Jika berkenan berbagi tanda kasih, silakan gunakan pilihan berikut.</p><div className={styles.gifts}>{event.envelopeAccounts.map(account => <article className={styles.giftCard} key={account.id} data-af-part="gift-account"><div className={styles.giftHead}><span>{account.provider}</span><small>Nomor Rekening</small></div><strong>{account.accountNumber}</strong><p>a.n. {account.holder}</p><CopyValue value={account.accountNumber} label="Copy Nomor Rekening" className={styles.copyButton}/></article>)}</div>{model.options.giftAddress ? <article className={styles.addressCard} data-af-part="gift-address"><p className={styles.kicker}>Kirim Kado Fisik</p><p>{model.options.giftAddress}</p><CopyValue value={model.options.giftAddress} label="Copy Alamat" className={styles.outlineButton}/></article> : null}{!event.envelopeAccounts.length && !model.options.giftAddress && <p className={styles.lede}>Doa tulus Anda sudah menjadi hadiah yang sangat berarti bagi kami.</p>}</div></div>
      </SectionShell>
      <SectionShell type="finale" part="nabawi-garden-finale" className={`${styles.section} ${styles.finale}`}>
        <div className={styles.stack}><p className={styles.kicker}>Your Presence Means So Much</p><h2 className={styles.title}>Wishes &amp; RSVP</h2><NabawiDivider className={styles.divider}/></div>
        <div className={styles.rsvpPanel}><div className={styles.rsvpInner}><Rsvp {...props}/></div></div>
        <div className={styles.closing} data-af-part="closing"><NabawiDivider className={styles.divider}/><h3 className={styles.scriptTitle}>Terima Kasih</h3><p className={styles.lede}>{event.closingMessage || "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."}</p><p className={styles.kicker}>Kami Yang Berbahagia</p><Names model={model} className={styles.names}/><p>Beserta keluarga besar</p></div>
        <NabawiMeadow className={styles.meadow}/>
      </SectionShell>
    </>}
  </div>;
}
