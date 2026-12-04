"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays, CalendarPlus, Check, ChevronLeft, ChevronRight, Clock, Copy, Facebook, Gift, Globe, Heart, Instagram, Mail,
  MapPin, MessageCircle, Phone, Play, Quote, Sparkles, Video, X, Youtube,
} from "lucide-react";
import { SECTION_PAD, SECTION_WIDTH, toneVars, type Design, type SectionData } from "./design";
import { safeHref, waHref } from "./resolve";
import { mapsEmbedUrl, mapsOpenUrl } from "@/lib/maps";
import { tk } from "./tokens";
import { MinangFrame, Ornament, isPremiumOrnament } from "./ornaments";
import { CornerArt, Flourish, MonogramSeal, SectionArt, Sprig, isCulturalArt, patternUrl, type ArtPack } from "./art";
import { particleKindFor, type ParticleKind } from "./art-premium";
import { isCulture, type Culture } from "./cultural";
import { CulturalOpening } from "./openings";
import { isLuxeVariant, type LuxeVariant } from "./luxe/catalog";
import { LuxeBody, LuxeCover } from "./luxe/presentation";
import { RsvpPanel } from "./rsvp-panel";
import { WishesPanel } from "./wishes-panel";
import type { InvitationEvent, InvitationGuest } from "./types";
import { invitationTime, parentDescription } from "@/lib/invitation-text";

export type Ctx = { event: InvitationEvent; guest?: InvitationGuest | null; design: Design; instant: boolean; onOpen: () => void; fullDate: string; nested?: boolean };

const isHidden = (section: SectionData, key: string) => section.content[`hide_${key}`] === true;
const str = (section: SectionData, key: string) => (isHidden(section, key) ? "" : String(section.content[key] ?? "").trim());
const img = (section: SectionData, key: string) => (!isHidden(section, key) && typeof section.content[key] === "string" && section.content[key] ? (section.content[key] as string) : null);
const guestName = (ctx: Ctx) => ctx.guest?.name || "Tamu Undangan";
const personal = (text: string, ctx: Ctx) => text.replaceAll("{nama}", guestName(ctx));

function hexDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.55;
}

// ---------- kerangka umum ----------

function Reveal({ children, motion, instant, className = "" }: { children: React.ReactNode; motion: string; instant: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (instant || motion === "none") { node.classList.add("is-in"); return; }
    let fallback = 0;
    const reveal = () => { node.classList.add("is-in"); observer.disconnect(); if (fallback) window.clearTimeout(fallback); };
    const observer = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) reveal(); }, { threshold: 0.04, rootMargin: "0px 0px 12% 0px" });
    observer.observe(node);
    // Fallback penting untuk mobile browser yang kadang melewatkan IntersectionObserver saat scroll cepat.
    // Konten tidak pernah boleh tertahan kosong hanya karena efek animasi.
    fallback = window.setTimeout(reveal, 1000);
    return () => { observer.disconnect(); if (fallback) window.clearTimeout(fallback); };
  }, [instant, motion]);
  return <div ref={ref} data-reveal={motion === "none" ? undefined : motion} className={className}>{children}</div>;
}

export function Shell({ section, ctx, children, bare = false, forceDark }: { section: SectionData; ctx: Ctx; children: React.ReactNode; bare?: boolean; forceDark?: boolean }) {
  const s = section.style;
  const dark = forceDark ?? (s.tone === "light" ? true : s.tone === "dark" ? false : s.bg === "deep" || s.bg === "image" ? true : s.bg === "color" ? hexDark(s.color) : false);
  const accent = s.bg === "accent";
  const vars: Record<string, string> = { ...toneVars(dark && !accent) };
  if (accent) Object.assign(vars, { "--inv-ink": "var(--inv-on-btn)", "--inv-muted": "color-mix(in srgb, var(--inv-on-btn) 78%, transparent)", "--inv-accent": "var(--inv-on-btn)", "--inv-surface": "color-mix(in srgb, var(--inv-on-btn) 10%, transparent)", "--inv-accent-soft": "color-mix(in srgb, var(--inv-on-btn) 12%, transparent)", "--inv-line": "color-mix(in srgb, var(--inv-on-btn) 40%, transparent)", "--inv-btn": "var(--inv-on-btn)", "--inv-on-btn": "var(--inv-btn)" });
  const bg: React.CSSProperties = s.bg === "surface" ? { background: "var(--inv-surface)" } : s.bg === "deep" ? { background: "var(--inv-deep)" } : s.bg === "accent" ? { background: "var(--inv-btn)" } : s.bg === "color" ? { background: s.color } : s.bg === "image" && s.image ? { backgroundImage: `url(${s.image})`, backgroundSize: "cover", backgroundPosition: "center" } : {};
  if (s.ink) Object.assign(vars, { "--inv-ink": s.ink, "--inv-muted": `color-mix(in srgb, ${s.ink} 72%, transparent)` });
  if (s.accent) Object.assign(vars, { "--inv-accent": s.accent, "--inv-accent-soft": `color-mix(in srgb, ${s.accent} 14%, transparent)`, "--inv-line": `color-mix(in srgb, ${s.accent} 40%, transparent)` });
  if (s.card) Object.assign(vars, { "--inv-surface": s.card });
  if (s.btn) Object.assign(vars, { "--inv-btn": s.btn, "--inv-on-btn": hexDark(s.btn) ? "#ffffff" : "#111111" });
  const motion = s.motion === "inherit" ? ctx.design.motion : s.motion;
  const overlayTone = s.bg === "image" && s.image;
  return (
    <section id={ctx.nested ? undefined : `sec-${section.id}`} data-section={ctx.nested ? undefined : section.type} style={{ ...bg, ...vars }} className={`relative isolate scroll-mt-4 overflow-hidden ${bare ? "" : `px-5 ${SECTION_PAD[s.pad]}`} ${s.align === "center" ? "text-center" : "text-left"} text-[color:var(--inv-ink)]`}>
      {overlayTone && <div aria-hidden className="absolute inset-0 -z-10" style={{ background: dark ? `rgb(0 0 0 / ${s.overlay / 100})` : `rgb(255 255 255 / ${s.overlay / 100})` }} />}
      {s.decor && <SectionArt pack={ctx.design.art} type={section.type} dark={dark || accent} density={ctx.design.ornamentDensity} />}
      {bare ? children : <Reveal motion={motion} instant={ctx.instant} className={`relative mx-auto ${SECTION_WIDTH[s.width]}`}>{children}</Reveal>}
    </section>
  );
}

function Kicker({ text, ctx }: { text: string; ctx: Ctx }) {
  if (!text) return null;
  return <p className={`text-[color:var(--inv-accent)] ${ctx.design.labels === "caps" ? "text-[10px] font-semibold uppercase tracking-[0.4em]" : "text-sm tracking-wide"}`}>{text}</p>;
}

function Heading({ section, ctx, titleKey = "title", kickerKey = "kicker", orn = true, description }: { section: SectionData; ctx: Ctx; titleKey?: string; kickerKey?: string; orn?: boolean; description?: string }) {
  const left = section.style.align === "left";
  const title = str(section, titleKey);
  return (
    <header className={`${left ? "" : "mx-auto"} max-w-2xl`}>
      <Kicker text={str(section, kickerKey)} ctx={ctx} />
      {title && <h2 className={`${tk.serif} mt-3 text-balance text-3xl leading-tight sm:text-4xl`}>{title}</h2>}
      {orn && ctx.design.ornament !== "none" && (isPremiumOrnament(ctx.design.ornament)
        ? <Ornament kind={ctx.design.ornament} className={`mt-5 h-6 w-48 text-[color:var(--inv-accent)] ${left ? "" : "mx-auto"}`} />
        : <Flourish className={`mt-5 h-5 w-44 text-[color:var(--inv-accent)] ${left ? "" : "mx-auto"}`} />)}
      {description && <p className={`mt-4 text-sm leading-7 ${tk.muted}`}>{description}</p>}
    </header>
  );
}

const card = "rounded-[var(--inv-radius)] border border-[color:var(--inv-line)] bg-[color:var(--inv-surface)]";
const btn = (ghost = false) => `inline-flex items-center justify-center gap-2 px-6 py-3 text-[11px] font-semibold tracking-[0.16em] uppercase transition ${ghost ? tk.buttonGhost : tk.button}`;

const initialsOf = (name: string) => name.trim().charAt(0).toUpperCase() || "J";

// Foto dari data acara. Bila belum ada, tampil panel berpola dengan inisial, bukan kotak abu-abu kosong.
function frameFor(pack?: ArtPack): { style: React.CSSProperties; className: string } {
  if (!pack || !isCulturalArt(pack)) return { style: {}, className: "" };
  const line = "1px solid color-mix(in srgb, var(--inv-accent) 65%, transparent)";
  const culture = pack as Culture;
  if (culture === "minang") return { className: "", style: { border: line, clipPath: "polygon(0 9%, 50% 0, 100% 9%, 100% 100%, 0 100%)" } };
  if (culture === "jawa") return { className: "", style: { border: "0.45rem solid color-mix(in srgb, var(--inv-deep) 82%, var(--inv-accent))", outline: "1px solid var(--inv-accent)", outlineOffset: "-0.7rem" } };
  if (culture === "sunda") return { className: "", style: { border: line, borderRadius: "46% 46% var(--inv-radius) var(--inv-radius) / 30% 30% var(--inv-radius) var(--inv-radius)" } };
  if (culture === "betawi") return { className: "", style: { border: line, clipPath: "polygon(0 6%, 6% 0, 94% 0, 100% 6%, 100% 94%, 94% 100%, 6% 100%, 0 94%)" } };
  if (culture === "bali") return { className: "", style: { border: line, clipPath: "polygon(0 100%, 0 26%, 16% 26%, 16% 13%, 32% 13%, 32% 0, 68% 0, 68% 13%, 84% 13%, 84% 26%, 100% 26%, 100% 100%)" } };
  return { className: "", style: { border: line, clipPath: "polygon(50% 0, 100% 16%, 100% 84%, 50% 100%, 0 84%, 0 16%)" } };
}

