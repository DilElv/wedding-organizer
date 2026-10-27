"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays, CalendarPlus, Check, Clock, Copy, Gift, Heart, Home, Images,
  Instagram, MapPin, MessageCircleHeart, Music2, Pause, Play, Quote, Send, Sparkles, Video,
} from "lucide-react";
import { Cover } from "./cover";
import { Gallery } from "./gallery";
import { RsvpPanel } from "./rsvp-panel";
import { WishesPanel } from "./wishes-panel";
import { MinangFrame, Ornament } from "./ornaments";
import { themes } from "./themes";
import type { InvitationEvent, InvitationGuest } from "./types";

const REVEAL = "transition duration-700 ease-out motion-reduce:transition-none";

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setVisible(true); return; }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`${REVEAL} ${visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"} ${className}`}>{children}</div>;
}

function Countdown({ event }: { event: InvitationEvent }) {
  const theme = themes[event.template];
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = now === null ? null : Math.max(0, new Date(event.eventDate).getTime() - now);
  const parts = diff === null ? null : [
    ["Hari", Math.floor(diff / 86400000)],
    ["Jam", Math.floor(diff / 3600000) % 24],
    ["Menit", Math.floor(diff / 60000) % 60],
    ["Detik", Math.floor(diff / 1000) % 60],
  ] as const;
  return (
    <div className={`grid grid-cols-4 gap-2 sm:gap-3 ${theme.key === "NOIR" ? "" : "rounded-2xl border p-3 sm:p-5"} ${theme.panelBorder} ${theme.key === "NOIR" ? "" : theme.panel}`}>
      {(parts ?? [["Hari", 0], ["Jam", 0], ["Menit", 0], ["Detik", 0]] as const).map(([label, value]) => (
        <div key={label} className={`rounded-xl px-1 py-4 text-center ${theme.key === "NOIR" ? "border border-[#3a352b] bg-[#111]" : theme.accentSoft}`}>
          <p className={`font-display text-2xl sm:text-4xl ${theme.ink}`}>{diff === null ? "--" : String(value).padStart(2, "0")}</p>
          <p className={`mt-1 text-[9px] uppercase tracking-[0.2em] ${theme.muted}`}>{label}</p>
        </div>
      ))}
    </div>
  );
}

function SectionHeading({ event, eyebrow, title, description }: { event: InvitationEvent; eyebrow: string; title: string; description?: string }) {
  const theme = themes[event.template];
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className={`text-[10px] font-semibold uppercase tracking-[0.4em] ${theme.accent}`}>{eyebrow}</p>
      <h2 className={`${theme.serif} mt-3 text-3xl sm:text-4xl ${theme.ink}`}>{title}</h2>
      <Ornament template={event.template} className={`mx-auto mt-4 h-5 w-36 ${theme.accent}`} />
      {description && <p className={`mt-4 text-sm leading-7 ${theme.muted}`}>{description}</p>}
    </div>
  );
}

function Monogram({ name, photo, event }: { name: string; photo: string | null; event: InvitationEvent }) {
  const theme = themes[event.template];
  if (photo) {
    return <img src={photo} alt={name} className={`mx-auto h-28 w-28 object-cover ${event.template === "BOTANICAL" ? "rounded-t-full" : "rounded-full"} border-4 border-white/40 shadow-lg`} />;
  }
  return (
    <div className={`mx-auto grid h-24 w-24 place-items-center rounded-full border ${theme.panelBorder} ${theme.accentSoft}`}>
      <span className={`${theme.script} text-4xl ${theme.accent}`}>{name.slice(0, 1)}</span>
    </div>
  );
}

