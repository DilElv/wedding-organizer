"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eye, EyeOff, MousePointer2, Redo2, RotateCcw, Undo2 } from "lucide-react";
import type { Design } from "@/components/invitation/design";
import { describe, isTextOnly, type CanvasEdits, type CanvasItem } from "@/components/invitation/auto-flex/canvas/edits";
import type { CanvasEditor } from "@/components/invitation/auto-flex/canvas/layer";

type Items = Record<string, CanvasItem>;

/**
 * State editor kanvas untuk satu template. Edit selalu disimpan bersama nama template,
 * sehingga hanya berlaku pada template yang sedang diedit.
 */
export function useCanvasEditor(template: string, design: Design, onDesign: (design: Design) => void) {
  const items: Items = useMemo(() => (design.canvas?.template === template ? design.canvas.items : {}), [design.canvas, template]);
  const [selected, setSelected] = useState<string | null>(null);
  const [info, setInfo] = useState<{ label: string; text: string | null; image: boolean } | null>(null);
  const past = useRef<Items[]>([]);
  const future = useRef<Items[]>([]);
  const settled = useRef<Items>(items);
  const live = useRef({ items, design, onDesign });
  live.current = { items, design, onDesign };

  const write = useCallback((next: Items) => {
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => Object.keys(v).length)) as Items;
    const canvas: CanvasEdits | undefined = Object.keys(clean).length ? { template, items: clean } : undefined;
    const { canvas: _old, ...rest } = live.current.design;
    void _old;
    live.current.onDesign(canvas ? { ...rest, canvas } : (rest as Design));
  }, [template]);

  const commit = useCallback((next: Items) => {
    past.current = [...past.current.slice(-49), settled.current];
    future.current = [];
    settled.current = next;
    write(next);
  }, [write]);

  const patch = useCallback((key: string, change: CanvasItem, done = true) => {
    const current = live.current.items;
    const merged: CanvasItem = { ...current[key], ...change };
    for (const k of Object.keys(merged) as (keyof CanvasItem)[]) if (merged[k] === undefined || merged[k] === 0 || (k === "s" && merged[k] === 1) || (k === "h" && !merged[k])) delete merged[k];
    const next = { ...current, [key]: merged };
    if (done) commit(next); else write(next);
  }, [commit, write]);

  const editor: CanvasEditor = useMemo(() => ({
    selected,
    onSelect: (key, el) => {
      setSelected(key);
      setInfo(el ? { label: describe(el), text: isTextOnly(el) ? el.textContent : null, image: el.tagName === "IMG" || el.tagName === "svg" } : null);
    },
    onChange: (key, change, done = true) => {
      if (done && !Object.keys(change).length) { commit(live.current.items); return; }
      patch(key, change, done);
    },
  }), [selected, patch, commit]);

  const undo = () => { const prev = past.current.pop(); if (!prev) return; future.current.push(settled.current); settled.current = prev; write(prev); };
  const redo = () => { const next = future.current.pop(); if (!next) return; past.current.push(settled.current); settled.current = next; write(next); };
  const resetItem = (key: string) => { const { [key]: _gone, ...rest } = live.current.items; void _gone; commit(rest); };
  const resetAll = () => commit({});

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea,select,[contenteditable]")) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (!selected) return;
      const step = e.shiftKey ? 2 : 0.5;
      const arrows: Record<string, CanvasItem> = { ArrowLeft: { x: (items[selected]?.x ?? 0) - step }, ArrowRight: { x: (items[selected]?.x ?? 0) + step }, ArrowUp: { y: (items[selected]?.y ?? 0) - step }, ArrowDown: { y: (items[selected]?.y ?? 0) + step } };
      if (arrows[e.key]) { e.preventDefault(); patch(selected, arrows[e.key]); }
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); patch(selected, { h: true }); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return { editor, items, selected, info, patch, undo, redo, resetItem, resetAll, count: Object.keys(items).length, select: editor.onSelect };
}