function Photo({ src, alt, className = "", arch = false, pack, initial = "" }: { src: string | null; alt: string; className?: string; arch?: boolean; pack?: ArtPack; initial?: string }) {
  const radius = arch ? "rounded-t-full rounded-b-[var(--inv-radius)]" : "rounded-[var(--inv-radius)]";
  const frame = frameFor(pack);
  if (src) return <img src={src} alt={alt} loading="lazy" className={`object-cover ${radius} ${frame.className} ${className}`} style={frame.style} />;
  return (
    <div role="img" aria-label={alt} className={`relative grid place-items-center overflow-hidden border border-[color:var(--inv-line)] bg-[color:var(--inv-accent-soft)] ${radius} ${className}`} style={frame.style}>
      {pack && <div aria-hidden className="absolute inset-0 opacity-[0.22]" style={{ backgroundImage: patternUrl(pack, "#8a8a8a") }} />}
      <span className={`${tk.serif} relative text-5xl text-[color:var(--inv-accent)] sm:text-6xl`}>{initial || <Heart size={28} />}</span>
    </div>
  );
}

function Names({ ctx, className = "", join = "&" }: { ctx: Ctx; className?: string; join?: string }) {
  const { event, design } = ctx;
  return (
    <span className={`${tk.script} inv-couple-names ${design.foil ? "inv-foil" : ""} ${className}`}>
      <span>{event.groomName}</span><span className="text-[0.5em] text-[color:var(--inv-accent)]" style={design.foil ? { WebkitTextFillColor: "var(--inv-accent)" } : undefined}>{join}</span><span>{event.brideName}</span>
    </span>
  );
}

// Lapisan partikel di atas sampul, berbeda per paket hiasan: debu emas, kelopak, bintang berkelip, melati, atau kilau deco.
// Posisi dihitung dari indeks (bukan acak) supaya sama di server dan klien.
const FLOAT = Array.from({ length: 16 }, (_, i) => ({ x: `${(i * 37 + 8) % 96}%`, y: `${(i * 53 + 11) % 88}%`, d: `${14 + ((i * 5) % 11)}s`, t: `${-((i * 3) % 13)}s`, dx: `${((i * 23) % 60) - 30}px`, w: `${2 + (i % 3)}px` }));
const FLOAT_COUNT: Record<ParticleKind, number> = { dust: 16, petals: 10, stars: 16, melati: 9, shimmer: 12 };
function FloatLayer({ kind }: { kind: ParticleKind }) {
  return (
    <div aria-hidden className={`inv-float pointer-events-none absolute inset-0 -z-[4] overflow-hidden ${kind === "dust" ? "" : kind}`}>
      {FLOAT.slice(0, FLOAT_COUNT[kind]).map((f, i) => <i key={i} style={{ "--x": f.x, "--y": f.y, "--d": f.d, "--t": f.t, "--dx": f.dx, "--w": f.w } as React.CSSProperties} />)}
    </div>
  );
}

// ---------- sampul ----------

