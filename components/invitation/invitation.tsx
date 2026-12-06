"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Home, Images, MessageCircleHeart, Music2, Pause, Send } from "lucide-react";
import { designVars, googleFontsHref, type Design, type SectionData } from "./design";
import { resolveDesign, sanitizeSections } from "./resolve";
import { SectionView, type Ctx } from "./sections";
import { SECTION_DEFS } from "./registry";
import type { InvitationEvent, InvitationGuest } from "./types";
import { orderSections } from "@/lib/invitation-order";
import { isAutoFlexKey } from "./auto-flex/catalog";
import { AutoFlexInvitation } from "./auto-flex/invitation";

type EditorMessage =
  | { source: "javiera-editor"; type: "update"; template: string; design: unknown; sections: unknown }
  | { source: "javiera-editor"; type: "event"; patch: Record<string, unknown> }
  | { source: "javiera-editor"; type: "focus"; id: string }
  | { source: "javiera-editor"; type: "replay" }
  | { source: "javiera-editor"; type: "close" }
  | { source: "javiera-editor"; type: "ping" };

// Data acara yang boleh diganti dari editor secara langsung. Kunci lain diabaikan.
const PATCHABLE = new Set([
  "groomName", "brideName", "groomParents", "brideParents", "eventDate", "timezone", "akadTime", "receptionTime", "venue", "address",
  "akadVenue", "akadAddress", "receptionVenue", "receptionAddress", "mapsUrl",
  "coverImage", "coverFocus", "groomPhoto", "bridePhoto", "galleryImages", "musicUrl", "musicTitle", "videoUrl", "liveStreamUrl", "instagramUrl",
  "coverNote", "closingMessage", "quote", "quoteSource", "envelopeAccounts", "loveStoryItems", "loveStory",
]);

const NAV: { type: SectionData["type"]; grouped?: boolean; label: string; icon: typeof Home }[] = [
  { type: "event", label: "Acara", icon: CalendarDays }, { type: "gallery", grouped: true, label: "Galeri", icon: Images },
  { type: "rsvp", grouped: true, label: "RSVP", icon: Send }, { type: "wishes", grouped: true, label: "Ucapan", icon: MessageCircleHeart },
];

export function Invitation(props: { event: InvitationEvent; guest?: InvitationGuest | null; guestName?: string; preview?: boolean; initiallyOpen?: boolean }) {
  return isAutoFlexKey(props.event.template) ? <AutoFlexInvitation {...props}/> : <LegacyInvitation {...props}/>;
}

