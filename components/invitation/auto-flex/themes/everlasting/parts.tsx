"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { countdownParts } from "../../engine";
import { useReveal } from "../../kit/use-reveal";
import kit from "../../kit/kit.module.css";
import type { EvAsset } from "./assets";
import styles from "./theme.module.css";

/** Artwork dekoratif: alt kosong, ukuran asli sebagai atribut agar tidak terjadi layout shift. */
export function Art({ asset, className = "", eager = false, style }: { asset: EvAsset; className?: string; eager?: boolean; style?: CSSProperties }) {
  return <img src={asset.src} width={asset.w} height={asset.h} alt="" aria-hidden="true" draggable={false} loading={eager ? "eager" : "lazy"} decoding="async" className={className} style={style}/>;
}

/** Chapter tambahan di luar sepuluh bagian semantik Auto-Flex; memakai pemicu reveal yang sama. */
export function Chapter({ id, part, className = "", children }: { id: string; part: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return <section ref={ref} id={id} data-af-part={part} className={`${kit.reveal} ${styles.chapter} ${className}`}>{children}</section>;
}

/** Elemen yang muncul bertahap saat chapter memasuki layar. `d` = jeda dalam ms. */
export function Rise({ d = 0, as: Tag = "div", className = "", children }: { d?: number; as?: "div" | "p" | "h2" | "h3" | "blockquote" | "span"; className?: string; children: ReactNode }) {
  return <Tag className={`${styles.rise} ${className}`} style={{ "--d": `${d}ms` } as CSSProperties}>{children}</Tag>;
}

export function Heading({ kicker, title, script, light = false }: { kicker: string; title: string; script?: string; light?: boolean }) {
  return <div className={styles.heading} data-light={light}>
    <Rise as="p" className={styles.kicker}>{kicker}</Rise>
    <Rise as="h2" d={90} className={styles.title}>{title}{script && <em>{script}</em>}</Rise>
  </div>;
}

/** Hitung mundur tipografis: angka berganti dengan fade 180 ms; tidak pernah negatif. */
export function RoyalCountdown({ date, className = "" }: { date: string; className?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const tick = () => setNow(Date.now());
    const resume = () => { clearInterval(timer); if (!document.hidden) { tick(); timer = setInterval(tick, 1000); } };
    resume(); document.addEventListener("visibilitychange", resume);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", resume); };
  }, [date]);
  if (now !== null && new Date(date).getTime() <= now) {
    return <p className={styles.countdownPast} role="status">Hari bahagia telah berlangsung. Terima kasih atas doa dan restu yang menyertai kami.</p>;
  }
  const parts = now === null ? [0, 0, 0, 0] : countdownParts(date, now);
  return <div className={`${styles.countdown} ${className}`} role="timer" aria-label="Hitung mundur menuju hari pernikahan" data-af-part="countdown-timer">
    {parts.map((value, index) => <Rise key={index} d={index * 80} className={styles.countUnit}>
      <b key={value}>{String(value).padStart(2, "0")}</b><small>{["Hari", "Jam", "Menit", "Detik"][index]}</small>
    </Rise>)}
  </div>;
}

