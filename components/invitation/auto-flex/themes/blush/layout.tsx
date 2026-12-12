"use client";

import { CalendarDays, Gift, Heart, Instagram, MapPin } from 'lucide-react';
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { invitationTime } from '@/lib/invitation-text';
import { AR_RUM } from '../../engine';
import { Countdown } from '../../kit/countdown';
import { Gallery } from '../../kit/gallery';
import { EventMapLink, MapBlock } from '../../kit/map-block';
import { CopyValue } from '../../kit/copy-value';
import { Prayer } from '../../kit/content';
import { SectionShell } from '../../kit/section';
import { useReveal } from '../../kit/use-reveal';
import { useMotion } from '../../kit/motion';
import type { ThemeLayoutProps } from '../../kit/types';
import { blushOpeningSeconds } from './timing';
import { ReferenceAsset, ReferenceGarden, blushAssets } from './reference-assets';
import { OpeningCopy } from './reference-opening';
import { BlushCover } from './cover';
import { BlushWishes } from './wishes';
import styles from './reference.module.css';

function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref);
  return <div ref={ref} className={`${styles.reveal} ${className}`}>{children}</div>;
}

/** Utility line icon, not an illustration substitute. Reference has reels + small heart. */
function StreamingCamera() {
  return <svg width="80" height="72" viewBox="0 0 80 72" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <circle cx="27" cy="15" r="10"/><circle cx="49" cy="15" r="10"/><circle cx="27" cy="15" r="4"/><circle cx="49" cy="15" r="4"/>
    <rect x="14" y="27" width="45" height="30" rx="2"/><path d="m59 35 12-6v24l-12-6M25 57v10m24-10v10M22 67h30M14 35H7v13h7"/>
    <path d="M36 46s-9-5-9-10c0-5 7-6 9-1 3-5 10-4 10 1 0 5-10 10-10 10Z"/>
  </svg>;
}

function Media({ src, label, className = '', focus }: { src?: string | null; label: string; className?: string; focus?: string | null }) {
  return <div className={`${styles.media} ${className}`} data-media-slot={label} data-media-status={src ? 'project-media' : 'missing'}>
    {src ? <img src={src} alt={label} width={600} height={800} loading="lazy" decoding="async" style={{ objectPosition: focus || '50% 35%' }}/>
      : <span className={styles.mediaPlaceholder}>{label}<small>Foto belum ditambahkan</small></span>}
  </div>;
}

function BlushIntro({ props, opening }: { props: ThemeLayoutProps; opening: boolean }) {
  const { heroRef } = props;
  return <SectionShell type="intro" part="blush-garden-hero" sectionRef={heroRef} reveal={false} className={`${styles.hero} ${opening ? styles.heroEntering : ''}`}>
    <ReferenceGarden scene="S04"/><OpeningCopy props={props} hero/>
  </SectionShell>;
}

