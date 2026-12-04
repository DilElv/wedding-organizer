"use client";

import { useState } from "react";
import { Stage } from "@/components/studio/editor/stage";
import { Inspector } from "@/components/studio/editor/inspector";
import { useHistory } from "@/components/studio/editor/use-history";
import { PageCanvas, makeVars, themeVars } from "@/components/studio/render";
import { sanitizeDoc, type Doc, type El } from "@/lib/canvas/schema";
import { reorderLayers } from "@/lib/canvas/layers";
import { auditEvent } from "@/scripts/fixtures/invitation";

const initial = sanitizeDoc({ pages: [{ id: "audit-page", h: 650, bg: { kind: "color", color: "#f5f3ef" }, els: [
  { id: "audit-text", type: "text", x: 60, y: 180, w: 270, h: 110, props: { text: "Save the\ndate", font: "script", size: 40, color: "#ba4e45" } },
  { id: "audit-flower", type: "asset", x: 40, y: 50, w: 310, h: 380, props: { asset: "ref-doodle-heart", color: "#ba4e45", color2: "#f5f3ef" } },
] }] });
const ctx = { event: auditEvent(), editing: true };
const vars = makeVars(ctx);

export function CanvasAudit() {
  const { doc, set, live, commit, undo, redo, canUndo, canRedo } = useHistory<Doc>(initial);
  const [selected, select] = useState(["audit-text"]);
  const [editingText, editText] = useState<string | null>(null);
  const [scale, zoom] = useState(1);
  const [status, saved] = useState("");
  const page = doc.pages[0], el = page.els.find(e => e.id === selected[0]);
  const change = (patch: Partial<El>, props: boolean, transient = false) => {
    (transient ? live : set)(d => ({ ...d, pages: d.pages.map(p => ({ ...p, els: p.els.map(e => e.id !== selected[0] ? e : props ? { ...e, props: { ...e.props, ...patch } } as El : { ...e, ...patch } as El) })) }));
  };
  return <div className="grid min-h-screen gap-4 bg-slate-100 p-4 text-slate-800" style={themeVars(doc.theme)}>
    <header className="flex flex-wrap gap-2">
      <p>Audit Canvas lokal · données sintetis · tidak menerbitkan undangan</p>
      {page.els.map(e => <button key={e.id} className="btn-secondary" onClick={() => select([e.id])}>Pilih {e.type === "text" ? "teks" : "bunga"}</button>)}
      <button className="btn-secondary" onClick={undo} disabled={!canUndo}>Undo</button>
      <button className="btn-secondary" onClick={redo} disabled={!canRedo}>Redo</button>
      <label>Zoom<select value={scale} onChange={e => zoom(Number(e.target.value))}><option value={0.75}>75%</option><option value={1}>100%</option><option value={1.5}>150%</option></select></label>
      <button className="btn-secondary" onClick={() => { localStorage.setItem("canvas-effects-audit", JSON.stringify(sanitizeDoc(doc))); saved("Draf uji disimpan"); }}>Simpan draf uji</button>
      <button className="btn-secondary" onClick={() => { const raw = localStorage.getItem("canvas-effects-audit"); if (raw) { set(sanitizeDoc(JSON.parse(raw))); saved("Draf uji dimuat ulang"); } }}>Muat ulang draf uji</button>
      <p role="status">{status}</p>
    </header>
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="grid content-start gap-6 overflow-auto">
        <section aria-label="Editor uji" className="overflow-auto rounded-xl border border-slate-300">
          <Stage doc={doc} scale={scale} sel={selected} pageId={page.id} editingText={editingText} preview={null} vars={vars} ctx={ctx} onSelect={select} onLive={live} onCommit={commit} onSilent={live} onEditText={editText}
            onTextChange={(id, text) => set(d => ({ ...d, pages: d.pages.map(p => ({ ...p, els: p.els.map(e => e.type === "text" && e.id === id ? { ...e, props: { ...e.props, text } } : e) })) }))}
            onDrop={() => {}} playing={null} />
        </section>
        <section aria-label="Hasil undangan" className="mx-auto w-[390px] max-w-full" style={{ containerType: "inline-size", ["--u" as string]: "calc(100cqw / 390)", ...themeVars(doc.theme) }}>
          <p>Renderer hasil undangan (390px)</p>
          <PageCanvas page={page} vars={vars} ctx={{ ...ctx, editing: false }} measure={false} />
        </section>
      </div>
      <aside className="rounded-xl bg-white p-4" aria-label="Pengaturan elemen">
        {el && <Inspector el={el} theme={doc.theme} pageH={page.h} onChange={patch => change(patch, false)} onProps={patch => change(patch as Partial<El>, true)} onLiveProps={patch => change(patch as Partial<El>, true, true)} onCommit={commit}
          onAction={action => { if (["front", "back", "up", "down"].includes(action)) set(d => ({ ...d, pages: d.pages.map(p => reorderLayers(p, selected, action as "front" | "back" | "up" | "down")) })); }}
          onPlay={() => {}} photoChoices={[]} onUploadPhoto={async () => {}} />}
      </aside>
    </div>
  </div>;
}
