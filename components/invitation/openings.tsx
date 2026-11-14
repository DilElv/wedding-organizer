"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Design, SectionData } from "./design";
import { tk } from "./tokens";
import {
  BaliGate, BalineseCarving, BetawiGigiBalang, BugisSulapaEppa, CulturalEmblem, Frangipani,
  JawaGebyok, JogloRoof, MinangGonjong, RumahKebaya, RumahPanggung, SigerCrown, SundaFloral,
  type Culture,
} from "./cultural";
import type { InvitationEvent, InvitationGuest } from "./types";

type Props = {
  section: SectionData;
  event: InvitationEvent;
  guest?: InvitationGuest | null;
  design: Design;
  fullDate: string;
  onOpen: () => void;
};

const value = (section: SectionData, key: string, fallback = "") => {
  if (section.content[`hide_${key}`] === true) return "";
  return String(section.content[key] ?? "").trim() || fallback;
};
const initial = (name: string) => name.trim().charAt(0).toUpperCase() || "J";
const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useOpening(onOpen: () => void, design: Design) {
  const [leaving, setLeaving] = useState(false);
  const done = useRef(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
  const open = () => {
    if (done.current) return;
    done.current = true;
    setLeaving(true);
    // Unlock music while the browser still has the user's click activation.
    window.dispatchEvent(new Event("javiera-open-interaction"));
    if (reduceMotion() || design.motion === "none") { onOpen(); return; }
    timer.current = window.setTimeout(onOpen, ((design.openingDuration ?? 1.15) / design.motionSpeed) * 1000);
  };
  return { leaving, open };
}

function Kicker({ design, children }: { design: Design; children: React.ReactNode }) {
  return <p className={design.labels === "caps" ? "text-[10px] font-semibold uppercase tracking-[0.5em] text-[color:var(--inv-accent)]" : "text-sm tracking-[0.2em] text-[color:var(--inv-accent)]"}>{children}</p>;
}

function OpenButton({ label, onClick, className = "" }: { label: string; onClick: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} className={`inline-flex min-h-12 w-full max-w-xs items-center justify-center gap-2 rounded-[var(--inv-btn-radius)] border border-[color:var(--inv-accent)]/40 bg-[color:var(--inv-btn)] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[color:var(--inv-on-btn)] shadow-[0_10px_40px_-12px_color-mix(in_srgb,var(--inv-accent)_80%,transparent)] transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--inv-accent)] ${className}`}>{label}</button>
  );
}

function Guest({ event, guest, show }: { event: InvitationEvent; guest?: InvitationGuest | null; show: boolean }) {
  if (!show) return null;
  return (
    <div className="mx-auto mt-7 w-full max-w-sm border-y border-[color:var(--inv-line)] px-2 py-3.5">
      <p className={`text-[10px] uppercase tracking-[0.3em] ${tk.muted}`}>Kepada Yth.</p>
      <p className={`${tk.serif} mt-1 break-words text-xl sm:text-2xl`}>{guest?.name || "Tamu Undangan"}</p>
      {guest?.name && <p className={`mt-0.5 text-[11px] ${tk.muted}`}>beserta keluarga</p>}
      <p className="sr-only">{event.groomName} dan {event.brideName}</p>
    </div>
  );
}

function Photo({ src, alt, className = "", style }: { src: string | null; alt: string; className?: string; style?: CSSProperties }) {
  if (src) return <img src={src} alt={alt} loading="eager" decoding="async" className={`h-full w-full object-cover ${className}`} style={style} />;
  return <div role="img" aria-label={alt} className={`grid h-full w-full place-items-center bg-[color:var(--inv-accent-soft)] ${className}`} style={style}><span className={`${tk.serif} text-6xl text-[color:var(--inv-accent)]`}>{initial(alt)}</span></div>;
}

function DateLine({ event, fullDate, className = "" }: { event: InvitationEvent; fullDate: string; className?: string }) {
  return (
    <div className={className}>
      <p className={`${tk.serif} text-lg tracking-[0.16em]`}>{fullDate}</p>
      <p className="mt-1 text-[10px] uppercase tracking-[0.28em] opacity-70">{event.venue}</p>
    </div>
  );
}

// ---------------- 01 Minangkabau ----------------