function Cover({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const { event, design } = ctx;
  const photo = img(section, "image") || event.coverImage;
  const date = new Date(event.eventDate);
  const parts = (opt: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("id-ID", { ...opt, timeZone: event.timezone }).format(date);
  const short = `${parts({ day: "2-digit" })} ${parts({ month: "long" })} ${parts({ year: "numeric" })}`;
  const showGuest = section.content.showGuest !== false;
  const effects = design.effects.particles;
  const kicker = <p className={`${design.labels === "caps" ? "text-[10px] uppercase tracking-[0.5em]" : "text-sm tracking-widest"} text-[color:var(--inv-accent)]`}>{str(section, "kicker")}</p>;
  const open = <button type="button" onClick={ctx.onOpen} className={`${btn()} mt-7 w-full max-w-xs`}>{str(section, "openLabel") || "Buka Undangan"}</button>;
  const guestCard = showGuest && (
    <div className={`mx-auto mt-7 w-full max-w-sm border-y border-[color:var(--inv-line)] px-2 py-4`}>
      <p className={`text-[color:var(--inv-muted)] ${design.labels === "caps" ? "text-[10px] uppercase tracking-[0.3em]" : "text-xs"}`}>Kepada Yth.</p>
      <p className={`${tk.serif} mt-1.5 break-words text-2xl`}>{ctx.guest?.name || "Tamu Undangan"}</p>
      {ctx.guest?.name && <p className={`mt-1 text-xs ${tk.muted}`}>beserta keluarga</p>}
    </div>
  );
  const variant = section.variant;
  if (isCulture(variant)) {
    return (
      <Shell section={section} ctx={ctx} bare forceDark={variant !== "sunda"}>
        <CulturalOpening culture={variant} section={section} event={event} guest={ctx.guest} design={design} fullDate={ctx.fullDate} onOpen={ctx.onOpen} />
      </Shell>
    );
  }

  if (variant === "full") {
    return (
      <Shell section={section} ctx={ctx} bare forceDark>
        {photo ? <div aria-hidden data-parallax="0.18" className="absolute -inset-x-2 -inset-y-[12%] -z-20"><div className="inv-kenburns h-full w-full bg-cover" style={{ backgroundImage: `url(${photo})`, backgroundPosition: event.coverFocus || "50% 30%" }} /></div> : <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_50%_25%,color-mix(in_srgb,var(--inv-accent)_30%,var(--inv-deep)),var(--inv-deep)_72%)]" />}
        {/* Overlay maroon sinematik: foto tetap terlihat, tetapi suasana tema tetap dominan. */}
        <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--inv-deep) 40%, transparent) 0%, color-mix(in srgb, var(--inv-deep) 58%, transparent) 42%, var(--inv-deep) 100%)" }} />
        {effects && <FloatLayer kind={particleKindFor(design.art)} />}
        {design.frame && <MinangFrame />}
        <div className="relative flex min-h-[100svh] flex-col items-center justify-between px-6 pb-28 pt-14 text-center sm:pb-12">
          <div className="inv-seq flex w-full flex-col items-center gap-3">
            {kicker}
            <span aria-hidden className="h-8 w-px bg-[color:var(--inv-accent)]/50" />
          </div>
          <div className="inv-seq flex w-full flex-col items-center">
            <MonogramSeal a={initialsOf(event.groomName)} b={initialsOf(event.brideName)} pack={design.art} className="mb-5 w-24 sm:w-28" />
            <h1 className="text-balance text-[clamp(2.6rem,11vw,4.75rem)] leading-[1.02] drop-shadow-[0_2px_24px_rgba(0,0,0,.55)]"><Names ctx={ctx} /></h1>
            <div className="mt-5 flex items-center gap-4 text-[11px] uppercase tracking-[0.3em] text-[color:var(--inv-accent)]">
              <span aria-hidden className="h-px w-8 bg-[color:var(--inv-accent)]/50" />
              <span>{parts({ day: "2-digit" })} . {parts({ month: "2-digit" })} . {parts({ year: "numeric" })}</span>
              <span aria-hidden className="h-px w-8 bg-[color:var(--inv-accent)]/50" />
            </div>
            <p className={`${tk.serif} mt-3 text-base tracking-[0.14em] opacity-85 sm:text-lg`}>{short}</p>
            <p className="mt-1.5 text-[10px] uppercase tracking-[0.28em] opacity-70">{event.venue}</p>
            {guestCard}
            {open}
          </div>
        </div>
      </Shell>
    );
  }

  if (variant === "arch") {
    return (
      <Shell section={section} ctx={ctx} bare>
        {effects && <FloatLayer kind={particleKindFor(design.art)} />}
        <Sprig pack={design.art} data-parallax="-0.08" className="absolute -left-3 bottom-0 hidden h-[60%] w-auto opacity-35 sm:block text-[color:var(--inv-accent)]" />
        <Sprig pack={design.art} data-parallax="-0.08" className="absolute -right-3 bottom-0 hidden h-[60%] w-auto -scale-x-100 opacity-35 sm:block text-[color:var(--inv-accent)]" />
        <div className="relative mx-auto flex min-h-[100svh] max-w-md flex-col items-center justify-center px-6 py-12 text-center">
          <div className="inv-seq flex w-full flex-col items-center">
            {kicker}
            <div className="relative mt-6 w-[66%] max-w-[16rem]">
              <div aria-hidden className="absolute -right-3 -top-3 h-full w-full rounded-t-full border border-[color:var(--inv-accent)]" />
              <div aria-hidden className="absolute -left-2 -top-2 h-full w-full rounded-t-full border border-[color:var(--inv-line)]" />
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-full"><div data-parallax="0.06" className="h-[112%] w-full"><Photo src={photo} alt={`${event.groomName} dan ${event.brideName}`} arch pack={design.art} initial={`${initialsOf(event.groomName)}${initialsOf(event.brideName)}`} className="h-full w-full" /></div></div>
            </div>
            <h1 className="mt-8 text-balance text-[clamp(2.4rem,10vw,3.75rem)] leading-[1.05]"><Names ctx={ctx} /></h1>
            <p className={`${tk.serif} mt-3 tracking-[0.18em]`}>{short}</p>
            {guestCard}
            {open}
          </div>
        </div>
      </Shell>
    );
  }

  if (variant === "split") {
    return (
      <Shell section={section} ctx={ctx} bare>
        <div className="grid min-h-[100svh] md:grid-cols-2">
          <div className="relative min-h-[50svh] overflow-hidden md:min-h-full">
            {photo ? <div data-parallax="0.12" className="absolute -inset-y-[10%] inset-x-0"><div className="inv-kenburns h-full w-full bg-cover" style={{ backgroundImage: `url(${photo})`, backgroundPosition: event.coverFocus || "50% 30%" }} /></div> : <div className="absolute inset-0 bg-[color:var(--inv-accent-soft)]"><div aria-hidden className="absolute inset-0 opacity-30" style={{ backgroundImage: patternUrl(design.art, "#777") }} /></div>}
          </div>
          <div className="relative flex flex-col justify-center overflow-hidden px-7 py-14 text-left sm:px-12">
            <span aria-hidden data-parallax="-0.1" className={`${tk.serif} pointer-events-none absolute -right-6 top-6 select-none text-[clamp(10rem,32vw,20rem)] leading-none text-[color:var(--inv-accent)] opacity-[0.07]`}>{initialsOf(event.groomName)}{initialsOf(event.brideName)}</span>
            <div className="inv-seq relative">
              {kicker}
              <h1 className={`${tk.serif} mt-5 text-balance text-[clamp(2.6rem,7vw,4.5rem)] leading-[0.98]`}>{event.groomName}<br /><span className="text-[0.55em] text-[color:var(--inv-accent)]">dan</span><br />{event.brideName}</h1>
              <Ornament kind={design.ornament} className="mt-6 h-3 w-32 text-[color:var(--inv-accent)]" />
              <p className="mt-5 text-lg">{short}</p>
              <p className={`mt-1 text-sm ${tk.muted}`}>{event.venue}</p>
              {showGuest && <p className={`mt-8 border-l-2 border-[color:var(--inv-accent)] pl-4 text-sm ${tk.muted}`}>Kepada Yth.<br /><span className={`${tk.serif} break-words text-xl text-[color:var(--inv-ink)]`}>{ctx.guest?.name || "Tamu Undangan"}</span></p>}
              <button type="button" onClick={ctx.onOpen} className={`${btn()} mt-8 w-fit`}>{str(section, "openLabel") || "Buka Undangan"}</button>
            </div>
          </div>
        </div>
      </Shell>
    );
  }


  // ----- sampul khas template premium -----
  const initials = `${initialsOf(event.groomName)}${initialsOf(event.brideName)}`;
  const pic = (cls: string, arch = false) => <Photo src={photo} alt={`${event.groomName} dan ${event.brideName}`} arch={arch} pack={design.art} initial={initials} className={cls} />;

  if (variant === "celestial") {
    return (
      <Shell section={section} ctx={ctx} bare forceDark>
        <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(120%_80%_at_50%_0%,color-mix(in_srgb,var(--inv-accent)_22%,var(--inv-deep)),var(--inv-deep)_62%)]" />
        {effects && <FloatLayer kind={particleKindFor(design.art)} />}
        <div className="relative mx-auto flex min-h-[100svh] max-w-md flex-col items-center justify-center px-6 pb-16 pt-28 text-center">
          <div className="inv-seq flex w-full flex-col items-center">
            {kicker}
            <div className="relative mt-7 aspect-square w-[68%] max-w-[17rem]">
              <div aria-hidden className="inv-orbit absolute -inset-[14%] rounded-full border border-dashed border-[color:var(--inv-line)]"><span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color:var(--inv-accent)] shadow-[0_0_12px_var(--inv-accent)]" /></div>
              <div aria-hidden className="absolute -inset-[5%] rounded-full border border-[color:var(--inv-accent)] opacity-60" />
              <div aria-hidden className="absolute inset-0 rounded-full shadow-[0_0_80px_-10px_var(--inv-accent)] opacity-60" />
              <div className="relative h-full w-full overflow-hidden rounded-full">{pic("h-full w-full !rounded-full")}</div>
            </div>
            <h1 className="mt-10 text-balance text-[clamp(2.5rem,11vw,4.2rem)] leading-[1.08]"><Names ctx={ctx} /></h1>
            <div className="mt-4 flex items-center gap-3 text-[color:var(--inv-accent)]">
              <span aria-hidden className="h-px w-10 bg-current opacity-60" /><Sparkles size={14} aria-hidden />
              <span className={`${tk.serif} text-sm tracking-[0.32em] text-[color:var(--inv-ink)]`}>{parts({ day: "2-digit" })} · {parts({ month: "2-digit" })} · {parts({ year: "numeric" })}</span>
              <Sparkles size={14} aria-hidden /><span aria-hidden className="h-px w-10 bg-current opacity-60" />
            </div>
            <p className={`mt-2 text-xs tracking-[0.22em] uppercase ${tk.muted}`}>{event.venue}</p>
            {guestCard}
            {open}
          </div>
        </div>
      </Shell>
    );
  }

  if (variant === "bloom") {
    return (
      <Shell section={section} ctx={ctx} bare>
        <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(90%_60%_at_50%_30%,var(--inv-surface),var(--inv-bg))]" />
        {effects && <FloatLayer kind={particleKindFor(design.art)} />}
        <div className="relative mx-auto flex min-h-[100svh] max-w-md flex-col items-center justify-center px-6 pb-14 pt-24 text-center">
          <div className="inv-seq flex w-full flex-col items-center">
            {kicker}
            <div className="relative mt-8 w-[64%] max-w-[15.5rem]">
              <div aria-hidden className="absolute -inset-2 rounded-t-full border border-[color:var(--inv-line)]" />
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-full shadow-[0_30px_60px_-30px_color-mix(in_srgb,var(--inv-ink)_45%,transparent)]">{pic("h-full w-full", true)}</div>
              <CornerArt pack={design.art} className="inv-bloom absolute -left-[30%] -top-[12%] w-[72%] text-[color:var(--inv-accent)]" />
              <CornerArt pack={design.art} className="inv-bloom absolute -bottom-[14%] -right-[30%] w-[72%] scale-[-1] text-[color:var(--inv-accent)] [animation-delay:.25s]" />
            </div>
            <p className={`${tk.serif} mt-12 text-xs uppercase tracking-[0.4em] ${tk.muted}`}>Bersama keluarga, kami</p>
            <h1 className="mt-2 text-balance text-[clamp(2.6rem,12vw,4.4rem)] leading-[1.1]"><Names ctx={ctx} /></h1>
            <Ornament kind={design.ornament} className="mx-auto mt-3 h-6 w-48 text-[color:var(--inv-accent)]" />
            <p className={`${tk.serif} mt-3 text-lg italic`}>{short}</p>
            {guestCard}
            {open}
          </div>
        </div>
      </Shell>
    );
  }

  if (variant === "javanese") {
    return (
      <Shell section={section} ctx={ctx} bare forceDark>
        <div aria-hidden className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,var(--inv-deep),color-mix(in_srgb,var(--inv-deep)_82%,var(--inv-accent))_55%,var(--inv-deep))]" />
        {effects && <FloatLayer kind={particleKindFor(design.art)} />}
        <div className="relative mx-auto flex min-h-[100svh] max-w-md flex-col items-center justify-center px-6 pb-16 pt-16 text-center">
          <div className="inv-seq flex w-full flex-col items-center">
            <p className={`${tk.serif} text-[11px] uppercase tracking-[0.5em] text-[color:var(--inv-accent)]`}>{str(section, "kicker") || "Pawiwahan"}</p>
            <div className="relative mt-7 w-[62%] max-w-[15rem]">
              {/* Gebyok: lengkung bertingkat seperti pintu ukir Jawa. */}
              <div aria-hidden className="absolute -inset-4 rounded-t-[48%] border-2 border-[color:var(--inv-accent)] opacity-80" />
              <div aria-hidden className="absolute -inset-2 rounded-t-[48%] border border-[color:var(--inv-line)]" />
              <span aria-hidden className="absolute -top-9 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border border-[color:var(--inv-accent)] bg-[color:var(--inv-deep)]" />
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-[46%]">{pic("h-full w-full !rounded-none")}</div>
            </div>
            <h1 className={`${tk.serif} mt-10 text-balance text-[clamp(2.1rem,9vw,3.4rem)] uppercase leading-[1.12] tracking-[0.08em]`}>
              {event.groomName}<span className={`${tk.script} mx-3 inline-block align-middle text-[0.9em] normal-case tracking-normal text-[color:var(--inv-accent)]`}>&amp;</span>{event.brideName}
            </h1>
            <Ornament kind={design.ornament} className="mx-auto mt-4 h-6 w-52 text-[color:var(--inv-accent)]" />
            <p className={`${tk.serif} mt-3 tracking-[0.2em]`}>{parts({ weekday: "long" })}, {short}</p>
            {guestCard}
            {open}
          </div>
        </div>
      </Shell>
    );
  }

  if (variant === "deco") {
    const octagon = "polygon(30% 0, 70% 0, 100% 22%, 100% 78%, 70% 100%, 30% 100%, 0 78%, 0 22%)";
    return (
      <Shell section={section} ctx={ctx} bare forceDark>
        <div aria-hidden className="absolute inset-0 -z-20 bg-[color:var(--inv-deep)]" />
        {effects && <FloatLayer kind={particleKindFor(design.art)} />}
        <div className="relative mx-auto flex min-h-[100svh] max-w-md flex-col items-center justify-center px-8 pb-16 pt-28 text-center">
          <div className="inv-seq flex w-full flex-col items-center">
            <p className="text-[10px] uppercase tracking-[0.6em] text-[color:var(--inv-accent)]">{str(section, "kicker")}</p>
            <div className="relative mt-8 aspect-[4/5] w-[62%] max-w-[15rem]">
              <div aria-hidden className="absolute -inset-3 bg-[color:var(--inv-accent)] opacity-90" style={{ clipPath: octagon }} />
              <div aria-hidden className="absolute -inset-[7px] bg-[color:var(--inv-deep)]" style={{ clipPath: octagon }} />
              <div aria-hidden className="absolute -inset-[4px] bg-[color:var(--inv-accent)] opacity-60" style={{ clipPath: octagon }} />
              <div className="absolute inset-0 overflow-hidden" style={{ clipPath: octagon }}>{pic("h-full w-full !rounded-none")}</div>
            </div>
            <h1 className={`${tk.serif} mt-10 text-balance text-[clamp(2rem,9vw,3.3rem)] uppercase leading-[1.15] tracking-[0.18em] ${design.foil ? "inv-foil" : ""}`}>{event.groomName}</h1>
            <span className="my-1 flex items-center gap-3 text-[color:var(--inv-accent)]"><span aria-hidden className="h-px w-12 bg-current" /><span className={`${tk.script} text-3xl`}>&amp;</span><span aria-hidden className="h-px w-12 bg-current" /></span>
            <h1 className={`${tk.serif} text-balance text-[clamp(2rem,9vw,3.3rem)] uppercase leading-[1.15] tracking-[0.18em] ${design.foil ? "inv-foil" : ""}`}>{event.brideName}</h1>
            <div className="mt-6 flex items-center gap-3 border-y border-[color:var(--inv-accent)] px-4 py-2 text-[11px] uppercase tracking-[0.4em]">
              <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-[color:var(--inv-accent)]" />{parts({ day: "2-digit" })}.{parts({ month: "2-digit" })}.{parts({ year: "numeric" })}<span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-[color:var(--inv-accent)]" />
            </div>
            {guestCard}
            {open}
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell section={section} ctx={ctx} bare>
      {photo && <div aria-hidden data-parallax="0.1" className="absolute -inset-y-[8%] inset-x-0 -z-10 bg-cover opacity-[0.16]" style={{ backgroundImage: `url(${photo})`, backgroundPosition: event.coverFocus || "50% 30%" }} />}
      {effects && <FloatLayer kind={particleKindFor(design.art)} />}
      {design.frame ? <MinangFrame /> : <div aria-hidden className="pointer-events-none absolute inset-4 border border-[color:var(--inv-line)] sm:inset-8" />}
      <div className="relative flex min-h-[100svh] flex-col items-center justify-center px-6 py-16 text-center">
        <div className="inv-seq flex w-full flex-col items-center">
          {kicker}
          <MonogramSeal a={initialsOf(event.groomName)} b={initialsOf(event.brideName)} pack={design.art} className="mt-6 w-40 sm:w-48" />
          <h1 className="mt-6 text-balance text-[clamp(2.8rem,12vw,5rem)] leading-[1.05]"><Names ctx={ctx} /></h1>
          <Ornament kind={design.ornament} className="mx-auto mt-4 h-5 w-44 text-[color:var(--inv-accent)]" />
          <p className={`${tk.serif} mt-4 text-lg tracking-[0.18em]`}>{short}</p>
          <p className={`mt-1 text-xs ${tk.muted}`}>{event.venue}</p>
          {guestCard}
          {open}
        </div>
      </div>
    </Shell>
  );
}

