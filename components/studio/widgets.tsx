"use client";

// Widget fungsional yang bisa ditaruh bebas di kanvas: hitung mundur, detail acara, peta, RSVP, ucapan, amplop, galeri, musik, nama tamu.
// Ukuran isi mengikuti satuan desain (--u) supaya proporsinya sama dengan elemen lain di layar mana pun.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Gift as GiftIcon, MapPin, Music2, Pause } from "lucide-react";
import { mapsEmbedUrl, mapsOpenUrl } from "@/lib/maps";
import { RsvpPanel } from "@/components/invitation/rsvp-panel";
import { WishesPanel } from "@/components/invitation/wishes-panel";
import type { InvitationEvent, InvitationGuest } from "@/components/invitation/types";
import type { WidgetEl, WidgetKind } from "@/lib/canvas/schema";
import { invitationTime, readableInk } from "@/lib/invitation-text";
import { autoFlexOptions } from "@/components/invitation/auto-flex/catalog";
import { CopyValue } from "@/components/invitation/auto-flex/kit/copy-value";
import { RoyalCountdownView } from "@/components/invitation/auto-flex/themes/everlasting/countdown";

export type WidgetCtx = { event: InvitationEvent; guest?: InvitationGuest | null; guestName?: string; editing: boolean; preview?: boolean; onOpen?: () => void; onPhoto?: (src: string) => void };

export const WIDGET_INFO: Record<WidgetKind, { name: string; note: string; w: number; h: number }> = {
  countdown: { name: "Hitung mundur", note: "Hari, jam, menit menuju acara", w: 340, h: 110 },
  event: { name: "Detail acara", note: "Akad, resepsi, tanggal, tempat", w: 340, h: 300 },
  map: { name: "Peta lokasi", note: "Peta Google + tombol petunjuk arah", w: 340, h: 300 },
  rsvp: { name: "Konfirmasi hadir", note: "Formulir RSVP + QR check-in", w: 350, h: 520 },
  wishes: { name: "Ucapan & doa", note: "Tamu menulis ucapan", w: 350, h: 520 },
  gift: { name: "Amplop digital", note: "Nomor rekening/e-wallet + salin", w: 340, h: 240 },
  gallery: { name: "Galeri foto", note: "Foto dari data acara", w: 350, h: 360 },
  music: { name: "Tombol musik", note: "Putar/jeda lagu latar", w: 56, h: 56 },
  guest: { name: "Nama tamu", note: "Kepada Yth. nama tamu", w: 300, h: 110 },
};