function MinangOpening({ section, event, guest, design, fullDate, onOpen }: Props) {
  const { leaving, open } = useOpening(onOpen, design);
  const photo = (section.content.image as string) || event.coverImage;
  return (
    <div data-culture="minang" className={`cultural-cover culture-minang relative flex min-h-[100svh] flex-col items-center justify-between px-6 pb-28 pt-12 text-center sm:pb-14 ${leaving ? "is-opening" : ""}`}>
      <div aria-hidden className="absolute inset-0 -z-20" style={{ background: "radial-gradient(circle at 50% 20%, color-mix(in srgb, var(--inv-accent) 24%, var(--inv-deep)), var(--inv-deep) 68%)" }} />
      {photo && <div aria-hidden className="absolute inset-0 -z-30 opacity-20"><Photo src={photo} alt="" className="scale-105" /></div>}
      <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--inv-deep) 30%, transparent), var(--inv-deep) 88%)" }} />
      <MinangGonjong className="culture-draw pointer-events-none absolute -top-2 left-1/2 h-32 w-[120%] max-w-none -translate-x-1/2 text-[color:var(--inv-accent)] opacity-55 sm:h-40" />
      <div aria-hidden className="pointer-events-none absolute inset-4 border border-[color:var(--inv-line)] sm:inset-7" />
      <div aria-hidden className="pointer-events-none absolute inset-6 border border-[color:var(--inv-accent)]/20 sm:inset-9" />
      <div className="inv-seq relative flex w-full flex-col items-center gap-3 pt-14">
        <Kicker design={design}>{value(section, "kicker", "The Wedding Of")}</Kicker>
        <span aria-hidden className="h-8 w-px bg-[color:var(--inv-accent)]/50" />
      </div>
      <div className="inv-seq relative flex w-full flex-col items-center">
        <CulturalEmblem culture="minang" className="w-20 text-[color:var(--inv-accent)] sm:w-24" />
        <h1 className="mt-3 max-w-[13ch] text-balance text-[clamp(2.6rem,11vw,4.8rem)] leading-[1.02] drop-shadow-[0_2px_22px_rgba(0,0,0,.4)]">
          {event.groomName}<span className="mx-2 inline-block align-middle text-[0.42em] text-[color:var(--inv-accent)]">&amp;</span>{event.brideName}
        </h1>
        <div className="mt-4 flex items-center gap-3 text-[10px] uppercase tracking-[0.32em] text-[color:var(--inv-accent)]">
          <span aria-hidden className="h-px w-8 bg-[color:var(--inv-accent)]/50" /> Minangkabau <span aria-hidden className="h-px w-8 bg-[color:var(--inv-accent)]/50" />
        </div>
        <DateLine event={event} fullDate={fullDate} className="mt-3" />
        <Guest event={event} guest={guest} show={section.content.showGuest !== false} />
        <OpenButton label={value(section, "openLabel", "Buka Undangan")} onClick={open} className="mt-6" />
      </div>
    </div>
  );
}

// ---------------- 02 Jawa ----------------

function JawaOpening({ section, event, guest, design, fullDate, onOpen }: Props) {
  const { leaving, open } = useOpening(onOpen, design);
  const photo = (section.content.image as string) || event.coverImage;
  return (
    <div data-culture="jawa" className={`cultural-cover culture-jawa relative min-h-[100svh] overflow-hidden ${leaving ? "is-opening" : ""}`}>
      <div aria-hidden className="absolute inset-0"><Photo src={photo} alt={`${event.groomName} dan ${event.brideName}`} className="inv-kenburns" /></div>
      <div aria-hidden className="absolute inset-0 bg-[color:var(--inv-deep)]/55" />
      <JogloRoof aria-hidden className="pointer-events-none absolute top-8 left-1/2 z-20 h-20 w-[70%] -translate-x-1/2 text-[color:var(--inv-accent)] opacity-70" />
      <div className="relative z-30 flex min-h-[100svh] flex-col items-center justify-center px-8 pb-28 pt-24 text-center sm:pb-16">
        <div className={`inv-seq flex w-full flex-col items-center transition-opacity duration-500 ${leaving ? "opacity-0" : ""}`}>
          <Kicker design={design}>{value(section, "kicker", "The Wedding Of")}</Kicker>
          <h1 className="mt-6 max-w-[12ch] text-balance text-[clamp(2.5rem,10.5vw,4.5rem)] leading-[1.04] drop-shadow-[0_2px_24px_rgba(0,0,0,.55)]">
            {event.groomName}<span className="mx-2 inline-block align-middle text-[0.42em] text-[color:var(--inv-accent)]">&amp;</span>{event.brideName}
          </h1>
          <p className="mt-4 text-[10px] uppercase tracking-[0.34em] text-[color:var(--inv-accent)]">Jawa</p>
          <DateLine event={event} fullDate={fullDate} className="mt-3" />
          <Guest event={event} guest={guest} show={section.content.showGuest !== false} />
          <OpenButton label={value(section, "openLabel", "Buka Undangan")} onClick={open} className="mt-6" />
        </div>
      </div>
      <JawaGebyok aria-hidden open={leaving} className="pointer-events-none absolute inset-0 z-20 h-full w-full text-[color:var(--inv-accent)]" />
      <div aria-hidden className={`pointer-events-none absolute inset-3 z-40 border border-[color:var(--inv-accent)]/40 transition-opacity duration-700 ${leaving ? "opacity-0" : ""}`} />
    </div>
  );
}