// ---------- isi ----------

function Greeting({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const text = isHidden(section, "text") ? "" : personal(str(section, "text") || ctx.event.coverNote || "Dengan penuh kebahagiaan dan rasa syukur, kami mengundang Anda untuk hadir di hari istimewa kami.", ctx);
  const heading = personal(str(section, "heading"), ctx);
  if (section.variant === "editorial") {
    return (
      <Shell section={{ ...section, style: { ...section.style, align: "left" } }} ctx={ctx}>
        <Kicker text={str(section, "title")} ctx={ctx} />
        <h2 className={`${tk.serif} mt-4 text-balance text-[clamp(2.4rem,7vw,4.2rem)] leading-[1.02]`}>{heading}</h2>
        <p className={`mt-6 max-w-xl whitespace-pre-line text-base leading-8 ${tk.muted}`}>{text}</p>
      </Shell>
    );
  }
  return (
    <Shell section={section} ctx={ctx}>
      <Kicker text={str(section, "title")} ctx={ctx} />
      {heading && <h2 className={`${tk.script} mt-5 text-balance text-[clamp(2rem,8.5vw,3rem)] leading-tight sm:text-5xl`}>{heading}</h2>}
      <p className={`mx-auto mt-6 max-w-xl whitespace-pre-line text-sm leading-8 ${tk.muted}`}>{text}</p>
    </Shell>
  );
}

function QuoteSection({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const text = isHidden(section, "text") ? "" : str(section, "text") || ctx.event.quote || "";
  const source = isHidden(section, "source") ? "" : str(section, "source") || ctx.event.quoteSource || "";
  if (!text) return null;
  if (section.variant === "big") {
    return (
      <Shell section={section} ctx={{ ...ctx }}>
        <Quote className="mx-auto text-[color:var(--inv-accent)]" size={34} />
        <blockquote className={`${tk.serif} mt-5 text-balance text-[clamp(1.5rem,4.2vw,2.5rem)] leading-snug`}>{text}</blockquote>
        {source && <p className={`mt-6 text-sm ${tk.muted}`}>{source}</p>}
      </Shell>
    );
  }
  return (
    <Shell section={section} ctx={ctx}>
      <figure className={`mx-auto max-w-lg px-6 py-7 ${card}`}>
        <Quote className="mx-auto text-[color:var(--inv-accent)]" size={22} />
        <blockquote className="mt-3 text-sm italic leading-7">{text}</blockquote>
        {source && <figcaption className={`mt-3 text-[11px] tracking-[0.2em] uppercase ${tk.muted}`}>{source}</figcaption>}
      </figure>
    </Shell>
  );
}

function Couple({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const { event } = ctx;
  const people = [
    { name: event.groomName, photo: event.groomPhoto, parents: parentDescription(event.groomParents, "pria") },
    { name: event.brideName, photo: event.bridePhoto, parents: parentDescription(event.brideParents, "wanita") },
  ];
  const head = <Heading section={section} ctx={ctx} />;
  if (section.variant === "stack") {
    return (
      <Shell section={{ ...section, style: { ...section.style, width: "wide" } }} ctx={ctx}>
        {head}
        <div className="mt-12 grid gap-12">
          {people.map((p, i) => (
            <div key={p.name} className={`grid items-center gap-6 sm:grid-cols-2 sm:gap-12 ${i % 2 ? "sm:[&>*:first-child]:order-2" : ""}`}>
              <Photo src={p.photo} alt={p.name} pack={ctx.design.art} initial={initialsOf(p.name)} className="aspect-[4/5] w-full" />
              <div className="text-left">
                <p className="font-[family-name:var(--inv-display)] text-5xl text-[color:var(--inv-accent)] opacity-60">0{i + 1}</p>
                <h3 className={`${tk.serif} mt-2 text-3xl sm:text-4xl`}>{p.name}</h3>
                {p.parents && <p className={`mt-3 text-sm leading-7 ${tk.muted}`}>{p.parents}</p>}
              </div>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  const arch = section.variant === "arch";
  if (section.variant === "heritage") {
    return (
      <Shell section={{ ...section, style: { ...section.style, width: "wide" } }} ctx={ctx}>
        {head}
        <div className="relative mt-10 grid gap-10 sm:grid-cols-2 sm:gap-8">
          <span aria-hidden className={`${tk.script} pointer-events-none absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 rounded-full border border-[color:var(--inv-line)] bg-[color:var(--inv-bg)] px-4 py-2 text-4xl text-[color:var(--inv-accent)] sm:block`}>&amp;</span>
          {people.map((p, i) => (
            <article key={p.name} className="relative">
              <Photo src={p.photo} alt={p.name} pack={ctx.design.art} initial={initialsOf(p.name)} className="aspect-[3/4] w-full" />
              <div className="relative mt-5 flex items-start gap-3 text-left">
                <span className={`${tk.serif} shrink-0 text-4xl leading-none text-[color:var(--inv-accent)] opacity-45`}>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className={`${tk.serif} text-2xl sm:text-3xl`}>{p.name}</h3>
                  {p.parents && <p className={`mt-2 text-xs leading-6 ${tk.muted}`}>{p.parents}</p>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell section={section} ctx={ctx}>
      {head}
      <div className="mt-10 grid gap-8 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        {[people[0], null, people[1]].map((p, i) => p ? (
          <div key={p.name} className="text-center">
            <Photo src={p.photo} alt={p.name} arch={arch} pack={ctx.design.art} initial={initialsOf(p.name)} className={arch ? "mx-auto aspect-[3/4] w-40 sm:w-48" : "mx-auto aspect-square w-32 !rounded-full sm:w-40"} />
            <h3 className={`${tk.serif} mt-4 text-2xl`}>{p.name}</h3>
            {p.parents && <p className={`mt-2 text-xs leading-6 ${tk.muted}`}>{p.parents}</p>}
          </div>
        ) : <span key={i} className={`${tk.script} text-center text-4xl text-[color:var(--inv-accent)] sm:text-5xl`}>&</span>)}
      </div>
    </Shell>
  );
}

function groupChild(section: SectionData, type: SectionData["type"], variant: string, content: SectionData["content"], id: string): SectionData {
  return {
    id: `${section.id}-${id}`,
    type,
    variant,
    visible: true,
    content: { ...content },
    style: { ...section.style, bg: "page", decor: false, pad: "md" },
  };
}

/** The familiar six-part workflow keeps greeting, scripture and both profiles together. */
function IntroGroup({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const content = section.content;
  const nested = { ...ctx, nested: true };
  const greeting = groupChild(section, "greeting", String(content.greetingVariant ?? "center"), {
    title: content.greetingTitle ?? "", heading: content.greetingHeading ?? "", text: content.greetingText ?? "",
  }, "greeting");
  const quote = groupChild(section, "quote", String(content.quoteVariant ?? "card"), {
    text: content.quoteText ?? "", source: content.quoteSource ?? "",
  }, "quote");
  const couple = groupChild(section, "couple", section.variant, {
    kicker: content.coupleKicker ?? "", title: content.coupleTitle ?? "",
  }, "couple");
  return (
    <Shell section={section} ctx={ctx} bare>
      <div className="grid">
        <Greeting section={greeting} ctx={nested} />
        {str(quote, "text") && <QuoteSection section={quote} ctx={nested} />}
        {isLuxeVariant(couple.variant)
          ? <Shell section={couple} ctx={nested}><LuxeBody section={couple} ctx={nested} variant={couple.variant as LuxeVariant} /></Shell>
          : <Couple section={couple} ctx={nested} />}
      </div>
    </Shell>
  );
}

/** Optional photo and gift content is kept tidy in the final one of six primary sections. */
function FinaleGroup({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const content = section.content;
  const nested = { ...ctx, nested: true };
  const gallery = groupChild(section, "gallery", String(content.galleryVariant ?? "grid"), {
    kicker: "Our moments", title: content.galleryTitle ?? "Galeri Foto",
  }, "gallery");
  const rsvp = groupChild(section, "rsvp", "card", {
    kicker: "Konfirmasi kehadiran", title: content.rsvpTitle ?? "RSVP", description: content.rsvpDescription ?? "",
  }, "rsvp");
  const wishes = groupChild(section, "wishes", "a", {
    kicker: "Wedding wish", title: content.wishesTitle ?? "Ucapan & Doa", description: content.wishesDescription ?? "",
  }, "wishes");
  const gift = groupChild(section, "gift", "cards", {
    kicker: "Wedding gift", title: content.giftTitle ?? "Amplop Digital", text: content.giftText ?? "",
  }, "gift");
  const closing = groupChild(section, "closing", section.variant, {
    kicker: content.closingKicker ?? "Thank you", title: content.closingTitle ?? "", message: content.closingMessage ?? "",
  }, "closing");
  return (
    <Shell section={section} ctx={ctx} bare>
      <div className="grid">
        {ctx.event.galleryImages.length > 0 && <GallerySection section={gallery} ctx={nested} />}
        <Rsvp section={rsvp} ctx={nested} />
        <Wishes section={wishes} ctx={nested} />
        {ctx.event.envelopeAccounts.length > 0 && <GiftSection section={gift} ctx={nested} />}
        <Closing section={closing} ctx={nested} />
      </div>
    </Shell>
  );
}

function Countdown({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const diff = now === null ? null : Math.max(0, new Date(ctx.event.eventDate).getTime() - now);
  const parts: [string, number][] = [["Hari", diff === null ? 0 : Math.floor(diff / 86400000)], ["Jam", diff === null ? 0 : Math.floor(diff / 3600000) % 24], ["Menit", diff === null ? 0 : Math.floor(diff / 60000) % 60], ["Detik", diff === null ? 0 : Math.floor(diff / 1000) % 60]];
  const value = (n: number) => (diff === null ? "--" : String(n).padStart(2, "0"));
  return (
    <Shell section={section} ctx={ctx}>
      <Heading section={section} ctx={ctx} />
      {section.variant === "line" ? (
        <div className="inv-countdown-line mt-10 flex items-end justify-center gap-4 sm:gap-8">
          {parts.map(([label, n], i) => (
            <div key={label} className="flex items-end gap-4 sm:gap-8">
              <div><p className={`${tk.serif} text-[clamp(2.4rem,11vw,5rem)] leading-none tabular-nums`}>{value(n)}</p><p className={`mt-2 text-xs ${tk.muted}`}>{label}</p></div>
              {i < 3 && <span className="pb-6 text-3xl text-[color:var(--inv-accent)] opacity-60">:</span>}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-4 gap-2 sm:gap-3">
          {parts.map(([label, n]) => (
            <div key={label} className={`px-1 py-4 ${card}`}>
              <p className={`${tk.serif} text-2xl tabular-nums sm:text-4xl`}>{value(n)}</p>
              <p className={`mt-1 text-[10px] tracking-[0.18em] uppercase ${tk.muted}`}>{label}</p>
            </div>
          ))}
        </div>
      )}
      {section.content.showDate !== false && <p className={`mt-6 text-xs tracking-[0.3em] uppercase ${tk.muted}`}>{ctx.fullDate}</p>}
    </Shell>
  );
}

function EventSection({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const { event } = ctx;
  const extra = str(section, "extra").split(/\r?\n/).map((line) => line.split("|").map((p) => p.trim())).filter((p) => p[0]).map(([title, time]) => ({ title, time: time || "" }));
  const items = [
    event.akadTime ? { title: str(section, "akadTitle") || "Akad Nikah", time: event.akadTime, venue: event.akadVenue || event.venue, address: event.akadAddress || event.address } : null,
    event.receptionTime ? { title: str(section, "receptionTitle") || "Resepsi", time: event.receptionTime, venue: event.receptionVenue || event.venue, address: event.receptionAddress || event.address } : null,
    ...extra.map((item) => ({ ...item, venue: event.venue, address: event.address })),
  ].filter((item): item is { title: string; time: string; venue: string; address: string } => Boolean(item));
  const calendar = section.content.showCalendar !== false && (
    <a href={`/api/calendar/${event.slug}`} className={`${btn(true)} mt-8`}><CalendarPlus size={14} /> Simpan Kalender</a>
  );
  const when = (time: string) => invitationTime(time, event.timezone);
  return (
    <Shell section={{ ...section, style: { ...section.style, width: section.style.width === "normal" ? "wide" : section.style.width } }} ctx={ctx}>
      <Heading section={section} ctx={ctx} />
      {section.variant === "timeline" ? (
        <ol className="relative mx-auto mt-10 max-w-md space-y-8 border-l border-[color:var(--inv-line)] pl-8 text-left">
          {items.map((item) => (
            <li key={item.title} className="relative">
              <span className="absolute -left-[39px] top-1 grid h-5 w-5 place-items-center rounded-full border border-[color:var(--inv-accent)] bg-[color:var(--inv-bg)]"><span className="h-2 w-2 rounded-full bg-[color:var(--inv-accent)]" /></span>
              <h3 className={`${tk.serif} text-2xl`}>{item.title}</h3>
              <p className={`mt-1 text-sm ${tk.muted}`}>{ctx.fullDate}</p>
              {item.time && <p className="mt-1 inline-flex items-center gap-2 text-sm"><Clock size={14} className="text-[color:var(--inv-accent)]" /> {when(item.time)}</p>}
              {item.venue && <p className={`mt-2 text-sm font-semibold ${tk.muted}`}>{item.venue}</p>}
              {item.address && <p className={`mt-1 text-xs leading-6 ${tk.muted}`}>{item.address}</p>}
            </li>
          ))}
        </ol>
      ) : section.variant === "list" ? (
        <ul className="mx-auto mt-10 max-w-xl divide-y divide-[color:var(--inv-line)] border-y border-[color:var(--inv-line)] text-left">
          {items.map((item) => (
            <li key={item.title} className="flex items-baseline justify-between gap-6 py-5">
               <div><h3 className={`${tk.serif} text-2xl`}>{item.title}</h3><p className={`mt-1 text-xs ${tk.muted}`}>{item.venue}</p></div>
               <p className={`text-right text-sm ${tk.muted}`}>{ctx.fullDate}<br /><span className="text-[color:var(--inv-ink)]">{when(item.time)}</span></p>
            </li>
          ))}
        </ul>
      ) : section.variant === "heritage" ? (
        <ol className="mt-10 grid gap-3 text-left">
          {items.map((item, i) => (
            <li key={item.title} className={`grid gap-4 p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center ${card}`}>
              <span className={`${tk.serif} text-5xl leading-none text-[color:var(--inv-accent)] opacity-35`}>{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className={`${tk.serif} text-2xl`}>{item.title}</h3>
                <p className={`mt-1 text-xs leading-6 ${tk.muted}`}>{ctx.fullDate}</p>
                {item.venue && <p className="mt-2 text-sm font-semibold">{item.venue}</p>}
                {item.address && <p className={`mt-1 text-xs leading-6 ${tk.muted}`}>{item.address}</p>}
              </div>
              {item.time && <p className="inline-flex items-center gap-2 text-sm font-medium tracking-wide text-[color:var(--inv-accent)] sm:justify-end"><Clock size={14} /> {when(item.time)}</p>}
            </li>
          ))}
        </ol>
      ) : (
        <div className={`mt-10 grid gap-3 ${items.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {items.map((item, i) => {
            const Icon = i === 0 ? Heart : i === 1 ? Sparkles : CalendarDays;
            return (
              <article key={item.title} className={`relative overflow-hidden p-6 text-left ${card}`}>
                <span aria-hidden className={`${tk.serif} pointer-events-none absolute -right-1 -top-3 select-none text-[5.5rem] leading-none text-[color:var(--inv-accent)] opacity-10`}>{String(i + 1).padStart(2, "0")}</span>
                <div className="relative">
                  <Icon className="text-[color:var(--inv-accent)]" size={20} />
                  <h3 className={`${tk.serif} mt-4 text-2xl`}>{item.title}</h3>
                  {item.time && <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium tracking-wide text-[color:var(--inv-accent)]"><Clock size={14} /> {when(item.time)}</p>}
                  <p className={`mt-2 text-xs leading-6 ${tk.muted}`}>{ctx.fullDate}</p>
                  {item.venue && <p className="mt-2 text-sm font-semibold">{item.venue}</p>}
                  {item.address && <p className={`mt-1 text-xs leading-6 ${tk.muted}`}>{item.address}</p>}
                </div>
              </article>
            );
          })}
        </div>
      )}
      {calendar}
    </Shell>
  );
}

function CopyAddress({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={() => { void navigator.clipboard?.writeText(text).then(() => { setDone(true); window.setTimeout(() => setDone(false), 2000); }); }} className={btn(true)}>
      {done ? <Check size={14} /> : <Copy size={14} />} {done ? "Tersalin" : "Salin alamat"}
    </button>
  );
}

function Location({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const { event } = ctx;
  const place = [event.venue, event.address].filter(Boolean).join(", ");
  // Peta tampil dari tautan embed, tautan Google Maps biasa, atau alamat; admin tidak wajib mengisi kode embed.
  const embed = section.content.showMap === false ? null : mapsEmbedUrl({ embed: String(section.content.embedUrl ?? ""), link: event.mapsUrl, address: place });
  const maps = mapsOpenUrl({ link: safeHref(event.mapsUrl), address: place });
  const body = (
    <div className={section.variant === "banner" ? "text-center" : ""}>
      <MapPin className="mx-auto text-[color:var(--inv-accent)]" size={26} />
      <h3 className={`${tk.serif} mt-3 text-2xl sm:text-3xl`}>{event.venue}</h3>
      <p className={`mx-auto mt-2 max-w-md text-sm leading-7 ${tk.muted}`}>{event.address}</p>
      {str(section, "note") && <p className="mx-auto mt-3 max-w-md text-xs italic leading-6 opacity-80">{str(section, "note")}</p>}
      <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
        {maps && <a href={maps} target="_blank" rel="noopener noreferrer" data-track="maps" className={btn()}><MapPin size={14} /> {str(section, "mapsLabel") || "Buka Google Maps"}</a>}
        {place && <CopyAddress text={place} />}
      </div>
    </div>
  );
  return (
    <Shell section={section} ctx={ctx}>
      <Heading section={section} ctx={ctx} />
      <div className={`mt-9 ${section.variant === "banner" ? "" : `p-6 sm:p-8 ${card}`}`}>{body}</div>
      {embed && (
        <div className="mt-6 overflow-hidden rounded-[var(--inv-radius)] border border-[color:var(--inv-line)] bg-[color:var(--inv-surface)]">
          <iframe src={embed} title={`Peta lokasi ${event.venue}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="block aspect-[4/3] w-full border-0 sm:aspect-[16/9]" />
        </div>
      )}
    </Shell>
  );
}

function Story({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const items = useMemo(() => {
    if (ctx.event.loveStoryItems.length) return ctx.event.loveStoryItems;
    return (ctx.event.loveStory || "").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p, i) => ({ id: String(i), dateLabel: null as string | null, title: `Bab ${i + 1}`, description: p }));
  }, [ctx.event.loveStoryItems, ctx.event.loveStory]);
  if (!items.length) return <Shell section={section} ctx={ctx}><Heading section={section} ctx={ctx} /><p className={`mt-6 text-sm ${tk.muted}`}>Kisah cinta diisi di Data acara.</p></Shell>;
  if (section.variant === "cards") {
    return (
      <Shell section={section} ctx={ctx}>
        <Heading section={section} ctx={ctx} />
        <div className="mt-10 grid gap-4 text-left">
          {items.map((item, i) => (
            <article key={item.id} className={`flex gap-5 p-5 ${card}`}>
              <span className={`${tk.serif} text-4xl leading-none text-[color:var(--inv-accent)]`}>{String(i + 1).padStart(2, "0")}</span>
              <div>{item.dateLabel && <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[color:var(--inv-accent)]">{item.dateLabel}</p>}<h3 className={`${tk.serif} mt-1 text-xl`}>{item.title}</h3><p className={`mt-2 whitespace-pre-line text-sm leading-7 ${tk.muted}`}>{item.description}</p></div>
            </article>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell section={section} ctx={ctx}>
      <Heading section={section} ctx={ctx} />
      <ol className="relative mt-12 space-y-8 before:absolute before:left-[7px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-[color:var(--inv-line)] sm:before:left-1/2">
        {items.map((item, i) => (
          <li key={item.id} className={`relative pl-8 text-left sm:w-1/2 sm:pl-0 ${i % 2 === 0 ? "sm:pr-10 sm:text-right" : "sm:ml-auto sm:pl-10"}`}>
            <span className={`absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[color:var(--inv-accent)] bg-[color:var(--inv-bg)] ${i % 2 === 0 ? "sm:-right-[7px] sm:left-auto" : "sm:-left-[7px]"}`} />
            {item.dateLabel && <p className="text-[10px] font-semibold tracking-[0.25em] uppercase text-[color:var(--inv-accent)]">{item.dateLabel}</p>}
            <h3 className={`${tk.serif} mt-2 text-xl`}>{item.title}</h3>
            <p className={`mt-2 whitespace-pre-line text-sm leading-7 ${tk.muted}`}>{item.description}</p>
          </li>
        ))}
      </ol>
    </Shell>
  );
}

function GallerySection({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const images = ctx.event.galleryImages.slice(0, 16);
  const [active, setActive] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const touch = useRef<number | null>(null);
  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") setActive((c) => (c === null ? c : (c + 1) % images.length));
      if (e.key === "ArrowLeft") setActive((c) => (c === null ? c : (c - 1 + images.length) % images.length));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, images.length]);
  const names = `${ctx.event.groomName} & ${ctx.event.brideName}`;
  const thumb = (src: string, i: number, cls: string) => (
    <button key={src + i} type="button" onClick={() => setActive(i)} aria-label={`Perbesar foto ${i + 1}`} className={`group relative overflow-hidden rounded-[var(--inv-radius)] ${cls}`}>
      <img src={src} alt={`${names}, foto ${i + 1}`} loading="lazy" className="h-full w-full object-cover transition duration-[1200ms] ease-out group-hover:scale-105" />
    </button>
  );
  const go = (delta: number) => setSlide((c) => (c + delta + images.length) % images.length);
  return (
    <Shell section={{ ...section, style: { ...section.style, width: section.style.width === "normal" ? "wide" : section.style.width } }} ctx={ctx}>
      <Heading section={section} ctx={ctx} />
      {images.length === 0 ? <p className={`mt-8 text-sm ${tk.muted}`}>Foto galeri diunggah di bagian Foto dan musik.</p> : section.variant === "slider" ? (
        // Carousel dengan transform, bukan area gulir, jadi halaman tidak pernah punya gulir horizontal.
        <div className="mt-9" onTouchStart={(e) => { touch.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (touch.current !== null) { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); } touch.current = null; }}>
          <div className="relative overflow-hidden rounded-[var(--inv-radius)] border border-[color:var(--inv-line)]">
            <div className="flex transition-transform duration-[900ms] ease-[cubic-bezier(.22,.7,.2,1)]" style={{ transform: `translate3d(-${slide * 100}%,0,0)` }}>
              {images.map((src, i) => (
                <button key={src + i} type="button" onClick={() => setActive(i)} aria-label={`Perbesar foto ${i + 1}`} className="aspect-[4/5] w-full shrink-0 sm:aspect-[16/10]"><img src={src} alt={`${names}, foto ${i + 1}`} loading="lazy" className="h-full w-full object-cover" /></button>
              ))}
            </div>
            <button type="button" onClick={() => go(-1)} aria-label="Foto sebelumnya" className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white backdrop-blur"><ChevronLeft size={20} /></button>
            <button type="button" onClick={() => go(1)} aria-label="Foto berikutnya" className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white backdrop-blur"><ChevronRight size={20} /></button>
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Pilih foto">
            {images.map((_, i) => <button key={i} type="button" role="tab" aria-selected={slide === i} aria-label={`Foto ${i + 1}`} onClick={() => setSlide(i)} className={`h-1.5 rounded-full transition-all ${slide === i ? "w-8 bg-[color:var(--inv-accent)]" : "w-3 bg-[color:var(--inv-line)]"}`} />)}
          </div>
        </div>
      ) : section.variant === "editorial" ? (
        <div className="mt-9 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          {images.map((src, i) => thumb(src, i, i === 0 ? "col-span-2 row-span-2 aspect-[4/5] sm:aspect-[3/2]" : "aspect-square"))}
        </div>
      ) : section.variant === "masonry" ? (
        <div className="mt-9 columns-2 gap-3 sm:columns-3 [&>button]:mb-3 [&>button]:block [&>button]:w-full [&_img]:h-auto">
          {images.map((src, i) => thumb(src, i, ""))}
        </div>
      ) : (
        <div className="mt-9 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          {images.map((src, i) => thumb(src, i, `aspect-square ${i === 0 ? "col-span-2 aspect-[4/5] sm:col-span-2 sm:aspect-[16/11]" : ""}`))}
        </div>
      )}
      {active !== null && (
        <div role="dialog" aria-modal="true" aria-label="Pratinjau foto" className="fixed inset-0 z-[90] flex flex-col bg-[#160406]/95 text-white" onClick={() => setActive(null)}>
          <div className="flex items-center justify-between p-4"><span className="text-xs tracking-[0.25em] uppercase opacity-70">{active + 1} / {images.length}</span><button type="button" onClick={() => setActive(null)} aria-label="Tutup" className="grid h-11 w-11 place-items-center rounded-full border border-white/25"><X size={20} /></button></div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-8 sm:px-4" onClick={(e) => e.stopPropagation()}>
            <img src={images[active]} alt="" className="max-h-full max-w-full object-contain" />
            <button type="button" onClick={() => setActive((active - 1 + images.length) % images.length)} aria-label="Sebelumnya" className="absolute left-2 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/45"><ChevronLeft /></button>
            <button type="button" onClick={() => setActive((active + 1) % images.length)} aria-label="Berikutnya" className="absolute right-2 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/45"><ChevronRight /></button>
          </div>
        </div>
      )}
    </Shell>
  );
}

function VideoSection({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const url = ctx.event.videoUrl;
  const yt = url?.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)?.[1];
  const vimeo = url?.match(/vimeo\.com\/(\d+)/)?.[1];
  return (
    <Shell section={section} ctx={ctx}>
      <Heading section={section} ctx={ctx} />
      <div className="mt-8 overflow-hidden rounded-[var(--inv-radius)] border border-[color:var(--inv-line)] shadow-2xl">
        {!url ? <div className={`p-10 text-sm ${tk.muted}`}>Tautan video diisi di Data acara.</div>
          : yt ? <iframe src={`https://www.youtube-nocookie.com/embed/${yt}`} title="Video prewedding" allow="encrypted-media; picture-in-picture" allowFullScreen className="aspect-video w-full" />
          : vimeo ? <iframe src={`https://player.vimeo.com/video/${vimeo}`} title="Video prewedding" allow="fullscreen; picture-in-picture" allowFullScreen className="aspect-video w-full" />
          : /\.(mp4|webm|mov)(\?|$)/i.test(url) ? <video controls playsInline poster={ctx.event.coverImage || undefined} className="aspect-video w-full bg-black"><source src={url} /></video>
          : <div className="flex flex-col items-center gap-3 p-10"><Video className="text-[color:var(--inv-accent)]" /><a href={safeHref(url) || "#"} target="_blank" rel="noreferrer" className={btn()}><Play size={14} /> Tonton Video</a></div>}
      </div>
    </Shell>
  );
}

function Livestream({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const url = safeHref(ctx.event.liveStreamUrl);
  return (
    <Shell section={section} ctx={ctx}>
      <div className={`p-8 ${card}`}>
        <Video className="mx-auto text-[color:var(--inv-accent)]" size={28} />
        <h2 className={`${tk.serif} mt-3 text-2xl sm:text-3xl`}>{str(section, "title")}</h2>
        <p className={`mx-auto mt-3 max-w-md text-sm leading-7 ${tk.muted}`}>{str(section, "text")}</p>
        {url ? <a href={url} target="_blank" rel="noreferrer" className={`${btn()} mt-6`}><Video size={15} /> {str(section, "label") || "Tonton Live"}</a> : <p className="mt-5 text-xs opacity-60">Tautan live streaming diisi di Data acara.</p>}
      </div>
    </Shell>
  );
}

function Rsvp({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  return (
    <Shell section={section} ctx={ctx}>
      <Heading section={section} ctx={ctx} titleKey="title" description={str(section, "description")} />
      <div className={`mt-8 text-left ${section.variant === "plain" ? "" : `p-6 sm:p-8 ${card}`}`}><RsvpPanel event={ctx.event} guest={ctx.guest} /></div>
    </Shell>
  );
}

function Wishes({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  return (
    <Shell section={{ ...section, style: { ...section.style, width: section.style.width === "normal" ? "wide" : section.style.width } }} ctx={ctx}>
      <Heading section={section} ctx={ctx} description={str(section, "description")} />
      <div className="mt-9 text-left"><WishesPanel slug={ctx.event.slug} initial={ctx.event.wishes} defaultName={ctx.guest?.name} /></div>
    </Shell>
  );
}

function GiftSection({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const [copied, setCopied] = useState<string | null>(null);
  const accounts = ctx.event.envelopeAccounts;
  const copy = async (id: string, value: string) => { try { await navigator.clipboard.writeText(value); setCopied(id); setTimeout(() => setCopied(null), 1800); } catch { /* clipboard tidak tersedia */ } };
  const copyBtn = (a: (typeof accounts)[number]) => (
    <button type="button" onClick={() => copy(a.id, a.accountNumber)} className={`inline-flex min-h-10 items-center gap-2 border px-4 text-[10px] font-semibold tracking-[0.16em] uppercase ${tk.buttonGhost}`}>{copied === a.id ? <><Check size={13} /> Tersalin</> : <><Copy size={13} /> Salin nomor</>}</button>
  );
  return (
    <Shell section={section} ctx={ctx}>
      <Heading section={section} ctx={ctx} description={str(section, "text")} />
      {accounts.length === 0 ? <p className={`mt-8 text-sm ${tk.muted}`}>Rekening diisi di Data acara.</p> : section.variant === "compact" ? (
        <ul className="mt-8 divide-y divide-[color:var(--inv-line)] border-y border-[color:var(--inv-line)] text-left">
          {accounts.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div><p className={`${tk.serif} text-lg`}>{a.provider}</p><p className={`text-xs ${tk.muted}`}>a.n. {a.holder}</p></div>
              <div className="flex items-center gap-3"><span className="font-mono tracking-wider">{a.accountNumber}</span>{copyBtn(a)}</div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {accounts.map((a) => (
            <article key={a.id} className={`p-5 text-left ${card}`}>
              <div className="flex items-center justify-between"><p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[color:var(--inv-accent)]">{a.kind === "EWALLET" ? "E-Wallet" : "Bank"}</p><Gift size={16} className="text-[color:var(--inv-accent)]" /></div>
              <p className={`${tk.serif} mt-2 text-xl`}>{a.provider}</p>
              <div className="mt-3 rounded-[calc(var(--inv-radius)/1.6)] border border-dashed border-[color:var(--inv-line)] px-4 py-3">
                <p className="font-mono text-base tracking-[0.14em] break-all sm:text-lg">{a.accountNumber}</p>
                <p className={`mt-1 text-[11px] ${tk.muted}`}>a.n. {a.holder}</p>
              </div>
              <div className="mt-4">{copyBtn(a)}</div>
            </article>
          ))}
        </div>
      )}
    </Shell>
  );
}

function Contact({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const phone = str(section, "phone");
  const wa = waHref(section.content.whatsapp, `Halo, saya tamu undangan ${ctx.event.groomName} & ${ctx.event.brideName}.`);
  const email = str(section, "email");
  const links = [
    wa && { key: "wa", label: "WhatsApp", href: wa, icon: MessageCircle },
    phone && { key: "tel", label: "Telepon", href: `tel:${phone.replace(/[^0-9+]/g, "")}`, icon: Phone, detail: phone },
    email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && { key: "mail", label: "Email", href: `mailto:${email}`, icon: Mail, detail: email },
    safeHref(section.content.instagram) && { key: "ig", label: "Instagram", href: safeHref(section.content.instagram)!, icon: Instagram },
    safeHref(section.content.tiktok) && { key: "tt", label: "TikTok", href: safeHref(section.content.tiktok)!, icon: Play },
    safeHref(section.content.facebook) && { key: "fb", label: "Facebook", href: safeHref(section.content.facebook)!, icon: Facebook },
    safeHref(section.content.youtube) && { key: "yt", label: "YouTube", href: safeHref(section.content.youtube)!, icon: Youtube },
    safeHref(section.content.website) && { key: "web", label: "Website", href: safeHref(section.content.website)!, icon: Globe },
  ].filter(Boolean) as { key: string; label: string; href: string; icon: typeof Mail; detail?: string }[];
  return (
    <Shell section={section} ctx={ctx}>
      <Heading section={section} ctx={ctx} description={str(section, "text")} />
      {links.length === 0 ? <p className={`mt-8 text-sm ${tk.muted}`}>Isi nomor atau tautan di pengaturan bagian ini.</p> : section.variant === "list" ? (
        <ul className="mt-8 divide-y divide-[color:var(--inv-line)] border-y border-[color:var(--inv-line)] text-left">
          {links.map((l) => (
            <li key={l.key}><a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="flex min-h-14 items-center gap-4 py-3 hover:text-[color:var(--inv-accent)]"><l.icon size={18} className="text-[color:var(--inv-accent)]" /><span className="flex-1">{l.label}</span>{l.detail && <span className={`text-sm ${tk.muted}`}>{l.detail}</span>}</a></li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {links.map((l) => <a key={l.key} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={btn(true)}><l.icon size={15} /> {l.label}</a>)}
        </div>
      )}
    </Shell>
  );
}

function Closing({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const { event, design } = ctx;
  const message = isHidden(section, "message") ? "" : str(section, "message") || event.closingMessage || "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara berkenan hadir dan memberikan doa restu.";
  const names = <Names ctx={ctx} />;
  const frame = design.frame && <MinangFrame className="opacity-40" />;
  if (section.variant === "split") {
    return (
      <Shell section={{ ...section, style: { ...section.style, align: "left", width: "wide" } }} ctx={ctx}>
        {frame}
        <div className="grid items-end gap-8 pb-16 sm:grid-cols-[1.2fr_1fr] sm:gap-14">
          <h2 className={`${tk.script} max-w-[9.5ch] break-words text-[clamp(2.15rem,8vw,4rem)] leading-[0.98] sm:max-w-none sm:text-[clamp(3rem,5.5vw,5.5rem)]`}>
            <span className="block sm:inline">{event.groomName}</span>
            <span className="mx-2 block text-[0.48em] text-[color:var(--inv-accent)] sm:inline" style={design.foil ? { WebkitTextFillColor: "var(--inv-accent)" } : undefined}>&amp;</span>
            <span className="block sm:inline">{event.brideName}</span>
          </h2>
          <div><Kicker text={str(section, "kicker")} ctx={ctx} /><p className="mt-3 whitespace-pre-line text-sm leading-7 opacity-90">{message}</p><p className="mt-5 text-xs tracking-[0.25em] uppercase opacity-60">{ctx.fullDate}</p></div>
        </div>
      </Shell>
    );
  }
  if (section.variant === "heritage") {
    return (
      <Shell section={section} ctx={ctx}>
        {frame}
        <div className="relative mx-auto max-w-2xl pb-16">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-10 h-[calc(100%-4rem)] w-px -translate-x-1/2 bg-[color:var(--inv-line)]" />
          <MonogramSeal a={initialsOf(event.groomName)} b={initialsOf(event.brideName)} pack={design.art} className="relative mx-auto w-40 sm:w-48" />
          <div className="relative mt-7 bg-[color:var(--inv-bg)] px-4">
            <Kicker text={str(section, "kicker")} ctx={ctx} />
            {str(section, "title") && <h2 className={`${tk.serif} mt-3 text-3xl`}>{str(section, "title")}</h2>}
          </div>
          <p className="relative mx-auto mt-5 max-w-xl bg-[color:var(--inv-bg)] px-4 whitespace-pre-line text-sm leading-7 opacity-90">{message}</p>
          <div className="relative mt-8 bg-[color:var(--inv-bg)] px-4">
            <p className={`${tk.script} text-4xl sm:text-5xl`}>{names}</p>
            <p className="mt-3 text-[11px] tracking-[0.3em] uppercase opacity-60">{ctx.fullDate}</p>
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell section={section} ctx={ctx}>
      {frame}
      <div className="pb-16">
        <MonogramSeal a={initialsOf(event.groomName)} b={initialsOf(event.brideName)} pack={design.art} className="mx-auto w-36 sm:w-44" />
        <div className="mt-6"><Kicker text={str(section, "kicker")} ctx={ctx} /></div>
        {str(section, "title") && <h2 className={`${tk.serif} mt-3 text-3xl`}>{str(section, "title")}</h2>}
        <p className="mx-auto mt-4 max-w-xl whitespace-pre-line text-sm leading-7 opacity-90">{message}</p>
        <p className={`${tk.script} mt-8 text-4xl sm:text-5xl`}>{names}</p>
        <p className="mt-3 text-[11px] tracking-[0.3em] uppercase opacity-60">{ctx.fullDate}</p>
      </div>
    </Shell>
  );
}

function TextBlock({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const image = img(section, "image");
  const url = safeHref(section.content.buttonUrl);
  const copy = (
    <div className={section.variant === "image" ? "text-left" : ""}>
      <Kicker text={str(section, "kicker")} ctx={ctx} />
      {str(section, "title") && <h2 className={`${tk.serif} mt-3 text-balance text-3xl leading-tight sm:text-4xl`}>{str(section, "title")}</h2>}
      <p className={`mt-4 whitespace-pre-line text-sm leading-8 ${tk.muted}`}>{str(section, "body")}</p>
      {url && str(section, "buttonLabel") && <a href={url} target="_blank" rel="noreferrer" className={`${btn()} mt-6`}>{str(section, "buttonLabel")}</a>}
    </div>
  );
  if (section.variant === "image") {
    return <Shell section={{ ...section, style: { ...section.style, width: "wide" } }} ctx={ctx}><div className="grid items-center gap-8 sm:grid-cols-2 sm:gap-12"><Photo src={image} alt={str(section, "title")} pack={ctx.design.art} className="aspect-[4/5] w-full" />{copy}</div></Shell>;
  }
  return <Shell section={section} ctx={ctx}>{copy}</Shell>;
}

function ImageBlock({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  const image = img(section, "image");
  const full = section.variant === "full";
  return (
    <Shell section={section} ctx={ctx} bare={full}>
      <figure>
        <Photo src={image} alt={str(section, "caption") || "Foto"} pack={ctx.design.art} className={full ? "aspect-[16/10] w-full !rounded-none sm:aspect-[21/9]" : "aspect-[4/3] w-full"} />
        {str(section, "caption") && <figcaption className={`mt-3 px-5 text-xs ${tk.muted}`}>{str(section, "caption")}</figcaption>}
      </figure>
    </Shell>
  );
}

export function SectionView({ section, ctx }: { section: SectionData; ctx: Ctx }) {
  if (isLuxeVariant(section.variant)) {
    if (section.type === "cover") return <Shell section={section} ctx={ctx} bare><LuxeCover section={section} ctx={ctx} variant={section.variant}/></Shell>;
    if (section.type === "gallery" && !ctx.event.galleryImages.length) return null;
    if (section.type === "story" && !ctx.event.loveStoryItems.length && !ctx.event.loveStory) return null;
    if (["couple", "event", "story", "gallery"].includes(section.type)) return <Shell section={section} ctx={ctx}><LuxeBody section={section} ctx={ctx} variant={section.variant}/></Shell>;
  }
  switch (section.type) {
    case "cover": return <Cover section={section} ctx={ctx} />;
    case "intro": return <IntroGroup section={section} ctx={ctx} />;
    case "greeting": return <Greeting section={section} ctx={ctx} />;
    case "quote": return <QuoteSection section={section} ctx={ctx} />;
    case "couple": return <Couple section={section} ctx={ctx} />;
    case "countdown": return <Countdown section={section} ctx={ctx} />;
    case "event": return <EventSection section={section} ctx={ctx} />;
    case "location": return <Location section={section} ctx={ctx} />;
    case "story": return <Story section={section} ctx={ctx} />;
    case "gallery": return <GallerySection section={section} ctx={ctx} />;
    case "video": return ctx.event.videoUrl || ctx.instant ? <VideoSection section={section} ctx={ctx} /> : null;
    case "livestream": return ctx.event.liveStreamUrl || ctx.instant ? <Livestream section={section} ctx={ctx} /> : null;
    case "rsvp": return <Rsvp section={section} ctx={ctx} />;
    case "wishes": return <Wishes section={section} ctx={ctx} />;
    case "gift": return ctx.event.envelopeAccounts.length || ctx.instant ? <GiftSection section={section} ctx={ctx} /> : null;
    case "contact": return <Contact section={section} ctx={ctx} />;
    case "closing": return <Closing section={section} ctx={ctx} />;
    case "finale": return <FinaleGroup section={section} ctx={ctx} />;
    case "text": return <TextBlock section={section} ctx={ctx} />;
    case "image": return <ImageBlock section={section} ctx={ctx} />;
    default: return null;
  }
}