/** Galeri kenangan: hero, polaroid, photobooth strip, dan grid; lightbox dengan keyboard, swipe, dan Escape. */
export function RoyalGallery({ images }: { images: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const touch = useRef<number | null>(null);
  const open = (i: number) => { setIndex(i); dialog.current?.showModal(); };
  const step = (delta: number) => setIndex((current) => current === null ? null : (current + delta + images.length) % images.length);
  const [hero, ...rest] = images;
  const polaroids = rest.slice(0, 3);
  const strip = rest.slice(3, 6);
  const grid = rest.slice(6);
  const photo = (src: string, i: number, className: string, eager = false) => (
    <button type="button" key={`${src}-${i}`} className={className} onClick={() => open(i)} aria-label={`Perbesar foto kenangan ${i + 1}`}>
      <img src={src} alt={`Kenangan bersama ${i + 1}`} width={600} height={800} loading={eager ? "eager" : "lazy"} decoding="async" sizes="(max-width: 480px) 90vw, 420px"/>
    </button>
  );
  return <>
    <div className={styles.memories} data-af-part="gallery-grid">
      {hero && <Rise className={styles.memoryHero}>{photo(hero, 0, styles.memoryHeroPhoto)}</Rise>}
      {polaroids.length > 0 && <div className={styles.polaroids} data-count={polaroids.length}>{polaroids.map((src, i) => <Rise key={`${src}-${i}`} d={i * 120} className={styles.polaroid}>{photo(src, i + 1, styles.polaroidPhoto)}</Rise>)}</div>}
      {strip.length > 0 && <Rise className={styles.stripRow}><div className={styles.photoStrip}>{strip.map((src, i) => photo(src, i + 4, styles.stripPhoto))}</div><p className={styles.stripNote}>Setiap bingkai menyimpan satu bab kecil dari kisah kami.</p></Rise>}
      {grid.length > 0 && <div className={styles.memoryGrid}>{grid.map((src, i) => <Rise key={`${src}-${i}`} d={(i % 4) * 100}>{photo(src, i + 7, styles.gridPhoto)}</Rise>)}</div>}
    </div>
    <dialog ref={dialog} className={styles.lightbox} aria-label="Foto galeri" onClose={() => setIndex(null)}
      onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
      onTouchStart={(e) => { touch.current = e.touches[0]?.clientX ?? null; }}
      onTouchEnd={(e) => { const start = touch.current; touch.current = null; const end = e.changedTouches[0]?.clientX; if (start === null || end === undefined || Math.abs(end - start) < 40) return; step(end < start ? 1 : -1); }}>
      {index !== null && <figure className={styles.lightboxFigure}>
        <img key={index} src={images[index]} alt={`Kenangan bersama ${index + 1}`} width={900} height={1200}/>
        <figcaption>{index + 1} / {images.length}</figcaption>
      </figure>}
      <div className={styles.lightboxBar}>
        {images.length > 1 && <button type="button" onClick={() => step(-1)} aria-label="Foto sebelumnya"><ChevronLeft size={20}/></button>}
        <button type="button" autoFocus onClick={() => dialog.current?.close()} aria-label="Tutup galeri"><X size={20}/></button>
        {images.length > 1 && <button type="button" onClick={() => step(1)} aria-label="Foto berikutnya"><ChevronRight size={20}/></button>}
      </div>
    </dialog>
  </>;
}

/** Dekorasi tepi chapter dengan gerak ambien (ayun, melayang, berpendar). Posisi lewat style. */
export function Deco({ asset, motion, style, flip = false }: { asset: EvAsset; motion?: "swing" | "float" | "glow" | "tilt" | "shimmer" | "sway"; style: CSSProperties; flip?: boolean }) {
  return <Art asset={asset} className={`${styles.deco} ${motion ? styles[motion] : ""}`} style={{ ...style, ...(flip ? { scale: "-1 1" } : {}) }}/>;
}

// Posisi kelopak tetap (deterministik) agar markup server dan klien identik.
const PETALS = [[6, 0, 9, 13], [18, 3.2, 7, 11], [31, 1.4, 10, 14], [44, 5.1, 8, 12], [57, 2.3, 9, 15], [69, 6.4, 7, 11], [81, .8, 10, 13], [92, 4.2, 8, 12], [12, 7.5, 6, 16], [63, 8.6, 9, 14], [38, 9.4, 7, 12], [86, 10.2, 8, 15]];
/** Kelopak mawar beludru yang jatuh perlahan. Disembunyikan saat reduced-motion. */
export function Petals({ count = 8, className = "" }: { count?: number; className?: string }) {
  return <div className={`${styles.petals} ${className}`} aria-hidden="true">{PETALS.slice(0, count).map(([x, d, s, t], i) => <i key={i} style={{ "--x": `${x}%`, "--d": `${d}s`, "--s": `${s}px`, "--t": `${t}s`, "--dx": `${i % 2 ? -1 : 1}${18 + (i * 7) % 30}px` } as CSSProperties}/>)}</div>;
}