// ---------------- 03 Sunda ----------------

function SundaOpening({ section, event, guest, design, fullDate, onOpen }: Props) {
  const { leaving, open } = useOpening(onOpen, design);
  const photo = (section.content.image as string) || event.coverImage;
  return (
    <div data-culture="sunda" className={`cultural-cover culture-sunda relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 pb-28 pt-10 text-center sm:pb-14 ${leaving ? "is-opening" : ""}`}>
      <div aria-hidden className="absolute inset-0 -z-20" style={{ background: "radial-gradient(circle at 50% 34%, color-mix(in srgb, var(--inv-surface) 82%, var(--inv-bg)), var(--inv-bg) 72%)" }} />
      <SundaFloral aria-hidden className="pointer-events-none absolute -left-6 -top-2 h-[46%] w-auto text-[color:var(--inv-accent)] opacity-55" />
      <SundaFloral aria-hidden className="pointer-events-none absolute -right-6 top-0 h-[42%] w-auto -scale-x-100 text-[color:var(--inv-accent)] opacity-45" />
      <SundaFloral aria-hidden className="pointer-events-none absolute -bottom-8 -left-8 h-[36%] w-auto -scale-y-100 text-[color:var(--inv-accent)] opacity-40" />
      <SundaFloral aria-hidden className="pointer-events-none absolute -bottom-10 -right-8 h-[38%] w-auto scale-[-1] text-[color:var(--inv-accent)] opacity-45" />
      {design.effects.particles && <div className="inv-float petals pointer-events-none absolute inset-0 -z-10" aria-hidden>{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ "--x": `${12 + i * 12}%`, "--d": `${13 + (i % 4) * 2}s`, "--t": `${i === 0 ? 0 : -i * 2}s`, "--dx": `${(i - 3) * 14}px`, "--w": `${5 + (i % 3)}px` } as CSSProperties} />)}</div>}
      <div className="inv-seq relative flex w-full flex-col items-center">
        <Kicker design={design}>{value(section, "kicker", "The Wedding Of")}</Kicker>
        <div className="relative mt-5 w-[58%] max-w-[15rem]">
          <div aria-hidden className="absolute -inset-3 rounded-t-full border border-[color:var(--inv-accent)]/45" />
          <div aria-hidden className="absolute -inset-5 rounded-t-full border border-[color:var(--inv-accent)]/20" />
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-full">
            <Photo src={photo} alt={`${event.groomName} dan ${event.brideName}`} />
          </div>
          <SigerCrown aria-hidden className="absolute -top-10 left-1/2 w-[64%] -translate-x-1/2 text-[color:var(--inv-accent)]" />
        </div>
        <h1 className="mt-7 max-w-[12ch] text-balance text-[clamp(2.5rem,10vw,4.3rem)] leading-[1.04]">
          {event.groomName}<span className="mx-2 inline-block align-middle text-[0.42em] text-[color:var(--inv-accent)]">&amp;</span>{event.brideName}
        </h1>
        <p className="mt-3 text-[10px] uppercase tracking-[0.34em] text-[color:var(--inv-accent)]">Sunda</p>
        <DateLine event={event} fullDate={fullDate} className="mt-3" />
        <Guest event={event} guest={guest} show={section.content.showGuest !== false} />
        <OpenButton label={value(section, "openLabel", "Buka Undangan")} onClick={open} className="mt-6" />
      </div>
    </div>
  );
}

// ---------------- 04 Betawi ----------------

