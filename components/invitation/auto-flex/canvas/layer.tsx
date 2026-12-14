"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { applyEdits, tagElements, type CanvasEdits, type CanvasItem } from "./edits";

export type CanvasEditor = {
  selected: string | null;
  onSelect: (key: string | null, element: Element | null) => void;
  /** Gabungkan perubahan ke item; `commit` false = gerakan berlangsung (belum masuk riwayat). */
  onChange: (key: string, patch: CanvasItem, commit?: boolean) => void;
};

/**
 * Lapisan kanvas: menandai elemen template, menerapkan edit tersimpan, dan (bila `editor` ada)
 * memungkinkan klik-pilih, seret, ubah ukuran, dan putar langsung di pratinjau.
 * Dirender di dalam akar undangan; bekerja pada elemen saudara melalui DOM.
 */
export function CanvasLayer({ template, edits, editor }: { template: string; edits?: CanvasEdits; editor?: CanvasEditor }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const items = edits && edits.template === template ? edits.items : undefined;
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const editingRef = useRef(Boolean(editor));
  editingRef.current = Boolean(editor);
  const active = Boolean(items && Object.keys(items).length) || Boolean(editor);

  // Tandai + terapkan, dan ulangi setiap kali template merender elemen baru (chapter terbuka, reveal, dsb).
  useLayoutEffect(() => {
    const root = anchor.current?.parentElement;
    if (!root || !active) return;
    let frame = 0;
    const run = () => { frame = 0; tagElements(root); applyEdits(root, itemsRef.current ?? {}, editingRef.current); };
    run();
    const observer = new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(run); });
    observer.observe(root, { childList: true, subtree: true });
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [active]);

  useLayoutEffect(() => {
    const root = anchor.current?.parentElement;
    if (root && active) applyEdits(root, items ?? {}, Boolean(editor));
  }, [items, active, editor]);

  return <>
    <span ref={anchor} hidden data-canvas-ui/>
    {editor && <style>{`[data-canvas-editing] [data-cv]{pointer-events:auto!important;cursor:move}[data-canvas-editing] a,[data-canvas-editing] button{cursor:move}`}</style>}
    {editor && mounted && <EditorOverlay anchor={anchor} editor={editor} items={items ?? {}}/>}
  </>;
}

type Gesture = { kind: "move" | "scale" | "rotate"; key: string; x0: number; y0: number; item: CanvasItem; width: number; w0: number; cx: number; cy: number; a0: number; moved: boolean };

