"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { Check, Minus, Plus, RotateCcw, X } from "lucide-react";

/** Rasio bingkai yang bisa dipilih. `0` = ikut rasio asli foto. */
export const CROP_RATIOS = [
  { id: "3:4", label: "3:4", value: 3 / 4 },
  { id: "4:5", label: "4:5", value: 4 / 5 },
  { id: "1:1", label: "1:1", value: 1 },
  { id: "9:16", label: "9:16", value: 9 / 16 },
  { id: "4:3", label: "4:3", value: 4 / 3 },
  { id: "asli", label: "Asli", value: 0 },
] as const;
export type CropRatio = (typeof CROP_RATIOS)[number]["id"];

const MAX_EDGE = 2400;
const VIEW = 320; // sisi terpanjang bingkai di layar, px

type Pending = { files: File[]; ratio: CropRatio; resolve: (files: File[] | null) => void };

/**
 * Hook: `const { crop, dialog } = usePhotoCrop();` lalu `await crop(files, "3:4")`.
 * Mengembalikan file hasil potong (urutan sama), atau `null` bila dibatalkan.
 * Foto yang dilewati ("Pakai apa adanya") dikirim utuh.
 */
export function usePhotoCrop() {
  const [pending, setPending] = useState<Pending | null>(null);
  const crop = useCallback((files: FileList | File[], ratio: CropRatio = "3:4") => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/") && f.type !== "image/gif");
    if (!list.length) return Promise.resolve(Array.from(files));
    return new Promise<File[] | null>((resolve) => setPending({ files: list, ratio, resolve }));
  }, []);
  const dialog = pending ? (
    <CropDialog key={pending.files.map((f) => f.name + f.size).join("|")} files={pending.files} initialRatio={pending.ratio}
      onDone={(out) => { pending.resolve(out); setPending(null); }} />
  ) : null;
  return { crop, dialog };
}

