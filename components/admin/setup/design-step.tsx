"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, Lock, MousePointer2, Palette, SlidersHorizontal, X } from "lucide-react";
import { autoFlexChoices, type AutoFlexKey } from "@/components/invitation/auto-flex/catalog";
import { AUTO_FLEX_THEMES } from "@/components/invitation/auto-flex/themes";
import { ThemeScene } from "@/components/invitation/auto-flex/artwork";
import type { Design } from "@/components/invitation/design";
import type { InvitationEvent } from "@/components/invitation/types";
import { DesignControls, type MusicState } from "./design-controls";
import { PhonePreview } from "./preview";
import { CanvasPanel, useCanvasEditor } from "./canvas-panel";

/** Enam slot katalog. Slot kosong diisi template baru tanpa mengubah alur. */
const SLOTS = 6;

export function DesignStep({ event, template, design, music, onTemplate, onDesign, onMusic, onBack, onNext, backLabel, nextLabel, pending, error }: {
  event: InvitationEvent; template: AutoFlexKey; design: Design; music: MusicState;
  onTemplate: (key: AutoFlexKey) => void; onDesign: (design: Design) => void; onMusic: (music: MusicState) => void;
  onBack?: () => void; onNext: () => void; backLabel: string; nextLabel: string; pending: boolean; error?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [peek, setPeek] = useState(false);
  const [panel, setPanel] = useState<"style" | "canvas">("style");
  const canvas = useCanvasEditor(template, design, onDesign);

  useEffect(() => {
    if (!editing && !peek) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector("dialog:modal")) { setEditing(false); setPeek(false); } };
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = overflow; window.removeEventListener("keydown", close); };
  }, [editing, peek]);

  const theme = AUTO_FLEX_THEMES[template];
  const choices = autoFlexChoices(template);
  const footer = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {onBack ? <button type="button" onClick={onBack} className="btn-secondary"><ArrowLeft size={16} aria-hidden />{backLabel}</button> : <span />}
      <button type="button" disabled={pending} onClick={onNext} className="btn-primary">{pending ? "Menyimpan…" : <>{nextLabel}<ArrowRight size={16} aria-hidden /></>}</button>
    </div>
  );

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-bold">Pilih template undangan</h1>
        <p className="mt-1 text-sm text-slate-600">Pilih satu template. Klik <strong>Edit lanjutan</strong> untuk mengubah warna, font, musik, dan animasi, atau pakai <strong>Kanvas</strong> untuk menggeser, mengubah ukuran, dan mengedit setiap elemen langsung di template.</p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {choices.map((key) => {
          const item = AUTO_FLEX_THEMES[key];
          const selected = key === template;
          return (
            <li key={key} className={`card overflow-hidden transition-shadow ${selected ? "ring-2 ring-ink" : "hover:shadow-md"}`}>
              <button type="button" aria-pressed={selected} onClick={() => onTemplate(key)} className="block w-full text-left">
                <span className="relative block"><ThemeScene scene={item.scene} className="aspect-[4/3] w-full" compact />
                  {selected && <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-ink text-pearl"><Check size={16} aria-hidden /><span className="sr-only">Terpilih</span></span>}
                </span>
                <span className="block px-4 pt-3"><span className="block font-bold">{item.label}</span><span className="mt-1 line-clamp-2 block text-xs leading-5 text-slate-500">{item.mood}</span></span>
              </button>
              <div className="flex gap-2 p-4 pt-3">
                <button type="button" className="btn-secondary flex-1 !min-h-10 !px-3 text-sm" onClick={() => { onTemplate(key); setPeek(true); }}><Eye size={15} aria-hidden /> Pratinjau</button>
                <button type="button" className={`flex-1 !min-h-10 !px-3 text-sm ${selected ? "btn-primary" : "btn-secondary"}`} onClick={() => { onTemplate(key); setMobileView("edit"); setEditing(true); }}><SlidersHorizontal size={15} aria-hidden /> Edit lanjutan</button>
              </div>
            </li>
          );
        })}
        {Array.from({ length: SLOTS - choices.length }, (_, i) => (
          <li key={`soon-${i}`} className="grid min-h-64 place-items-center rounded-2xl border border-dashed bg-slate-50 p-6 text-center text-sm text-slate-500">
            <span><Lock size={20} className="mx-auto mb-2 text-slate-400" aria-hidden />Template baru segera hadir</span>
          </li>
        ))}
      </ul>

      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      <div className="sticky bottom-0 -mx-4 border-t bg-pearl/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">{footer}</div>

      {peek && (
        <div role="dialog" aria-modal="true" aria-label={`Pratinjau ${theme.label}`} className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/70 p-4" onClick={(e) => { if (e.target === e.currentTarget) setPeek(false); }}>
          <div className="grid w-full max-w-[420px] gap-3">
            <div className="flex items-center justify-between text-pearl"><span className="font-semibold">{theme.label}</span><button type="button" autoFocus onClick={() => setPeek(false)} className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/20"><X size={16} aria-hidden /> Tutup</button></div>
            <PhonePreview event={{ ...event, template, design }} resetKey={`peek-${template}`} />
          </div>
        </div>
      )}

      {editing && (
        <div role="dialog" aria-modal="true" aria-label="Edit lanjutan desain" className="fixed inset-0 z-50 flex flex-col bg-pearl">
          <header className="flex flex-wrap items-center gap-3 border-b bg-white px-4 py-3">
            <div className="min-w-0 flex-1"><p className="text-xs font-semibold uppercase tracking-wider text-gold-deep">Edit lanjutan</p><h2 className="truncate font-bold">{theme.label}</h2></div>
            <div className="flex rounded-lg border p-0.5 lg:hidden" role="group" aria-label="Tampilan">
              {(["edit", "preview"] as const).map((view) => <button key={view} type="button" aria-pressed={mobileView === view} onClick={() => setMobileView(view)} className={`rounded-md px-3 py-1.5 text-sm font-semibold ${mobileView === view ? "bg-ink text-pearl" : "text-slate-600"}`}>{view === "edit" ? "Edit" : "Pratinjau"}</button>)}
            </div>
            <button type="button" className="btn-primary !min-h-10" onClick={() => setEditing(false)}><Check size={16} aria-hidden /> Selesai</button>
          </header>
          <div className="grid min-h-0 flex-1 lg:grid-cols-[400px_minmax(0,1fr)]">
            <aside className={`min-h-0 overflow-y-auto border-r bg-slate-50 p-4 ${mobileView === "edit" ? "block" : "hidden"} lg:block`}>
              <div className="mb-4 grid grid-cols-2 rounded-xl border bg-white p-1" role="tablist" aria-label="Mode edit">
                {([["style", "Gaya & warna", Palette], ["canvas", "Kanvas", MousePointer2]] as const).map(([id, label, Icon]) => (
                  <button key={id} type="button" role="tab" aria-selected={panel === id} onClick={() => { setPanel(id); if (id === "style") canvas.select(null, null); }} className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold ${panel === id ? "bg-ink text-pearl" : "text-slate-600"}`}><Icon size={15} aria-hidden />{label}</button>
                ))}
              </div>
              {panel === "style"
                ? <DesignControls template={template} design={design} onDesign={onDesign} music={music} onMusic={onMusic} />
                : <CanvasPanel state={canvas} />}
              <p className="mt-4 text-xs leading-5 text-slate-500">Perubahan langsung terlihat di pratinjau dan disimpan saat Anda menekan <strong>{nextLabel}</strong>.</p>
            </aside>
            <section className={`min-h-0 overflow-y-auto bg-[radial-gradient(circle_at_top,#f3ede2,#e7e1d6)] p-4 sm:p-6 ${mobileView === "preview" ? "block" : "hidden"} lg:block`} aria-label="Pratinjau langsung">
              <PhonePreview event={{ ...event, template, design, musicUrl: music.clear ? null : music.previewUrl ?? music.savedUrl, musicTitle: music.title || null }} resetKey={`edit-${template}-${panel}`} initiallyOpen={panel === "canvas"} canvasEditor={panel === "canvas" ? canvas.editor : undefined} />
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