export function BlushLayout(props: ThemeLayoutProps) {
  const { event, model, recipient, date, heroRef, opened, opening } = props;
  const { speed } = useMotion();
  const people = [...model.people].sort((a, b) => Number(a.gender === 'pria') - Number(b.gender === 'pria'));
  useLayoutEffect(() => {
    if (opened && !opening && heroRef.current) {
      heroRef.current.tabIndex = -1;
      heroRef.current.focus({ preventScroll: true });
    }
  }, [opened, opening, heroRef]);
  const style = { '--opening-duration': `${blushOpeningSeconds(event.design.openingDuration, speed)}s` } as CSSProperties;
  return <div className={styles.theme} data-blush-version="reference-interactive-8" data-blush-opening={opening} data-artwork-status={blushAssets.status} style={style}>
    {process.env.NODE_ENV !== 'production' && blushAssets.assets.some(asset => asset.status !== 'accepted') && <p className={styles.provisional}>Pratinjau · ilustrasi pengganti, belum validasi visual final</p>}
    <BlushCover {...props}/>
    {opened && <>
      <BlushIntro props={props} opening={opening}/>

      <SectionShell type="quote" part="blush-reference-quote" reveal={false} className={`${styles.section} ${styles.quoteScene}`}>
        <Reveal className={`${styles.panel} ${styles.quotePanel}`}>
          <Media src={model.cover} label="Foto kedua mempelai" className={styles.quotePhoto} focus={event.coverFocus}/>
          <div className={styles.wreath}><ReferenceAsset id="quote-wreath"/><p className={styles.initials}>{people.map(person => Array.from(person.nickname)[0]).join(' ')}</p></div>
          <h2 className={styles.heading}>We Found Love</h2><blockquote>{event.quote || AR_RUM}</blockquote><p>- {event.quoteSource || 'QS. Ar-Rum : 21'} -</p>
        </Reveal>
      </SectionShell>

      <SectionShell type="couple" part="blush-reference-profiles" reveal={false} className={`${styles.section} ${styles.profiles}`}>
        <ReferenceAsset id="profile-paper"/>
        <Reveal className={styles.greeting}><span className={styles.rings} aria-hidden="true"><i/><i/></span><h2 className={styles.heading}>We Are<br/>Getting Married!</h2><p>Assalamualaikum<br/>Warahmatullahi Wabarakatuh.</p><p>{(event.coverNote || 'Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah semoga ridha-Mu tercurah mengiringi pernikahan kami.').replaceAll('{nama}', recipient)}</p></Reveal>
        {people.map((person, index) => <Reveal key={person.gender} className={styles.person}>
          {index > 0 && <div className={styles.profileDivider}><ReferenceAsset id="profile-divider"/></div>}
          <article data-af-part="blush-reference-profile" data-person={person.gender}>
            <div className={styles.portraitWrap}><Media src={model.withPhotos ? person.photo : null} label={`Potret ${person.nickname}`} className={styles.portrait}/><ReferenceAsset id={index === 0 ? 'profile-sprig-left' : 'profile-sprig-right'}/></div>
            <h3 className={styles.heading}>{person.nickname}</h3><strong>{person.name}</strong>{person.parents && <p>{person.parents}</p>}
            {person.instagram && <a href={person.instagram} className={styles.button} target="_blank" rel="noopener noreferrer"><Instagram size={14}/>Instagram {person.nickname}</a>}
          </article>
        </Reveal>)}
      </SectionShell>

      <SectionShell type="countdown" part="blush-reference-countdown" reveal={false} className={`${styles.section} ${styles.countdownScene}`}>
        <Reveal className={styles.countdownPanel}><ReferenceAsset id="countdown-panel"/><h2 className={styles.heading}>Save The Date</h2><Countdown date={event.eventDate} className={styles.countdown}/><a href={`/api/calendar/${event.slug}`} className={styles.calendar}><CalendarDays size={13}/>Add to Calendar</a></Reveal>
      </SectionShell>

      <SectionShell type="event" part="blush-stacked-ovals" reveal={false} className={`${styles.section} ${styles.events}`}>
        <Reveal className={styles.interlude}>
          <div className={styles.interludePhotos} data-af-part="blush-photo-crossfade"><Media src={model.cover} label="Foto pengantar acara"/>{model.gallery[0] && <Media src={model.gallery[0]} label="Foto pengantar kedua" className={styles.secondPose}/>}</div>
          <div className={styles.emptyWreath}><ReferenceAsset id="interlude-wreath"/></div><p>Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:</p>
        </Reveal>
        <div className={styles.eventCards} data-af-part="event-cards">{model.events.map(item => <Reveal key={item.title}>
          <article className={styles.eventOval} data-af-part="event-card" data-event-title={item.title}><ReferenceAsset id="event-oval"/><div className={styles.eventCopy}>
            <Heart className={styles.eventHeart} size={58} fill="currentColor" strokeWidth={0}/><h2 className={styles.heading}>{item.title}</h2><p>Insya Allah akan dilaksanakan pada:</p><strong>{date}</strong><p>{item.time ? invitationTime(item.time, event.timezone) : 'Waktu mengikuti konfirmasi keluarga'}</p><MapPin className={styles.pin} size={33} fill="currentColor"/><strong>{item.venue}</strong><p>{item.address}</p><EventMapLink event={event} item={item} className={styles.button}/>
          </div></article>
        </Reveal>)}</div>
        <details className={styles.mapDetails}><summary>Tampilkan peta lokasi</summary><MapBlock event={event}/></details>
      </SectionShell>

      <SectionShell type="livestream" part="blush-reference-utility" reveal={false} className={`${styles.section} ${styles.utility}`}>
        <ReferenceAsset id="utility-paper"/>
        <Reveal className={`${styles.panel} ${styles.stream}`}><StreamingCamera/><h2 className={styles.heading}>Live Streaming</h2><p>Temui kami secara virtual untuk menyaksikan acara pernikahan kami melalui tautan di bawah ini:</p>{event.liveStreamUrl ? <a className={styles.button} href={event.liveStreamUrl} target="_blank" rel="noopener noreferrer"><Instagram size={14}/>Saksikan siaran langsung</a> : <p>Tautan akan dibagikan oleh kedua mempelai.</p>}</Reveal>
        <Reveal className={`${styles.panel} ${styles.prayer}`}><Prayer/></Reveal>
      </SectionShell>

      <SectionShell type="gallery" part="blush-reference-gallery-story" reveal={false} className={styles.galleryScene}>
        <Reveal className={styles.galleryHeading}><h2 className={styles.heading}>Our Gallery</h2></Reveal>
        <Gallery images={model.gallery.slice(0, 8)} className={styles.gallery} minimumSlots={8} placeholder={index => <Media key={index} label={`Galeri ${index + 1}`}/>} empty={<div className={styles.gallery}>{Array.from({ length: 8 }, (_, index) => <Media key={index} label={`Galeri ${index + 1}`}/>)}</div>}/>
        {model.gallery.length > 8 && <details className={styles.morePhotos}><summary>Lihat foto lainnya ({model.gallery.length - 8})</summary><Gallery images={model.gallery.slice(8)} className={styles.gallery}/></details>}
        <div className={styles.storyGround} data-af-part="blush-vine-story"><Reveal className={`${styles.panel} ${styles.story}`}><ReferenceAsset id="story-paper"/><div className={styles.storyPhotoWrap}><Media src={model.cover} label="Foto cerita cinta" className={styles.storyPhoto}/><ReferenceAsset id="story-sprigs"/></div><h2 className={styles.heading}>Love Story</h2>
          {event.loveStoryItems.length ? event.loveStoryItems.map(item => <Reveal key={item.id} className={styles.storyItem}><h3>{item.title}</h3>{item.dateLabel && <small>{item.dateLabel}</small>}<p>{item.description}</p></Reveal>) : <p className={styles.storyText}>{event.loveStory || 'Cerita perjalanan kami akan dibagikan oleh kedua mempelai.'}</p>}
        </Reveal></div>
      </SectionShell>

      <SectionShell type="gift" part="blush-reference-gift" reveal={false} className={`${styles.section} ${styles.giftScene}`}>
        <Reveal className={`${styles.panel} ${styles.gift}`}><ReferenceAsset id="gift-panel"/><Gift size={62} fill="currentColor"/><h2 className={styles.heading}>Wedding Gift</h2><p>Doa restu dan kehadiran Anda sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih, kami akan senang hati menerimanya untuk melengkapi kebahagiaan kami.</p>
          <details className={styles.giftDetails} data-af-part="gift-expansion"><summary className={styles.button}><span className={styles.showGift}>Lihat Rekening</span><span className={styles.hideGift}>Tutup</span></summary><div className={styles.giftContents}>
            {event.envelopeAccounts.map(account => <div key={account.id} className={styles.account} data-af-part="gift-account"><p className={styles.bankName}>{account.provider}</p><p>No. Rekening</p><strong>{account.accountNumber}</strong><p>a.n. {account.holder}</p><CopyValue value={account.accountNumber} label="Copy Nomor Rekening" className={styles.button}/></div>)}
            {model.options.giftAddress && <div className={styles.shipping}><Gift size={30}/><strong>Kirim Kado:</strong><p>{model.options.giftAddress}</p><CopyValue value={model.options.giftAddress} label="Copy Alamat" className={styles.button}/></div>}
            {!event.envelopeAccounts.length && !model.options.giftAddress && <p>Doa tulus Anda sudah menjadi hadiah yang sangat berarti bagi kami.</p>}
          </div></details>
        </Reveal><h3 className={`${styles.heading} ${styles.thanks}`}>Terima Kasih</h3>
      </SectionShell>

      <SectionShell type="finale" part="blush-reference-wishes-closing" reveal={false} className={styles.finale}>
        <BlushWishes {...props}/>
        <Reveal className={styles.closing}><ReferenceAsset id="closing-art"/><Media src={model.cover} label="Foto penutup" className={styles.closingPhoto}/><p>{event.closingMessage || 'Merupakan suatu kebahagiaan dan kehormatan bagi kami, apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami. Atas kehadiran serta doa restu, kami ucapkan terima kasih.'}</p><strong>Kami Yang Berbahagia,</strong><h2 className={styles.signature} style={{ '--signature-scale': Math.max(.45, Math.min(1, 17 / people.map(person => person.nickname).join(' & ').length)) } as CSSProperties}>{people.map(person => person.nickname).join(' & ')}</h2></Reveal>
        <footer className={styles.footer}><p>Digital Invitation</p><p>Javiera Wedding</p>{event.musicTitle && <p>Music: {event.musicTitle}</p>}<small>Ilustrasi pengganti berlisensi · validasi artwork final masih tertunda.</small></footer>
      </SectionShell>
    </>}
  </div>;
}
