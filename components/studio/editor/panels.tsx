"use client";

// Panel samping editor. Setiap item bisa diklik (masuk ke tengah halaman aktif), diseret ke kanvas,
// dan diarahkan kursor untuk melihat pratinjau langsung di halaman sebelum dipakai.

import { memo, useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { ImagePlus, Loader2, Search, X } from "lucide-react";
import { toast } from "sonner";
import { FONTS } from "@/components/invitation/design";
import { ASSETS, ASSET_MAP, CATEGORY_LABEL, type AssetCategory, type AssetDef } from "../assets";
import { PATTERNS, patternCss } from "../patterns";
import { WIDGET_INFO } from "../widgets";
import { deleteCanvasImage, uploadCanvasImage } from "@/app/(dashboard)/events/canvas-actions";
import { DEFAULT_OPENING, OPENINGS, PHOTO_FRAMES, type Background, type Doc, type Opening, type Theme, type WidgetKind } from "@/lib/canvas/schema";
import { OPENING_LABEL } from "../opening";
import { BG_TEMPLATES, GRADIENTS, PALETTES, SOLIDS, TEXT_PRESETS } from "./presets";
import type { DropPayload } from "./stage";

type ItemProps = { payload: DropPayload; onAdd: (p: DropPayload) => void; onPreview: (p: DropPayload | null) => void; label: string; children: ReactNode; className?: string };

/** Item yang bisa diklik, diseret, dan dipratinjau. */
function Item({ payload, onAdd, onPreview, label, children, className = "" }: ItemProps) {
  return (
    <button type="button" draggable title={label} aria-label={`Tambah ${label}`}
      onClick={() => { onPreview(null); onAdd(payload); }}
      onMouseEnter={() => onPreview(payload)} onMouseLeave={() => onPreview(null)} onFocus={() => onPreview(payload)} onBlur={() => onPreview(null)}
      onDragStart={(e) => { onPreview(null); e.dataTransfer.setData("application/x-studio", JSON.stringify(payload)); e.dataTransfer.effectAllowed = "copy"; }}
      className={`group rounded-xl border border-slate-200 bg-white transition hover:border-amber-400 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500 ${className}`}>
      {children}
    </button>
  );
}

const CATS = Object.keys(CATEGORY_LABEL) as AssetCategory[];

/** Thumbnail aset: gambar raster dimuat lazy; SVG digambar sekali (memo) agar panel tetap ringan. */
const AssetThumb = memo(function AssetThumb({ a }: { a: AssetDef }) {
  return a.src
    ? <img src={a.src} alt="" loading="lazy" decoding="async" draggable={false} className="h-full w-full object-contain" />
    : <svg viewBox={`0 0 ${a.w} ${a.h}`} className="h-full w-full" aria-hidden>{a.draw(a.c1 ?? "#b08a4a", a.c2 ?? "#7d8f6a", `t${a.id}`)}</svg>;
});

const AssetGrid = memo(function AssetGrid({ list, onAdd, onPreview }: { list: AssetDef[]; onAdd: (p: DropPayload) => void; onPreview: (p: DropPayload | null) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {list.map((a) => (
        <Item key={a.id} payload={{ kind: "asset", asset: a.id }} onAdd={onAdd} onPreview={onPreview} label={a.name} className="aspect-square p-2 [contain-intrinsic-size:96px] [content-visibility:auto]">
          <AssetThumb a={a} />
        </Item>
      ))}
    </div>
  );
});

export function AssetsPanel({ onAdd: addProp, onPreview: previewProp, template }: { onAdd: (p: DropPayload) => void; onPreview: (p: DropPayload | null) => void; template?: string }) {
  // Callback stabil supaya grid (ratusan thumbnail) tidak dirender ulang setiap kali editor berubah.
  const handlers = useRef({ addProp, previewProp });
  handlers.current = { addProp, previewProp };
  const onAdd = useCallback((p: DropPayload) => handlers.current.addProp(p), []);
  const onPreview = useCallback((p: DropPayload | null) => handlers.current.previewProp(p), []);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<AssetCategory | "semua">("semua");
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return ASSETS.filter((a) => (cat === "semua" || a.cat === cat) && (!term || `${a.name} ${a.tags}`.toLowerCase().includes(term)));
  }, [q, cat]);
  const own = useMemo(() => (template ? ASSETS.filter((a) => a.template === template) : []), [template]);
  return (
    <div className="grid gap-3">
      <label className="relative block">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari bunga, batik, gunungan..." className="field !pl-9" aria-label="Cari elemen" />
      </label>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Kategori elemen">
        {(["semua", ...CATS] as const).map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${cat === c ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
            {c === "semua" ? "Semua" : CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>
      {own.length > 0 && cat === "semua" && !q.trim() && (
        <section className="grid gap-2 rounded-xl border border-rose-200 bg-rose-50/50 p-2.5">
          <p className="text-xs font-bold text-rose-900">Aset template ini ({own.length})</p>
          <p className="text-xs text-rose-800">Semua ornamen yang dipakai template terpilih. Klik atau seret ke halaman.</p>
          <AssetGrid list={own} onAdd={onAdd} onPreview={onPreview} />
        </section>
      )}
      {(cat === "semua" || cat === "bingkai") && !q.trim() && (
        <section className="grid gap-2 rounded-xl border border-amber-200 bg-amber-50/50 p-2.5">
          <p className="text-xs font-bold text-amber-900">Bingkai foto</p>
          <p className="text-xs text-amber-800">Taruh bingkai, klik di kanvas, lalu unggah atau pilih fotonya di panel kanan.</p>
          <div className="grid grid-cols-3 gap-2">
            {PHOTO_FRAMES.map((f) => {
              const a = ASSET_MAP.get(f.asset);
              return (
                <Item key={f.style} payload={{ kind: "image", src: "{foto}", frameStyle: f.style }} onAdd={onAdd} onPreview={onPreview} label={`Bingkai foto ${f.label}`} className="grid gap-1 p-1.5 text-center">
                  <span className="relative block" style={{ aspectRatio: `${f.w} / ${f.h}` }}>
                    <span className="absolute inset-[8%] bg-gradient-to-br from-rose-100 to-amber-100" style={{ borderRadius: f.mask === "circle" || f.mask === "oval" ? "50%" : f.mask === "arch" ? "999px 999px 0 0" : 4 }} />
                    {a && <svg viewBox={`0 0 ${a.w} ${a.h}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>{a.draw(a.c1 ?? "#b08a4a", a.c2 ?? "#7d8f6a", `pf${f.style}`)}</svg>}
                  </span>
                  <span className="truncate text-[10px] font-semibold text-slate-600">{f.label}</span>
                </Item>
              );
            })}
          </div>
        </section>
      )}
      <p className="text-xs text-slate-500">Klik untuk menambah, atau seret ke halaman. Arahkan kursor untuk pratinjau.</p>
      <AssetGrid list={list} onAdd={onAdd} onPreview={onPreview} />
      {!list.length && <p className="py-6 text-center text-sm text-slate-500">Tidak ada elemen yang cocok.</p>}
      <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Bentuk dasar</p>
      <div className="grid grid-cols-3 gap-2">
        {[["rect", "Kotak"], ["circle", "Lingkaran"], ["line", "Garis"]].map(([shape, name]) => (
          <Item key={shape} payload={{ kind: "shape", shape }} onAdd={onAdd} onPreview={onPreview} label={name} className="grid aspect-square place-items-center">
            <span className={shape === "circle" ? "h-10 w-10 rounded-full border-2 border-amber-600" : shape === "line" ? "h-0.5 w-12 bg-amber-600" : "h-10 w-12 rounded border-2 border-amber-600"} />
          </Item>
        ))}
      </div>
    </div>
  );
}

export function TextPanel({ onAdd, onPreview, theme }: { onAdd: (p: DropPayload) => void; onPreview: (p: DropPayload | null) => void; theme: Theme }) {
  const fam = (f: string | undefined) => (f === "script" ? theme.script : f === "display" ? theme.display : f === "body" || !f ? theme.body : f);
  return (
    <div className="grid gap-2">
      <p className="text-xs text-slate-500">Teks dalam kurung kurawal, seperti {"{pria}"} atau {"{tamu}"}, otomatis terisi data acara dan nama tamu.</p>
      {TEXT_PRESETS.map((t, i) => (
        <Item key={t.name} payload={{ kind: "text", preset: i }} onAdd={onAdd} onPreview={onPreview} label={t.name} className="px-4 py-3 text-left">
          <span className="block truncate text-slate-800" style={{ fontFamily: `"${fam(t.props.font)}"`, fontSize: Math.min(30, (t.props.size ?? 16) * 0.7), fontStyle: t.props.italic ? "italic" : undefined, letterSpacing: t.props.letterSpacing ? `${t.props.letterSpacing / 100}em` : undefined }}>
            {t.props.text?.split("\n")[0]}
          </span>
          <span className="mt-1 block text-xs text-slate-500">{t.name}</span>
        </Item>
      ))}
    </div>
  );
}

export function PhotosPanel({ eventId, photos, eventPhotos, onOpenData, onAdd, onPreview, onUploaded, onRemoved }: { eventId: string; photos: string[]; eventPhotos: { src: string; label: string }[]; onOpenData: () => void; onAdd: (p: DropPayload) => void; onPreview: (p: DropPayload | null) => void; onUploaded: (url: string) => void; onRemoved: (url: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    for (const file of Array.from(files).slice(0, 10)) {
      const form = new FormData();
      form.set("file", file);
      const r = await uploadCanvasImage(eventId, form);
      if (r.ok && r.url) onUploaded(r.url);
      else toast.error(r.message || "Unggah gagal.");
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  }
  async function remove(src: string) {
    if (!window.confirm("Hapus foto ini dari unggahan desain? Foto yang sudah dipakai di halaman tetap tampil.")) return;
    const r = await deleteCanvasImage(eventId, src);
    if (r.ok) { onRemoved(src); toast.success("Foto dihapus dari unggahan."); }
    else toast.error(r.message || "Gagal menghapus foto.");
  }
  return (
    <div className="grid gap-3">
      <button type="button" onClick={() => input.current?.click()} disabled={busy} className="btn-primary w-full">
        {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <ImagePlus size={16} aria-hidden />} {busy ? "Mengunggah..." : "Unggah foto"}
      </button>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />
      <p className="text-xs text-slate-500">Klik foto untuk menaruhnya di halaman. Foto otomatis dikompres; bentuk, crop, dan bingkai dapat diatur di panel kanan.</p>
      <section className="grid gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Foto acara</p>
        <p className="text-xs text-slate-500">Sampul, foto mempelai, dan galeri dari tab Data. Galeri juga tampil di widget Galeri, sampul bisa dipakai di layar Pembuka.</p>
        {eventPhotos.length === 0 ? (
          <button type="button" onClick={onOpenData} className="btn-secondary !min-h-10 text-sm">Isi foto sampul & galeri di tab Data</button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {eventPhotos.map((p) => (
              <Item key={p.src} payload={{ kind: "image", src: p.src }} onAdd={onAdd} onPreview={onPreview} label={p.label} className="relative aspect-square overflow-hidden p-0">
                <img src={p.src} alt="" className="h-full w-full rounded-xl object-cover" loading="lazy" />
                <span className="absolute inset-x-1 bottom-1 truncate rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold text-white">{p.label}</span>
              </Item>
            ))}
          </div>
        )}
      </section>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Unggahan desain</p>
      {photos.length === 0 ? <p className="py-3 text-center text-sm text-slate-500">Belum ada. Unggah gambar tambahan khusus desain ini (tekstur, ilustrasi, foto lain).</p> : (
        <div className="grid grid-cols-2 gap-2">
          {photos.map((src) => (
            <div key={src} className="relative">
              <Item payload={{ kind: "image", src }} onAdd={onAdd} onPreview={onPreview} label="Foto" className="block aspect-square w-full overflow-hidden p-0">
                <img src={src} alt="" className="h-full w-full rounded-xl object-cover" loading="lazy" />
              </Item>
              <button type="button" onClick={() => remove(src)} aria-label="Hapus foto unggahan" title="Hapus foto" className="absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white hover:bg-rose-600"><X size={15} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function WidgetsPanel({ onAdd, onPreview }: { onAdd: (p: DropPayload) => void; onPreview: (p: DropPayload | null) => void }) {
  return (
    <div className="grid gap-2">
      <p className="text-xs text-slate-500">Blok interaktif yang bekerja otomatis untuk tamu. Isinya diambil dari data acara.</p>
      {(Object.keys(WIDGET_INFO) as WidgetKind[]).map((k) => (
        <Item key={k} payload={{ kind: "widget", widget: k }} onAdd={onAdd} onPreview={onPreview} label={WIDGET_INFO[k].name} className="px-4 py-3 text-left">
          <span className="block text-sm font-semibold text-slate-800">{WIDGET_INFO[k].name}</span>
          <span className="block text-xs text-slate-500">{WIDGET_INFO[k].note}</span>
        </Item>
      ))}
    </div>
  );
}

function Swatch({ bg, label, onPick, onPreview }: { bg: Background; label: string; onPick: (b: Background) => void; onPreview: (b: Background | null) => void }) {
  const style = bg.kind === "gradient" ? { background: `linear-gradient(${bg.angle}deg, ${bg.color}, ${bg.color2})` }
    : bg.kind === "pattern" ? (() => { const p = patternCss(bg.pattern, bg.patternColor, bg.scale); return { backgroundColor: bg.color, backgroundImage: p.backgroundImage, backgroundSize: `${p.size * 0.6}px` }; })()
    : bg.kind === "image" ? { backgroundImage: `url("${bg.image}")`, backgroundSize: "cover" } : { background: bg.color };
  return (
    <button type="button" title={label} aria-label={`Latar ${label}`} onClick={() => { onPreview(null); onPick(bg); }} onMouseEnter={() => onPreview(bg)} onMouseLeave={() => onPreview(null)}
      className="aspect-[3/4] rounded-lg border border-slate-200 shadow-sm transition hover:scale-[1.04] hover:border-amber-400" style={style} />
  );
}

export function BackgroundPanel({ current, photos, onPick, onPreview }: { current: Background; photos: string[]; onPick: (b: Background) => void; onPreview: (b: Background | null) => void }) {
  const [patColor, setPatColor] = useState(current.kind === "pattern" ? current.patternColor : "#b08a4a");
  const base = current.color;
  return (
    <div className="grid gap-5">
      <section>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Latar siap pakai</p>
        <div className="grid grid-cols-4 gap-2">{BG_TEMPLATES.map((t) => <Swatch key={t.name} bg={t.bg} label={t.name} onPick={onPick} onPreview={onPreview} />)}</div>
      </section>
      <section>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Warna polos</p>
        <div className="grid grid-cols-6 gap-2">
          {SOLIDS.map((c) => <Swatch key={c} bg={{ kind: "color", color: c }} label={c} onPick={onPick} onPreview={onPreview} />)}
        </div>
        <label className="mt-2 flex items-center gap-2 text-sm text-slate-600">Warna lain
          <input type="color" value={base.slice(0, 7)} onChange={(e) => onPick(current.kind === "color" ? { kind: "color", color: e.target.value } : { ...current, color: e.target.value })} className="h-8 w-12 cursor-pointer rounded border" />
        </label>
      </section>
      <section>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Gradasi</p>
        <div className="grid grid-cols-4 gap-2">{GRADIENTS.map((g) => <Swatch key={g.color + g.color2} bg={{ kind: "gradient", ...g }} label="Gradasi" onPick={onPick} onPreview={onPreview} />)}</div>
      </section>
      <section>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pola</p>
          <label className="flex items-center gap-1.5 text-xs text-slate-600">Warna pola <input type="color" value={patColor} onChange={(e) => setPatColor(e.target.value)} className="h-6 w-8 cursor-pointer rounded border" /></label>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {PATTERNS.map((p) => <Swatch key={p.id} bg={{ kind: "pattern", color: base, pattern: p.id, patternColor: patColor, scale: 1, opacity: 0.22 }} label={p.name} onPick={onPick} onPreview={onPreview} />)}
        </div>
        {current.kind === "pattern" && (
          <div className="mt-3 grid gap-2 text-sm">
            <label className="grid gap-1">Ukuran pola<input type="range" min={0.4} max={3} step={0.1} value={current.scale} onChange={(e) => onPick({ ...current, scale: Number(e.target.value) })} /></label>
            <label className="grid gap-1">Ketebalan pola<input type="range" min={0.04} max={1} step={0.02} value={current.opacity} onChange={(e) => onPick({ ...current, opacity: Number(e.target.value) })} /></label>
          </div>
        )}
      </section>
      {photos.length > 0 && (
        <section>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Foto sebagai latar</p>
          <div className="grid grid-cols-4 gap-2">{photos.map((src) => <Swatch key={src} bg={{ kind: "image", color: base, image: src, overlay: 0.3, overlayColor: "#000000" }} label="Foto" onPick={onPick} onPreview={onPreview} />)}</div>
          {current.kind === "image" && (
            <label className="mt-3 grid gap-1 text-sm">Gelapkan foto<input type="range" min={0} max={0.9} step={0.05} value={current.overlay} onChange={(e) => onPick({ ...current, overlay: Number(e.target.value) })} /></label>
          )}
        </section>
      )}
    </div>
  );
}

const ROLE_KINDS = { display: "display", body: "body", script: "script" } as const;

export function ThemePanel({ doc, onTheme }: { doc: Doc; onTheme: (t: Partial<Theme>) => void }) {
  const t = doc.theme;
  const colors: [keyof Theme, string][] = [["ink", "Teks utama"], ["muted", "Teks pelengkap"], ["accent", "Aksen"], ["bg", "Latar dasar"], ["surface", "Kartu widget"], ["btn", "Tombol"], ["onBtn", "Teks tombol"]];
  return (
    <div className="grid gap-5">
      <section>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Palet siap pakai</p>
        <div className="grid grid-cols-2 gap-2">
          {PALETTES.map((p) => (
            <button key={p.name} type="button" onClick={() => onTheme(p.theme)} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 text-left text-xs font-semibold hover:border-amber-400">
              <span className="flex">{[p.theme.bg, p.theme.accent, p.theme.ink].map((c) => <span key={c} className="-ml-1 h-6 w-6 rounded-full border-2 border-white first:ml-0" style={{ background: c }} />)}</span>
              {p.name}
            </button>
          ))}
        </div>
      </section>
      <section className="grid gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Font tema</p>
        {(Object.keys(ROLE_KINDS) as (keyof typeof ROLE_KINDS)[]).map((role) => (
          <label key={role} className="grid gap-1 text-sm">
            {role === "display" ? "Judul" : role === "body" ? "Isi" : "Tulisan tangan"}
            <select value={t[role]} onChange={(e) => onTheme({ [role]: e.target.value })} className="field" style={{ fontFamily: `"${t[role]}"` }}>
              {FONTS.filter((f) => f.kind === ROLE_KINDS[role]).map((f) => <option key={f.family} value={f.family}>{f.family} · {f.note}</option>)}
            </select>
          </label>
        ))}
      </section>
      <section className="grid gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Warna tema</p>
        {colors.map(([key, label]) => (
          <label key={key} className="flex items-center justify-between gap-3 text-sm">{label}
            <input type="color" value={String(t[key]).slice(0, 7)} onChange={(e) => onTheme({ [key]: e.target.value })} className="h-8 w-12 cursor-pointer rounded border" />
          </label>
        ))}
        <p className="text-xs text-slate-500">Warna tema dipakai widget (RSVP, ucapan, amplop) dan teks yang memakai font tema.</p>
      </section>
    </div>
  );
}

const OPENING_LOOKS: Record<Exclude<Opening["preset"], "none">, { color: string; color2: string; ink: string; asset: string }> = {
  gerbang: { color: "#3a2a22", color2: "#c9a24a", ink: "#fbf7f1", asset: "monogram" },
  tirai: { color: "#6b1d28", color2: "#d4af5a", ink: "#fbf3ea", asset: "siger" },
  amplop: { color: "#b08a4a", color2: "#8a2b2b", ink: "#3a2a22", asset: "cincin" },
  gunungan: { color: "#1f2a24", color2: "#c9a24a", ink: "#f5f2ea", asset: "" },
  bunga: { color: "#c27b86", color2: "#7d8f6a", ink: "#4a2c33", asset: "karangan-bulat" },
  kelopak: { color: "#3a1f2b", color2: "#e2a9b0", ink: "#fff6f4", asset: "hati" },
  anyaman: { color: "#4b3327", color2: "#c69a5a", ink: "#fbf3ea", asset: "priangan-gerbang-anyam" },
};

export function OpeningPanel({ opening, onChange, onTry }: { opening?: Opening; onChange: (o: Opening) => void; onTry: () => void }) {
  const o = opening ?? { ...DEFAULT_OPENING, preset: "none" as const };
  const ornaments = ASSETS.filter((a) => ["budaya", "islami", "bingkai", "hiasan", "rangkaian"].includes(a.cat));
  return (
    <div className="grid gap-5">
      <p className="text-xs text-slate-500">Layar pertama yang dilihat tamu sebelum membuka undangan. Musik mulai diputar saat tombol ditekan.</p>
      <div className="grid grid-cols-2 gap-2">
        {OPENINGS.map((p) => (
          <button key={p} type="button" aria-pressed={o.preset === p}
            onClick={() => onChange(p === "none" ? { ...o, preset: "none" } : { ...o, preset: p, ...(o.preset === "none" || o.preset !== p ? OPENING_LOOKS[p] : {}) })}
            className={`rounded-xl border p-2 text-left text-xs font-semibold ${o.preset === p ? "border-amber-500 bg-amber-50 text-amber-900" : "border-slate-200 text-slate-600 hover:border-amber-300"}`}>
            <span className="mb-1.5 block h-12 rounded-lg" style={{ background: p === "none" ? "repeating-linear-gradient(45deg,#eee 0 6px,#fff 6px 12px)" : `linear-gradient(90deg, ${OPENING_LOOKS[p].color} 48%, ${OPENING_LOOKS[p].color2} 48% 52%, ${OPENING_LOOKS[p].color} 52%)` }} />
            {OPENING_LABEL[p]}
          </button>
        ))}
      </div>
      {o.preset !== "none" && (
        <>
          <button type="button" onClick={onTry} className="btn-primary w-full">Coba pembuka</button>
          <section className="grid gap-2 text-sm">
            <label className="flex items-center justify-between">Warna utama<input type="color" value={o.color} onChange={(e) => onChange({ ...o, color: e.target.value })} className="h-8 w-12 cursor-pointer rounded border" /></label>
            <label className="flex items-center justify-between">Warna aksen<input type="color" value={o.color2} onChange={(e) => onChange({ ...o, color2: e.target.value })} className="h-8 w-12 cursor-pointer rounded border" /></label>
            <label className="flex items-center justify-between">Warna teks<input type="color" value={o.ink} onChange={(e) => onChange({ ...o, ink: e.target.value })} className="h-8 w-12 cursor-pointer rounded border" /></label>
          </section>
          <label className="flex items-center justify-between gap-3 text-sm">Tampilkan foto sampul
            <input type="checkbox" checked={o.photo} onChange={(e) => onChange({ ...o, photo: e.target.checked })} className="h-5 w-5 accent-amber-600" />
          </label>
          <label className="grid gap-1 text-sm">Judul<input value={o.title} maxLength={120} onChange={(e) => onChange({ ...o, title: e.target.value })} className="field" /></label>
          <label className="grid gap-1 text-sm">Tulisan tombol<input value={o.button} maxLength={40} onChange={(e) => onChange({ ...o, button: e.target.value })} className="field" /></label>
          {o.preset !== "gunungan" && (
            <section>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Ornamen tengah</p>
              <div className="grid grid-cols-4 gap-1.5">
                <button type="button" onClick={() => onChange({ ...o, asset: "" })} aria-pressed={!o.asset} className={`aspect-square rounded-lg border text-[10px] ${!o.asset ? "border-amber-500" : "border-slate-200"}`}>Tanpa</button>
                {ornaments.map((a) => (
                  <button key={a.id} type="button" title={a.name} aria-label={a.name} aria-pressed={o.asset === a.id} onClick={() => onChange({ ...o, asset: a.id })}
                    className={`aspect-square rounded-lg border p-1 ${o.asset === a.id ? "border-amber-500 bg-amber-50" : "border-slate-200"}`}>
                    <svg viewBox={`0 0 ${a.w} ${a.h}`} className="h-full w-full" aria-hidden>{a.draw(o.color2, o.color, `po${a.id}`)}</svg>
                  </button>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
