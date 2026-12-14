"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ComponentType } from "react";
import { Music2, Pause } from "lucide-react";
import { CanvasLayer } from "./canvas/layer";
import { designVars, googleFontsHref } from "../design";
import { autoFlexModel } from "./engine";
import { CompatibilityInvitation } from "./compatibility-layout";
import { BlushLayout } from "./themes/blush/layout";
import { blushOpeningSeconds } from "./themes/blush/timing";
import { RomanticLayout } from "./themes/romantic/layout";
import { SunflowerLayout } from "./themes/sunflower/layout";
import { NabawiLayout } from "./themes/nabawi/layout";
import { EverlastingLayout } from "./themes/everlasting/layout";
import { RoyalMalayLayout } from "./themes/royal-malay-heritage/layout";
import { MotionContext } from "./kit/motion";
import { AUTO_FLEX_THEMES } from "./themes";

const BLUSH_FONTS = AUTO_FLEX_THEMES.BLUSH_BLOSSOM.design.fonts;
import type { AutoFlexInvitationProps, ThemeLayoutProps } from "./kit/types";
import styles from "./shell.module.css";

export type { AutoFlexInvitationProps } from "./kit/types";

type MigratedTheme = { Layout: ComponentType<ThemeLayoutProps>; layout: string; theme: string };
const MIGRATED: Partial<Record<string, MigratedTheme>> = {
  BLUSH_BLOSSOM: { Layout: BlushLayout, layout: "blush-v2", theme: "blush" },
  ROMANTIC_01: { Layout: RomanticLayout, layout: "romantic-v2", theme: "romantic" },
  SUNFLOWER_GRACE: { Layout: SunflowerLayout, layout: "sunflower-v2", theme: "sunflower" },
  ISLAMIC_NABAWI: { Layout: NabawiLayout, layout: "nabawi-v2", theme: "nabawi" },
  EVERLASTING_ROYAL_GARDEN: { Layout: EverlastingLayout, layout: "everlasting-v1", theme: "everlasting" },
  ROYAL_MALAY_HERITAGE: { Layout: RoyalMalayLayout, layout: "royal-malay-heritage-v1", theme: "royal-malay-heritage" },
};

export function AutoFlexInvitation(props: AutoFlexInvitationProps) {
  // Migrate one theme at a time; themes without a v2 layout keep the compatibility renderer.
  if (!MIGRATED[props.event.template]) return <CompatibilityInvitation {...props}/>;
  return <AutoFlexShell {...props}/>;
}

