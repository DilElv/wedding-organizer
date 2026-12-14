"use client";

import { useEffect, useRef } from "react";
import { AutoFlexInvitation } from "@/components/invitation/auto-flex/invitation";
import type { InvitationEvent } from "@/components/invitation/types";
import type { CanvasEditor } from "@/components/invitation/auto-flex/canvas/layer";

/** Contoh isi agar pratinjau draft tetap utuh sebelum data mempelai diisi. */
export function withSample(event: InvitationEvent): InvitationEvent {
  const blank = (value: string | null | undefined) => !value || !value.trim();
  return {
    ...event,
    groomName: blank(event.groomName) ? "Nama Mempelai Pria" : event.groomName,
    brideName: blank(event.brideName) ? "Nama Mempelai Wanita" : event.brideName,
    venue: blank(event.venue) ? "Nama tempat acara" : event.venue,
    address: blank(event.address) ? "Alamat lengkap acara" : event.address,
    akadTime: event.akadTime ?? "08.00 – 10.00",
    receptionTime: event.receptionTime ?? "11.00 – 13.00",
  };
}

/**
 * Pratinjau ponsel memakai renderer undangan asli, bukan kanvas, jadi ringan dan sama persis dengan hasil tayang.
 * Kunci `resetKey` memasang ulang undangan saat template berganti agar animasi pembuka dimulai lagi.
 */
export function PhonePreview({ event, resetKey, className = "", canvasEditor, initiallyOpen }: { event: InvitationEvent; resetKey: string; className?: string; canvasEditor?: CanvasEditor; initiallyOpen?: boolean }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [resetKey]);
  return (
    <div className={`mx-auto w-full max-w-[400px] ${className}`}>
      <div className="rounded-[2.6rem] border-[10px] border-slate-900 bg-slate-900 shadow-2xl">
        <div ref={scroller} data-invitation-scroll className="relative h-[min(78vh,760px)] overflow-y-auto overflow-x-hidden rounded-[2rem] bg-white [contain:paint]">
          <AutoFlexInvitation key={resetKey} event={withSample(event)} preview canvasEditor={canvasEditor} initiallyOpen={initiallyOpen} />
        </div>
      </div>
    </div>
  );
}