export function Invitation({ event, guest }: { event: InvitationEvent; guest?: InvitationGuest | null }) {
  const theme = themes[event.template];
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const hasMusic = Boolean(event.musicUrl);

  useEffect(() => {
    document.body.style.overflow = opened ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [opened]);

  const open = () => {
    setOpened(true);
    if (audioRef.current) {
      audioRef.current.volume = 0.55;
      audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
    window.requestAnimationFrame(() => document.getElementById("undangan")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) { audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false)); }
    else { audio.pause(); setPlaying(false); }
  };

  const copy = async (id: string, value: string) => {
    try { await navigator.clipboard.writeText(value); setCopied(id); setTimeout(() => setCopied(null), 1800); } catch { /* clipboard unavailable */ }
  };

  const fullDate = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: event.timezone }).format(new Date(event.eventDate));
  const storyItems = useMemo(() => {
    if (event.loveStoryItems.length) return event.loveStoryItems;
    return (event.loveStory || "").split(/\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean).map((paragraph, index, all) => {
      const match = paragraph.match(/^([A-Za-z]+ \d{4}|\d{4})\s*(.*)$/);
      return { id: String(index), dateLabel: match?.[1] ?? null, title: match?.[2] || `Bab ${index + 1}`, description: match?.[2] ? paragraph.slice(match[1].length).trim() : paragraph };
    });
  }, [event.loveStoryItems, event.loveStory]);

  const youtube = event.videoUrl && (event.videoUrl.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)?.[1]);
  const vimeo = event.videoUrl && event.videoUrl.match(/vimeo\.com\/(\d+)/)?.[1];
  const hasGift = event.envelopeAccounts.length > 0;

  return (
    <div className={`${theme.page} min-h-screen antialiased`}>
      {hasMusic && <audio ref={audioRef} src={event.musicUrl!} loop preload="none" />}

      <Cover event={event} guest={guest} onOpen={open} />

      {opened && (
        <>
          <div id="undangan" className="scroll-mt-4" />

          {/* Greeting + quote */}
          <section className={`relative px-5 py-16 sm:py-24 ${theme.key === "MINANG" ? "bg-[#fdf6e7]" : theme.key === "BOTANICAL" ? "bg-[#faf9f4]" : "bg-[#0c0c0c]"}`}>
            {theme.key === "MINANG" && <MinangFrame className="opacity-30" />}
            <Reveal className="relative mx-auto max-w-2xl text-center">
              <p className={`text-[10px] font-semibold uppercase tracking-[0.45em] ${theme.accent}`}>Assalamualaikum Wr. Wb.</p>
              <h2 className={`${theme.script} mt-5 text-4xl sm:text-5xl ${theme.ink}`}>Halo, {guest?.name || "Tamu Undangan"}</h2>
              <p className={`mx-auto mt-6 max-w-xl whitespace-pre-line text-sm leading-8 ${theme.muted}`}>
                {event.coverNote?.replaceAll("{nama}", guest?.name || "Tamu Undangan") || "Dengan penuh kebahagiaan dan rasa syukur, kami mengundang Anda untuk hadir di hari istimewa kami."}
              </p>
              {event.quote && (
                <figure className={`mx-auto mt-10 max-w-lg rounded-2xl border px-6 py-6 ${theme.panelBorder} ${theme.panel}`}>
                  <Quote className={`mx-auto ${theme.accent}`} size={20} />
                  <blockquote className={`mt-3 text-sm italic leading-7 ${theme.ink}`}>{event.quote}</blockquote>
                  {event.quoteSource && <figcaption className={`mt-3 text-[11px] uppercase tracking-[0.2em] ${theme.muted}`}>{event.quoteSource}</figcaption>}
                </figure>
              )}
            </Reveal>
          </section>

          {/* Couple */}
          <section className={`px-5 py-16 sm:py-24 ${theme.key === "MINANG" ? "bg-[#4a0a0c] text-[#fdf1d6]" : theme.key === "BOTANICAL" ? "bg-[#eef1e8]" : "bg-[#0a0a0a]"}`}>
            <Reveal className="mx-auto max-w-3xl">
              <p className={`text-center text-[10px] font-semibold uppercase tracking-[0.4em] ${theme.key === "MINANG" ? "text-[#d9b56a]" : theme.accent}`}>Bride & Groom</p>
              <h2 className={`${theme.serif} mt-3 text-center text-3xl sm:text-4xl ${theme.key === "MINANG" ? "text-[#fdf1d6]" : theme.ink}`}>Dua hati, satu tujuan</h2>
              <Ornament template={event.template} className={`mx-auto mt-4 h-5 w-36 ${theme.key === "MINANG" ? "text-[#d9b56a]" : theme.accent}`} />
              <div className="mt-10 grid gap-8 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                <div className="text-center">
                  <Monogram name={event.groomName} photo={event.groomPhoto} event={event} />
                  <h3 className={`${theme.serif} mt-4 text-2xl`}>{event.groomName}</h3>
                  {event.groomParents && <p className={`mt-2 text-xs leading-6 ${theme.key === "MINANG" ? "text-[#e3c48f]" : theme.muted}`}>{event.groomParents}</p>}
                </div>
                <span className={`${theme.script} hidden text-4xl sm:block ${theme.key === "MINANG" ? "text-[#d9b56a]" : theme.accent}`}>&</span>
                <div className="text-center">
                  <Monogram name={event.brideName} photo={event.bridePhoto} event={event} />
                  <h3 className={`${theme.serif} mt-4 text-2xl`}>{event.brideName}</h3>
                  {event.brideParents && <p className={`mt-2 text-xs leading-6 ${theme.key === "MINANG" ? "text-[#e3c48f]" : theme.muted}`}>{event.brideParents}</p>}
                </div>
              </div>
            </Reveal>
          </section>

          {/* Countdown */}
          <section className="px-5 py-14 sm:py-20">
            <Reveal className="mx-auto max-w-2xl">
              <SectionHeading event={event} eyebrow="Menuju hari bahagia" title="Hitung Mundur" />
              <div className="mt-8"><Countdown event={event} /></div>
              <p className={`mt-5 text-center text-xs uppercase tracking-[0.3em] ${theme.muted}`}>{fullDate}</p>
            </Reveal>
          </section>

          {/* Event details */}
          <section id="acara" className={`scroll-mt-4 px-5 py-16 sm:py-24 ${theme.key === "MINANG" ? "bg-[#f7e8c8]" : theme.key === "BOTANICAL" ? "bg-white" : "bg-[#101010]"}`}>
            <Reveal className="mx-auto max-w-4xl">
              <SectionHeading event={event} eyebrow="Save the date" title="Rangkaian Acara" />
              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                {[
                  { title: "Akad Nikah", time: event.akadTime, icon: Heart },
                  { title: "Resepsi", time: event.receptionTime, icon: Sparkles },
                ].filter((item) => item.time).map((item) => (
                  <article key={item.title} className={`rounded-2xl border p-6 text-center ${theme.panelBorder} ${theme.panel}`}>
                    <item.icon className={`mx-auto ${theme.accent}`} size={22} />
                    <h3 className={`${theme.serif} mt-3 text-2xl ${theme.ink}`}>{item.title}</h3>
                    <p className={`mt-2 inline-flex items-center gap-2 text-sm ${theme.muted}`}><Clock size={14} /> {item.time} WIB</p>
                    <p className={`mt-3 text-xs leading-6 ${theme.muted}`}>{fullDate}</p>
                  </article>
                ))}
              </div>
              <div className={`mt-6 rounded-2xl border p-6 sm:flex sm:items-center sm:justify-between sm:gap-6 ${theme.panelBorder} ${theme.panel}`}>
                <div className="flex gap-3">
                  <MapPin className={`mt-0.5 shrink-0 ${theme.accent}`} size={20} />
                  <div>
                    <p className={`font-semibold ${theme.ink}`}>{event.venue}</p>
                    <p className={`mt-1 text-sm leading-6 ${theme.muted}`}>{event.address}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 sm:mt-0 sm:shrink-0">
                  {event.mapsUrl && <a href={event.mapsUrl} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] ${theme.button}`}><MapPin size={14} /> Google Maps</a>}
                  <a href={`/api/calendar/${event.slug}`} className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] ${theme.buttonGhost}`}><CalendarPlus size={14} /> Simpan Kalender</a>
                </div>
              </div>
            </Reveal>
          </section>

          {/* RSVP */}
          <section id="rsvp" className={`scroll-mt-4 px-5 py-16 sm:py-24 ${theme.key === "MINANG" ? "bg-[#fdf6e7]" : theme.key === "BOTANICAL" ? "bg-[#faf9f4]" : "bg-[#0c0c0c]"}`}>
            <Reveal className="mx-auto max-w-2xl">
              <SectionHeading event={event} eyebrow="Konfirmasi kehadiran" title="RSVP" description="Bantu kami mempersiapkan tempat terbaik untuk Anda." />
              <div className={`mt-8 rounded-3xl border p-6 sm:p-8 ${theme.panelBorder} ${theme.panel}`}>
                <RsvpPanel event={event} guest={guest} />
              </div>
            </Reveal>
          </section>

          {/* Love story */}
          {storyItems.length > 0 && (
            <section className={`px-5 py-16 sm:py-24 ${theme.key === "MINANG" ? "bg-[#4a0a0c] text-[#fdf1d6]" : theme.key === "BOTANICAL" ? "bg-[#eef1e8]" : "bg-[#080808]"}`}>
              <Reveal className="mx-auto max-w-3xl">
                <p className={`text-center text-[10px] font-semibold uppercase tracking-[0.4em] ${theme.key === "MINANG" ? "text-[#d9b56a]" : theme.accent}`}>Our love story</p>
                <h2 className={`${theme.serif} mt-3 text-center text-3xl sm:text-4xl ${theme.key === "MINANG" ? "text-[#fdf1d6]" : theme.ink}`}>Perjalanan kami</h2>
                <Ornament template={event.template} className={`mx-auto mt-4 h-5 w-36 ${theme.key === "MINANG" ? "text-[#d9b56a]" : theme.accent}`} />
                <ol className="relative mt-12 space-y-8 before:absolute before:left-[7px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-current sm:before:left-1/2">
                  {storyItems.map((item, index) => (
                    <li key={item.id} className={`relative pl-8 sm:w-1/2 sm:pl-0 ${index % 2 === 0 ? "sm:pr-10 sm:text-right" : "sm:ml-auto sm:pl-10"}`}>
                      <span className={`absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-current ${index % 2 === 0 ? "sm:-right-[7px] sm:left-auto" : "sm:-left-[7px]"} ${theme.key === "MINANG" ? "text-[#d9b56a]" : theme.accent}`} />
                      {item.dateLabel && <p className={`text-[10px] font-semibold uppercase tracking-[0.25em] ${theme.key === "MINANG" ? "text-[#d9b56a]" : theme.accent}`}>{item.dateLabel}</p>}
                      <h3 className={`${theme.serif} mt-2 text-xl ${theme.key === "MINANG" ? "text-[#fdf1d6]" : theme.ink}`}>{item.title}</h3>
                      <p className={`mt-2 whitespace-pre-line text-sm leading-7 ${theme.key === "MINANG" ? "text-[#e9d3ab]" : theme.muted}`}>{item.description}</p>
                    </li>
                  ))}
                </ol>
              </Reveal>
            </section>
          )}

          {/* Gallery */}
          {event.galleryImages.length > 0 && (
            <section id="galeri" className={`scroll-mt-4 px-5 py-16 sm:py-24 ${theme.key === "MINANG" ? "bg-[#fdf6e7]" : theme.key === "BOTANICAL" ? "bg-[#faf9f4]" : "bg-[#0c0c0c]"}`}>
              <Reveal className="mx-auto max-w-4xl">
                <SectionHeading event={event} eyebrow="Our moments" title="Galeri Foto" />
                <Gallery images={event.galleryImages.slice(0, 16)} template={event.template} names={`${event.groomName} & ${event.brideName}`} />
              </Reveal>
            </section>
          )}

          {/* Video */}
          {event.videoUrl && (
            <section className={`px-5 py-16 sm:py-24 ${theme.key === "MINANG" ? "bg-[#4a0a0c] text-[#fdf1d6]" : theme.key === "BOTANICAL" ? "bg-[#eef1e8]" : "bg-[#080808]"}`}>
              <Reveal className="mx-auto max-w-3xl">
                <p className={`text-center text-[10px] font-semibold uppercase tracking-[0.4em] ${theme.key === "MINANG" ? "text-[#d9b56a]" : theme.accent}`}>Prewedding film</p>
                <h2 className={`${theme.serif} mt-3 text-center text-3xl sm:text-4xl ${theme.key === "MINANG" ? "text-[#fdf1d6]" : theme.ink}`}>Video Kami</h2>
                <Ornament template={event.template} className={`mx-auto mt-4 h-5 w-36 ${theme.key === "MINANG" ? "text-[#d9b56a]" : theme.accent}`} />
                <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
                  {youtube ? (
                    <iframe src={`https://www.youtube-nocookie.com/embed/${youtube}`} title="Video prewedding" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="aspect-video w-full" />
                  ) : vimeo ? (
                    <iframe src={`https://player.vimeo.com/video/${vimeo}`} title="Video prewedding" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="aspect-video w-full" />
                  ) : event.videoUrl.match(/\.(mp4|webm|mov)(\?|$)/i) ? (
                    <video controls playsInline poster={event.coverImage || undefined} className="aspect-video w-full bg-black">
                      <source src={event.videoUrl} />
                    </video>
                  ) : (
                    <div className={`flex flex-col items-center gap-3 p-10 text-center ${theme.key === "MINANG" ? "bg-[#3b080a]" : theme.key === "BOTANICAL" ? "bg-white" : "bg-[#111]"}`}>
                      <Video className={theme.accent} />
                      <a href={event.videoUrl} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] ${theme.button}`}><Play size={14} /> Tonton Video</a>
                    </div>
                  )}
                </div>
              </Reveal>
            </section>
          )}

          {/* Wishes */}
          <section id="ucapan" className={`scroll-mt-4 px-5 py-16 sm:py-24 ${theme.key === "MINANG" ? "bg-[#fdf6e7]" : theme.key === "BOTANICAL" ? "bg-[#faf9f4]" : "bg-[#0c0c0c]"}`}>
            <Reveal className="mx-auto max-w-4xl">
              <SectionHeading event={event} eyebrow="Wedding wish" title="Ucapan & Doa" description="Tuliskan doa dan harapan terbaik Anda untuk kami." />
              <div className="mt-9"><WishesPanel slug={event.slug} initial={event.wishes} themeKey={event.template} defaultName={guest?.name} /></div>
            </Reveal>
          </section>

          {/* Gift */}
          {hasGift && (
            <section className={`px-5 py-16 sm:py-24 ${theme.key === "MINANG" ? "bg-[#4a0a0c] text-[#fdf1d6]" : theme.key === "BOTANICAL" ? "bg-[#eef1e8]" : "bg-[#080808]"}`}>
              <Reveal className="mx-auto max-w-3xl">
                <p className={`text-center text-[10px] font-semibold uppercase tracking-[0.4em] ${theme.key === "MINANG" ? "text-[#d9b56a]" : theme.accent}`}>Wedding gift</p>
                <h2 className={`${theme.serif} mt-3 text-center text-3xl sm:text-4xl ${theme.key === "MINANG" ? "text-[#fdf1d6]" : theme.ink}`}>Amplop Digital</h2>
                <Ornament template={event.template} className={`mx-auto mt-4 h-5 w-36 ${theme.key === "MINANG" ? "text-[#d9b56a]" : theme.accent}`} />
                <p className={`mx-auto mt-4 max-w-lg text-center text-sm leading-7 ${theme.key === "MINANG" ? "text-[#e9d3ab]" : theme.muted}`}>Doa dan kehadiran Anda adalah hadiah terindah. Bagi yang ingin memberi tanda kasih, dapat melalui:</p>
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  {event.envelopeAccounts.map((account) => (
                    <article key={account.id} className={`rounded-2xl border p-5 ${theme.key === "MINANG" ? "border-[#c9a24a]/40 bg-white/5" : `${theme.panelBorder} ${theme.panel}`}`}>
                      <div className="flex items-center justify-between gap-3">
                        <p className={`text-[10px] font-semibold uppercase tracking-[0.22em] ${theme.key === "MINANG" ? "text-[#d9b56a]" : theme.accent}`}>{account.kind === "EWALLET" ? "E-Wallet" : "Bank"}</p>
                        <Gift size={16} className={theme.key === "MINANG" ? "text-[#d9b56a]" : theme.accent} />
                      </div>
                      <p className={`${theme.serif} mt-2 text-xl ${theme.key === "MINANG" ? "text-[#fdf1d6]" : theme.ink}`}>{account.provider}</p>
                      <p className={`mt-2 font-mono text-lg tracking-wider ${theme.key === "MINANG" ? "text-[#f3dcb4]" : theme.ink}`}>{account.accountNumber}</p>
                      <p className={`mt-1 text-xs ${theme.key === "MINANG" ? "text-[#e3c48f]" : theme.muted}`}>a.n. {account.holder}</p>
                      <button onClick={() => copy(account.id, account.accountNumber)} className={`mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] ${theme.key === "MINANG" ? "border-[#c9a24a]/50 text-[#f3dcb4]" : theme.buttonGhost}`}>
                        {copied === account.id ? <><Check size={13} /> Tersalin</> : <><Copy size={13} /> Salin nomor</>}
                      </button>
                    </article>
                  ))}
                </div>
              </Reveal>
            </section>
          )}

          {/* Instagram & live */}
          {(event.instagramUrl || event.liveStreamUrl) && (
            <section className={`px-5 py-14 ${theme.key === "MINANG" ? "bg-[#f7e8c8]" : theme.key === "BOTANICAL" ? "bg-white" : "bg-[#101010]"}`}>
              <Reveal className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-3">
                {event.instagramUrl && (
                  <a href={event.instagramUrl} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] ${theme.buttonGhost}`}><Instagram size={15} /> Instagram Mempelai</a>
                )}
                {event.liveStreamUrl && (
                  <a href={event.liveStreamUrl} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] ${theme.button}`}><Video size={15} /> Live Streaming</a>
                )}
              </Reveal>
            </section>
          )}

          {/* Closing */}
          <footer className={`relative overflow-hidden px-5 pb-28 pt-16 sm:pt-24 ${theme.key === "MINANG" ? "bg-[#3b080a] text-[#fdf1d6]" : theme.key === "BOTANICAL" ? "bg-[#2f4036] text-[#f5f2e9]" : "bg-[#050505] text-[#f6f1e6]"}`}>
            {theme.key === "MINANG" && <MinangFrame className="opacity-40" />}
            <Reveal className="relative mx-auto max-w-2xl text-center">
              <Heart className={`mx-auto ${theme.key === "NOIR" ? "text-[#c9a86a]" : theme.key === "MINANG" ? "text-[#d9b56a]" : "text-[#cfd6c6]"}`} fill="currentColor" size={22} />
              <p className="mt-4 text-[10px] uppercase tracking-[0.4em] opacity-70">Thank you</p>
              <p className="mx-auto mt-4 max-w-xl whitespace-pre-line text-sm leading-7 opacity-90">{event.closingMessage || "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara berkenan hadir dan memberikan doa restu."}</p>
              <p className={`${theme.script} mt-8 text-4xl sm:text-5xl`}>{event.groomName} <span className="text-2xl opacity-60">&</span> {event.brideName}</p>
              <p className="mt-3 text-[11px] uppercase tracking-[0.3em] opacity-60">{fullDate}</p>
              {event.activeUntil && <p className="mt-8 text-[10px] uppercase tracking-[0.2em] opacity-40">Undangan aktif hingga {new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: event.timezone }).format(new Date(event.activeUntil))}</p>}
            </Reveal>
          </footer>

          {/* Floating controls */}
          <nav aria-label="Navigasi undangan" className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 print:hidden">
            <div className={`flex items-center gap-1 rounded-full border px-2 py-1.5 shadow-xl backdrop-blur-md ${theme.key === "NOIR" ? "border-[#3a352b] bg-[#0c0c0c]/90 text-[#e6dcc7]" : theme.key === "MINANG" ? "border-[#c9a24a]/50 bg-[#fdf6e7]/95 text-[#5c1013]" : "border-[#d7ddcb] bg-white/95 text-[#2f4036]"}`}>
              {[
                { href: "#undangan", label: "Awal", icon: Home },
                { href: "#acara", label: "Acara", icon: CalendarDays },
                { href: "#galeri", label: "Galeri", icon: Images },
                { href: "#rsvp", label: "RSVP", icon: Send },
                { href: "#ucapan", label: "Ucapan", icon: MessageCircleHeart },
              ].map((item) => (
                <a key={item.href} href={item.href} aria-label={item.label} title={item.label} className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-black/5"><item.icon size={16} /></a>
              ))}
              {hasMusic && (
                <button onClick={toggleMusic} aria-label={playing ? "Jeda musik" : "Putar musik"} title={event.musicTitle || "Musik latar"} className="ml-1 grid h-9 w-9 place-items-center rounded-full border border-current/20">
                  {playing ? <Pause size={15} /> : <Music2 size={15} />}
                </button>
              )}
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
