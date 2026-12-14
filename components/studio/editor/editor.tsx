"use client";

// Javiera Studio: editor undangan ala Canva. Kiri = pustaka (elemen, teks, foto, latar, widget, tema),
// tengah = halaman seukuran HP, kanan = pengaturan elemen terpilih. Di layar sempit panel menjadi lembar bawah.

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  ArrowDown, ArrowUp, Check, DoorOpen, LayoutTemplate, ClipboardList, Play, CopyPlus, Eye, Flower2, Image as ImageIcon, LayoutGrid, Loader2, Palette, Plus, Redo2, Rocket, Shapes, Trash2, Type, Undo2, X, ZoomIn, ZoomOut,
} from "lucide-react";
import { toast } from "sonner";
import { ASSET_MAP } from "../assets";
import { WIDGET_INFO } from "../widgets";
import { studioFontsHref, themeVars, makeVars } from "../render";
import { saveCanvas, uploadCanvasImage } from "@/app/(dashboard)/events/canvas-actions";
import { BASE_H, BASE_W, PHOTO_FRAMES, TRANSITIONS, newId, type Background, type Doc, type El, type Page, type Theme, type WidgetKind } from "@/lib/canvas/schema";
import { starterDoc } from "@/lib/canvas/starter";
import { applyTheme } from "@/lib/canvas/recolor";
import { sanitizeDoc } from "@/lib/canvas/schema";
import type { InvitationEvent } from "@/components/invitation/types";
import { useHistory } from "./use-history";
import { Stage, type DropPayload, type Preview } from "./stage";
import { AssetsPanel, BackgroundPanel, OpeningPanel, PhotosPanel, TextPanel, ThemePanel, WidgetsPanel } from "./panels";
import { OpeningScreen } from "../opening";
import { DesignsPanel } from "./designs";
import { Inspector } from "./inspector";
import { TEXT_PRESETS } from "./presets";
import { EventDataEditor, type EventData } from "@/components/admin/invite/event-data";
import type { EnvelopeRow, StoryRow } from "@/app/(dashboard)/events/data-actions";
import { orderPages } from "@/lib/canvas/order";
import { appendElements, reorderLayers } from "@/lib/canvas/layers";
import { isAutoFlexKey } from "@/components/invitation/auto-flex/catalog";
import { AUTO_FLEX_THEMES } from "@/components/invitation/auto-flex/themes";

type Tab = "elemen" | "teks" | "foto" | "latar" | "widget" | "tema" | "pembuka" | "data" | "desain";
const TABS: { id: Tab; label: string; icon: typeof Flower2 }[] = [
  { id: "elemen", label: "Elemen", icon: Flower2 }, { id: "teks", label: "Teks", icon: Type }, { id: "foto", label: "Foto", icon: ImageIcon },
  { id: "latar", label: "Latar", icon: Palette }, { id: "widget", label: "Widget", icon: LayoutGrid }, { id: "tema", label: "Tema", icon: Shapes },
  { id: "desain", label: "Desain", icon: LayoutTemplate },
  { id: "pembuka", label: "Pembuka", icon: DoorOpen },
  { id: "data", label: "Data", icon: ClipboardList },
];

type Props = { eventId: string; slug: string; initial: Doc | null; published: boolean; event: InvitationEvent; photos: string[]; data: { initial: EventData; envelopes: EnvelopeRow[]; story: StoryRow[] } };
const TRANSITION_LABEL: Record<(typeof TRANSITIONS)[number], string> = { none: "Transisi: tidak ada", fade: "Transisi: memudar", rise: "Transisi: naik", zoom: "Transisi: membesar", curtain: "Transisi: tirai", stack: "Transisi: bertumpuk" };
type SaveState = "saved" | "dirty" | "saving" | "error";

const mapPage = (d: Doc, pageId: string, fn: (p: Page) => Page): Doc => ({ ...d, pages: d.pages.map((p) => (p.id === pageId ? fn(p) : p)) });

