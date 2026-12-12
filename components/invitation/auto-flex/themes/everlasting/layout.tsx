"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, Camera, ChevronDown, Gift, Heart, Home, Instagram, MapPin, Navigation } from "lucide-react";
import { invitationTime } from "@/lib/invitation-text";
import { mapsOpenUrl } from "@/lib/maps";
import { RsvpPanel } from "../../../rsvp-panel";
import { WishesPanel } from "../../../wishes-panel";
import { AR_RUM } from "../../engine";
import { CopyValue } from "../../kit/copy-value";
import { EventMapLink, MapBlock } from "../../kit/map-block";
import { Particles } from "../../kit/particles";
import { SectionShell } from "../../kit/section";
import { useParallax } from "../../kit/use-parallax";
import type { ThemeLayoutProps } from "../../kit/types";
import { EV } from "./assets";
import { Art, Chapter, Deco, Heading, Petals, Rise, RoyalCountdown, RoyalGallery } from "./parts";
import styles from "./theme.module.css";

const DEFAULT_LETTER = "Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk menjadi bagian dari hari yang telah lama kami nantikan.\n\nKehadiran dan doa restu Anda akan menjadi hadiah terindah yang kami simpan sepanjang perjalanan kami.";

/** The Everlasting — Victorian Royal Garden. Empat belas chapter; sepuluh di antaranya bagian semantik Auto-Flex. */
export function EverlastingLayout(props: ThemeLayoutProps) {
  const { event, model, recipient, date, opened, opening, onOpen, heroRef, preview, guest, guestName } = props;
  const [groom, bride] = model.people;
  const heroBg = useParallax(12);
  const heroFrame = useParallax(20);
  const heroFlora = useParallax(30);
  const venueFlora = useParallax(12);
  const closingBg = useParallax(10);
  const closingFlora = useParallax(6);
  const heading = useRef<HTMLHeadingElement>(null);
  const wasOpened = useRef(opened);
  const [giftOpen, setGiftOpen] = useState(false);
  // Tirai pembuka: menutup selama animasi buka, lalu tersibak setelah hero siap di belakangnya.
  const [curtain, setCurtain] = useState<"off" | "closing" | "parting">("off");
  if (opening && curtain === "off") setCurtain("closing");
  if (!opening && opened && curtain === "closing") setCurtain("parting");
  useEffect(() => {
    if (curtain !== "parting") return;
    const end = setTimeout(() => setCurtain("off"), 1700);
    return () => clearTimeout(end);
  }, [curtain]);

  // Setelah surat dibuka, fokus pindah ke hero tanpa scroll kedua.
  useEffect(() => {
    if (opened && !wasOpened.current) heading.current?.focus({ preventScroll: true });
    wasOpened.current = opened;
  }, [opened]);

  const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", timeZone: event.timezone }).format(new Date(event.eventDate));
  const weekday = new Intl.DateTimeFormat("id-ID", { weekday: "long", timeZone: event.timezone }).format(new Date(event.eventDate));
  const monthYear = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: event.timezone }).format(new Date(event.eventDate));
  const year = new Intl.DateTimeFormat("id-ID", { year: "numeric", timeZone: event.timezone }).format(new Date(event.eventDate));
  const quote = event.quote || AR_RUM;
  const quoteSource = event.quote && event.quote !== AR_RUM ? event.quoteSource : event.quoteSource || "QS. Ar-Rum: 21";
  const greeting = model.options.greeting === "-" ? "" : model.options.greeting || "Bismillahirrahmanirrahim";
  const introText = model.options.introText === "-" ? "" : model.options.introText || "Dengan memohon rahmat dan ridha Allah SWT, kami mempersatukan dua hati dalam ikatan suci pernikahan.";
  const sentences = quote.match(/[^.!?]+[.!?]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [quote];
  const letter = (event.coverNote || DEFAULT_LETTER).replaceAll("{nama}", recipient).split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  // Kartu acara tanpa jam disembunyikan, kecuali keduanya kosong.
  const timed = model.events.filter((item) => item.time?.trim());
  const events = timed.length ? timed : model.events;
  const directions = mapsOpenUrl({ link: event.mapsUrl, address: `${event.venue}, ${event.address}` });
  const hasGift = event.envelopeAccounts.length > 0 || Boolean(model.options.giftAddress);
  const monogram = <span className={styles.monogramText}>{model.initials[0]}<i>&amp;</i>{model.initials[1]}</span>;
  const portrait = (person: typeof groom, index: number) => (
    <div className={styles.ovalPortrait}>
      <div className={styles.ovalWindow}>
        {model.withPhotos && person.photo
          ? <img src={person.photo} alt={person.name} width={480} height={640} loading="lazy" decoding="async"/>
          : <span className={styles.ovalFallback} role="img" aria-label={`Inisial ${person.nickname}`}>{model.initials[index]}</span>}
      </div>
      <Art asset={EV.frameGoldOval} className={styles.ovalFrame}/>
      <Art asset={EV.floralPeonyHydrangea} className={`${styles.ovalFlower} ${styles.sway}`}/>
    </div>
  );

  return <div className={styles.theme} data-photo={model.withPhotos ? "with" : "without"}>
    {/* CHAPTER 01 — THE ROYAL LETTER */}
    <SectionShell type="cover" part="everlasting-royal-letter" className={styles.cover} reveal={false} opening={opening}>
      <Art asset={EV.cornerLeft} eager className={`${styles.corner} ${styles.cornerTL}`}/>
      <Art asset={EV.cornerRight} eager className={`${styles.corner} ${styles.cornerTR}`}/>
      <Art asset={EV.cornerLeft} eager className={`${styles.corner} ${styles.cornerBL}`}/>
      <Art asset={EV.cornerRight} eager className={`${styles.corner} ${styles.cornerBR}`}/>
      <Petals count={8}/>
      <div className={styles.coverInner}>
        <Art asset={EV.crown} eager className={`${styles.coverCrown} ${styles.shimmer}`}/>
        <p className={`${styles.kicker} ${styles.coverKicker}`}>The Wedding Of</p>
        <h1 className={styles.coverNames} data-af-part="names"><span>{groom.nickname}</span><em>&amp;</em><span>{bride.nickname}</span></h1>
        <div className={styles.envelope} data-af-part="everlasting-envelope">
          <Art asset={EV.envelopeCover} eager className={styles.envelopeArt}/>
          <span className={styles.envelopeCard} aria-hidden="true">{monogram}</span>
          <Art asset={EV.waxSeal} eager className={styles.seal}/>
          <Art asset={EV.floralCallaRose} eager className={styles.envelopeFlower}/>
        </div>
        <div className={styles.guest} data-af-part="guest-card"><p>Kepada Yth.<br/>Bapak/Ibu/Saudara/i</p><strong>{recipient}</strong></div>
        <button type="button" className={styles.openButton} onClick={onOpen} disabled={opening} aria-busy={opening}>
          {opening ? "Membuka undangan…" : opened ? "Lanjutkan Membaca" : "Open Invitation"}
        </button>
      </div>
    </SectionShell>

    {curtain !== "off" && <div className={styles.stage} data-stage={curtain} aria-hidden="true">
      <div className={`${styles.drape} ${styles.drapeLeft}`}><Art asset={EV.tassel} eager className={styles.drapeTassel}/></div>
      <div className={`${styles.drape} ${styles.drapeRight}`}><Art asset={EV.tassel} eager className={styles.drapeTassel}/></div>
      <Art asset={EV.curtainLeft} eager className={`${styles.valance} ${styles.valanceLeft}`}/>
      <Art asset={EV.curtainRight} eager className={`${styles.valance} ${styles.valanceRight}`}/>
      <div className={styles.stageCrest}><Art asset={EV.crown} eager className={styles.stageCrown}/>{monogram}</div>
    </div>}

    {opened && <>
      {/* CHAPTER 02 — BEHIND THE VELVET CURTAIN */}
      <SectionShell type="intro" part="everlasting-velvet-hero" className={styles.hero} sectionRef={heroRef} reveal={false}>
        <div ref={heroBg} className={`${styles.layer} ${styles.heroBg}`} aria-hidden="true"/>
        <Deco asset={EV.chandelier} motion="swing" style={{ top: 0, left: "50%", translate: "-50% 0", width: "min(26cqi, 7rem)", zIndex: 3 }}/>
        <Petals count={10} className={styles.petalsFront}/>
        <Art asset={EV.curtainLeft} eager className={`${styles.curtain} ${styles.curtainLeft}`}/>
        <Art asset={EV.curtainRight} eager className={`${styles.curtain} ${styles.curtainRight}`}/>
        <p className={`${styles.kicker} ${styles.heroKicker}`}>Wedding Invitation</p>
        <h2 ref={heading} tabIndex={-1} className={styles.heroTitle}>Behind the <em>Velvet Curtain</em></h2>
        <div ref={heroFrame} className={styles.heroFrameWrap}>
          <div className={styles.rococo}>
            <div className={styles.rococoWindow}>
              {model.withPhotos && model.cover
                ? <img src={model.cover} alt={`${groom.nickname} & ${bride.nickname}`} width={720} height={960} fetchPriority="high" decoding="async" style={{ objectPosition: event.coverFocus || "50% 35%" }}/>
                : <span className={styles.rococoFallback} role="img" aria-label={`Monogram ${groom.nickname} dan ${bride.nickname}`}>{monogram}</span>}
            </div>
            <Art asset={EV.frameRococo} eager className={styles.rococoFrame}/>
          </div>
          <div ref={heroFlora} className={styles.heroFlora} aria-hidden="true">
            <Art asset={EV.bouquetRose} eager className={styles.heroRose}/>
            <Art asset={EV.floralUrn} eager className={styles.heroUrn}/>
          </div>
        </div>
        <div className={styles.heroNames} data-af-part="names"><span>{groom.nickname}</span><em>&amp;</em><span>{bride.nickname}</span></div>
        <p className={styles.heroDate}>{date}</p>
        <Art asset={EV.flourish1} className={styles.flourish}/>
        <a href="#ev-storybook" className={styles.scrollCue}><ChevronDown size={16} aria-hidden="true"/>Gulir perlahan</a>
      </SectionShell>

      {/* CHAPTER 03 — THE STORYBOOK */}
      <SectionShell type="quote" part="everlasting-storybook" className={`${styles.chapter} ${styles.paper}`}>
        <span id="ev-storybook" className={styles.anchor}/>
        <Deco asset={EV.sprayCorner} motion="sway" style={{ top: "1rem", left: "-1rem", width: "min(30cqi, 8rem)" }}/>
        <Deco asset={EV.vineRose} motion="swing" flip style={{ top: "38%", right: "-.6rem", width: "min(15cqi, 4rem)" }}/>
        <Art asset={EV.divider} className={styles.divider}/>
        <Heading kicker="Chapter Three" title="A Love Written" script="in Time"/>
        <Rise className={styles.storybook}>
          <Art asset={EV.storybookPedestal} className={styles.storybookArt}/>
          <span className={styles.bookLeft} aria-hidden="true">{monogram}</span>
          <span className={styles.bookRight} aria-hidden="true">Est.<b>{year}</b></span>
          <Art asset={EV.bouquetCalla} className={`${styles.storyCalla} ${styles.sway}`}/>
        </Rise>
        <blockquote className={styles.quote}>{sentences.map((sentence, i) => <Rise as="span" key={i} d={120 + i * 110} className={styles.quoteLine}>{sentence} </Rise>)}</blockquote>
        {quoteSource && <Rise as="p" d={200} className={styles.quoteSource}>{quoteSource}</Rise>}
        <Rise d={260} className={styles.banner}>
          <Art asset={EV.nameBanner} className={styles.bannerArt}/>
          <span className={styles.bannerNames}>{groom.nickname} <i>&amp;</i> {bride.nickname}</span>
          <span className={styles.bannerMedal} aria-hidden="true">{model.initials[0]}{model.initials[1]}</span>
        </Rise>
      </SectionShell>

      {/* CHAPTER 04 — TWO SOULS, ONE DESTINY */}
      <SectionShell type="couple" part="everlasting-two-souls" className={`${styles.chapter} ${styles.damask} ${styles.garlanded}`}>
        <Deco asset={EV.garlandOrchid} motion="swing" style={{ top: ".3rem", left: "50%", translate: "-50% 0", width: "min(40cqi, 11rem)" }}/>
        <Deco asset={EV.vineBlush} motion="swing" style={{ top: "52%", left: "-.5rem", width: "min(14cqi, 3.8rem)" }}/>
        <Deco asset={EV.vineRose} motion="swing" flip style={{ top: "78%", right: "-.5rem", width: "min(14cqi, 3.8rem)" }}/>
        <Heading kicker="Chapter Four" title="Two Souls," script="One Destiny"/>
        {greeting && <Rise as="p" d={80} className={styles.greeting}>{greeting}</Rise>}
        {introText && <Rise as="p" d={120} className={styles.lede}>{introText}</Rise>}
        <div className={styles.people}>
          {[{ person: bride, index: 1, side: "left" }, { person: groom, index: 0, side: "right" }].map(({ person, index, side }, order) => <div key={person.gender}>
            <article className={styles.person} data-side={side} data-af-part="everlasting-portrait">
              <div className={styles.personArt}>{portrait(person, index)}</div>
              <div className={styles.personCopy}>
                <Rise as="p" className={styles.kicker}>{index === 1 ? "The Bride" : "The Groom"}</Rise>
                <Rise as="h3" d={90} className={styles.personNick}>{person.nickname}</Rise>
                <Rise as="p" d={180} className={styles.personName}>{person.name}</Rise>
                {person.parents && <Rise as="p" d={270} className={styles.personParents}>{person.parents}</Rise>}
                {person.instagram && <Rise d={360}><a href={person.instagram} className={styles.ghostButton} target="_blank" rel="noopener noreferrer"><Instagram size={15} aria-hidden="true"/>Instagram</a></Rise>}
              </div>
            </article>
            {order === 0 && <div className={styles.ampersand} aria-hidden="true"><span>&amp;</span></div>}
          </div>)}
        </div>
      </SectionShell>

      {/* CHAPTER 05 — SAVE OUR DATE */}
      <SectionShell type="countdown" part="everlasting-save-our-date" className={`${styles.chapter} ${styles.burgundy}`}>
        <Art asset={EV.flourish2} className={`${styles.flourish} ${styles.flourishLight}`}/>
        <Deco asset={EV.pocketWatch} motion="tilt" style={{ top: "9.5rem", left: ".6rem", width: "min(20cqi, 5rem)" }}/>
        <Deco asset={EV.hourglass} motion="float" style={{ top: "9.2rem", right: ".9rem", width: "min(14cqi, 3.6rem)" }}/>
        <Rise><Art asset={EV.iconCalendar} className={styles.icon}/></Rise>
        <Heading kicker="Chapter Five" title="Save" script="Our Date" light/>
        <Rise d={160} className={styles.bigDate}><span>{weekday}</span><b>{day}</b><span>{monthYear}</span></Rise>
        <Rise as="p" d={220} className={styles.dateNames}>{groom.nickname} &amp; {bride.nickname}</Rise>
        <RoyalCountdown date={event.eventDate}/>
        <Rise d={360}><a className={styles.lightButton} href={`/api/calendar/${event.slug}`}><CalendarDays size={15} aria-hidden="true"/>Simpan ke Kalender</a></Rise>
      </SectionShell>

      {/* CHAPTER 06 — THE PALACE CEREMONY */}
      <SectionShell type="event" part="everlasting-palace-ceremony" className={`${styles.chapter} ${styles.paper}`}>
        <Deco asset={EV.sconce} motion="glow" style={{ top: "1.6rem", left: ".5rem", width: "min(14cqi, 3.7rem)" }}/>
        <Deco asset={EV.sconce} motion="glow" style={{ top: "1.6rem", right: ".5rem", width: "min(14cqi, 3.7rem)" }}/>
        <div className={styles.palaceStage}>
          <Art asset={EV.floralPeony} className={`${styles.palaceFlower} ${styles.palaceFlowerLeft}`}/>
          <Art asset={EV.palaceArch} className={styles.palaceArt}/>
          <Art asset={EV.floralPeony} className={`${styles.palaceFlower} ${styles.palaceFlowerRight}`}/>
        </div>
        <Heading kicker="Chapter Six" title="The Wedding" script="Ceremony"/>
        <div className={styles.eventList} data-af-part="event-cards">
          {events.map((item, index) => <Rise key={item.title} d={index * 140} className={styles.eventPanel}>
            <article data-af-part="event-card">
              <Art asset={EV.iconRings} className={styles.eventIcon}/>
              <h3 className={styles.eventTitle}>{item.title}</h3>
              <p className={styles.eventDate}>{date}</p>
              {item.time && <p className={styles.eventLine}><Art asset={EV.iconClock} className={styles.lineIcon}/>{invitationTime(item.time, event.timezone)}</p>}
              <p className={styles.eventLine}><Art asset={EV.iconLocation} className={styles.lineIcon}/><span><strong>{item.venue}</strong><br/>{item.address}</span></p>
              <EventMapLink event={event} item={item} className={styles.ghostButton}/>
            </article>
          </Rise>)}
        </div>
      </SectionShell>

      {/* CHAPTER 07 — JOURNEY TO OUR VENUE */}
      <Chapter id="ev-venue" part="everlasting-venue-journey" className={styles.venue}>
        <Deco asset={EV.lantern} motion="swing" style={{ top: 0, left: "1rem", width: "min(12cqi, 3.2rem)" }}/>
        <Deco asset={EV.lantern} motion="swing" style={{ top: 0, right: "1rem", width: "min(12cqi, 3.2rem)", animationDelay: "-2.4s" }}/>
        <Heading kicker="Chapter Seven" title="Journey to" script="Our Venue"/>
        <Rise d={120} className={styles.venueArch}>
          <div className={styles.venueWindow}><Art asset={EV.vignetteBalcony} className={styles.venueScene}/></div>
          <div ref={venueFlora} className={styles.venueFlora} aria-hidden="true"><Art asset={EV.floralRosesCluster} className={styles.venueRoses}/></div>
        </Rise>
        <Art asset={EV.divider} className={styles.divider}/>
        <Rise d={200} className={styles.mapWrap}><MapBlock event={event} className={styles.map}/></Rise>
        {directions && <Rise d={260}><a href={directions} className={styles.primaryButton} target="_blank" rel="noopener noreferrer"><Navigation size={15} aria-hidden="true"/>Buka Google Maps</a></Rise>}
      </Chapter>

      {event.liveStreamUrl && <SectionShell type="livestream" part="everlasting-live-stream" className={`${styles.chapter} ${styles.damask}`}>
        <Heading kicker="From Afar" title="Witness" script="With Us"/>
        <Rise as="p" d={120} className={styles.lede}>Bagi keluarga dan sahabat yang berhalangan hadir, saksikan momen sakral kami secara langsung.</Rise>
        <Rise d={200}><a href={event.liveStreamUrl} className={styles.primaryButton} target="_blank" rel="noopener noreferrer"><Camera size={15} aria-hidden="true"/>Tonton Siaran Langsung</a></Rise>
      </SectionShell>}

      {/* CHAPTER 08 — OUR LOVE STORY */}
      {event.loveStoryItems.length > 0 && <Chapter id="ev-story" part="everlasting-love-story" className={styles.paper}>
        <Deco asset={EV.vineBlush} motion="swing" flip style={{ top: "1.2rem", right: ".4rem", width: "min(14cqi, 3.8rem)" }}/>
        <Deco asset={EV.birdcage} motion="sway" style={{ bottom: "2rem", right: ".6rem", width: "min(22cqi, 5.6rem)" }}/>
        <Heading kicker="Chapter Eight" title="Our Love" script="Story"/>
        <ol className={styles.timeline}>
          {event.loveStoryItems.map((item, index) => <li key={item.id} className={styles.milestone}>
            <Rise d={index * 100} className={styles.milestoneCard} >
              <span className={styles.milestoneDot} aria-hidden="true"/>
              {item.dateLabel && <p className={styles.kicker}>{item.dateLabel}</p>}
              <h3 className={styles.milestoneTitle}>{item.title}</h3>
              <p className={styles.milestoneText}>{item.description}</p>
            </Rise>
          </li>)}
        </ol>
        <Art asset={EV.envelopeLace} className={styles.storySeal}/>
      </Chapter>}

      {/* CHAPTER 09 — THE ROYAL MEMORIES */}
      {model.gallery.length > 0 && <SectionShell type="gallery" part="everlasting-royal-memories" className={`${styles.chapter} ${styles.damask} ${styles.garlanded}`}>
        <Deco asset={EV.garlandSwag} motion="swing" style={{ top: ".3rem", left: "50%", translate: "-50% 0", width: "min(40cqi, 11rem)" }}/>
        <Deco asset={EV.laceFan} motion="float" style={{ bottom: "1.2rem", left: ".6rem", width: "min(20cqi, 5rem)" }}/>
        <Heading kicker="Chapter Nine" title="The Royal" script="Memories"/>
        <RoyalGallery images={model.gallery}/>
      </SectionShell>}

      {/* CHAPTER 10 — A LETTER FROM US */}
      <Chapter id="ev-letter" part="everlasting-letter" className={styles.paper}>
        <Deco asset={EV.candleGlass} motion="glow" style={{ top: "2.6rem", right: "1.2rem", width: "min(13cqi, 3.4rem)" }}/>
        <Deco asset={EV.sprayOrchid} motion="sway" style={{ bottom: ".8rem", left: "-.4rem", width: "min(30cqi, 7.5rem)" }}/>
        <Rise><Art asset={EV.envelopeLace} className={styles.letterEnvelope}/></Rise>
        <div className={styles.letter}>
          <Heading kicker="Chapter Ten" title="A Letter" script="From Us"/>
          {letter.map((paragraph, i) => <Rise as="p" key={i} d={160 + i * 120} className={styles.letterText}>{paragraph}</Rise>)}
          <Rise d={200 + letter.length * 120} className={styles.signature}><span>With love,</span><b>{groom.nickname} &amp; {bride.nickname}</b></Rise>
          <Art asset={EV.bouquetCalla} className={`${styles.letterCalla} ${styles.sway}`}/>
        </div>
      </Chapter>

      {/* CHAPTER 11 — YOUR PRESENCE IS A GIFT */}
      <Chapter id="ev-rsvp" part="everlasting-rsvp" className={styles.damask}>
        <Art asset={EV.floralOrchid} className={`${styles.orchid} ${styles.orchidLeft}`}/>
        <Art asset={EV.floralOrchid} className={`${styles.orchid} ${styles.orchidRight}`}/>
        <Deco asset={EV.tiara} motion="shimmer" style={{ top: "1.6rem", left: "50%", translate: "-50% 0", width: "min(22cqi, 5.4rem)" }}/>
        <Deco asset={EV.candleGlass} motion="glow" style={{ bottom: "1.4rem", left: "1rem", width: "min(12cqi, 3rem)" }}/>
        <Deco asset={EV.candleGlass} motion="glow" style={{ bottom: "1.4rem", right: "1rem", width: "min(12cqi, 3rem)", animationDelay: "-1.3s" }}/>
        <Heading kicker="Chapter Eleven" title="Your Presence" script="Is a Gift"/>
        <Rise d={140} className={`${styles.lacePanel} ${styles.formPanel}`}>
          {preview ? <p className={styles.previewNote}>Form konfirmasi kehadiran aktif pada undangan publik. Pratinjau tidak mengirim data tamu.</p> : <RsvpPanel event={event} guest={guest}/>}
        </Rise>
        <Art asset={EV.flourish2} className={styles.flourish}/>
      </Chapter>

      {/* CHAPTER 12 — THE BOOK OF WISHES */}
      <Chapter id="ev-wishes" part="everlasting-book-of-wishes" className={styles.forest}>
        <Art asset={EV.flourish3} className={`${styles.flourish} ${styles.flourishLight}`}/>
        <Deco asset={EV.sprayOrchid} motion="sway" flip style={{ top: ".8rem", right: "-.6rem", width: "min(30cqi, 7.5rem)" }}/>
        <Deco asset={EV.gramophone} motion="float" style={{ bottom: "2rem", left: ".6rem", width: "min(22cqi, 5.4rem)" }}/>
        <Heading kicker="Chapter Twelve" title="The Book" script="of Wishes" light/>
        <Rise d={140} className={styles.wishes}>
          {preview
            ? <div className={styles.wishList}>{event.wishes.length ? event.wishes.slice(0, 6).map((wish) => <article key={wish.id} className={styles.wishCard}><strong>{wish.name}</strong><p>{wish.message}</p></article>) : <p className={styles.wishEmpty}>Ucapan dan doa dari para tamu akan terangkai di sini.</p>}<p className={styles.previewNote}>Form ucapan aktif pada undangan publik.</p></div>
            : <WishesPanel slug={event.slug} initial={event.wishes} defaultName={guest?.name || guestName}/>}
        </Rise>
        <Art asset={EV.floralPeonyHydrangea} className={styles.wishFlower}/>
      </Chapter>

      {/* CHAPTER 13 — A TOKEN OF LOVE */}
      {hasGift && <SectionShell type="gift" part="everlasting-token-of-love" className={`${styles.chapter} ${styles.damask}`}>
        <Deco asset={EV.giftBox} motion="float" style={{ bottom: "1.6rem", right: ".8rem", width: "min(18cqi, 4.6rem)" }}/>
        <Deco asset={EV.boutonniere} motion="sway" style={{ bottom: "1.4rem", left: ".6rem", width: "min(18cqi, 4.4rem)" }}/>
        <Heading kicker="Chapter Thirteen" title="A Token" script="of Love"/>
        <Rise d={120} className={styles.giftStage}>
          <Art asset={EV.candelabra} className={`${styles.candle} ${styles.glow}`}/>
          <div className={styles.giftEnvelope}><Art asset={EV.envelopeIvory} className={styles.giftEnvelopeArt}/><Art asset={EV.iconGift} className={styles.giftIcon}/></div>
          <Art asset={EV.candelabra} className={`${styles.candle} ${styles.candleRight} ${styles.glow}`}/>
        </Rise>
        <Rise as="p" d={180} className={styles.lede}>Doa restu Anda adalah karunia terindah bagi kami. Namun jika memberi merupakan tanda kasih Anda, kami menerimanya dengan penuh syukur.</Rise>
        <Rise d={240}><button type="button" className={styles.primaryButton} aria-expanded={giftOpen} aria-controls="ev-gift-details" onClick={() => setGiftOpen((value) => !value)}><Gift size={15} aria-hidden="true"/>{giftOpen ? "Hide Gift Details" : "Show Gift Details"}</button></Rise>
        <div id="ev-gift-details" className={styles.giftDetails} data-open={giftOpen} inert={!giftOpen}>
          <div className={styles.giftInner}>
            {event.envelopeAccounts.map((account) => <article key={account.id} className={styles.giftCard} data-af-part="gift-account">
              <p className={styles.kicker}>{account.provider}</p>
              <strong className={styles.giftNumber}>{account.accountNumber}</strong>
              <p className={styles.giftHolder}>a.n. {account.holder}</p>
              <CopyValue value={account.accountNumber} label="Salin Nomor Rekening" className={styles.ghostButton}/>
            </article>)}
            {model.options.giftAddress && <article className={styles.giftCard} data-af-part="gift-address">
              <p className={styles.kicker}>Kirim Hadiah</p>
              <p className={styles.giftAddress}>{model.options.giftAddress}</p>
              <CopyValue value={model.options.giftAddress} label="Salin Alamat" className={styles.ghostButton}/>
            </article>}
          </div>
        </div>
      </SectionShell>}

      {/* CHAPTER 14 — FOREVER IN OUR GARDEN */}
      <SectionShell type="finale" part="everlasting-forever-garden" className={`${styles.closing} ${styles.garlanded}`}>
        <div ref={closingBg} className={styles.closingSky} aria-hidden="true"><Art asset={EV.palace} className={styles.closingPalace}/></div>
        <Deco asset={EV.garlandSwag} motion="swing" style={{ top: ".2rem", left: "50%", translate: "-50% 0", width: "min(42cqi, 11.5rem)", zIndex: 1 }}/>
        <Petals count={12} className={styles.petalsFront}/>
        <div className={styles.closingCopy} data-af-part="closing">
          <Rise as="p" className={styles.kicker}>Chapter Fourteen</Rise>
          <Rise as="h2" d={100} className={styles.thankYou}>Thank You</Rise>
          <Rise as="p" d={200} className={styles.lede}>{event.closingMessage || "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."}</Rise>
          <Rise d={300} className={styles.closingNames}><span>{groom.nickname}</span><em>&amp;</em><span>{bride.nickname}</span></Rise>
          <Rise as="p" d={380} className={styles.closingDate}>{date}</Rise>
          <Rise d={520} className={styles.closingMonogram}>{monogram}</Rise>
        </div>
        <div className={styles.closingGround}>
          <Art asset={EV.gardenFountain} className={styles.fountain}/>
          <div ref={closingFlora} className={styles.closingFlora} aria-hidden="true">
            <Art asset={EV.bouquetRose} className={`${styles.closingRose} ${styles.sway}`}/>
            <Art asset={EV.floralCallaRose} className={styles.closingCalla}/>
          </div>
        </div>
        <Particles kind="gold" count={10}/>
      </SectionShell>

      <nav className={styles.dock} aria-label="Navigasi undangan">
        <a href="#af-intro" aria-label="Awal undangan"><Home size={17}/></a>
        <a href="#af-event" aria-label="Acara"><MapPin size={17}/></a>
        {model.gallery.length > 0 && <a href="#af-gallery" aria-label="Galeri"><Camera size={17}/></a>}
        <a href="#ev-rsvp" aria-label="Konfirmasi kehadiran"><Heart size={17}/></a>
      </nav>
    </>}
  </div>;
}