function BetawiOpening({ section, event, guest, design, fullDate, onOpen }: Props) {
  const { leaving, open } = useOpening(onOpen, design);
  const photo = (section.content.image as string) || event.coverImage;
  return (
    <div data-culture="betawi" className={`cultural-cover culture-betawi relative flex min-h-[100svh] flex-col items-center justify-between overflow-hidden px-6 pb-24 pt-16 text-center sm:pb-14 ${leaving ? "is-opening" : ""}`}>
      <div aria-hidden className="absolute inset-0 -z-20" style={{ background: "radial-gradient(circle at 50% 30%, color-mix(in srgb, var(--inv-accent) 20%, var(--inv-deep)), var(--inv-deep) 70%)" }} />
      {photo && <div aria-hidden className="absolute inset-0 -z-30 opacity-15"><Photo src={photo} alt="" /></div>}
      <BetawiGigiBalang aria-hidden className={`betawi-band pointer-events-none absolute inset-x-0 top-0 z-20 h-9 w-full text-[color:var(--inv-accent)] transition-transform duration-700 ${leaving ? "-translate-y-full" : ""}`} />
      <BetawiGigiBalang aria-hidden flip className={`betawi-band pointer-events-none absolute inset-x-0 bottom-0 z-20 h-9 w-full text-[color:var(--inv-accent)] transition-transform duration-700 ${leaving ? "translate-y-full" : ""}`} />
      <div aria-hidden className={`pointer-events-none absolute inset-4 z-10 border border-[color:var(--inv-accent)]/40 transition-all duration-700 sm:inset-6 ${leaving ? "scale-105 opacity-0" : ""}`} />
      <RumahKebaya aria-hidden className="pointer-events-none absolute bottom-10 left-1/2 -z-10 h-24 w-[88%] -translate-x-1/2 text-[color:var(--inv-accent)] opacity-25 sm:h-32" />
      <div className="inv-seq relative flex w-full flex-col items-center pt-6">
        <Kicker design={design}>{value(section, "kicker", "The Wedding Of")}</Kicker>
        <span aria-hidden className="mt-2 h-6 w-px bg-[color:var(--inv-accent)]/50" />
      </div>
      <div className="inv-seq relative flex w-full flex-col items-center">
        <div className="relative mt-8 aspect-[16/9] w-full max-w-sm overflow-hidden border-4 border-[color:var(--inv-accent)]/40" style={{ clipPath: "polygon(0 8%,8% 8%,8% 0,92% 0,92% 8%,100% 8%,100% 92%,92% 92%,92% 100%,8% 100%,8% 92%,0 92%)" }}>
          <Photo src={photo} alt={`${event.groomName} dan ${event.brideName}`} style={{ objectPosition: event.coverFocus || "center" }} />
        </div>
        <h1 className="mt-4 max-w-[13ch] text-balance text-[clamp(2.5rem,10.5vw,4.5rem)] leading-[1.02]">
          {event.groomName}<span className="mx-2 inline-block align-middle text-[0.42em] text-[color:var(--inv-accent)]">&amp;</span>{event.brideName}
        </h1>
        <p className="mt-3 text-[10px] uppercase tracking-[0.34em] text-[color:var(--inv-accent)]">Betawi</p>
        <DateLine event={event} fullDate={fullDate} className="mt-3" />
        <Guest event={event} guest={guest} show={section.content.showGuest !== false} />
        <OpenButton label={value(section, "openLabel", "Buka Undangan")} onClick={open} className="mt-6" />
      </div>
    </div>
  );
}

// ---------------- 05 Bali ----------------

function BaliOpening({ section, event, guest, design, fullDate, onOpen }: Props) {
  const { leaving, open } = useOpening(onOpen, design);
  const photo = (section.content.image as string) || event.coverImage;
  return (
    <div data-culture="bali" className={`cultural-cover culture-bali relative flex min-h-[100svh] flex-col items-center justify-between overflow-hidden px-6 pb-28 pt-12 text-center sm:pb-14 ${leaving ? "is-opening" : ""}`}>
      {photo && <div aria-hidden className="absolute inset-0 -z-30"><Photo src={photo} alt={`${event.groomName} dan ${event.brideName}`} className="inv-kenburns" /></div>}
      <div aria-hidden className="absolute inset-0 -z-20" style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--inv-deep) 48%, transparent), color-mix(in srgb, var(--inv-deep) 72%, transparent) 52%, var(--inv-deep))" }} />
      <BaliGate aria-hidden open={leaving} className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[78%] w-full text-[color:var(--inv-accent)] opacity-80" />
      <div aria-hidden className="pointer-events-none absolute inset-5 border border-[color:var(--inv-accent)]/35 sm:inset-8" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40" style={{ background: "linear-gradient(180deg, transparent, var(--inv-deep))" }} />
      <div className="inv-seq relative flex w-full flex-col items-center gap-3 pt-5">
        <Kicker design={design}>{value(section, "kicker", "The Wedding Of")}</Kicker>
        <BalineseCarving aria-hidden className="h-8 w-48 text-[color:var(--inv-accent)] opacity-80" />
      </div>
      <div className="inv-seq relative flex w-full flex-col items-center">
        <div aria-hidden className="mb-5 flex items-center gap-4 text-[color:var(--inv-accent)]">
          <Frangipani className="h-5 w-5 opacity-80" /><Frangipani className="h-4 w-4 opacity-60" /><Frangipani className="h-5 w-5 opacity-80" />
        </div>
        <h1 className="max-w-[12ch] text-balance text-[clamp(2.6rem,11vw,4.8rem)] leading-[1.02] drop-shadow-[0_2px_24px_rgba(0,0,0,.5)]">
          {event.groomName}<span className="mx-2 inline-block align-middle text-[0.42em] text-[color:var(--inv-accent)]">&amp;</span>{event.brideName}
        </h1>
        <p className="mt-3 text-[10px] uppercase tracking-[0.34em] text-[color:var(--inv-accent)]">Bali</p>
        <DateLine event={event} fullDate={fullDate} className="mt-3" />
        <Guest event={event} guest={guest} show={section.content.showGuest !== false} />
        <OpenButton label={value(section, "openLabel", "Buka Undangan")} onClick={open} className="mt-6" />
      </div>
    </div>
  );
}