/** Elemen baru dari item panel, berpusat di titik (x, y) halaman. */
function buildEl(payload: DropPayload, x: number, y: number, theme: Theme): El | null {
  const base = { id: newId(), rot: 0, opacity: 1, locked: false };
  const at = (w: number, h: number) => ({ x: Math.round(Math.min(Math.max(x - w / 2, -w / 2), BASE_W - w / 2)), y: Math.round(Math.max(0, y - h / 2)), w, h });
  if (payload.kind === "asset") {
    const a = ASSET_MAP.get(payload.asset);
    if (!a) return null;
    const w = Math.min(220, a.w), h = Math.round((w * a.h) / a.w);
    return { ...base, ...at(w, h), type: "asset", props: { asset: a.id, color: a.c1 ?? theme.accent, color2: a.c2 ?? "#7d8f6a", flipX: false } };
  }
  if (payload.kind === "text") {
    const t = TEXT_PRESETS[payload.preset];
    if (!t) return null;
    return { ...base, ...at(t.w, t.h), type: "text", props: { text: "Teks", font: "body", size: 16, color: theme.ink, weight: 400, align: "center", lineHeight: 1.35, letterSpacing: 0, italic: false, upper: false, ...t.props } };
  }
  if (payload.kind === "image") {
    // Bingkai foto: ornamen menempel di tepi foto, bentuk potongan mengikuti bingkainya.
    const frame = PHOTO_FRAMES.find((f) => f.style === payload.frameStyle);
    return { ...base, ...at(frame?.w ?? 240, frame?.h ?? 300), type: "image", props: { src: payload.src, mask: frame?.mask ?? "rounded", frameStyle: frame?.style ?? "none", radius: 18, posX: 50, posY: 50, zoom: 1, border: 0, borderColor: "#ffffff" } };
  }
  if (payload.kind === "shape") {
    const shape = payload.shape === "circle" ? "circle" : payload.shape === "line" ? "line" : "rect";
    const [w, h] = shape === "line" ? [200, 12] : shape === "circle" ? [140, 140] : [240, 160];
    return { ...base, ...at(w, h), type: "shape", props: { shape, fill: shape === "line" ? "#ffffff00" : `${theme.accent}33`, stroke: theme.accent, strokeWidth: shape === "line" ? 1.5 : 1, radius: 12 } };
  }
  const kind = payload.widget as WidgetKind;
  const info = WIDGET_INFO[kind];
  if (!info) return null;
  return { ...base, ...at(info.w, info.h), type: "widget", props: { widget: kind, color: theme.ink, accent: theme.accent, surface: "#ffffffcc", align: "center" } };
}

