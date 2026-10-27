"use client";

import { CalendarDays, MapPin } from "lucide-react";
import type { InvitationEvent, InvitationGuest } from "./types";
import { themes } from "./themes";
import { Gonjong, LeafDivider, MinangFrame, NoirDivider, SongketDivider } from "./ornaments";

export function Cover({ event, guest, onOpen }: { event: InvitationEvent; guest?: InvitationGuest | null; onOpen: () => void }) {
  const theme = themes[event.template];
  const date = new Date(event.eventDate);
  const day = new Intl.DateTimeFormat("id-ID", { day: "2-digit", timeZone: event.timezone }).format(date);
  const month = new Intl.DateTimeFormat("id-ID", { month: "long", timeZone: event.timezone }).format(date);
  const year = new Intl.DateTimeFormat("id-ID", { year: "numeric", timeZone: event.timezone }).format(date);
  const full = `${day} ${month} ${year}`;
  const greeting = event.coverNote?.replaceAll("{nama}", guest?.name || "Tamu Undangan") || "Dengan penuh kebahagiaan kami mengundang Anda untuk berbagi kebahagiaan di hari istimewa kami.";
  const openButton = (extra = "") => (
    <button onClick={onOpen} className={`group inline-flex items-center gap-2 rounded-full px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] transition ${theme.button} ${extra}`}>
      Buka Undangan
    </button>
  );

  if (event.template === "MINANG") {
    return (
      <section className="relative isolate flex min-h-[100svh] flex-col items-center justify-between gap-6 overflow-y-auto bg-[#3b080a] px-6 py-8 text-center text-[#fdf1d6] sm:py-10">
        {event.coverImage ? (
          <div className="absolute inset-0 -z-20 bg-cover" style={{ backgroundImage: `url(${event.coverImage})`, backgroundPosition: event.coverFocus || "50% 30%" }} />
        ) : (
          <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_50%_20%,#7c1a1c,#3b080a_70%)]" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#2a0506]/45 via-[#3a0807]/70 to-[#240405]" />
        <MinangFrame />
        <div className="relative flex flex-col items-center pt-2">
          <Gonjong className="h-9 w-20 text-[#d9b56a]" />
          <p className="mt-2 text-[10px] uppercase tracking-[0.5em] text-[#e6c78d]">The Wedding Of</p>
        </div>
        <div className="relative flex w-full flex-col items-center">
          <p className="text-[10px] uppercase tracking-[0.35em] text-[#d9b56a]">Bismillahirrahmanirrahim</p>
          <h1 className={`${theme.script} mt-3 text-[clamp(2.8rem,12vw,4.5rem)] leading-[1.05] text-[#fdf3dc] drop-shadow-[0_2px_20px_rgba(0,0,0,.55)]`}>
            {event.groomName}
            <span className="mx-2 inline-block align-middle text-2xl text-[#d9b56a]">&</span>
            {event.brideName}
          </h1>
          <SongketDivider className="mx-auto mt-3 h-5 w-44 text-[#d9b56a]" />
          <p className="mt-3 font-display text-lg tracking-[0.18em] text-[#f3dcb4] sm:text-xl">{full}</p>
          <p className="mt-1.5 text-[10px] uppercase tracking-[0.28em] text-[#d9b56a] sm:text-[11px]">{event.venue}</p>
          <div className="mt-5 w-full max-w-sm rounded-2xl border border-[#c9a24a]/45 bg-[#2a0607]/60 px-5 py-4 backdrop-blur-sm">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#d9b56a]">Kepada Yth.</p>
            <p className="mt-1.5 font-display text-2xl">{guest?.name || "Tamu Undangan"}</p>
            <p className="mt-1.5 text-xs leading-6 text-[#e9d3ab]">{greeting}</p>
          </div>
          {openButton("mt-4 w-full max-w-sm justify-center !bg-[#d9b56a] !text-[#3b080a] !py-3.5 hover:!bg-[#e8cc93]")}
        </div>
      </section>
    );
  }

  if (event.template === "BOTANICAL") {
    return (
      <section className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-[#faf9f4] px-6 py-16 text-center">
        <div className="absolute -left-16 top-10 h-52 w-52 rounded-full bg-[#e7ebdf] blur-2xl" />
        <div className="absolute -right-14 bottom-16 h-56 w-56 rounded-full bg-[#f0ece0] blur-2xl" />
        <div className="relative w-full max-w-md">
          <p className="text-[10px] uppercase tracking-[0.45em] text-[#7c8a78]">The Wedding Of</p>
          <div className="relative mx-auto mt-7 w-56 sm:w-64">
            <div className="overflow-hidden rounded-t-[999px] border border-[#cdd5c3] p-2">
              {event.coverImage ? (
                <img src={event.coverImage} alt={`${event.groomName} dan ${event.brideName}`} className="h-72 w-full rounded-t-[999px] object-cover sm:h-80" style={{ objectPosition: event.coverFocus || "50% 35%" }} />
              ) : (
                <div className="h-72 w-full rounded-t-[999px] bg-[#e9ede2]" />
              )}
            </div>
            <LeafDivider className="mx-auto mt-5 h-6 w-40 text-[#93a18c]" />
          </div>
          <h1 className="font-display mt-5 text-5xl leading-tight text-[#233029] sm:text-6xl">
            {event.groomName}<span className="mx-2 font-script text-3xl text-[#8a7448]">&</span>{event.brideName}
          </h1>
          <p className="mt-5 text-xs uppercase tracking-[0.3em] text-[#6a7468]">{full}</p>
          <p className="mt-2 text-xs text-[#8a938a]">{event.venue}</p>
          <div className="mt-8 rounded-2xl border border-[#dbe1d2] bg-white/80 px-6 py-5">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#8a938a]">Kepada Yth.</p>
            <p className="mt-1 font-display text-xl text-[#2f4036]">{guest?.name || "Tamu Undangan"}</p>
            <p className="mt-2 text-xs leading-6 text-[#6a7468]">{greeting}</p>
          </div>
          {openButton("mt-6 w-full justify-center !py-3.5")}
        </div>
      </section>
    );
  }

  return (
    <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-[#080808] text-[#f6f1e6]">
      {event.coverImage && (
        <div className="absolute inset-0 -z-20 bg-cover" style={{ backgroundImage: `url(${event.coverImage})`, backgroundPosition: event.coverFocus || "50% 30%" }} />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#050505] via-[#050505]/60 to-[#050505]/15" />
      <div className="mx-auto w-full max-w-6xl px-6 pb-16 pt-28 sm:px-10 lg:grid lg:grid-cols-[1.1fr_.9fr] lg:items-end lg:gap-16 lg:pb-24">
        <div>
          <p className="text-[10px] uppercase tracking-[0.5em] text-[#c9a86a]">Wedding Invitation</p>
          <h1 className="font-display mt-6 text-[clamp(3.2rem,12vw,7rem)] font-light uppercase leading-[0.9] tracking-tight">
            {event.groomName}<span className="mx-3 text-[#c9a86a]">&</span>{event.brideName}
          </h1>
          <NoirDivider className="mt-8 h-4 w-44 text-[#c9a86a]" />
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[11px] uppercase tracking-[0.28em] text-[#cfc7b7]">
            <span className="inline-flex items-center gap-2"><CalendarDays size={14} className="text-[#c9a86a]" />{full}</span>
            <span className="inline-flex items-center gap-2"><MapPin size={14} className="text-[#c9a86a]" />{event.venue}</span>
          </div>
        </div>
        <div className="mt-10 lg:mt-0">
          <div className="border-l border-[#c9a86a]/40 pl-6">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#c9a86a]">Kepada Yth.</p>
            <p className="mt-2 font-display text-2xl">{guest?.name || "Tamu Undangan"}</p>
            <p className="mt-2 max-w-sm text-xs leading-6 text-[#b7ad9a]">{greeting}</p>
          </div>
          {openButton("mt-7 w-full justify-center !bg-[#c9a86a] !text-[#141008] hover:!bg-[#dcbd80] sm:w-auto")}
        </div>
      </div>
    </section>
  );
}