function EditorOverlay({ anchor, editor, items }: { anchor: React.RefObject<HTMLSpanElement | null>; editor: CanvasEditor; items: Record<string, CanvasItem> }) {
  const [box, setBox] = useState<DOMRect | null>(null);
  const [hover, setHover] = useState<DOMRect | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const live = useRef({ editor, items });
  live.current = { editor, items };

  // Tangkap klik di dalam undangan: pilih elemen, jangan jalankan tombol/tautan.
  useEffect(() => {
    const root = anchor.current?.parentElement;
    if (!root) return;
    const pick = (e: Event) => (e.target as Element | null)?.closest?.("[data-cv]") as HTMLElement | null;
    const block = (e: Event) => { if ((e.target as Element).closest("[data-canvas-ui]")) return; e.preventDefault(); e.stopPropagation(); };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const el = pick(e);
      block(e);
      setHover(null);
      if (!el) { live.current.editor.onSelect(null, null); return; }
      const key = el.dataset.cv!;
      live.current.editor.onSelect(key, el);
      start("move", key, e);
    };
    const over = (e: PointerEvent) => { const el = pick(e); setHover(el && el.dataset.cv !== live.current.editor.selected ? el.getBoundingClientRect() : null); };
    const leave = () => setHover(null);
    root.addEventListener("pointerdown", down, true);
    root.addEventListener("click", block, true);
    root.addEventListener("pointerover", over);
    root.addEventListener("pointerleave", leave);
    root.setAttribute("data-canvas-editing", "");
    return () => {
      root.removeEventListener("pointerdown", down, true);
      root.removeEventListener("click", block, true);
      root.removeEventListener("pointerover", over);
      root.removeEventListener("pointerleave", leave);
      root.removeAttribute("data-canvas-editing");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchor]);

  const element = () => editor.selected ? anchor.current?.parentElement?.querySelector<HTMLElement>(`[data-cv="${CSS.escape(editor.selected)}"]`) ?? null : null;

  function start(kind: Gesture["kind"], key: string, e: PointerEvent | React.PointerEvent) {
    const root = anchor.current?.parentElement;
    const el = root?.querySelector<HTMLElement>(`[data-cv="${CSS.escape(key)}"]`);
    if (!root || !el) return;
    const r = el.getBoundingClientRect();
    const item = live.current.items[key] ?? {};
    gesture.current = { kind, key, x0: e.clientX, y0: e.clientY, item, width: root.getBoundingClientRect().width || 400, w0: r.width, cx: r.left + r.width / 2, cy: r.top + r.height / 2, a0: Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)), moved: false };
    const move = (ev: PointerEvent) => {
      const g = gesture.current;
      if (!g) return;
      const dx = ev.clientX - g.x0, dy = ev.clientY - g.y0;
      if (!g.moved && Math.hypot(dx, dy) < 3) return;
      g.moved = true;
      const round = (v: number) => Math.round(v * 100) / 100;
      if (g.kind === "move") live.current.editor.onChange(g.key, { x: round((g.item.x ?? 0) + (dx / g.width) * 100), y: round((g.item.y ?? 0) + (dy / g.width) * 100) }, false);
      else if (g.kind === "scale") live.current.editor.onChange(g.key, { s: round(Math.min(4, Math.max(0.3, (g.item.s ?? 1) * (1 + (dx + dy) / 2 / Math.max(24, g.w0))))) }, false);
      else {
        const a = Math.atan2(ev.clientY - g.cy, ev.clientX - g.cx);
        let deg = (g.item.r ?? 0) + ((a - g.a0) * 180) / Math.PI;
        deg = ((deg + 540) % 360) - 180;
        if (!ev.shiftKey) { const snap = Math.round(deg / 15) * 15; if (Math.abs(snap - deg) < 4) deg = snap; }
        live.current.editor.onChange(g.key, { r: Math.round(deg) }, false);
      }
    };
    const up = () => {
      const g = gesture.current;
      gesture.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (g?.moved) live.current.editor.onChange(g.key, {}, true);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  // Ikuti posisi elemen terpilih (scroll, animasi, perubahan ukuran).
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const el = element();
      const r = el?.getBoundingClientRect() ?? null;
      setBox((prev) => (prev && r && prev.x === r.x && prev.y === r.y && prev.width === r.width && prev.height === r.height) || (!prev && !r) ? prev : r);
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor.selected]);

  const scroller = anchor.current?.closest("[data-invitation-scroll]")?.getBoundingClientRect();
  const clip = scroller ? `inset(${scroller.top}px ${window.innerWidth - scroller.right}px ${window.innerHeight - scroller.bottom}px ${scroller.left}px)` : undefined;
  const handle = "absolute grid h-4 w-4 place-items-center rounded-full border-2 border-white bg-sky-500 shadow pointer-events-auto touch-none";

  return createPortal(
    <div data-canvas-ui className="pointer-events-none fixed inset-0 z-[60]" style={{ clipPath: clip }}>
      {hover && <div className="absolute rounded-sm outline outline-1 outline-sky-400/80" style={{ left: hover.left, top: hover.top, width: hover.width, height: hover.height }}/>}
      {box && editor.selected && <div className="absolute outline outline-2 outline-sky-500" style={{ left: box.left, top: box.top, width: box.width, height: box.height }}>
        <span aria-label="Ubah ukuran" className={`${handle} -bottom-2 -right-2 cursor-nwse-resize`} onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); start("scale", editor.selected!, e); }}/>
        <span aria-label="Putar" className={`${handle} -top-7 left-1/2 -translate-x-1/2 cursor-grab bg-white !border-sky-500`} onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); start("rotate", editor.selected!, e); }}/>
        <span className="absolute -top-5 left-1/2 h-3 w-px -translate-x-1/2 bg-sky-500"/>
      </div>}
    </div>,
    document.body,
  );
}