function AutoFlexShell({ event, guest, guestName, preview = false, initiallyOpen = false, canvasEditor }: AutoFlexInvitationProps) {
  const { Layout, layout, theme } = MIGRATED[event.template]!;
  const cinematic = event.template === "ROYAL_MALAY_HERITAGE";
  const model = autoFlexModel(event);
  const [opened, setOpened] = useState(initiallyOpen);
  const [opening, setOpening] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState("");
  const heroRef = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openingRemaining = useRef(0);
  const scrollOnOpen = useRef(false);
  const motionEnabled = !reduced && event.design.motion !== "none";
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update(); media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    if (!opening || hidden || !motionEnabled) return;
    const start = performance.now();
    timer.current = setTimeout(() => { setOpened(true); setOpening(false); }, openingRemaining.current);
    return () => {
      if (timer.current) clearTimeout(timer.current);
      openingRemaining.current = Math.max(0, openingRemaining.current - (performance.now() - start));
    };
  }, [opening, hidden, motionEnabled]);
  useEffect(() => {
    if (opening && !motionEnabled) {
      if (timer.current) clearTimeout(timer.current);
      setOpening(false); setOpened(true);
    }
  }, [opening, motionEnabled]);
  useLayoutEffect(() => {
    if (opened && scrollOnOpen.current) {
      scrollOnOpen.current = false;
      heroRef.current?.scrollIntoView({ behavior: "instant", block: "start" });
    }
  }, [opened]);
  useEffect(() => {
    const visibility = () => {
      setHidden(document.hidden);
      if (document.hidden && audio.current) { audio.current.pause(); setPlaying(false); }
    };
    visibility(); document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);
  const play = () => {
    if (!audio.current) return;
    audio.current.volume = .55; setAudioError("");
    void audio.current.play().then(() => setPlaying(true)).catch(() => { setPlaying(false); setAudioError("Musik belum dapat diputar. Ketuk tombol musik untuk mencoba lagi."); });
  };
  const speed = Math.max(.5, Math.min(2, event.design.motionSpeed || 1));
  const onOpen = () => {
    if (opening) {
      if (event.template === "BLUSH_BLOSSOM" || cinematic) {
        if (timer.current) clearTimeout(timer.current);
        setOpened(true); setOpening(false);
      }
      return;
    }
    if (opened && !cinematic) { heroRef.current?.scrollIntoView({ behavior: motionEnabled ? "smooth" : "instant" }); return; }
    if (!opened) play();
    scrollOnOpen.current = !cinematic;
    const seconds = event.template === "BLUSH_BLOSSOM" ? blushOpeningSeconds(event.design.openingDuration, speed) : Math.max(0, event.design.openingDuration ?? 1.4) / speed;
    const duration = motionEnabled && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? seconds * 1000 : 0;
    if (!duration) { setOpened(true); return; }
    openingRemaining.current = duration;
    if (cinematic) setOpened(false);
    if (event.template === "BLUSH_BLOSSOM") setOpened(true);
    setOpening(true);
  };
  const date = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: event.timezone }).format(new Date(event.eventDate));
  // The reference-specific Blush faces are local CSS candidates. Do not let an
  // unused remote stylesheet suspend React's opening hydration during offline QA.
  // Blush memuat font lokal; Google Fonts hanya dimuat bila admin mengganti font bawaannya.
  const blushDefault = event.template === "BLUSH_BLOSSOM" && (Object.keys(BLUSH_FONTS) as (keyof typeof BLUSH_FONTS)[]).every((kind) => event.design.fonts[kind] === BLUSH_FONTS[kind]);
  // Royal Malay's default fonts are already loaded by the root layout.
  const localFonts = cinematic && (Object.keys(BLUSH_FONTS) as (keyof typeof BLUSH_FONTS)[]).every(kind => event.design.fonts[kind] === AUTO_FLEX_THEMES.ROYAL_MALAY_HERITAGE.design.fonts[kind]);
  const fonts = blushDefault || localFonts ? null : googleFontsHref(event.design.fonts);
  const intensity = { subtle: .65, normal: 1, dynamic: 1.25 }[event.design.motionIntensity] ?? 1;
  return <MotionContext value={{ enabled: motionEnabled, parallax: motionEnabled && event.design.effects.parallax, particles: motionEnabled && event.design.effects.particles, intensity, speed }}><div className={styles.root} data-autoflex="1" data-layout={layout} data-theme={theme} data-photo-mode={model.options.photoMode} data-motion={motionEnabled ? "on" : "off"} data-tab-hidden={hidden} style={{ ...designVars(event.design), "--af-duration": `${(event.design.openingDuration ?? 1.4) / speed}s` } as CSSProperties}>
    {fonts && <link rel="stylesheet" href={fonts} precedence="default"/>}
    <CanvasLayer template={event.template} edits={event.design.canvas} editor={canvasEditor}/>
    {event.musicUrl && <audio ref={audio} src={event.musicUrl} loop preload="none" onPause={() => setPlaying(false)} onError={() => { setPlaying(false); setAudioError("File musik tidak dapat dimuat."); }}/>}
    <div className={styles.column} data-local-fonts={localFonts || undefined}><Layout event={event} guest={guest} guestName={guestName} preview={preview} model={model} recipient={guest?.name || guestName || "Tamu Undangan"} date={date} opened={opened} opening={opening} onOpen={onOpen} heroRef={heroRef}/></div>
    {event.musicUrl && <button type="button" className={styles.music} data-playing={playing} aria-label={playing ? "Jeda musik" : "Putar musik"} aria-pressed={playing} title={event.musicTitle || "Musik latar"} onClick={() => { if (playing) { audio.current?.pause(); setPlaying(false); } else play(); }}>{playing ? <Pause size={19}/> : <Music2 size={19}/>}</button>}
    {audioError && <div className={styles.notice}><p role="status">{audioError}</p></div>}
  </div></MotionContext>;
}