export function CanvasPanel({ state }: { state: ReturnType<typeof useCanvasEditor> }) {
  const { selected, info, items, patch, undo, redo, resetItem, resetAll, count } = state;
  const item = selected ? items[selected] ?? {} : null;
  const [text, setText] = useState("");
  useEffect(() => { setText(item?.t ?? info?.text ?? ""); }, [selected, info, item?.t]);

  return (
    <div className="grid gap-4">
      <div className="rounded-xl bg-sky-50 p-3 text-xs leading-5 text-sky-900">
        Klik elemen apa pun di pratinjau untuk memilihnya. Seret untuk menggeser, tarik titik biru untuk mengubah ukuran, dan titik atas untuk memutar. Tata letak dasar tetap mengikuti template.
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={undo} className="btn-secondary !min-h-9 !px-3 text-sm"><Undo2 size={15} aria-hidden /> Urungkan</button>
        <button type="button" onClick={redo} className="btn-secondary !min-h-9 !px-3 text-sm"><Redo2 size={15} aria-hidden /> Ulangi</button>
        <button type="button" disabled={!count} onClick={() => { if (confirm("Kembalikan semua elemen ke desain asli template?")) resetAll(); }} className="btn-secondary !min-h-9 !px-3 text-sm disabled:opacity-40"><RotateCcw size={15} aria-hidden /> Reset semua ({count})</button>
      </div>

      {!selected || !item ? (
        <div className="grid place-items-center gap-2 rounded-xl border border-dashed bg-white p-6 text-center text-sm text-slate-500">
          <MousePointer2 size={22} aria-hidden />Belum ada elemen terpilih.
        </div>
      ) : (
        <div className="grid gap-4 rounded-xl border bg-white p-4">
          <p className="text-sm font-semibold text-slate-800">{info?.label ?? "Elemen"}</p>

          {info?.text != null && (
            <label className="grid gap-1 text-sm font-medium text-slate-700">Teks
              <textarea value={text} rows={3} maxLength={600} onChange={(e) => setText(e.target.value)} onBlur={() => patch(selected, { t: text === info.text ? undefined : text })} className="rounded-lg border p-2 text-sm font-normal" />
              <span className="text-xs font-normal text-slate-500">Nama, tanggal, dan alamat sebaiknya diubah di tahap Data agar tetap sinkron.</span>
            </label>
          )}

          <Slider label={info?.image ? "Ukuran" : "Ukuran huruf"} value={Math.round((item.s ?? 1) * 100)} min={30} max={300} unit="%" onChange={(v) => patch(selected, { s: v / 100 })} />
          <Slider label="Putar" value={item.r ?? 0} min={-180} max={180} unit="°" onChange={(v) => patch(selected, { r: v })} />
          <div className="grid grid-cols-2 gap-3">
            <Slider label="Geser kiri–kanan" value={item.x ?? 0} min={-100} max={100} step={0.5} unit="" onChange={(v) => patch(selected, { x: v })} />
            <Slider label="Geser atas–bawah" value={item.y ?? 0} min={-300} max={300} step={0.5} unit="" onChange={(v) => patch(selected, { y: v })} />
          </div>

          {!info?.image && (
            <div className="flex items-center gap-3 text-sm font-medium text-slate-700">Warna teks
              <input type="color" value={item.c ?? "#000000"} onChange={(e) => patch(selected, { c: e.target.value })} className="h-9 w-12 cursor-pointer rounded border" />
              {item.c && <button type="button" onClick={() => patch(selected, { c: undefined })} className="text-xs font-semibold text-slate-500 underline">Ikuti template</button>}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => patch(selected, { h: !item.h })} className="btn-secondary !min-h-9 !px-3 text-sm">{item.h ? <><Eye size={15} aria-hidden /> Tampilkan</> : <><EyeOff size={15} aria-hidden /> Sembunyikan</>}</button>
            <button type="button" onClick={() => resetItem(selected)} className="btn-secondary !min-h-9 !px-3 text-sm"><RotateCcw size={15} aria-hidden /> Reset elemen</button>
          </div>
          <p className="text-xs text-slate-500">Tips: panah keyboard menggeser halus (Shift = lebih jauh), Delete menyembunyikan, Ctrl+Z mengurungkan.</p>
        </div>
      )}
    </div>
  );
}

function Slider({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }) {
  return (
    <label className="grid gap-1 text-sm font-medium text-slate-700">
      <span className="flex justify-between">{label}<span className="tabular-nums text-slate-500">{Math.round(value * 10) / 10}{unit}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="accent-slate-900" />
    </label>
  );
}
