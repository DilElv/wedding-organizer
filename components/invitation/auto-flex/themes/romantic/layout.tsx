"use client";

import { ArrowDown, CalendarDays, Camera, Mail } from "lucide-react";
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
import { RomanticBotanical, RomanticDivider, RomanticEmpty, RomanticMark, RomanticMirrorScene, RomanticRings } from "./scene";
import styles from "./theme.module.css";

export function RomanticLayout(props: ThemeLayoutProps) {
  const { event, model, recipient, date, opened, opening, onOpen, heroRef } = props;
  const gate = useParallax(18);
  const strip = model.withPhotos ? [model.cover, ...model.gallery].filter((src): src is string => Boolean(src)).slice(0, 4) : [];
  return <div className={styles.theme} data-photo={model.withPhotos ? "with" : "without"}>
    <SectionShell type="cover" part="romantic-mirror-cover" className={`${styles.section} ${styles.cover}`} reveal={false} opening={opening}>
      <div ref={gate} className={styles.parallaxGate} data-af-part="parallax-gate">
        {model.withPhotos && model.cover ? <img src={model.cover} alt={`${model.people[0].nickname} & ${model.people[1].nickname}`} width={720} height={1080} decoding="async" className={styles.coverArt} style={{ objectPosition: event.coverFocus || "50% 35%" }}/> : <RomanticMirrorScene className={styles.coverArt}/>}
      </div>
      <div className={styles.coverScrim} aria-hidden="true"/>
      <div className={styles.coverInner} data-af-part="cover-copy">
        <p className={styles.coverKicker}>The Wedding Of</p>
        <Names model={model} heading className={styles.coverNames}/>
        <p className={styles.coverDate}>{date}</p>
        <div data-af-part="guest-card" className={styles.coverGuest} style={{ color: readableInk(event.design.palette.ink, event.design.palette.surface) }}><p>Kepada Yth.<br/>Bapak/Ibu/Saudara/i</p><strong>{recipient}</strong></div>
        <button type="button" className={styles.button} onClick={onOpen} disabled={opening} aria-busy={opening}><Mail size={16}/>{opening ? "Membuka undangan…" : opened ? "Lihat Undangan" : "Buka Undangan"}</button>
      </div>
    </SectionShell>
    {opened && <>
      <SectionShell type="intro" part="romantic-editorial-intro" className={`${styles.section} ${styles.intro}`} sectionRef={heroRef} reveal={false}>
        <div className={styles.introHead}><p className={styles.kicker}>The Beginning</p><h2 className={styles.introTitle}>We Are<em>Getting Married</em></h2><RomanticDivider className={styles.divider}/></div>
        <div className={styles.strip} data-af-part="romantic-photo-strip">{strip.length ? strip.map((src, index) => <figure key={`${src}-${index}`} className={styles.stripItem}><img src={src} alt={`Momen ${index + 1}`} width={240} height={240} loading="lazy" decoding="async"/></figure>) : ["rings", "arch", "leaf", "diamond"].map(kind => <span key={kind} className={styles.stripMotif} aria-hidden="true"><RomanticMark kind={kind as "rings" | "arch" | "leaf" | "diamond"} className={styles.stripMark}/></span>)}</div>
        <p className={styles.introBody}>Segala puji bagi Allah SWT yang telah menjadikan hamba-Nya hidup berpasangan. Dengan memohon ridho, rahmat, dan berkah Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i dalam acara pernikahan yang kami selenggarakan.</p>
        <a href="#af-quote" className={styles.scroll}><ArrowDown size={15}/>Gulir untuk cerita kami</a>
      </SectionShell>
      <SectionShell type="quote" part="romantic-line-quote" className={`${styles.section} ${styles.quoteSection}`}>
        <div className={styles.quoteWrap}><span className={styles.quoteMark} aria-hidden="true">“</span><blockquote className={styles.quoteText}>{event.quote || AR_RUM}</blockquote><p className={styles.kicker}>{event.quoteSource || "QS. Ar-Rum: 21"}</p><RomanticDivider className={styles.divider}/><Monogram model={model} className={styles.monogram}/></div>
      </SectionShell>
      <SectionShell type="couple" part="romantic-alternating-capsules" className={`${styles.section} ${styles.couple}`}>
        <div className={styles.coupleHead}><p className={styles.kicker}>Bismillahirrahmanirrahim</p><h2 className={styles.title}>The Bride <em>&amp;</em> Groom</h2><p className={styles.lede}>{(event.coverNote || "Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami.").replaceAll("{nama}", recipient)}</p></div>
        <div className={styles.people}>{model.people.map((person, index) => <Reveal key={person.gender} className={styles.personReveal}>
          <div className={styles.personRow} data-side={index === 0 ? "right" : "left"} data-af-part="romantic-capsule-profile">
            <div className={styles.capsule}>{model.withPhotos && person.photo ? <img src={person.photo} alt={person.name} width={480} height={720} loading="lazy" decoding="async"/> : <div className={styles.capsuleFallback} role="img" aria-label={`Monogram ${person.nickname}`}><RomanticBotanical className={styles.capsuleArt}/><span>{model.initials[index]}</span></div>}</div>
            <PersonCopy person={person} index={index} className={styles.bio} buttonClassName={styles.outlineButton}/>
          </div>
          {index === 0 && <Divider className={styles.ampersand}><span aria-hidden="true">&amp;</span></Divider>}
        </Reveal>)}</div>
        <RomanticDivider className={styles.divider}/>
      </SectionShell>
      <SectionShell type="countdown" part="romantic-night-countdown" className={`${styles.section} ${styles.night}`}>
        <div className={styles.nightCard}><p className={styles.kicker}>Save The Date</p><h2 className={styles.title}>Counting <em>Down</em></h2><p className={styles.nightDate}>{date}</p><Countdown date={event.eventDate} className={styles.countdown}/><a className={styles.ghostButton} href={`/api/calendar/${event.slug}`}><CalendarDays size={15}/>Simpan ke Kalender</a></div>
      </SectionShell>
      <SectionShell type="event" part="romantic-blue-event" className={`${styles.section} ${styles.event}`}>
        <div className={styles.head}><RomanticRings className={styles.rings}/><p className={styles.kicker}>The Celebration</p><h2 className={styles.title}>Wedding <em>Event</em></h2></div>
        <div className={styles.eventCards} data-af-part="event-cards">{model.events.map((item, index) => <article className={styles.eventCard} key={item.title} data-af-part="event-card"><div className={styles.eventTop}><span>0{index + 1}</span><span>{index === 0 ? "Holy Matrimony" : "Reception"}</span></div><h3>{item.title}</h3><p>{date}</p><strong>{item.time ? invitationTime(item.time, event.timezone) : "Waktu mengikuti konfirmasi keluarga"}</strong><span className={styles.hairline} aria-hidden="true"/><strong>{item.venue}</strong><p>{item.address}</p><EventMapLink event={event} item={item} className={styles.outlineButton}/></article>)}</div>
        <MapBlock event={event} className={styles.map}/>
      </SectionShell>
      <SectionShell type="livestream" part="romantic-blue-stream" className={`${styles.section} ${styles.split}`}>
        <div className={styles.streamBand} data-af-part="romantic-stream"><span className={styles.streamIcon}><Camera size={30} strokeWidth={1.2}/></span><p className={styles.kicker}>Join Us Online</p><h2 className={styles.title}>Live <em>Streaming</em></h2><p className={styles.streamCopy}>Bagi keluarga dan sahabat yang berhalangan hadir, saksikan momen bahagia kami secara langsung dari mana saja.</p>{event.liveStreamUrl ? <a href={event.liveStreamUrl} className={styles.streamButton} target="_blank" rel="noopener noreferrer"><Camera size={15}/>Join Streaming</a> : <p className={styles.streamNote}>Tautan siaran akan dibagikan oleh kedua mempelai.</p>}</div>
        <div className={styles.prayerBand}><Prayer className={styles.prayer}/></div>
      </SectionShell>
      <SectionShell type="gallery" part="romantic-editorial-gallery" className={`${styles.section} ${styles.gallerySection}`}>
        <div className={styles.galleryHead}><p className={styles.kicker}>Moments · 01</p><h2 className={styles.title}>Our <em>Gallery</em></h2><RomanticDivider className={styles.divider}/></div>
        <Gallery images={model.gallery} className={styles.gallery} empty={<div className={styles.emptyGallery}><RomanticEmpty className={styles.emptyArt}/><p>Kenangan terindah kami tumbuh dalam setiap langkah yang dilalui bersama.</p></div>}/>
        <div className={styles.story} data-af-part="romantic-editorial-story"><div className={styles.storyHead}><p className={styles.kicker}>Our Journey</p><h3 className={styles.storyTitle}>Love <em>Story</em></h3></div><div className={styles.timeline}>{event.loveStoryItems.length ? event.loveStoryItems.map((item, index) => <article key={item.id}><span className={styles.timelineMark} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><div><p className={styles.kicker}>{item.dateLabel}</p><h4>{item.title}</h4><p>{item.description}</p></div></article>) : <article><span className={styles.timelineMark} aria-hidden="true">01</span><div><p>Dua perjalanan dipertemukan, lalu memilih melangkah bersama. Dengan doa dan restu keluarga, kami memulai babak baru dalam ikatan pernikahan.</p></div></article>}</div><RomanticDivider className={styles.divider}/></div>
      </SectionShell>
      <SectionShell type="gift" part="romantic-gift-cards" className={`${styles.section} ${styles.gift}`}>
        <div className={styles.head}><p className={styles.kicker}>A Token Of Love</p><h2 className={styles.title}>Wedding <em>Gift</em></h2><p className={styles.lede}>Doa restu dan kehadiran Anda adalah hadiah terindah. Jika berkenan berbagi tanda kasih, silakan gunakan pilihan berikut.</p></div>
        <div className={styles.gifts}>{event.envelopeAccounts.map(account => <article className={styles.giftCard} key={account.id} data-af-part="gift-account"><div className={styles.giftLabel}><span>{account.provider}</span><small>Nomor Rekening</small></div><strong>{account.accountNumber}</strong><div className={styles.giftFooter}><span>a.n. {account.holder}</span><CopyValue value={account.accountNumber} label="Salin" className={styles.copyButton}/></div></article>)}</div>
        {model.options.giftAddress && <article className={styles.addressCard} data-af-part="gift-address"><p className={styles.kicker}>Kirim Kado Fisik</p><p>{model.options.giftAddress}</p><CopyValue value={model.options.giftAddress} label="Salin Alamat" className={styles.copyButton}/></article>}
        {!event.envelopeAccounts.length && !model.options.giftAddress && <p className={styles.lede}>Doa tulus Anda sudah menjadi hadiah yang sangat berarti bagi kami.</p>}
      </SectionShell>
      <SectionShell type="finale" part="romantic-lavender-finale" className={`${styles.section} ${styles.finale}`}>
        <div className={styles.finaleHead}><p className={styles.kicker}>With Love</p><h2 className={styles.title}>Wishes <em>&amp;</em> RSVP</h2><RomanticDivider className={styles.divider}/></div>
        <div className={styles.rsvpCard}><Rsvp {...props}/></div>
        <div className={styles.closing} data-af-part="closing"><p className={styles.kicker}>Kami Yang Berbahagia</p><h3 className={styles.thankYou}>Terima Kasih</h3><p className={styles.lede}>{event.closingMessage || "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."}</p><Names model={model} className={styles.names}/><p>Beserta keluarga besar</p><RomanticDivider className={styles.divider}/><Particles kind="dust" count={12}/></div>
      </SectionShell>
    </>}
  </div>;
}
