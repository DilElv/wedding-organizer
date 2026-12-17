"use client";

// Panggung editor: semua halaman ditumpuk seperti di Canva. Elemen bisa dipilih, digeser, diubah ukurannya,
// diputar, dan menempel ke garis bantu (tengah halaman, tepi, dan elemen lain). Aset dari panel bisa diseret ke sini.

import { memo, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { BASE_W, type Background, type Doc, type El, type FrameStyle, type Page, type TextVars } from "@/lib/canvas/schema";
import { ElementBody, PageCanvas, autoHeight, elementBox, textStyle } from "../render";
import { layoutPage } from "@/lib/canvas/layout";
import { textBackgroundStyle, textInkStyle } from "@/lib/canvas/text-style";
import { MOTION_CSS, MotionLayers } from "../motion";
import type { WidgetCtx } from "../widgets";

export type DropPayload = { kind: "asset"; asset: string } | { kind: "text"; preset: number } | { kind: "image"; src: string; frameStyle?: FrameStyle } | { kind: "widget"; widget: string } | { kind: "shape"; shape: string };
export type Preview = { pageId: string; el?: El; bg?: Background } | null;

type Drag =
  | { mode: "move"; ids: string[]; pageId: string; sx: number; sy: number; orig: Map<string, El> }
  | { mode: "resize"; id: string; pageId: string; hx: number; hy: number; sx: number; sy: number; orig: El; keep: boolean }
  | { mode: "rotate"; id: string; pageId: string; orig: El };

const SNAP_PX = 6;
const HANDLES: [number, number][] = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
const CURSOR: Record<string, string> = { "-1,-1": "nwse-resize", "1,1": "nwse-resize", "1,-1": "nesw-resize", "-1,1": "nesw-resize", "0,-1": "ns-resize", "0,1": "ns-resize", "-1,0": "ew-resize", "1,0": "ew-resize" };

type Props = {
  doc: Doc;
  scale: number;
  sel: string[];
  pageId: string;
  editingText: string | null;
  preview: Preview;
  vars: TextVars;
  ctx: WidgetCtx;
  onSelect: (ids: string[], pageId: string) => void;
  onLive: (fn: (d: Doc) => Doc) => void;
  onCommit: () => void;
  onSilent: (fn: (d: Doc) => Doc) => void;
  onEditText: (id: string | null) => void;
  onTextChange: (id: string, text: string) => void;
  onDrop: (pageId: string, x: number, y: number, payload: DropPayload) => void;
  /** Halaman yang sedang memutar pratinjau animasi, dengan nomor putaran supaya bisa diulang. */
  playing: { pageId: string; n: number } | null;
};

const mapEl = (d: Doc, pageId: string, fn: (e: El) => El): Doc => ({ ...d, pages: d.pages.map((p) => (p.id === pageId ? { ...p, els: p.els.map(fn) } : p)) });

export function Stage(props: Props) {
  const { doc: sourceDoc, scale, sel, pageId, preview, vars, ctx, editingText } = props;
  // Tata letak dihitung ulang hanya saat dokumen/isi berubah, bukan pada setiap hover pratinjau.
  // Cache per halaman (identitas objek): mengedit satu halaman tidak menghitung/merender ulang halaman lain.
  const layoutCache = useRef<{ vars: TextVars; pages: WeakMap<Page, Page> }>({ vars, pages: new WeakMap() });
  if (layoutCache.current.vars !== vars) layoutCache.current = { vars, pages: new WeakMap() };
  const doc = useMemo(() => {
    const cache = layoutCache.current.pages;
    return { ...sourceDoc, pages: sourceDoc.pages.map(page => {
      let laid = cache.get(page);
      if (!laid) { laid = { ...page, els: layoutPage(page, vars, new Map(page.els.filter(autoHeight).map(el => [el.id, el.h]))).els }; cache.set(page, laid); }
      return laid;
    }) };
  }, [sourceDoc, vars]);
  const pageRefs = useRef(new Map<string, HTMLElement>());
  const drag = useRef<Drag | null>(null);
  const [guides, setGuides] = useState<{ pageId: string; v: number[]; h: number[] } | null>(null);
  const cb = useRef(props);
  cb.current = { ...props, doc };

  const pointToPage = useCallback((pageId: string, clientX: number, clientY: number) => {
    const node = pageRefs.current.get(pageId);
    const r = node?.getBoundingClientRect();
    return r ? { x: (clientX - r.left) / scale, y: (clientY - r.top) / scale } : { x: 0, y: 0 };
  }, [scale]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const { onLive } = cb.current;
      const page = cb.current.doc.pages.find((p) => p.id === d.pageId);
      if (!page) return;

      if (d.mode === "move") {
        let dx = (e.clientX - d.sx) / scale, dy = (e.clientY - d.sy) / scale;
        // Menempel ke garis bantu berdasarkan elemen utama yang digeser.
        const lead = d.orig.get(d.ids[0])!;
        const others = page.els.filter((x) => !d.ids.includes(x.id));
        const vx = [0, BASE_W / 2, BASE_W, ...others.flatMap((o) => [o.x, o.x + o.w / 2, o.x + o.w])];
        const hy = [0, page.h / 2, page.h, ...others.flatMap((o) => [o.y, o.y + o.h / 2, o.y + o.h])];
        const th = SNAP_PX / scale;
        const v: number[] = [], h: number[] = [];
        if (!e.altKey) {
          const ex = [0, lead.w / 2, lead.w].map((o) => lead.x + dx + o);
          let best: [number, number] | null = null;
          for (const c of vx) for (const p of ex) { const diff = c - p; if (Math.abs(diff) <= th && (!best || Math.abs(diff) < Math.abs(best[0]))) best = [diff, c]; }
          if (best) { dx += best[0]; v.push(best[1]); }
          const ey = [0, lead.h / 2, lead.h].map((o) => lead.y + dy + o);
          let bestY: [number, number] | null = null;
          for (const c of hy) for (const p of ey) { const diff = c - p; if (Math.abs(diff) <= th && (!bestY || Math.abs(diff) < Math.abs(bestY[0]))) bestY = [diff, c]; }
          if (bestY) { dy += bestY[0]; h.push(bestY[1]); }
        }
        setGuides(v.length || h.length ? { pageId: d.pageId, v, h } : null);
        onLive((doc) => mapEl(doc, d.pageId, (el) => {
          const o = d.orig.get(el.id);
          return o && !o.locked ? { ...el, x: Math.round((o.x + dx) * 10) / 10, y: Math.round((o.y + dy) * 10) / 10 } : el;
        }));
      } else if (d.mode === "resize") {
        const o = d.orig;
        const rad = (o.rot * Math.PI) / 180, cos = Math.cos(rad), sin = Math.sin(rad);
        // Gerak penunjuk dalam sumbu lokal elemen (memperhitungkan rotasi).
        const gx = (e.clientX - d.sx) / scale, gy = (e.clientY - d.sy) / scale;
        const lx = gx * cos + gy * sin, ly = -gx * sin + gy * cos;
        let w = Math.max(8, o.w + d.hx * lx), h = Math.max(8, o.h + d.hy * ly);
        const corner = d.hx !== 0 && d.hy !== 0;
        if (corner && (d.keep !== e.shiftKey)) {
          const k = Math.max(w / o.w, h / o.h);
          w = Math.max(8, o.w * k); h = Math.max(8, o.h * k);
        }
        if (autoHeight(o)) h = o.h * (corner ? w / o.w : 1);
        // Titik seberang pegangan tetap diam.
        const ax = (-d.hx * o.w) / 2, ay = (-d.hy * o.h) / 2;
        const cx0 = o.x + o.w / 2, cy0 = o.y + o.h / 2;
        const awx = cx0 + ax * cos - ay * sin, awy = cy0 + ax * sin + ay * cos;
        const nax = (-d.hx * w) / 2, nay = (-d.hy * h) / 2;
        const cx = awx - (nax * cos - nay * sin), cy = awy - (nax * sin + nay * cos);
        onLive((doc) => mapEl(doc, d.pageId, (el) => {
          if (el.id !== o.id) return el;
          const next = { ...el, x: Math.round((cx - w / 2) * 10) / 10, y: Math.round((cy - h / 2) * 10) / 10, w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10 } as El;
          if (next.type === "text" && o.type === "text" && corner) next.props = { ...o.props, size: Math.max(6, Math.round(o.props.size * (w / o.w) * 10) / 10) };
          return next;
        }));
      } else {
        const o = d.orig;
        const p = pointToPage(d.pageId, e.clientX, e.clientY);
        let a = (Math.atan2(p.y - (o.y + o.h / 2), p.x - (o.x + o.w / 2)) * 180) / Math.PI + 90;
        if (a > 180) a -= 360;
        const step = e.shiftKey ? 15 : 0;
        if (step) a = Math.round(a / step) * step;
        else { const near = Math.round(a / 45) * 45; if (Math.abs(near - a) < 3) a = near; }
        onLive((doc) => mapEl(doc, d.pageId, (el) => (el.id === o.id ? { ...el, rot: Math.round(a * 10) / 10 } : el)));
      }
    };
    const up = () => {
      if (!drag.current) return;
      drag.current = null;
      setGuides(null);
      cb.current.onCommit();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
  }, [scale, pointToPage]);

  const startMove = (e: RPointerEvent, page: Page, el: El) => {
    if (e.button !== 0 || editingText === el.id) return;
    e.stopPropagation();
    let ids = sel;
    if (e.shiftKey) ids = sel.includes(el.id) ? sel.filter((i) => i !== el.id) : [...sel.filter((i) => page.els.some((x) => x.id === i)), el.id];
    else if (!sel.includes(el.id) || pageId !== page.id) ids = [el.id];
    props.onSelect(ids, page.id);
    if (!ids.includes(el.id)) return;
    const orig = new Map(page.els.filter((x) => ids.includes(x.id)).map((x) => [x.id, x]));
    // Elemen utama ditaruh di depan supaya garis bantu dihitung dari yang sedang dipegang.
    drag.current = { mode: "move", ids: [el.id, ...ids.filter((i) => i !== el.id)], pageId: page.id, sx: e.clientX, sy: e.clientY, orig };
  };

  // Pratinjau animasi: halaman dipasang ulang dengan kelas st-live lalu semua elemen dinyalakan.
  useEffect(() => {
    if (!props.playing) return;
    const node = pageRefs.current.get(props.playing.pageId);
    if (!node) return;
    const raf = requestAnimationFrame(() => node.querySelectorAll('[data-in]:not([data-in="none"])').forEach((n) => n.setAttribute("data-on", "")));
    return () => cancelAnimationFrame(raf);
  }, [props.playing]);

  // Aksi stabil untuk PageBody (memo): selalu memanggil versi terbaru lewat ref.
  const live = useRef({ startMove: (e: RPointerEvent, page: Page, el: El) => startMove(e, page, el), props });
  live.current = { startMove: (e, page, el) => startMove(e, page, el), props };
  const actions = useMemo<PageActions>(() => ({
    startMove: (e, page, el) => live.current.startMove(e, page, el),
    editText: (id) => live.current.props.onEditText(id),
    textChange: (id, text) => { live.current.props.onTextChange(id, text); live.current.props.onEditText(null); },
  }), []);

  const single = sel.length === 1 ? doc.pages.find((p) => p.id === pageId)?.els.find((e) => e.id === sel[0]) : undefined;

  return (
    <div className="flex flex-col items-center gap-10 py-10">
      <style>{MOTION_CSS}</style>
      {doc.pages.map((page, index) => {
        const bgPreview = preview?.pageId === page.id && preview.bg ? { ...page, bg: preview.bg } : page;
        const active = page.id === pageId;
        return (
          <div key={page.id} className="relative">
            <p className={`mb-2 text-xs font-semibold ${active ? "text-slate-800" : "text-slate-400"}`}>Halaman {index + 1}</p>
            <div
              ref={(n) => { if (n) pageRefs.current.set(page.id, n); else pageRefs.current.delete(page.id); }}
              className={`relative shadow-[0_18px_50px_-24px_rgb(15_23_42/.45)] ${active ? "ring-2 ring-amber-500/70" : "ring-1 ring-slate-200"}`}
              style={{ width: BASE_W * scale, containerType: "inline-size", ["--u" as string]: `calc(100cqw / ${BASE_W})`, color: doc.theme.ink, fontFamily: "var(--inv-body)" }}
              onPointerDown={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.pageBg) props.onSelect([], page.id); }}
              onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; }}
              onDrop={(e) => {
                e.preventDefault();
                const raw = e.dataTransfer.getData("application/x-studio");
                if (!raw) return;
                const p = pointToPage(page.id, e.clientX, e.clientY);
                try { props.onDrop(page.id, p.x, p.y, JSON.parse(raw) as DropPayload); } catch { /* data seret dari luar editor diabaikan */ }
              }}
            >
              <PageBody key={props.playing?.pageId === page.id ? `play${props.playing.n}` : "static"} live={props.playing?.pageId === page.id} page={bgPreview} vars={vars} ctx={ctx}
                editingText={page.els.some((e) => e.id === editingText) ? editingText : null} previewEl={preview?.pageId === page.id ? preview.el ?? null : null} actions={actions} />

              {/* Garis bantu saat menempel */}
              {guides?.pageId === page.id && (
                <div className="pointer-events-none absolute inset-0">
                  {guides.v.map((x) => <div key={`v${x}`} className="absolute inset-y-0 w-px bg-fuchsia-500" style={{ left: x * scale }} />)}
                  {guides.h.map((y) => <div key={`h${y}`} className="absolute inset-x-0 h-px bg-fuchsia-500" style={{ top: y * scale }} />)}
                </div>
              )}

              {/* Kotak pilih untuk banyak elemen */}
              {active && sel.length > 1 && page.els.filter((e) => sel.includes(e.id)).map((e) => (
                <div key={e.id} className="pointer-events-none absolute border border-sky-500" style={{ left: e.x * scale, top: e.y * scale, width: e.w * scale, height: e.h * scale, transform: `rotate(${e.rot}deg)` }} />
              ))}

              {/* Pegangan ubah ukuran dan putar */}
              {active && single && editingText !== single.id && (
                <div className="pointer-events-none absolute border-2 border-sky-500" style={{ left: single.x * scale, top: single.y * scale, width: single.w * scale, height: single.h * scale, transform: `rotate(${single.rot}deg)` }}>
                  {!single.locked && HANDLES.filter(([hx, hy]) => !autoHeight(single) || hy === 0 || hx !== 0).map(([hx, hy]) => (
                    <span key={`${hx},${hy}`} role="presentation"
                      className={`pointer-events-auto absolute border-2 border-sky-500 bg-white shadow ${hx && hy ? "h-3.5 w-3.5 rounded-full" : hx ? "h-5 w-2 rounded-full" : "h-2 w-5 rounded-full"}`}
                      style={{ left: `${(hx + 1) * 50}%`, top: `${(hy + 1) * 50}%`, transform: "translate(-50%,-50%)", cursor: CURSOR[`${hx},${hy}`], touchAction: "none" }}
                      onPointerDown={(e) => { e.stopPropagation(); drag.current = { mode: "resize", id: single.id, pageId: page.id, hx, hy, sx: e.clientX, sy: e.clientY, orig: single, keep: single.type === "asset" || single.type === "image" }; }} />
                  ))}
                  {!single.locked && (
                    <span role="presentation" title="Putar"
                      className="pointer-events-auto absolute left-1/2 grid h-6 w-6 -translate-x-1/2 cursor-grab place-items-center rounded-full border-2 border-sky-500 bg-white text-[11px] text-sky-600 shadow"
                      style={{ top: -34, touchAction: "none" }}
                      onPointerDown={(e) => { e.stopPropagation(); drag.current = { mode: "rotate", id: single.id, pageId: page.id, orig: single }; }}>↻</span>
                  )}
                  {single.locked && <span className="absolute -top-6 left-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-white">Terkunci</span>}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Sunting teks langsung di kanvas. Gaya sama persis dengan hasil tampil, jadi yang diketik = yang terlihat.
function TextEditor({ el, onDone }: { el: El; onDone: (text: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const n = ref.current;
    if (!n) return;
    n.focus();
    const range = document.createRange();
    range.selectNodeContents(n);
    const s = window.getSelection();
    s?.removeAllRanges();
    s?.addRange(range);
  }, []);
  if (el.type !== "text") return null;
  const p = el.props;
  return (
    <div className="w-full" style={textStyle(el)}>
      <span style={textBackgroundStyle(el)}>
        <div ref={ref} contentEditable suppressContentEditableWarning role="textbox" aria-label="Sunting teks"
          className="h-full min-h-full w-full cursor-text whitespace-pre-wrap break-words outline-2 outline-dashed outline-amber-500"
          style={textInkStyle(el)}
          onPointerDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => { if (e.key === "Escape") (e.target as HTMLElement).blur(); e.stopPropagation(); }}
          onBlur={(e) => onDone(e.currentTarget.innerText.replace(/\n$/, ""))}>
          {p.text}
        </div>
      </span>
    </div>
  );
}

type PageActions = { startMove: (e: RPointerEvent, page: Page, el: El) => void; editText: (id: string) => void; textChange: (id: string, text: string) => void };

/** Isi satu halaman. Di-memo: hover pratinjau atau seleksi di halaman lain tidak merender ulang halaman ini. */
const PageBody = memo(function PageBody({ page, vars, ctx, live, editingText, previewEl, actions }: {
  page: Page; vars: Props["vars"]; ctx: Props["ctx"]; live: boolean; editingText: string | null; previewEl: El | null; actions: PageActions;
}) {
  return (
    <PageCanvas className={live ? "st-live" : ""} page={page} vars={vars} ctx={ctx} measure={page.fixed === true}>
      {(rendered) => <>
        <div data-page-bg="1" className="absolute inset-0" style={{ zIndex: 0 }} />
        {rendered.map((el, index) => {
          const editing = editingText === el.id && el.type === "text";
          return (
            <div key={el.id} data-el={el.id} data-kind={el.type} style={{ ...elementBox(el, index + 1), cursor: el.locked ? "default" : "move", touchAction: "none" }}
              onPointerDown={(e) => actions.startMove(e, page, el)}
              onDoubleClick={(e) => { if (el.type === "text") { e.stopPropagation(); actions.editText(el.id); } }}>
              {editing ? <TextEditor el={el} onDone={(text) => actions.textChange(el.id, text)} /> : <MotionLayers el={el}><ElementBody el={el} vars={vars} ctx={ctx} /></MotionLayers>}
            </div>
          );
        })}
        {previewEl && (
          <div className="pointer-events-none opacity-60 outline-dashed outline-2 outline-amber-500" style={elementBox(previewEl, rendered.length + 1)}><ElementBody el={previewEl} vars={vars} ctx={ctx} /></div>
        )}
      </>}
    </PageCanvas>
  );
});