export function StudioEditor({ eventId, slug, initial, published, event: initialEvent, photos: initialPhotos, data }: Props) {
  const [event, setEvent] = useState(initialEvent);
  const startDoc = useMemo(() => { const value = initial ?? starterDoc(); return { ...value, pages: value.pageOrder === "manual" ? value.pages : orderPages(value.pages) }; }, [initial]);
  const { doc, set, live, commit, undo, redo, canUndo, canRedo } = useHistory<Doc>(startDoc);
  const [pageId, setPageId] = useState(startDoc.pages[0]?.id ?? "");
  const [sel, setSel] = useState<string[]>([]);
  const [tab, setTab] = useState<Tab>(initial ? "elemen" : "desain");
  const [sheet, setSheet] = useState(false);
  const [editingText, setEditingText] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview>(null);
  const [photos, setPhotos] = useState(initialPhotos);
  const [save, setSave] = useState<SaveState>("saved");
  const [isLive, setIsLive] = useState(published);
  const [zoom, setZoom] = useState(1);
  const [fit, setFit] = useState(1);
  const [tryOpening, setTryOpening] = useState(0);
  const [playing, setPlaying] = useState<{ pageId: string; n: number } | null>(null);
  // Perubahan desain menghentikan pratinjau supaya elemen baru tidak tersembunyi menunggu animasi.
  const lastDoc = useRef<Doc | null>(null);
  const play = useCallback(() => setPlaying((p) => ({ pageId, n: (p?.n ?? 0) + 1 })), [pageId]);
  const stageWrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (lastDoc.current && lastDoc.current !== doc) setPlaying(null);
    lastDoc.current = doc;
  }, [doc]);
  // Foto dari tab Data (sampul, mempelai, galeri) langsung bisa dipakai di kanvas tanpa unggah ulang.
  const eventPhotos = useMemo(() => [
    ...(event.coverImage ? [{ src: event.coverImage, label: "Sampul" }] : []),
    ...(event.groomPhoto ? [{ src: event.groomPhoto, label: "Mempelai pria" }] : []),
    ...(event.bridePhoto ? [{ src: event.bridePhoto, label: "Mempelai wanita" }] : []),
    ...event.galleryImages.map((src, i) => ({ src, label: `Galeri ${i + 1}` })),
  ], [event.coverImage, event.groomPhoto, event.bridePhoto, event.galleryImages]);
  const page = doc.pages.find((p) => p.id === pageId) ?? doc.pages[0];
  const selected = sel.length === 1 ? page?.els.find((e) => e.id === sel[0]) : undefined;
  const ctx = useMemo(() => ({ event, guest: null, editing: true }), [event]);
  const vars = useMemo(() => makeVars(ctx), [ctx]);
  const scale = fit * zoom;

  // Lebar halaman menyesuaikan ruang tengah, maksimal sedikit lebih besar dari HP sungguhan.
  useEffect(() => {
    const el = stageWrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setFit(Math.min(1.1, Math.max(0.55, (el.clientWidth - 48) / BASE_W))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Simpan draf otomatis 1,5 detik setelah perubahan terakhir.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSave("dirty");
    const t = setTimeout(async () => {
      setSave("saving");
      const r = await saveCanvas(eventId, doc, false);
      setSave(r.ok ? "saved" : "error");
      if (!r.ok) toast.error(r.message);
    }, 1500);
    return () => clearTimeout(t);
  }, [doc, eventId]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (save === "dirty" || save === "saving") e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [save]);

  // Keluar: simpan draf yang belum tersimpan dulu, lalu kembali ke dashboard admin (navigasi penuh, lepas dari layar penuh editor).
  const exit = async () => {
    if (save === "dirty" || save === "error") {
      setSave("saving");
      const r = await saveCanvas(eventId, doc, false);
      if (!r.ok && !window.confirm("Draf gagal disimpan. Tetap keluar?")) { setSave("error"); return; }
    }
    window.location.assign("/dashboard");
  };

  const publish = async () => {
    setSave("saving");
    const r = await saveCanvas(eventId, doc, true);
    setSave(r.ok ? "saved" : "error");
    if (r.ok) { setIsLive(true); toast.success("Desain diterbitkan. Tamu sekarang melihat versi ini."); }
    else toast.error(r.message);
  };

  const add = useCallback((payload: DropPayload, at?: { pageId: string; x: number; y: number }) => {
    const target = at?.pageId ?? pageId;
    const pg = doc.pages.find((p) => p.id === target);
    if (!pg) return;
    // Tanpa titik jatuh: taruh di tengah layar halaman aktif yang sedang terlihat.
    let x = at?.x ?? BASE_W / 2, y = at?.y;
    if (y === undefined) {
      const node = document.querySelector<HTMLElement>(`[data-page="${target}"]`);
      const wrap = stageWrap.current;
      if (node && wrap) {
        const r = node.getBoundingClientRect(), w = wrap.getBoundingClientRect();
        y = Math.min(pg.h - 60, Math.max(60, ((w.top + w.height / 2) - r.top) / scale));
      } else y = pg.h / 2;
    }
    const el = buildEl(payload, x, y, doc.theme);
    if (!el) return;
    set((d) => mapPage(d, target, (p) => appendElements(p, [el])));
    setPageId(target);
    setSel([el.id]);
    setSheet(false);
    if (payload.kind === "image") setTimeout(() => setTab("foto"), 0);
  }, [doc.pages, doc.theme, pageId, scale, set]);

  const previewFor = useCallback((payload: DropPayload | null) => {
    if (!payload || !page || window.matchMedia("(hover: none)").matches) return setPreview(null);
    const node = document.querySelector<HTMLElement>(`[data-page="${page.id}"]`);
    const wrap = stageWrap.current;
    let y = page.h / 2;
    if (node && wrap) { const r = node.getBoundingClientRect(), w = wrap.getBoundingClientRect(); y = Math.min(page.h - 60, Math.max(60, ((w.top + w.height / 2) - r.top) / scale)); }
    const el = buildEl(payload, BASE_W / 2, y, doc.theme);
    setPreview(el ? { pageId: page.id, el } : null);
  }, [page, scale, doc.theme]);

  const updateEl = useCallback((input: Partial<El>, mode: "set" | "live" = "set") => {
    if (!selected) return;
    // Penggeser di inspector menandai perubahannya sebagai sementara; dicatat ke riwayat saat dilepas.
    const { __live, ...patch } = input as Partial<El> & { __live?: boolean };
    if (__live) mode = "live";
    const fn = (d: Doc) => mapPage(d, pageId, (p) => ({ ...p, els: p.els.map((e) => (e.id === selected.id ? ({ ...e, ...patch } as El) : e)) }));
    if (mode === "live") live(fn); else set(fn);
  }, [selected, pageId, live, set]);

  const updateProps = useCallback((patch: Record<string, unknown>, mode: "set" | "live" = "set") => {
    if (!selected) return;
    const fn = (d: Doc) => mapPage(d, pageId, (p) => ({ ...p, els: p.els.map((e) => (e.id === selected.id ? ({ ...e, props: { ...e.props, ...patch } } as El) : e)) }));
    if (mode === "live") live(fn); else set(fn);
  }, [selected, pageId, live, set]);

  const action = useCallback((a: "delete" | "duplicate" | "front" | "back" | "up" | "down") => {
    if (!sel.length) return;
    if (a === "delete") { set((d) => mapPage(d, pageId, (p) => ({ ...p, els: p.els.filter((e) => !sel.includes(e.id) || e.locked) }))); setSel([]); return; }
    if (a === "duplicate") {
      const copies = page.els.filter((e) => sel.includes(e.id)).map((e) => ({ ...e, id: newId(), x: e.x + 16, y: e.y + 16, locked: false }) as El);
      set((d) => mapPage(d, pageId, (p) => appendElements(p, copies)));
      setSel(copies.map((c) => c.id));
      return;
    }
    set((d) => mapPage(d, pageId, (p) => reorderLayers(p, sel, a)));
  }, [sel, set, pageId, page]);

  // Pintasan keyboard ala Canva.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
      if (mod && e.key.toLowerCase() === "d") { e.preventDefault(); action("duplicate"); return; }
      if (mod && e.key.toLowerCase() === "a") { e.preventDefault(); setSel(page.els.map((x) => x.id)); return; }
      if (e.key === "Escape") { setSel([]); return; }
      if ((e.key === "Delete" || e.key === "Backspace") && sel.length) { e.preventDefault(); action("delete"); return; }
      if (e.key === "Enter" && selected?.type === "text") { e.preventDefault(); setEditingText(selected.id); return; }
      const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (arrows[e.key] && sel.length) {
        e.preventDefault();
        const [dx, dy] = arrows[e.key].map((n) => n * (e.shiftKey ? 10 : 1));
        set((d) => mapPage(d, pageId, (p) => ({ ...p, els: p.els.map((x) => (sel.includes(x.id) && !x.locked ? { ...x, x: x.x + dx, y: x.y + dy } : x)) })));
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [undo, redo, action, sel, selected, page, pageId, set]);

  const pageIndex = doc.pages.findIndex((p) => p.id === pageId);
  const addPage = () => {
    const np: Page = { id: newId(), h: BASE_H, bg: page?.bg ?? { kind: "color", color: doc.theme.bg }, els: [] };
    set((d) => ({ ...d, pages: [...d.pages.slice(0, pageIndex + 1), np, ...d.pages.slice(pageIndex + 1)] }));
    setPageId(np.id); setSel([]);
    setTimeout(() => document.querySelector(`[data-page="${np.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  };
  const dupPage = () => {
    const np: Page = { ...page, id: newId(), els: page.els.map((e) => ({ ...e, id: newId() }) as El) };
    set((d) => ({ ...d, pages: [...d.pages.slice(0, pageIndex + 1), np, ...d.pages.slice(pageIndex + 1)] }));
    setPageId(np.id); setSel([]);
  };
  const delPage = () => {
    if (doc.pages.length <= 1) return toast.error("Undangan minimal punya satu halaman.");
    if (page.els.length && !window.confirm("Hapus halaman ini beserta isinya? Bisa dibatalkan dengan Undo.")) return;
    const next = doc.pages[pageIndex + 1] ?? doc.pages[pageIndex - 1];
    set((d) => ({ ...d, pages: d.pages.filter((p) => p.id !== pageId) }));
    setPageId(next.id); setSel([]);
  };
  const movePage = (dir: -1 | 1) => {
    const to = pageIndex + dir;
    if (to < 0 || to >= doc.pages.length) return;
    set((d) => { const pages = [...d.pages]; [pages[pageIndex], pages[to]] = [pages[to], pages[pageIndex]]; return { ...d, pages }; });
  };
  const setPageHeight = (h: number) => live((d) => mapPage(d, pageId, (p) => ({ ...p, h })));
  const setBg = (bg: Background) => set((d) => mapPage(d, pageId, (p) => ({ ...p, bg })));
  const setTheme = (patch: Partial<Theme>) => set((d) => applyTheme(d, patch));
  const uploadSelectedPhoto = async (file: File) => {
    const form = new FormData(); form.set("file", file);
    const result = await uploadCanvasImage(eventId, form);
    if (!result.ok || !result.url) { toast.error(result.message || "Unggah foto gagal."); return; }
    setPhotos((list) => [result.url!, ...list.filter((src) => src !== result.url)]);
    updateProps({ src: result.url });
    toast.success("Foto dimasukkan ke bingkai.");
  };
  const photoChoices = [...eventPhotos, ...photos.map((src) => ({ src, label: "Unggahan desain" }))];
  const applyDesign = (raw: unknown, name: string) => {
    if (!window.confirm(`Ganti desain sekarang dengan "${name}"? Bisa dibatalkan dengan Undo (Ctrl+Z).`)) return;
    const next = sanitizeDoc(JSON.parse(JSON.stringify(raw)));
    if (next.pageOrder !== "manual") next.pages = orderPages(next.pages);
    set(next); setPageId(next.pages[0].id); setSel([]);
    toast.success(`Desain "${name}" dipakai. Ubah teks, warna, dan foto sesuai acara.`);
  };
  const resetStarter = () => {
    if (!window.confirm("Ganti seluruh desain dengan desain awal? Bisa dibatalkan dengan Undo.")) return;
    const s = starterDoc(doc.theme);
    set(s); setPageId(s.pages[0].id); setSel([]);
  };

  const fonts = studioFontsHref(doc);
  const panel = (
    <>
      {tab === "elemen" && <AssetsPanel onAdd={(p) => add(p)} onPreview={previewFor} template={isAutoFlexKey(event.template) ? event.template : undefined} />}
      {tab === "teks" && <TextPanel onAdd={(p) => add(p)} onPreview={previewFor} theme={doc.theme} />}
      {tab === "foto" && <PhotosPanel eventId={eventId} photos={photos} eventPhotos={eventPhotos} onOpenData={() => setTab("data")} onAdd={(p) => add(p)} onPreview={previewFor} onUploaded={(url) => setPhotos((list) => [url, ...list.filter((x) => x !== url)])} onRemoved={(url) => setPhotos((list) => list.filter((x) => x !== url))} />}
      {tab === "latar" && page && <BackgroundPanel current={page.bg} photos={[...eventPhotos.map((p) => p.src), ...photos]} onPick={setBg} onPreview={(bg) => setPreview(bg ? { pageId: page.id, bg } : null)} />}
      {tab === "widget" && <WidgetsPanel onAdd={(p) => add(p)} onPreview={previewFor} />}
      {tab === "tema" && <ThemePanel doc={doc} onTheme={setTheme} />}
      {tab === "desain" && <DesignsPanel doc={doc} vars={vars} ctx={ctx} onApply={applyDesign} />}
      {tab === "pembuka" && <OpeningPanel opening={doc.opening} onChange={(o) => set((d) => ({ ...d, opening: o }))} onTry={() => setTryOpening((n) => n + 1)} />}
      {/* Tetap terpasang agar isian yang sedang diketik tidak hilang saat pindah tab. */}
      <div hidden={tab !== "data"}>
        <EventDataEditor doc={doc} eventId={eventId} initial={data.initial} envelopes={data.envelopes} story={data.story}
          onPatch={(patch) => setEvent((e) => ({ ...e, ...(patch as Partial<InvitationEvent>) }))}
          onStatus={(state, message) => { if (state === "error" && message) toast.error(message); }} />
      </div>
    </>
  );

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-100 text-slate-800" style={themeVars(doc.theme) as CSSProperties} data-lenis-prevent>
      {fonts && <link rel="stylesheet" href={fonts} />}
      {tryOpening > 0 && doc.opening && doc.opening.preset !== "none" && (
        <OpeningScreen key={tryOpening} opening={doc.opening} vars={vars} titleFont={doc.theme.script} cover={event.coverImage} onDone={() => setTryOpening(0)} />
      )}

      {/* Bilah atas */}
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3">
        <button type="button" onClick={exit} className="flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-slate-600 hover:bg-slate-100" aria-label="Keluar ke dashboard"><X size={18} /> <span className="hidden sm:inline">Keluar</span></button>
        <p className="hidden truncate text-sm font-bold sm:block">Javiera Studio <span className="font-normal text-slate-400">· {event.groomName} & {event.brideName}</span></p>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={undo} disabled={!canUndo} title="Urungkan (Ctrl+Z)" aria-label="Urungkan" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100 disabled:opacity-30"><Undo2 size={18} /></button>
          <button type="button" onClick={redo} disabled={!canRedo} title="Ulangi (Ctrl+Shift+Z)" aria-label="Ulangi" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100 disabled:opacity-30"><Redo2 size={18} /></button>
          <span className="mx-1 hidden min-w-24 items-center gap-1 text-xs text-slate-500 md:flex" aria-live="polite">
            {save === "saving" ? <><Loader2 size={13} className="animate-spin" /> Menyimpan</> : save === "dirty" ? "Belum tersimpan" : save === "error" ? <span className="text-rose-600">Gagal simpan</span> : <><Check size={13} /> Draf tersimpan</>}
          </span>
          <a href={`/invite/${slug}?preview=1`} target="_blank" rel="noreferrer" className="btn-secondary !min-h-9 !px-3 text-sm"><Eye size={16} /> <span className="hidden sm:inline">Pratinjau</span></a>
          <button type="button" onClick={publish} disabled={save === "saving"} className="btn-primary !min-h-9 !px-3 text-sm"><Rocket size={16} /> {isLive ? "Perbarui" : "Terbitkan"}</button>
        </div>
      </header>
      {isAutoFlexKey(event.template) && <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#dfc8d2] bg-[#fff7f5] px-3 py-2 text-xs leading-5 text-[#754052]"><span>Kanvas ini disusun dari template <strong>{AUTO_FLEX_THEMES[event.template as keyof typeof AUTO_FLEX_THEMES]?.label ?? event.template}</strong> beserta semua asetnya (tab Elemen → Aset template ini). Publik tetap memakai desain template sampai Anda menekan Terbitkan.</span><span className="flex flex-wrap gap-3"><a href={`/events/${eventId}/undangan?mode=canvas&fresh=1`} onClick={(e) => { if (!confirm("Susun ulang kanvas dari template? Perubahan kanvas yang belum diterbitkan akan diganti saat tersimpan.")) e.preventDefault(); }} className="inline-flex min-h-11 items-center font-bold underline">Muat ulang dari template</a><a href={`/events/${eventId}/undangan`} className="inline-flex min-h-11 items-center font-bold underline">Kembali ke pilihan template</a></span></div>}

      <div className="flex min-h-0 flex-1">
        {/* Rel tab kiri */}
        <nav className="hidden w-[72px] shrink-0 flex-col items-center gap-1 border-r border-slate-200 bg-white py-3 lg:flex" aria-label="Pustaka">
          {TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-pressed={tab === t.id}
              className={`flex w-16 flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-semibold ${tab === t.id ? "bg-amber-50 text-amber-800" : "text-slate-500 hover:bg-slate-50"}`}>
              <t.icon size={20} aria-hidden /> {t.label}
            </button>
          ))}
        </nav>
        <aside className="hidden w-[300px] shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-4 lg:block">{panel}</aside>

        {/* Panggung */}
        <main ref={stageWrap} className="relative min-w-0 flex-1 overflow-auto" onPointerDown={(e) => { if (e.target === e.currentTarget) setSel([]); }}>
          <Stage doc={doc} scale={scale} sel={sel} pageId={pageId} editingText={editingText} preview={preview} vars={vars} ctx={ctx}
            onSelect={(ids, pid) => { setSel(ids); setPageId(pid); }}
            onLive={live} onCommit={commit}
            onSilent={(fn) => live(fn)}
            onEditText={setEditingText}
            onTextChange={(id, text) => set((d) => mapPage(d, pageId, (p) => ({ ...p, els: p.els.map((e) => (e.id === id && e.type === "text" ? { ...e, props: { ...e.props, text } } : e)) })))}
            onDrop={(pid, x, y, payload) => add(payload, { pageId: pid, x, y })}
            playing={playing} />

          {/* Kontrol halaman */}
          <div className="sticky bottom-3 z-10 mx-auto mb-3 flex w-fit flex-wrap items-center justify-center gap-1 rounded-2xl border border-slate-200 bg-white/95 p-1.5 shadow-lg backdrop-blur">
            <span className="px-2 text-xs font-semibold text-slate-500">Hal. {pageIndex + 1}/{doc.pages.length}</span>
            <button type="button" title="Naikkan halaman" aria-label="Naikkan halaman" onClick={() => movePage(-1)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-slate-100"><ArrowUp size={16} /></button>
            <button type="button" title="Turunkan halaman" aria-label="Turunkan halaman" onClick={() => movePage(1)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-slate-100"><ArrowDown size={16} /></button>
            <button type="button" title="Duplikat halaman" aria-label="Duplikat halaman" onClick={dupPage} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-slate-100"><CopyPlus size={16} /></button>
            <button type="button" title="Hapus halaman" aria-label="Hapus halaman" onClick={delPage} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-slate-100"><Trash2 size={16} /></button>
            <label className="flex items-center gap-1 px-1 text-xs text-slate-500" title="Tinggi halaman">Tinggi
              <input type="range" min={300} max={BASE_H * 3} step={10} value={page?.h ?? BASE_H} onChange={(e) => setPageHeight(Number(e.target.value))} onPointerUp={commit} onKeyUp={commit} className="w-20" aria-label="Tinggi halaman" />
            </label>
            <select value={page?.transition ?? "none"} onChange={(e) => set((d) => mapPage(d, pageId, (p) => ({ ...p, transition: e.target.value as Page["transition"] })))}
              className="h-8 rounded-lg border border-slate-200 bg-white px-1 text-xs" aria-label="Transisi masuk halaman" title="Transisi saat halaman ini digulir masuk">
              {TRANSITIONS.map((t) => <option key={t} value={t}>{TRANSITION_LABEL[t]}</option>)}
            </select>
            <button type="button" onClick={play} className="flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-amber-800 hover:bg-amber-50" title="Putar animasi halaman ini"><Play size={14} /> Putar</button>
            <button type="button" onClick={addPage} className="flex h-8 items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white"><Plus size={14} /> Halaman</button>
            <span className="mx-1 h-5 w-px bg-slate-200" />
            <button type="button" aria-label="Perkecil" onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-slate-100"><ZoomOut size={16} /></button>
            <span className="w-10 text-center text-xs tabular-nums text-slate-500">{Math.round(zoom * 100)}%</span>
            <button type="button" aria-label="Perbesar" onClick={() => setZoom((z) => Math.min(2, z + 0.1))} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-slate-100"><ZoomIn size={16} /></button>
            <button type="button" onClick={resetStarter} className="h-8 rounded-lg px-2 text-xs text-slate-500 hover:bg-slate-100">Desain awal</button>
          </div>
        </main>

        {/* Pengaturan kanan */}
        <aside className="hidden w-[300px] shrink-0 overflow-y-auto border-l border-slate-200 bg-white p-4 xl:block">
          {selected ? (
            <Inspector el={selected} theme={doc.theme} pageH={page.h}
              onChange={(patch) => updateEl(patch, "opacity" in patch || "rot" in patch ? "live" : "set")}
              onProps={(patch) => updateProps(patch)} onLiveProps={(patch) => updateProps(patch, "live")} onCommit={commit} onAction={action} onPlay={play} photoChoices={photoChoices} onUploadPhoto={uploadSelectedPhoto} />
          ) : sel.length > 1 ? (
            <div className="grid gap-3">
              <p className="text-sm font-bold">{sel.length} elemen dipilih</p>
              <button type="button" className="btn-secondary" onClick={() => action("duplicate")}>Duplikat semua</button>
              <button type="button" className="btn-secondary text-rose-600" onClick={() => action("delete")}>Hapus semua</button>
            </div>
          ) : (
            <div className="grid gap-3 text-sm text-slate-600">
              <p className="font-bold text-slate-900">Cara cepat</p>
              <ul className="grid list-disc gap-1.5 pl-4">
                <li>Klik atau seret elemen dari panel kiri ke halaman.</li>
                <li>Klik dua kali teks untuk mengetik.</li>
                <li>Shift + klik untuk memilih beberapa elemen.</li>
                <li>Ctrl+Z urungkan, Ctrl+D duplikat, Delete hapus.</li>
                <li>Tahan Alt saat menggeser untuk mematikan tempel garis bantu.</li>
              </ul>
              <p className="pt-2 font-bold text-slate-900">Latar halaman ini</p>
              <button type="button" className="btn-secondary" onClick={() => { setTab("latar"); setSheet(true); }}>Ubah latar</button>
            </div>
          )}
        </aside>
      </div>

      {/* Bilah bawah untuk tablet dan HP */}
      <nav className="flex min-w-0 shrink-0 gap-1 overflow-x-auto overscroll-x-contain border-t border-slate-200 bg-white pb-[calc(.25rem+env(safe-area-inset-bottom))] pt-1 lg:hidden" aria-label="Pustaka">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => { setTab(t.id); setSheet(true); }} className="flex min-h-11 min-w-12 shrink-0 flex-col items-center justify-center gap-0.5 px-2 py-1 text-[10px] font-semibold text-slate-600">
            <t.icon size={19} aria-hidden /> {t.label}
          </button>
        ))}
      </nav>
      {(sheet || (selected && !editingText)) && (
        <div className="fixed inset-x-0 bottom-0 z-[60] max-h-[55vh] overflow-y-auto rounded-t-2xl border-t border-slate-200 bg-white p-4 shadow-[0_-12px_40px_-12px_rgb(0_0_0/.25)] xl:hidden" style={sheet ? undefined : { display: undefined }}>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-bold">{sheet ? TABS.find((t) => t.id === tab)?.label : "Pengaturan"}</p>
            <button type="button" aria-label="Tutup" onClick={() => { setSheet(false); setSel([]); }} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-slate-100"><X size={16} /></button>
          </div>
          {sheet ? <div className="lg:hidden">{panel}</div> : selected && (
            <Inspector el={selected} theme={doc.theme} pageH={page.h}
              onChange={(patch) => updateEl(patch, "opacity" in patch || "rot" in patch ? "live" : "set")}
              onProps={(patch) => updateProps(patch)} onLiveProps={(patch) => updateProps(patch, "live")} onCommit={commit} onAction={action} onPlay={play} photoChoices={photoChoices} onUploadPhoto={uploadSelectedPhoto} />
          )}
        </div>
      )}
    </div>
  );
}
