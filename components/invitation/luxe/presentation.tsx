"use client";

import { useEffect, useRef, useState } from "react";
import type { Ctx } from "../sections";
import type { SectionData } from "../design";
import { Architecture, Bouquet } from "./artwork";
import type { LuxeVariant } from "./catalog";
import styles from "./presentation.module.css";
import { invitationTime, parentDescription } from "@/lib/invitation-text";

const text = (s: SectionData, key: string) => s.content[`hide_${key}`] === true ? "" : String(s.content[key] ?? "").trim();
type Props = { section: SectionData; ctx: Ctx; variant: LuxeVariant };

function Decoration({ variant }: { variant: LuxeVariant }) {
  if (variant === "luxe-java" || variant === "luxe-islamic") return <Architecture islamic={variant === "luxe-islamic"} className={styles.architecture}/>;
  if (variant === "luxe-floral" || variant === "luxe-garden") return <><Bouquet leaves={variant === "luxe-garden"} className={styles.bouquet}/><Bouquet leaves={variant === "luxe-garden"} className={styles.bouquetRight}/></>;
  return null;
}

export function LuxeCover({ section, ctx, variant }: Props) {
  const [opening, setOpening] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const open = () => {
    if (opening) return;
    window.dispatchEvent(new Event("javiera-open-interaction"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || ctx.design.motion === "none";
    setOpening(true);
    if (reduce) ctx.onOpen();
    else timer.current = setTimeout(ctx.onOpen, (ctx.design.openingDuration ?? 1.4) * 1000);
  };
  const image = section.content.hide_image ? null : text(section, "image") || ctx.event.coverImage;
  const names = <h1 className={styles.names}><span>{ctx.event.groomName}</span><em>&amp;</em><span>{ctx.event.brideName}</span></h1>;
  const portrait = image && <img className={styles.heroImage} src={image} alt={`${ctx.event.groomName} & ${ctx.event.brideName}`} fetchPriority="high" style={{ objectPosition: ctx.event.coverFocus || "50% 35%" }}/>;
  const header = <p className={styles.eyebrow}>{text(section, "kicker")}</p>;
  const caption = <p className={styles.date}>{ctx.fullDate}</p>;
  const invite = <div className={styles.invite}>
    {section.content.showGuest !== false && <><p className={styles.eyebrow}>Kepada Yth.</p><p className={styles.guest}>{ctx.guest?.name || "Tamu Undangan"}</p></>}
    <button type="button" onClick={open} className={styles.button} aria-busy={opening}>{text(section, "openLabel") || "Buka Undangan"}<span aria-hidden>↗</span></button>
  </div>;
  return <div className={`${styles.root} ${styles.cover}`} data-luxe={variant} data-opening={opening} data-motion={ctx.design.motion} data-ambient={ctx.design.effects.particles} style={{ "--luxe-opening": `${ctx.design.openingDuration ?? 1.4}s` } as React.CSSProperties}>
    {variant === "luxe-java" && <>
      <div className={styles.javaScene}><div className={styles.javaPortrait}>{portrait}</div><Architecture className={styles.architecture}/><div className={styles.doorLeft}><Architecture doors/></div><div className={styles.doorRight}><Architecture doors/></div></div>
      <div className={styles.javaCopy}>{header}{names}{caption}</div>{invite}
    </>}
    {variant === "luxe-floral" && <>
      {header}<div className={styles.floralPortrait}>{portrait}<Decoration variant={variant}/></div>{names}{caption}{invite}
    </>}
    {variant === "luxe-minimal" && <>
      <div className={styles.minimalHeader}>{header}<span aria-hidden>01 / TOGETHER</span></div>{names}
      <div className={styles.minimalPortrait}>{portrait}<span className={styles.verticalDate}>{ctx.fullDate}</span></div>{invite}
    </>}
    {variant === "luxe-editorial" && <>
      <div className={styles.cinemaImage}>{portrait}</div><div className={styles.cinemaShade}/>
      <div className={styles.magazineTop}>{header}{caption}</div><div className={styles.magazineTitle}>{names}<p>{ctx.event.coverNote}</p></div>{invite}
    </>}
    {variant === "luxe-garden" && <>
      <Decoration variant={variant}/>{header}<div className={styles.gardenPortrait}>{portrait}</div>{names}{caption}{invite}
    </>}
    {variant === "luxe-islamic" && <>
      <div className={styles.islamicScene}><Architecture islamic className={styles.architecture}/><div className={styles.islamicPortrait}>{portrait}</div></div>
      <div className={styles.islamicCopy}>{header}<span className={styles.star} aria-hidden>✧</span>{names}{caption}</div>{invite}
    </>}
  </div>;
}

function Title({ section }: { section: SectionData }) {
  return <header className={styles.sectionHeading}><p className={styles.eyebrow}>{text(section, "kicker")}</p>{text(section, "title") && <h2>{text(section, "title")}</h2>}</header>;
}

export function LuxeBody({ section, ctx, variant }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || ctx.design.motion === "none" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;
    node.dataset.ready = "true";
    const observer = new IntersectionObserver(entries => { for (const entry of entries) if(entry.isIntersecting) { (entry.target as HTMLElement).dataset.visible = "true"; observer.unobserve(entry.target); } }, { threshold: .06 });
    node.querySelectorAll("[data-luxe-reveal]").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [section.id, variant, ctx.design.motion]);
  const e = ctx.event;
  if (section.type === "story" && !e.loveStoryItems.length && !e.loveStory) return null;
  if (section.type === "gallery" && !e.galleryImages.length) return null;
  return <div ref={ref} className={styles.root} data-luxe={variant} data-body={section.type} data-motion={ctx.design.motion}>
    <Title section={section}/>
    {section.type === "couple" && <div className={styles.couple}>
       {[{ name: e.groomName, parents: parentDescription(e.groomParents, "pria"), photo: e.groomPhoto }, { name: e.brideName, parents: parentDescription(e.brideParents, "wanita"), photo: e.bridePhoto }].map((person, i) => <article key={i} data-luxe-reveal className={styles.person}>
        {person.photo && <div className={styles.personFrame}><img src={person.photo} alt={person.name} loading="lazy"/>{["luxe-floral", "luxe-garden", "luxe-java", "luxe-islamic"].includes(variant) && <Decoration variant={variant}/>}</div>}
          <div className={styles.personCopy}><span className={styles.eyebrow}>{i === 0 ? "Mempelai pria" : "Mempelai wanita"}</span><h3>{person.name}</h3>{person.parents && <p>{person.parents}</p>}</div>
      </article>)}
    </div>}
    {section.type === "event" && <>
      <div className={styles.events}>{[
        ...(e.akadTime ? [{ title: text(section, "akadTitle"), time: e.akadTime, venue: e.akadVenue || e.venue, address: e.akadAddress || e.address }] : []),
        ...(e.receptionTime ? [{ title: text(section, "receptionTitle"), time: e.receptionTime, venue: e.receptionVenue || e.venue, address: e.receptionAddress || e.address }] : []),
         ...text(section, "extra").split("\n").filter(Boolean).map(line => { const [title,time] = line.split("|"); return { title: title.trim(), time: time?.trim() || "", venue: e.venue, address: e.address }; }),
       ].map((event, i) => <article data-luxe-reveal className={styles.eventCard} key={i}><span className={styles.number}>{String(i+1).padStart(2,"0")}</span><h3>{event.title}</h3><p>{ctx.fullDate}</p><strong>{invitationTime(event.time, e.timezone)}</strong><div className={styles.rule}/><h4>{event.venue}</h4><p>{event.address}</p></article>)}</div>
      {section.content.showCalendar !== false && <a className={styles.button} href={`/api/calendar/${e.slug}`}>Simpan kalender <span aria-hidden>↗</span></a>}
    </>}
    {section.type === "story" && <div className={styles.story}>{e.loveStoryItems.length ? e.loveStoryItems.map((item,i)=><article key={item.id} className={styles.chapter} data-luxe-reveal><span className={styles.number}>{String(i+1).padStart(2,"0")}</span><div><p className={styles.eyebrow}>{item.dateLabel}</p><h3>{item.title}</h3><p>{item.description}</p></div></article>) : <p>{e.loveStory}</p>}</div>}
    {section.type === "gallery" && <LuxeGallery images={e.galleryImages} />}
  </div>;
}

function LuxeGallery({ images }: { images: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  return <><div className={styles.gallery}>{images.map((src,i)=><button type="button" key={`${src}-${i}`} data-luxe-reveal className={styles.galleryPhoto} aria-label={`Perbesar foto ${i+1}`} onClick={() => { setSelected(i); dialog.current?.showModal(); }}><img src={src} alt={`Momen pernikahan ${i+1}`} loading="lazy"/><span aria-hidden>{String(i+1).padStart(2,"0")}</span></button>)}</div>
    <dialog ref={dialog} className={styles.lightbox} aria-label="Galeri foto" onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close();}}>
      <button type="button" className={styles.close} onClick={()=>dialog.current?.close()}>Tutup ×</button>
      <img src={images[selected]} alt={`Momen pernikahan ${selected+1}`}/>
      <div><button type="button" onClick={()=>setSelected(i=>(i+images.length-1)%images.length)} aria-label="Foto sebelumnya">←</button><span>{selected+1} / {images.length}</span><button type="button" onClick={()=>setSelected(i=>(i+1)%images.length)} aria-label="Foto berikutnya">→</button></div>
    </dialog>
  </>;
}