// ---------------- 06 Bugis ----------------

function BugisOpening({ section, event, guest, design, fullDate, onOpen }: Props) {
  const { leaving, open } = useOpening(onOpen, design);
  const photo = (section.content.image as string) || event.coverImage;
  return (
    <div data-culture="bugis" className={`cultural-cover culture-bugis relative flex min-h-[100svh] flex-col items-center justify-between overflow-hidden px-6 pb-28 pt-12 text-center sm:pb-14 ${leaving ? "is-opening" : ""}`}>
      <div aria-hidden className="absolute inset-0 -z-20" style={{ background: "radial-gradient(circle at 50% 34%, color-mix(in srgb, var(--inv-accent) 18%, var(--inv-deep)), var(--inv-deep) 72%)" }} />
      <BugisSulapaEppa aria-hidden className={`pointer-events-none absolute left-1/2 top-1/2 -z-10 w-[94%] max-w-[34rem] -translate-x-1/2 -translate-y-1/2 text-[color:var(--inv-accent)] opacity-30 transition-all duration-1000 ${leaving ? "scale-110 opacity-0" : ""}`} />
      <div aria-hidden className={`pointer-events-none absolute inset-4 border border-[color:var(--inv-accent)]/35 transition-all duration-700 sm:inset-7 ${leaving ? "scale-105 opacity-0" : ""}`} />
      <div aria-hidden className={`pointer-events-none absolute inset-6 border border-[color:var(--inv-accent)]/15 transition-all duration-700 sm:inset-9 ${leaving ? "scale-110 opacity-0" : ""}`} />
      <RumahPanggung aria-hidden className="pointer-events-none absolute bottom-7 left-1/2 -z-10 h-20 w-[86%] -translate-x-1/2 text-[color:var(--inv-accent)] opacity-25" />
      <div className="inv-seq relative flex w-full flex-col items-center gap-3 pt-4">
        <Kicker design={design}>{value(section, "kicker", "The Wedding Of")}</Kicker>
        <span aria-hidden className="h-6 w-px bg-[color:var(--inv-accent)]/50" />
      </div>
      <div className="inv-seq relative flex w-full flex-col items-center">
        <div className="relative mb-5 aspect-square w-28 sm:w-32" style={{ clipPath: "polygon(50% 0,100% 50%,50% 100%,0 50%)" }}>
          <Photo src={photo} alt={`${event.groomName} dan ${event.brideName}`} />
          <div aria-hidden className="absolute inset-0 border border-[color:var(--inv-accent)]/60" />
        </div>
        <h1 className="max-w-[12ch] text-balance text-[clamp(2.5rem,10.5vw,4.5rem)] leading-[1.02]">
          {event.groomName}<span className="mx-2 inline-block align-middle text-[0.42em] text-[color:var(--inv-accent)]">&amp;</span>{event.brideName}
        </h1>
        <p className="mt-3 text-[10px] uppercase tracking-[0.34em] text-[color:var(--inv-accent)]">Bugis Makassar</p>
        <DateLine event={event} fullDate={fullDate} className="mt-3" />
        <Guest event={event} guest={guest} show={section.content.showGuest !== false} />
        <OpenButton label={value(section, "openLabel", "Buka Undangan")} onClick={open} className="mt-6" />
      </div>
    </div>
  );
}

const OPENINGS: Record<Culture, (props: Props) => React.JSX.Element> = {
  minang: MinangOpening, jawa: JawaOpening, sunda: SundaOpening, betawi: BetawiOpening, bali: BaliOpening, bugis: BugisOpening,
};

export function CulturalOpening({ culture, ...props }: Props & { culture: Culture }) {
  const Component = OPENINGS[culture];
  return <Component {...props} />;
}
