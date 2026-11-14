"use client";

// Undangan publik hasil Javiera Studio: halaman-halaman berukuran HP ditumpuk vertikal.
// Di tablet dan desktop tetap berupa kolom HP di tengah, dengan latar tema di kiri-kanan.

import type { CSSProperties } from "react";
import type { Doc } from "@/lib/canvas/schema";
import type { InvitationEvent, InvitationGuest } from "@/components/invitation/types";
import { PageCanvas, STAGE_STYLE, UNIT_STYLE, makeVars, studioFontsHref, themeVars } from "./render";

export function StudioInvitation({ doc, event, guest }: { doc: Doc; event: InvitationEvent; guest?: InvitationGuest | null }) {
  const ctx = { event, guest, editing: false };
  const vars = makeVars(ctx);
  const href = studioFontsHref(doc);
  return (
    <div className="min-h-[100dvh]" style={{ ...themeVars(doc.theme), background: `radial-gradient(circle at 50% 0%, color-mix(in srgb, ${doc.theme.accent} 18%, ${doc.theme.bg}), ${doc.theme.bg} 60%)` } as CSSProperties}>
      {href && <link rel="stylesheet" href={href} />}
      <main className="mx-auto w-full max-w-[430px] shadow-[0_0_80px_-20px_rgb(0_0_0/.35)]" style={{ ...STAGE_STYLE, ...UNIT_STYLE, background: doc.theme.bg, color: doc.theme.ink, fontFamily: "var(--inv-body)" }}>
        {doc.pages.map((page) => <PageCanvas key={page.id} id={`hal-${page.id}`} page={page} vars={vars} ctx={ctx} />)}
      </main>
    </div>
  );
}