const fmtDate = (iso: string, tz: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("id-ID", { timeZone: tz, ...opts }).format(new Date(iso));

function Countdown({ ctx }: { ctx: WidgetCtx }) {
  const target = new Date(ctx.event.eventDate).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const left = Math.max(0, target - (now ?? target));
  const parts = [["Hari", Math.floor(left / 864e5)], ["Jam", Math.floor((left / 36e5) % 24)], ["Menit", Math.floor((left / 6e4) % 60)], ["Detik", Math.floor((left / 1e3) % 60)]] as const;
  return (
    <div className="grid h-full grid-cols-4 gap-[calc(8*var(--u))]">
      {parts.map(([label, value]) => (
        <div key={label} className="grid place-content-center rounded-[calc(14*var(--u))] text-center" style={{ background: "var(--w-surface)" }}>
          <span className="font-[family-name:var(--inv-display)] text-[calc(30*var(--u))] leading-none">{now === null ? "–" : value}</span>
          <span className="mt-[calc(6*var(--u))] text-[calc(11*var(--u))] uppercase tracking-[.14em]" style={{ color: "var(--w-accent)" }}>{label}</span>
        </div>
      ))}
    </div>
  );
}

function EventDetails({ ctx }: { ctx: WidgetCtx }) {
  const e = ctx.event;
  const items = [["Akad nikah", e.akadTime], ["Resepsi", e.receptionTime]].filter(([, t]) => t) as [string, string][];
  const open = mapsOpenUrl({ link: e.mapsUrl, address: e.address });
  return (
    <div className="flex min-w-0 flex-col gap-[calc(16*var(--u))] rounded-[calc(18*var(--u))] p-[calc(18*var(--u))] [overflow-wrap:anywhere]" style={{ background: "var(--w-surface)" }}>
      <p className="font-[family-name:var(--inv-display)] text-[calc(22*var(--u))] leading-[1.5]">{fmtDate(e.eventDate, e.timezone, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
      {items.length > 0 && (
        <div className="grid gap-[calc(8*var(--u))]">
          {items.map(([label, time]) => (
            <div key={label} className="grid gap-[calc(3*var(--u))] text-[calc(14*var(--u))] leading-[1.65]"><p style={{ color: "var(--w-accent)" }}>{label}</p><p className="tabular-nums">{invitationTime(time, e.timezone)}</p></div>
          ))}
        </div>
      )}
      <div>
        <p className="text-[calc(15*var(--u))] font-semibold leading-[1.6]">{e.venue}</p>
        <p className="mt-[calc(4*var(--u))] text-[calc(13*var(--u))] leading-[1.75] opacity-90">{e.address}</p>
      </div>
      {open && (
        <a href={open} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-[calc(6*var(--u))] rounded-full px-[calc(16*var(--u))] py-[calc(9*var(--u))] text-[calc(13*var(--u))] font-semibold" style={{ background: "var(--inv-btn)", color: "var(--inv-on-btn)" }}>
          <MapPin size={14} aria-hidden /> Petunjuk arah
        </a>
      )}
    </div>
  );
}

function MapWidget({ ctx, bare }: { ctx: WidgetCtx; bare?: boolean }) {
  const e = ctx.event;
  const address = [e.venue, e.address].filter(Boolean).join(", ");
  const embed = mapsEmbedUrl({ link: e.mapsUrl, address });
  const open = mapsOpenUrl({ link: e.mapsUrl, address });
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[calc(18*var(--u))]" style={{ background: "var(--w-surface)" }}>
      {embed ? (
        <iframe src={embed} title={`Peta ${e.venue}`} loading="lazy" className={`min-h-0 flex-1 border-0 ${ctx.editing ? "pointer-events-none" : ""}`} referrerPolicy="no-referrer-when-downgrade" />
      ) : <div className="grid flex-1 place-items-center text-[calc(13*var(--u))] opacity-60">Isi alamat acara untuk menampilkan peta</div>}
      {open && !bare && <a href={open} target="_blank" rel="noopener noreferrer" className="py-[calc(12*var(--u))] text-center text-[calc(13*var(--u))] font-semibold" style={{ background: "var(--inv-btn)", color: "var(--inv-on-btn)" }}>Buka di Google Maps</a>}
    </div>
  );
}

function Gift({ ctx, collapsible }: { ctx: WidgetCtx; collapsible?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const accounts = ctx.event.envelopeAccounts;
  const address = collapsible ? autoFlexOptions(ctx.event.design.autoFlex).giftAddress : null;
  const buttonStyle = "inline-flex min-h-10 items-center gap-1 rounded-full px-[calc(12*var(--u))] py-[calc(6*var(--u))] text-[calc(12*var(--u))] font-semibold bg-[color:var(--inv-btn)] text-[color:var(--inv-on-btn)]";
  if (!accounts.length && !address) return <div className="grid h-full place-items-center rounded-[calc(18*var(--u))] p-4 text-center text-[calc(13*var(--u))] opacity-70" style={{ background: "var(--w-surface)" }}>Tambahkan rekening di data acara untuk menampilkan amplop digital.</div>;
  return (
    <div className="grid content-center gap-[calc(10*var(--u))]">
      {collapsible && <button type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)} className={`${buttonStyle} mx-auto`}><GiftIcon size={15} aria-hidden />{expanded ? "Hide Gift Details" : "Show Gift Details"}</button>}
      {(!collapsible || expanded || ctx.editing) && accounts.map((a) => (
        <div key={a.id} className="rounded-[calc(16*var(--u))] p-[calc(16*var(--u))]" style={{ background: "var(--w-surface)" }}>
          <p className="text-[calc(12*var(--u))] uppercase tracking-[.14em]" style={{ color: "var(--w-accent)" }}>{a.provider}</p>
          <p className="mt-[calc(4*var(--u))] font-[family-name:var(--inv-display)] text-[calc(22*var(--u))] tracking-wide">{a.accountNumber}</p>
          <div className="mt-[calc(6*var(--u))] flex items-center justify-between gap-2">
            <p className="text-[calc(13*var(--u))] opacity-80">a.n. {a.holder}</p>
            <CopyValue value={a.accountNumber} label="Salin Nomor Rekening" className={buttonStyle} />
          </div>
        </div>
      ))}
      {address && (expanded || ctx.editing) && <div className="grid justify-items-center gap-2 rounded-[calc(16*var(--u))] p-[calc(16*var(--u))]" style={{ background: "var(--w-surface)" }}>
        <p className="text-[calc(12*var(--u))] uppercase tracking-[.14em]">Kirim Hadiah</p>
        <p>{address}</p>
        <CopyValue value={address} label="Salin Alamat" className={buttonStyle} />
      </div>}
    </div>
  );
}

function Gallery({ ctx }: { ctx: WidgetCtx }) {
  const imgs = ctx.event.galleryImages;
  if (!imgs.length) return <div className="grid h-full place-items-center rounded-[calc(18*var(--u))] text-center text-[calc(13*var(--u))] opacity-70" style={{ background: "var(--w-surface)" }}>Unggah foto galeri di data acara.</div>;
  return (
    <div className="grid grid-cols-2 gap-[calc(6*var(--u))] rounded-[calc(14*var(--u))]">
      {imgs.slice(0, 12).map((src, i) => <img key={src + i} src={src} alt={`Foto ${i + 1}`} loading="lazy" className={`w-full rounded-[calc(10*var(--u))] object-cover ${i % 3 === 0 ? "col-span-2 aspect-[16/10]" : "aspect-square"}`} />)}
    </div>
  );
}

function MusicButton({ ctx }: { ctx: WidgetCtx }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  const src = ctx.event.musicUrl;
  useEffect(() => {
    // Musik mulai setelah tamu membuka undangan (interaksi pertama), karena peramban memblokir autoplay bersuara.
    if (ctx.editing || !src) return;
    const start = () => { audio.current?.play().then(() => setOn(true)).catch(() => {}); };
    window.addEventListener("pointerdown", start, { once: true });
    return () => window.removeEventListener("pointerdown", start);
  }, [ctx.editing, src]);
  return (
    <button type="button" aria-label={on ? "Jeda musik" : "Putar musik"} disabled={!src}
      onClick={() => { if (!audio.current) return; if (on) { audio.current.pause(); setOn(false); } else { audio.current.play().then(() => setOn(true)).catch(() => {}); } }}
      className={`grid h-full w-full place-items-center rounded-full shadow-lg ${on ? "animate-[spin_6s_linear_infinite]" : ""}`} style={{ background: "var(--inv-btn)", color: "var(--inv-on-btn)" }}>
      {on ? <Pause size={20} aria-hidden /> : <Music2 size={20} aria-hidden />}
      {src && !ctx.editing && <audio ref={audio} src={src} loop preload="none" />}
    </button>
  );
}

function GuestName({ ctx }: { ctx: WidgetCtx }) {
  return (
    <div className="grid place-content-center rounded-[calc(16*var(--u))] px-[calc(12*var(--u))] py-[calc(16*var(--u))] text-center [overflow-wrap:anywhere]" style={{ background: "var(--w-surface)" }}>
      <p className="text-[calc(11*var(--u))] leading-[1.6]">Kepada Yth. Bapak/Ibu/Saudara/i</p>
      <p className="mt-[calc(8*var(--u))] font-[family-name:var(--inv-display)] text-[calc(24*var(--u))] leading-[1.4]">{ctx.guest?.name || "Tamu Undangan"}</p>
    </div>
  );
}

/** Widget yang tingginya mengikuti isi: tidak pernah ada gulir di dalam undangan. */
export const AUTO_HEIGHT_WIDGETS: WidgetEl["props"]["widget"][] = ["rsvp", "wishes", "gift", "gallery", "event", "guest"];

/**
 * Formulir RSVP dan ucapan memakai ukuran piksel biasa. Dirender selebar desain (w) lalu diskalakan ke lebar
 * kotak sebenarnya, jadi tampil proporsional di editor (zoom berapa pun) dan di HP, tanpa gulir di dalam.
 */
function FitWidth({ w, children }: { w: number; children: React.ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ s: number; h?: number }>({ s: 1 });
  useLayoutEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const s = o.clientWidth / w || 1;
      const h = i.offsetHeight * s;
      setFit((current) => Math.abs(current.s - s) < 0.001 && Math.abs((current.h ?? 0) - h) < 0.5 ? current : { s, h });
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={outer} className="w-full overflow-clip" style={{ height: fit.h }}>
      <div ref={inner} style={{ width: w, transform: `scale(${fit.s})`, transformOrigin: "0 0" }}>{children}</div>
    </div>
  );
}