function LegacyInvitation({ event: initialEvent, guest, preview = false }: { event: InvitationEvent; guest?: InvitationGuest | null; preview?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [event, setEvent] = useState<InvitationEvent>(initialEvent);
  const [design, setDesign] = useState<Design>(initialEvent.design);
  const [sections, setSections] = useState<SectionData[]>(initialEvent.sections);
  const [js, setJs] = useState(false);
  const hasCover = sections.some((s) => s.type === "cover" && s.visible);
  const [opened, setOpened] = useState(!hasCover);
  const [replayKey, setReplayKey] = useState(0);
  const openTarget = useRef<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const hasMusic = Boolean(event.musicUrl) && !preview;

  useEffect(() => setJs(true), []);

  useEffect(() => {
    const startMusic = () => {
      if (!audio.current) return;
      audio.current.volume = 0.55;
      audio.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    };
    window.addEventListener("javiera-open-interaction", startMusic);
    return () => window.removeEventListener("javiera-open-interaction", startMusic);
  }, []);

  const scrollTo = useCallback((id: string) => window.requestAnimationFrame(() => document.getElementById(`sec-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })), []);
  const visible = useMemo(() => orderSections(sections.filter((s) => s.visible)), [sections]);
  const coverIndex = visible.findIndex((s) => s.type === "cover");

  const open = useCallback(() => {
    openTarget.current = visible[coverIndex + 1]?.id ?? null;
    setOpened(true);
    if (audio.current) { audio.current.volume = 0.55; audio.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false)); }
  }, [visible, coverIndex]);

  useEffect(() => {
    if (!opened || !openTarget.current) return;
    const id = openTarget.current;
    openTarget.current = null;
    const frame = window.requestAnimationFrame(() => document.getElementById(`sec-${id}`)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, [opened]);

  // Pratinjau langsung: editor mengirim perubahan lewat postMessage, tanpa muat ulang halaman.
  useEffect(() => {
    if (!preview) return;
    const onMessage = (message: MessageEvent<EditorMessage>) => {
      const data = message.data;
      if (message.origin !== window.location.origin || data?.source !== "javiera-editor") return;
      if (data.type === "update") { setDesign(resolveDesign(data.template, data.design)); setSections(sanitizeSections(data.sections)); }
      if (data.type === "event") {
        const clean = Object.fromEntries(Object.entries(data.patch).filter(([key]) => PATCHABLE.has(key)));
        setEvent((current) => ({ ...current, ...clean }) as InvitationEvent);
      }
      if (data.type === "focus") {
        const target = sections.find((s) => s.id === data.id);
        if (target?.type === "cover") { setOpened(false); window.scrollTo({ top: 0, behavior: "smooth" }); }
        else { setOpened(true); scrollTo(data.id); }
      }
      if (data.type === "close") { setOpened(false); window.scrollTo({ top: 0 }); }
      if (data.type === "replay") { setOpened(false); setReplayKey((key) => key + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }
      if (data.type === "ping") window.parent?.postMessage({ source: "javiera-preview", type: "ready" }, window.location.origin);
    };
    window.addEventListener("message", onMessage);
    window.parent?.postMessage({ source: "javiera-preview", type: "ready" }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, [preview, sections, scrollTo]);

  // Mode pratinjau: klik pada teks memberi tahu editor bagian dan kolom mana yang dimaksud.
  useEffect(() => {
    const node = root.current;
    if (!preview || !node) return;
    const norm = (value: string) => value.replace(/\s+/g, " ").trim();
    const onClick = (click: MouseEvent) => {
      const target = click.target as HTMLElement | null;
      if (!target || target.closest("a, button, input, textarea, select, label, summary, [role=dialog]")) return;
      const holder = target.closest<HTMLElement>("[data-section]");
      if (!holder) return;
      const id = holder.id.replace(/^sec-/, "");
      const section = sections.find((s) => s.id === id);
      if (!section) return;
      const text = norm(target.textContent ?? "");
      let key: string | null = null;
      for (const field of SECTION_DEFS[section.type].fields) {
        if (field.type === "bool" || field.type === "image") continue;
        const value = norm(String(section.content[field.key] ?? "").replaceAll("{nama}", "Tamu Undangan"));
        if (value && text && (value === text || value.includes(text) || text.includes(value))) { key = field.key; if (value === text) break; }
      }
      window.parent?.postMessage({ source: "javiera-preview", type: "select", id, key }, window.location.origin);
    };
    node.addEventListener("click", onClick);
    return () => node.removeEventListener("click", onClick);
  }, [preview, sections]);

  // Bilah progres gulir dan parallax halus. Hanya transform yang disentuh, lewat properti translate agar tidak menimpa transform lain.
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const parallax = design.effects.parallax && design.motion !== "none" && !reduce;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      node.style.setProperty("--p", max > 0 ? String(Math.min(1, window.scrollY / max)) : "0");
      if (!parallax) return;
      const vh = window.innerHeight;
      node.querySelectorAll<HTMLElement>("[data-parallax]").forEach((layer) => {
        const box = (layer.parentElement ?? layer).getBoundingClientRect();
        if (box.bottom < -240 || box.top > vh + 240) return;
        const speed = Number(layer.dataset.parallax) || 0;
        layer.style.translate = `0 ${(((box.top + box.height / 2 - vh / 2) * speed) * -1).toFixed(1)}px`;
      });
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (frame) window.cancelAnimationFrame(frame); };
  }, [design.effects.parallax, design.motion, opened, sections]);

  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    else { el.pause(); setPlaying(false); }
  };

  const fullDate = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: event.timezone }).format(new Date(event.eventDate));
  const ctx: Ctx = { event, guest, design: { ...design }, instant: preview, onOpen: open, fullDate };
  const shown = visible.filter((_, index) => opened || coverIndex < 0 || index <= coverIndex);
  const fonts = googleFontsHref(design.fonts);
  const navItems = NAV.map((item) => ({ ...item, section: visible.find((s) => s.type === item.type) ?? (item.grouped ? visible.find((s) => s.type === "finale") : undefined) })).filter((item) => item.section);
  const firstId = visible[coverIndex + 1]?.id ?? visible[0]?.id;

  return (
    <div
      ref={root}
      data-motion={design.motion}
      data-art={design.art}
      style={{ ...designVars(design), fontFamily: "var(--inv-body)", ...(design.bgImage ? { backgroundImage: `url(${design.bgImage})`, backgroundSize: "cover", backgroundAttachment: "fixed" } : {}) } as React.CSSProperties}
      className={`inv-root ${js ? "inv-js" : ""} ${preview ? "inv-editable" : ""} min-h-screen bg-[color:var(--inv-bg)] text-[color:var(--inv-ink)] antialiased`}
    >
      {fonts && <link rel="stylesheet" href={fonts} precedence="default" />}
      {hasMusic && <audio ref={audio} src={event.musicUrl!} loop preload="none" />}
      {!preview && <div aria-hidden className="inv-progress" />}

      {shown.map((section) => <SectionView key={section.type === "cover" ? `${section.id}-${replayKey}` : section.id} section={section} ctx={ctx} />)}
      {shown.length === 0 && <p className="grid min-h-screen place-items-center px-6 text-center text-sm opacity-60">Undangan belum memiliki bagian. Tambahkan bagian di editor.</p>}

      {opened && (hasMusic || navItems.length > 0) && (
        <nav aria-label="Navigasi undangan" className={`${preview ? "absolute" : "fixed"} inset-x-0 bottom-[calc(0.9rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-3 print:hidden`}>
          <div className="flex items-center gap-1 rounded-[999px] border border-[color:var(--inv-line)] px-2 py-1.5 text-[color:var(--inv-ink)] shadow-xl backdrop-blur-md [background:color-mix(in_srgb,var(--inv-bg)_90%,transparent)]">
            {firstId && <a href={`#sec-${firstId}`} aria-label="Awal" title="Awal" className="grid h-10 w-10 place-items-center rounded-full hover:bg-black/5"><Home size={16} /></a>}
            {navItems.map((item) => <a key={item.type} href={`#sec-${item.section!.id}`} aria-label={item.label} title={item.label} className="grid h-10 w-10 place-items-center rounded-full hover:bg-black/5"><item.icon size={16} /></a>)}
            {hasMusic && (
              <button type="button" onClick={toggleMusic} aria-label={playing ? "Jeda musik" : "Putar musik"} title={event.musicTitle || "Musik latar"} className="ml-1 grid h-10 w-10 place-items-center rounded-full border border-current/20">
                {playing ? <Pause size={15} /> : <Music2 size={15} />}
              </button>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