function CropDialog({ files, initialRatio, onDone }: { files: File[]; initialRatio: CropRatio; onDone: (files: File[] | null) => void }) {
  const [index, setIndex] = useState(0);
  const [ratio, setRatio] = useState<CropRatio>(initialRatio);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 }); // offset foto dari tengah bingkai, px layar
  const results = useRef<File[]>([]);
  const drag = useRef<{ id: number; x: number; y: number; px: number; py: number } | null>(null);
  const pinch = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStart = useRef<{ dist: number; zoom: number } | null>(null);
  const file = files[index];

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { setImg(image); setZoom(1); setPos({ x: 0, y: 0 }); };
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onDone(null); };
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", key); };
  }, [onDone]);

  const natural = img ? img.naturalWidth / img.naturalHeight : 1;
  const r = CROP_RATIOS.find((c) => c.id === ratio)!.value || natural;
  const frameW = r >= 1 ? VIEW : Math.round(VIEW * r);
  const frameH = r >= 1 ? Math.round(VIEW / r) : VIEW;
  // Skala "cover": foto selalu menutup bingkai penuh pada zoom 1.
  const base = img ? Math.max(frameW / img.naturalWidth, frameH / img.naturalHeight) : 1;
  const dispW = img ? img.naturalWidth * base * zoom : frameW;
  const dispH = img ? img.naturalHeight * base * zoom : frameH;

  const clamp = useCallback((p: { x: number; y: number }, w = dispW, h = dispH) => {
    const mx = Math.max(0, (w - frameW) / 2), my = Math.max(0, (h - frameH) / 2);
    return { x: Math.min(mx, Math.max(-mx, p.x)), y: Math.min(my, Math.max(-my, p.y)) };
  }, [dispW, dispH, frameW, frameH]);

  useEffect(() => { setPos((p) => clamp(p)); }, [clamp]);

  const setZoomClamped = (z: number) => {
    const next = Math.min(4, Math.max(1, z));
    setZoom(next);
    if (img) setPos((p) => clamp({ x: p.x * next / zoom, y: p.y * next / zoom }, img.naturalWidth * base * next, img.naturalHeight * base * next));
  };

  const down = (e: ReactPointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pinch.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current.size === 2) {
      const [a, b] = [...pinch.current.values()];
      pinchStart.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom };
      drag.current = null;
    } else drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
  };
  const move = (e: ReactPointerEvent) => {
    if (!pinch.current.has(e.pointerId)) return;
    pinch.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current.size === 2 && pinchStart.current) {
      const [a, b] = [...pinch.current.values()];
      setZoomClamped(pinchStart.current.zoom * Math.hypot(a.x - b.x, a.y - b.y) / pinchStart.current.dist);
    } else if (drag.current?.id === e.pointerId) {
      setPos(clamp({ x: drag.current.px + e.clientX - drag.current.x, y: drag.current.py + e.clientY - drag.current.y }));
    }
  };
  const up = (e: ReactPointerEvent) => {
    pinch.current.delete(e.pointerId);
    if (pinch.current.size < 2) pinchStart.current = null;
    if (drag.current?.id === e.pointerId) drag.current = null;
  };

  const advance = (out: File) => {
    results.current[index] = out;
    if (index + 1 < files.length) setIndex(index + 1);
    else onDone(results.current);
  };

  const apply = async () => {
    if (!img) return;
    const scale = base * zoom; // px layar per px asli
    const sw = frameW / scale, sh = frameH / scale;
    const sx = (img.naturalWidth - sw) / 2 - pos.x / scale;
    const sy = (img.naturalHeight - sh) / 2 - pos.y / scale;
    const out = Math.min(1, MAX_EDGE / Math.max(sw, sh));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(sw * out);
    canvas.height = Math.round(sh * out);
    canvas.getContext("2d")!.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    const type = file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, type, 0.9));
    if (!blob) return advance(file);
    const name = file.name.replace(/\.[^.]+$/, "") + (type === "image/png" ? ".png" : ".jpg");
    advance(new File([blob], name, { type, lastModified: Date.now() }));
  };

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Sesuaikan foto" className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/70 p-3">
      <div className="grid w-full max-w-md gap-4 rounded-2xl bg-white p-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900">Sesuaikan foto{files.length > 1 ? ` (${index + 1} dari ${files.length})` : ""}</h2>
            <p className="text-xs text-slate-500">Geser foto untuk memilih bagian yang tampil. Perbesar bila perlu.</p>
          </div>
          <button type="button" onClick={() => onDone(null)} aria-label="Batal" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"><X size={18} /></button>
        </div>

        <div className="grid h-[340px] place-items-center rounded-xl bg-slate-900">
          <div onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
            onWheel={(e) => setZoomClamped(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08))}
            className="relative cursor-grab touch-none overflow-hidden outline outline-2 outline-white/90 active:cursor-grabbing"
            style={{ width: frameW, height: frameH }}>
            {img && <img src={img.src} alt="" draggable={false} className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none"
              style={{ width: dispW, height: dispH, transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))` }} />}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }, (_, i) => <span key={i} className="border border-white/20" />)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setZoomClamped(zoom - 0.2)} aria-label="Perkecil" className="grid h-9 w-9 place-items-center rounded-lg border"><Minus size={16} /></button>
          <input type="range" min={1} max={4} step={0.01} value={zoom} onChange={(e) => setZoomClamped(Number(e.target.value))} aria-label="Zoom" className="flex-1 accent-slate-900" />
          <button type="button" onClick={() => setZoomClamped(zoom + 0.2)} aria-label="Perbesar" className="grid h-9 w-9 place-items-center rounded-lg border"><Plus size={16} /></button>
          <button type="button" onClick={() => { setZoom(1); setPos({ x: 0, y: 0 }); }} aria-label="Atur ulang" className="grid h-9 w-9 place-items-center rounded-lg border"><RotateCcw size={16} /></button>
        </div>

        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Rasio bingkai">
          {CROP_RATIOS.map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={ratio === c.id} onClick={() => setRatio(c.id)}
              className={`min-h-9 rounded-lg border px-3 text-xs font-semibold ${ratio === c.id ? "border-slate-900 bg-slate-900 text-white" : "text-slate-600"}`}>{c.label}</button>
          ))}
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" onClick={() => advance(file)} className="min-h-10 rounded-lg px-3 text-sm font-semibold text-slate-600 hover:bg-slate-100">Pakai apa adanya</button>
          <button type="button" onClick={() => void apply()} disabled={!img} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white disabled:opacity-40">
            <Check size={16} />{index + 1 < files.length ? "Simpan & lanjut" : "Simpan"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
