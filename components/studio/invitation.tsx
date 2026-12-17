"use client";

// Undangan publik hasil Javiera Studio: halaman-halaman berukuran HP ditumpuk vertikal.
// Di tablet dan desktop tetap berupa kolom HP di tengah, dengan latar tema di kiri-kanan.

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Doc } from "@/lib/canvas/schema";
import type { InvitationEvent, InvitationGuest } from "@/components/invitation/types";
import { PageCanvas, STAGE_STYLE, UNIT_STYLE, extraFontHrefs, localFontCss, makeVars, studioFontsHref, themeVars } from "./render";
import { MOTION_CSS, useReveal, useScrollMotion } from "./motion";
import { OpeningScreen } from "./opening";
import { orderPages } from "@/lib/canvas/order";
import { restoreEverlastingInteractions } from "@/lib/canvas/everlasting-interactions";

export function StudioInvitation({ doc: saved, event, guest, guestName, preview = false }: { doc: Doc; event: InvitationEvent; guest?: InvitationGuest | null; guestName?: string; preview?: boolean }) {
  const doc = useMemo(() => restoreEverlastingInteractions(saved, event), [saved, event]);
  const dialog = useRef<HTMLDialogElement>(null);
  const [photo, setPhoto] = useState("");
  const ctx = { event, guest, guestName, preview, editing: false,
    onOpen: () => setReady(true),
    onPhoto: (src: string) => { setPhoto(src); dialog.current?.showModal(); },
  };
  const vars = makeVars(ctx);
  const href = studioFontsHref(doc);
  const pages = doc.pageOrder === "manual" ? doc.pages : orderPages(doc.pages);
  const hasOpening = Boolean(doc.opening && doc.opening.preset !== "none");
  const cover = !hasOpening ? pages.find(page => page.els.some(el => el.action?.kind === "open")) : undefined;
  const [ready, setReady] = useState(!hasOpening && !cover);
  const main = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!ready || !(hasOpening || cover)) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    main.current?.focus({ preventScroll: true });
  }, [ready, hasOpening, cover]);
  useReveal(main, ready);
  useScrollMotion(main, ready);

  return (
    <div className="min-h-[100dvh]" style={{ ...themeVars(doc.theme), background: `radial-gradient(circle at 50% 0%, color-mix(in srgb, ${doc.theme.accent} 18%, ${doc.theme.bg}), ${doc.theme.bg} 60%)` } as CSSProperties}>
      {href && <link rel="stylesheet" href={href} />}
      {extraFontHrefs(doc).map((h) => <link key={h} rel="stylesheet" href={h} />)}
      {doc.fonts?.length ? <style>{localFontCss(doc)}</style> : null}
      <style>{MOTION_CSS}</style>
      {!ready && <style>{"html,body{overflow:hidden!important;overscroll-behavior:none}"}</style>}
      {hasOpening && doc.opening && <OpeningScreen opening={doc.opening} vars={vars} titleFont={doc.theme.script} cover={event.coverImage} onOpen={() => setReady(true)} />}
      {(!hasOpening || ready) && <main ref={main} tabIndex={-1}
        className={`${ready ? "st-live " : ""}mx-auto w-full max-w-[430px] outline-none shadow-[0_0_80px_-20px_rgb(0_0_0/.35)]`}
        style={{ ...STAGE_STYLE, ...UNIT_STYLE, background: doc.theme.bg, color: doc.theme.ink, fontFamily: "var(--inv-body)",
          ...(!ready ? { position: "fixed", inset: 0, overflowY: "auto", overscrollBehavior: "contain" } : {}),
        }}>
        {(ready ? pages.filter(page => page !== cover) : cover ? [cover] : []).map((page, i, visiblePages) => {
          // Transisi "bertumpuk": halaman sebelumnya menempel di layar lalu ditutup halaman berikutnya seperti kartu.
          const stackNext = ready && visiblePages[i + 1]?.transition === "stack";
          // Halaman yang menumpuk tampil seperti kartu: sudut atas membulat dan bayangan di atasnya.
          const stacking = page.transition === "stack" && i > 0;
          const style: CSSProperties = {
            zIndex: i + 1,
            ...(stackNext ? { position: "sticky", top: `min(0px, calc(100dvh - ${page.h} * var(--u)))` } : {}),
            ...(stacking ? { borderRadius: "calc(28 * var(--u)) calc(28 * var(--u)) 0 0", boxShadow: "0 -24px 48px -24px rgb(0 0 0 / .45)" } : {}),
          };
          return <PageCanvas key={page.id} id={`hal-${page.id}`} page={page} vars={vars} ctx={ctx} style={{ ...style, ...(!ready ? { minHeight: "100dvh" } : {}) }} />;
        })}
      </main>}
      <dialog ref={dialog} aria-label="Foto galeri" className="m-auto max-w-[92vw] bg-transparent p-0 text-white backdrop:bg-black/85" onClose={() => setPhoto("")}>
        {photo && <img src={photo} alt="Foto kenangan" className="max-h-[80dvh] max-w-full object-contain" />}
        <form method="dialog" className="mt-2 text-center"><button type="submit" className="min-h-11 rounded-full bg-black px-5">Tutup foto</button></form>
      </dialog>
    </div>
  );
}