export function Widget({ el, ctx }: { el: WidgetEl; ctx: WidgetCtx }) {
  const p = el.props;
  const everlasting = p.variant === "everlasting";
  const color = readableInk(p.color, p.surface), accent = readableInk(p.accent, p.surface);
  const style = { color, "--w-accent": accent, "--w-surface": p.surface, "--inv-ink": color, "--inv-accent": accent, "--inv-surface": p.surface, textAlign: p.align } as React.CSSProperties;
  const body = (() => {
    switch (p.widget) {
      case "countdown": return everlasting ? (
        <FitWidth w={el.w}>
          <div className="text-center leading-[1.75]" style={{ "--inv-on-deep": ctx.event.design.palette.onDeep, "--ev-gold-soft": `color-mix(in srgb, ${p.accent} 55%, #e9d9b0)` } as React.CSSProperties}>
            <RoyalCountdownView date={ctx.event.eventDate} canvas styles={{
              countdown: "grid grid-cols-4 lining-nums tabular-nums",
              countUnit: "grid gap-[.2rem] px-[.2rem] py-[.4rem] [&+&]:border-l [&+&]:border-[color:color-mix(in_srgb,var(--ev-gold-soft)_45%,transparent)]",
              digits: "font-[family-name:var(--inv-display)] text-[35.1px] font-medium leading-[1.1] text-[color:var(--inv-on-deep)]",
              label: "text-[.74rem] uppercase tracking-[.24em] text-[color:var(--ev-gold-soft)]",
              countdownPast: "font-[family-name:var(--inv-display)] text-[1.1rem] italic text-[color:var(--inv-on-deep)]",
            }} />
          </div>
        </FitWidth>
      ) : <Countdown ctx={ctx} />;
      case "event": return <EventDetails ctx={ctx} />;
      case "map": return <MapWidget ctx={ctx} bare={p.bare} />;
      case "gift": return <Gift ctx={ctx} collapsible={everlasting} />;
      case "gallery": return <Gallery ctx={ctx} />;
      case "music": return <MusicButton ctx={ctx} />;
      case "guest": return <GuestName ctx={ctx} />;
      case "rsvp":
        return <FitWidth w={el.w}><div className="rounded-[18px] p-[18px]" style={{ background: p.surface }}><RsvpPanel event={ctx.event} guest={ctx.guest} guestName={ctx.guestName} inlineResult compact preview={ctx.preview} /></div></FitWidth>;
      case "wishes":
        return <FitWidth w={el.w}><div className="rounded-[18px] p-[18px]" style={{ background: p.surface }}><WishesPanel slug={ctx.event.slug} initial={ctx.event.wishes} defaultName={ctx.guest?.name || ctx.guestName} compact preview={ctx.preview} /></div></FitWidth>;
    }
  })();
  // Saat menyunting, widget tidak bisa diklik supaya bisa dipilih dan digeser seperti elemen lain.
  return <div inert={ctx.editing} className={`${AUTO_HEIGHT_WIDGETS.includes(p.widget) ? "" : "h-full"} w-full font-[family-name:var(--inv-body)] ${ctx.editing ? "pointer-events-none select-none" : ""}`} style={style}>{body}</div>;
}
