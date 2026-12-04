"use client";

// Panel kanan: pengaturan elemen terpilih. Kontrol yang sering dipakai di atas, detail di bawah.

import { useRef, useState, type ReactNode } from "react";
import {
  AlignCenter, AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignLeft, AlignRight, AlignStartHorizontal, AlignStartVertical,
  ArrowDownToLine, ArrowUpToLine, ChevronDown, ChevronUp, Copy, FlipHorizontal2, ImagePlus, Italic, Loader2, Lock, Trash2, Unlock,
} from "lucide-react";
import { FONTS } from "@/components/invitation/design";
import { ASSET_MAP } from "../assets";
import { WIDGET_INFO } from "../widgets";
import { ANIM_IN, ANIM_LOOP, ANIM_SCROLL, BLENDS, DEFAULT_ANIM, DEFAULT_FX, DEFAULT_TEXT_EFFECTS, PHOTO_FRAMES, TEXT_TOKENS, type Anim, type El, type Fx, type ImageMask, type TextEffects, type TextEl, type Theme } from "@/lib/canvas/schema";
import { autoHeight } from "../render";
import { ANIM_IN_LABEL, ANIM_LOOP_LABEL, ANIM_SCROLL_LABEL } from "../motion";
import { Play, Sparkles } from "lucide-react";
import { CharacterNote } from "@/components/admin/invite/character-note";
import { textIdeal } from "@/lib/canvas/layout";
import { textEffects } from "@/lib/canvas/text-effects";

type Props = {
  el: El;
  theme: Theme;
  pageH: number;
  onChange: (patch: Partial<El>) => void;
  onProps: (patch: Record<string, unknown>) => void;
  onLiveProps: (patch: Record<string, unknown>) => void;
  onCommit: () => void;
  onAction: (a: "delete" | "duplicate" | "front" | "back" | "up" | "down") => void;
  onPlay: () => void;
  photoChoices: { src: string; label: string }[];
  onUploadPhoto: (file: File) => Promise<void>;
};

const BLEND_LABEL: Record<Fx["blend"], string> = { normal: "Normal", multiply: "Multiply (gelap menyatu)", screen: "Screen (terang menyatu)", overlay: "Overlay", "soft-light": "Cahaya lembut" };

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="grid gap-1 text-sm text-slate-700"><span className="text-xs font-semibold text-slate-500">{label}</span>{children}</label>
);

function Color({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm text-slate-700">{label}
      <span className="flex items-center gap-2">
        <span className="font-mono text-xs text-slate-400">{value.slice(0, 7)}</span>
        <input type="color" value={value.slice(0, 7)} onChange={(e) => onChange(e.target.value + (value.length > 7 ? value.slice(7) : ""))} className="h-8 w-11 cursor-pointer rounded border" />
      </span>
    </label>
  );
}

/** Penggeser angka: perubahan saat digeser tampil langsung, dicatat ke riwayat saat dilepas. */
function Slider({ label, value, min, max, step = 1, onLive, onCommit, suffix = "" }: { label: string; value: number; min: number; max: number; step?: number; onLive: (v: number) => void; onCommit: () => void; suffix?: string }) {
  return (
    <label className="grid gap-1 text-sm text-slate-700">
      <span className="flex justify-between text-xs font-semibold text-slate-500">{label}<span className="font-mono text-slate-400">{Math.round(value * 100) / 100}{suffix}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onLive(Number(e.target.value))} onPointerUp={onCommit} onKeyUp={onCommit} onBlur={onCommit} />
    </label>
  );
}

const Btn = ({ title, onClick, children, active = false }: { title: string; onClick: () => void; children: ReactNode; active?: boolean }) => (
  <button type="button" title={title} aria-label={title} aria-pressed={active} onClick={onClick}
    className={`grid h-9 w-9 place-items-center rounded-lg border text-slate-600 hover:bg-slate-50 ${active ? "border-amber-500 bg-amber-50 text-amber-700" : "border-slate-200"}`}>{children}</button>
);

const MASKS: [ImageMask, string][] = [["none", "Kotak"], ["rounded", "Sudut bulat"], ["circle", "Bulat"], ["oval", "Oval"], ["arch", "Lengkung"], ["heart", "Hati"], ["frame", "Bingkai foto"]];

function TextEffectsControls({ el, onProps, onLiveProps, onCommit }: Pick<Props, "onProps" | "onLiveProps" | "onCommit"> & { el: TextEl }) {
  const effects = textEffects(el);
  const update = <K extends keyof TextEffects>(group: K, patch: Partial<TextEffects[K]>, live = false) => {
    (live ? onLiveProps : onProps)({ effects: { ...effects, [group]: { ...effects[group], ...patch } } });
  };
  const { outline, shadow, background } = effects;
  return (
    <section className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3" aria-label="Efek teks">
      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600"><Sparkles size={13} /> Efek teks</p>
      <div className="grid gap-3">
        <label className="flex items-center justify-between text-sm">Outline (garis luar)
          <input type="checkbox" checked={outline.enabled} onChange={(e) => update("outline", { enabled: e.target.checked })} className="h-5 w-5 accent-amber-600" />
        </label>
        {outline.enabled && <>
          <Slider label="Ketebalan outline" value={outline.width} min={0} max={12} step={0.25} suffix=" px" onLive={(width) => update("outline", { width }, true)} onCommit={onCommit} />
          <Color label="Warna outline" value={outline.color} onChange={(color) => update("outline", { color })} />
        </>}
      </div>
      <div className="grid gap-3 border-t border-slate-200 pt-3">
        <Row label="Bayangan teks">
          <select value={shadow.mode} onChange={(e) => update("shadow", { mode: e.target.value as TextEffects["shadow"]["mode"] })} className="field">
            <option value="none">Tanpa bayangan</option><option value="drop">Drop shadow</option><option value="glow">Glow (cahaya)</option>
          </select>
        </Row>
        {shadow.mode !== "none" && <>
          <Color label="Warna bayangan teks" value={shadow.color} onChange={(color) => update("shadow", { color })} />
          <Slider label="Opasitas bayangan teks" value={Math.round(parseInt(shadow.color.slice(7, 9) || "ff", 16) / 255 * 100)} min={0} max={100} suffix="%"
            onLive={(v) => update("shadow", { color: shadow.color.slice(0, 7) + Math.round(v / 100 * 255).toString(16).padStart(2, "0") }, true)} onCommit={onCommit} />
          <Slider label="Kabur bayangan teks" value={shadow.blur} min={0} max={40} suffix=" px" onLive={(blur) => update("shadow", { blur }, true)} onCommit={onCommit} />
          {shadow.mode === "drop" && <>
            <Slider label="Jarak bayangan teks" value={shadow.distance} min={0} max={40} suffix=" px" onLive={(distance) => update("shadow", { distance }, true)} onCommit={onCommit} />
            <Slider label="Arah bayangan teks" value={shadow.angle} min={-180} max={180} suffix="°" onLive={(angle) => update("shadow", { angle }, true)} onCommit={onCommit} />
          </>}
        </>}
      </div>
      <div className="grid gap-3 border-t border-slate-200 pt-3">
        <label className="flex items-center justify-between text-sm">Background teks
          <input type="checkbox" checked={background.enabled} onChange={(e) => update("background", { enabled: e.target.checked })} className="h-5 w-5 accent-amber-600" />
        </label>
        <button type="button" onClick={() => update("background", { enabled: false })} className="btn-secondary !min-h-9 text-xs">Hapus backdrop / Transparan</button>
        {background.enabled && <>
          <Color label="Warna background teks" value={background.color} onChange={(color) => update("background", { color })} />
          <Slider label="Opasitas background teks" value={Math.round(background.opacity * 100)} min={0} max={100} suffix="%" onLive={(v) => update("background", { opacity: v / 100 }, true)} onCommit={onCommit} />
          <Slider label="Sudut background teks" value={background.radius} min={0} max={200} suffix=" px" onLive={(radius) => update("background", { radius }, true)} onCommit={onCommit} />
          <Slider label="Padding background teks" value={background.padding} min={0} max={32} suffix=" px" onLive={(padding) => update("background", { padding }, true)} onCommit={onCommit} />
        </>}
      </div>
      <button type="button" onClick={() => onProps({ effects: DEFAULT_TEXT_EFFECTS })} className="btn-secondary !min-h-9 text-xs">Hapus outline, bayangan & background</button>
    </section>
  );
}

export function Inspector({ el, theme, pageH, onChange, onProps, onLiveProps, onCommit, onAction, onPlay, photoChoices, onUploadPhoto }: Props) {
  const photoInput = useRef<HTMLInputElement>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const anim = el.anim ?? DEFAULT_ANIM;
  const fx = el.fx ?? DEFAULT_FX;
  const setAnim = (patch: Partial<Anim>, live = false) => onChange({ anim: { ...anim, ...patch }, ...(live ? { __live: true } : {}) } as Partial<El>);
  const setFx = (patch: Partial<Fx>, live = false) => onChange({ fx: { ...fx, ...patch }, ...(live ? { __live: true } : {}) } as Partial<El>);
  const title = el.type === "text" ? "Teks" : el.type === "asset" ? ASSET_MAP.get(el.props.asset)?.name ?? "Elemen" : el.type === "image" ? "Foto" : el.type === "shape" ? "Bentuk" : WIDGET_INFO[el.props.widget].name;
  const align = (k: "l" | "c" | "r" | "t" | "m" | "b") => {
    const W = 390;
    if (k === "l") onChange({ x: 0 }); if (k === "c") onChange({ x: (W - el.w) / 2 }); if (k === "r") onChange({ x: W - el.w });
    if (k === "t") onChange({ y: 0 }); if (k === "m") onChange({ y: (pageH - el.h) / 2 }); if (k === "b") onChange({ y: pageH - el.h });
  };

  return (
    <div className="grid gap-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <div className="flex gap-1">
          <Btn title={el.locked ? "Buka kunci" : "Kunci posisi"} onClick={() => onChange({ locked: !el.locked })} active={el.locked}>{el.locked ? <Lock size={16} /> : <Unlock size={16} />}</Btn>
          <Btn title="Duplikat (Ctrl+D)" onClick={() => onAction("duplicate")}><Copy size={16} /></Btn>
          <Btn title="Hapus (Delete)" onClick={() => onAction("delete")}><Trash2 size={16} /></Btn>
        </div>
      </div>

      {el.type === "text" && (
        <div className="grid gap-3">
          <Row label="Isi teks">
            <textarea value={el.props.text} rows={3} onChange={(e) => onLiveProps({ text: e.target.value })} onBlur={onCommit} className="field min-h-20 py-2" />
          </Row>
          <CharacterNote value={el.props.text.replace(/\{[^}]+\}/g, "")} ideal={textIdeal(el)} />
          <p className="text-xs text-slate-500">Perkiraan dua baris dari lebar dan ukuran font saat ini. Variabel nama/alamat dihitung dari tab Data.</p>
          <div className="flex flex-wrap gap-1">
            {TEXT_TOKENS.map((t) => (
              <button key={t.token} type="button" onClick={() => onProps({ text: `${el.props.text}${el.props.text ? " " : ""}${t.token}` })} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-amber-100" title={`Sisipkan ${t.label}`}>+ {t.label}</button>
            ))}
          </div>
          <Row label="Font">
            <select value={el.props.font} onChange={(e) => onProps({ font: e.target.value })} className="field" style={{ fontFamily: `"${["display", "body", "script"].includes(el.props.font) ? theme[el.props.font as "display"] : el.props.font}"` }}>
              <optgroup label="Ikuti tema">
                <option value="display">Judul tema ({theme.display})</option>
                <option value="body">Isi tema ({theme.body})</option>
                <option value="script">Tulisan tangan tema ({theme.script})</option>
              </optgroup>
              {(["display", "script", "body"] as const).map((k) => (
                <optgroup key={k} label={k === "display" ? "Judul" : k === "script" ? "Tulisan tangan" : "Isi"}>
                  {FONTS.filter((f) => f.kind === k).map((f) => <option key={f.family} value={f.family}>{f.family}</option>)}
                </optgroup>
              ))}
            </select>
          </Row>
          <Slider label="Ukuran" value={el.props.size} min={8} max={140} onLive={(v) => onLiveProps({ size: v })} onCommit={onCommit} />
          <Color label="Warna teks" value={el.props.color} onChange={(v) => onProps({ color: v })} />
          <div className="flex flex-wrap items-center gap-1">
            <Btn title="Rata kiri" onClick={() => onProps({ align: "left" })} active={el.props.align === "left"}><AlignLeft size={16} /></Btn>
            <Btn title="Rata tengah" onClick={() => onProps({ align: "center" })} active={el.props.align === "center"}><AlignCenter size={16} /></Btn>
            <Btn title="Rata kanan" onClick={() => onProps({ align: "right" })} active={el.props.align === "right"}><AlignRight size={16} /></Btn>
            <Btn title="Miring" onClick={() => onProps({ italic: !el.props.italic })} active={el.props.italic}><Italic size={16} /></Btn>
            <Btn title="Huruf kapital" onClick={() => onProps({ upper: !el.props.upper })} active={el.props.upper}><span className="text-xs font-bold">AA</span></Btn>
            <select value={el.props.weight} onChange={(e) => onProps({ weight: Number(e.target.value) })} className="field !min-h-9 !w-auto !py-0 text-sm" aria-label="Ketebalan">
              {[300, 400, 500, 600, 700].map((w) => <option key={w} value={w}>{w === 400 ? "Normal" : w < 400 ? "Tipis" : w === 700 ? "Tebal" : `Tebal ${w}`}</option>)}
            </select>
          </div>
          <Slider label="Jarak baris" value={el.props.lineHeight} min={0.8} max={2.4} step={0.05} onLive={(v) => onLiveProps({ lineHeight: v })} onCommit={onCommit} />
          <Slider label="Jarak huruf" value={el.props.letterSpacing} min={-5} max={30} onLive={(v) => onLiveProps({ letterSpacing: v })} onCommit={onCommit} />
          <p className="text-xs text-slate-500">Klik dua kali teks di kanvas untuk mengetik langsung.</p>
          <TextEffectsControls el={el} onProps={onProps} onLiveProps={onLiveProps} onCommit={onCommit} />
        </div>
      )}

      {el.type === "asset" && (
        <div className="grid gap-3">
          <Color label="Warna utama" value={el.props.color} onChange={(v) => onProps({ color: v })} />
          <Color label="Warna pendamping" value={el.props.color2} onChange={(v) => onProps({ color2: v })} />
          <div className="flex flex-wrap gap-1.5">
            {[theme.accent, theme.ink, "#d99aa3", "#c9a24a", "#7d8f6a", "#ffffff", "#8a2b2b", "#2f5d8c"].map((c) => (
              <button key={c} type="button" title={`Warna utama ${c}`} onClick={() => onProps({ color: c })} className="h-7 w-7 rounded-full border border-slate-300" style={{ background: c }} />
            ))}
          </div>
          <button type="button" onClick={() => onProps({ flipX: !el.props.flipX })} className="btn-secondary !min-h-10 text-sm"><FlipHorizontal2 size={16} /> Balik cermin</button>
        </div>
      )}

      {el.type === "image" && (
        <div className="grid gap-3">
          <section className="grid gap-2 rounded-xl border border-amber-200 bg-amber-50/60 p-3">
            <p className="text-xs font-bold text-amber-900">Foto di dalam bingkai</p>
            <p className="text-xs text-amber-800">Pilih foto yang sudah ada atau impor foto baru.</p>
            {photoChoices.length > 0 && <div className="grid grid-cols-4 gap-1.5">{photoChoices.slice(0, 8).map((photo) => <button key={photo.src} type="button" title={photo.label} onClick={() => onProps({ src: photo.src })} className={`aspect-square overflow-hidden rounded-md border-2 ${el.props.src === photo.src ? "border-amber-500" : "border-transparent"}`}><img src={photo.src} alt={photo.label} className="h-full w-full object-cover" /></button>)}</div>}
            <button type="button" disabled={uploadingPhoto} onClick={() => photoInput.current?.click()} className="btn-secondary !min-h-9 text-xs">{uploadingPhoto ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />}{uploadingPhoto ? "Mengimpor..." : "Impor foto baru"}</button>
            <input ref={photoInput} type="file" accept="image/*" hidden onChange={async (e) => { const file = e.target.files?.[0]; e.target.value = ""; if (!file) return; setUploadingPhoto(true); await onUploadPhoto(file); setUploadingPhoto(false); }} />
          </section>
          <Row label="Bingkai">
            <select className="field !min-h-9 text-sm" value={el.props.frameStyle ?? "none"} onChange={(e) => { const f = PHOTO_FRAMES.find((x) => x.style === e.target.value); onProps(f ? { frameStyle: f.style, mask: f.mask } : { frameStyle: "none" }); }}>
              <option value="none">Tanpa bingkai</option>
              {PHOTO_FRAMES.map((f) => <option key={f.style} value={f.style}>{f.label}</option>)}
            </select>
          </Row>
          <Row label="Bentuk foto">
            <div className="grid grid-cols-4 gap-1.5">
              {MASKS.map(([m, label]) => (
                <button key={m} type="button" onClick={() => onProps({ mask: m })} aria-pressed={el.props.mask === m}
                  className={`rounded-lg border px-1 py-2 text-[11px] font-semibold ${el.props.mask === m ? "border-amber-500 bg-amber-50 text-amber-800" : "border-slate-200 text-slate-600"}`}>{label}</button>
              ))}
            </div>
          </Row>
          {el.props.mask === "rounded" && <Slider label="Kelengkungan sudut" value={el.props.radius} min={0} max={120} onLive={(v) => onLiveProps({ radius: v })} onCommit={onCommit} />}
          <Slider label="Perbesar foto" value={el.props.zoom} min={1} max={3} step={0.05} onLive={(v) => onLiveProps({ zoom: v })} onCommit={onCommit} suffix="x" />
          <Slider label="Geser fokus kiri-kanan" value={el.props.posX} min={0} max={100} onLive={(v) => onLiveProps({ posX: v })} onCommit={onCommit} suffix="%" />
          <Slider label="Geser fokus atas-bawah" value={el.props.posY} min={0} max={100} onLive={(v) => onLiveProps({ posY: v })} onCommit={onCommit} suffix="%" />
          <Slider label="Tebal bingkai" value={el.props.border} min={0} max={24} onLive={(v) => onLiveProps({ border: v })} onCommit={onCommit} />
          {el.props.border > 0 && <Color label="Warna bingkai" value={el.props.borderColor} onChange={(v) => onProps({ borderColor: v })} />}
        </div>
      )}

      {el.type === "shape" && (
        <div className="grid gap-3">
          {el.props.shape !== "line" && <Color label="Isi" value={el.props.fill.length > 7 && el.props.fill.endsWith("00") ? "#ffffff00" : el.props.fill} onChange={(v) => onProps({ fill: v })} />}
          {el.props.shape !== "line" && <button type="button" className="btn-secondary !min-h-9 text-xs" onClick={() => onProps({ fill: "#ffffff00" })}>Tanpa isi</button>}
          <Color label="Garis" value={el.props.stroke} onChange={(v) => onProps({ stroke: v })} />
          <Slider label="Tebal garis" value={el.props.strokeWidth} min={0} max={20} step={0.5} onLive={(v) => onLiveProps({ strokeWidth: v })} onCommit={onCommit} />
          {el.props.shape === "rect" && <Slider label="Kelengkungan sudut" value={el.props.radius} min={0} max={200} onLive={(v) => onLiveProps({ radius: v })} onCommit={onCommit} />}
        </div>
      )}

      {el.type === "widget" && (
        <div className="grid gap-3">
          <p className="text-xs text-slate-500">{WIDGET_INFO[el.props.widget].note}. Ubah isinya di tab Data acara.</p>
          <Color label="Warna teks" value={el.props.color} onChange={(v) => onProps({ color: v })} />
          <Color label="Warna aksen" value={el.props.accent} onChange={(v) => onProps({ accent: v })} />
          <Color label="Warna kartu" value={el.props.surface} onChange={(v) => onProps({ surface: v })} />
          <Slider label="Transparansi kartu" value={parseInt(el.props.surface.slice(7, 9) || "ff", 16)} min={0} max={255}
            onLive={(v) => onLiveProps({ surface: el.props.surface.slice(0, 7) + Math.round(v).toString(16).padStart(2, "0") })} onCommit={onCommit} />
        </div>
      )}

      {/* Gerak */}
      <div className="grid gap-3 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Animasi</p>
          <button type="button" onClick={onPlay} className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-200"><Play size={12} /> Putar</button>
        </div>
        <Row label="Saat muncul">
          <select value={anim.in} onChange={(e) => { setAnim({ in: e.target.value as Anim["in"] }); setTimeout(onPlay, 30); }} className="field">
            {ANIM_IN.filter((k) => k !== "letters" || el.type === "text").map((k) => <option key={k} value={k}>{ANIM_IN_LABEL[k]}</option>)}
          </select>
        </Row>
        {anim.in !== "none" && (
          <div className="grid grid-cols-2 gap-3">
            <Slider label="Durasi" value={anim.dur} min={0.2} max={3} step={0.1} onLive={(v) => setAnim({ dur: v }, true)} onCommit={onCommit} suffix="s" />
            <Slider label="Jeda" value={anim.delay} min={0} max={4} step={0.1} onLive={(v) => setAnim({ delay: v }, true)} onCommit={onCommit} suffix="s" />
          </div>
        )}
        <Row label="Efek berulang">
          <select value={anim.loop} onChange={(e) => setAnim({ loop: e.target.value as Anim["loop"] })} className="field">
            {ANIM_LOOP.map((k) => <option key={k} value={k}>{ANIM_LOOP_LABEL[k]}</option>)}
          </select>
        </Row>
        {anim.loop !== "none" && <Slider label="Kecepatan" value={anim.speed} min={0.25} max={3} step={0.05} onLive={(v) => setAnim({ speed: v }, true)} onCommit={onCommit} suffix="x" />}
        <Row label="Saat digulir">
          <select value={anim.scroll} onChange={(e) => setAnim({ scroll: e.target.value as Anim["scroll"] })} className="field">
            {ANIM_SCROLL.map((k) => <option key={k} value={k}>{ANIM_SCROLL_LABEL[k]}</option>)}
          </select>
        </Row>
        {anim.scroll !== "none" && <Slider label="Kekuatan" value={anim.amount} min={5} max={150} onLive={(v) => setAnim({ amount: v }, true)} onCommit={onCommit} />}
        {anim.scroll !== "none" && <p className="text-xs text-slate-500">Efek gulir terlihat di Pratinjau / undangan tayang.</p>}
      </div>

      {/* Efek tampilan */}
      <div className="grid gap-3 border-t border-slate-100 pt-4">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500"><Sparkles size={13} /> Efek</p>
        {el.type === "text" && (
          <label className="flex items-center justify-between text-sm text-slate-700">Teks emas berkilau
            <input type="checkbox" checked={fx.gold} onChange={(e) => setFx({ gold: e.target.checked })} className="h-5 w-5 accent-amber-600" />
          </label>
        )}
        {el.type !== "text" && <>
          <Slider label="Bayangan" value={fx.shadow} min={0} max={30} onLive={(v) => setFx({ shadow: v }, true)} onCommit={onCommit} />
          {fx.shadow > 0 && <Color label="Warna bayangan" value={fx.shadowColor} onChange={(v) => setFx({ shadowColor: v.slice(0, 7) + "66" })} />}
        </>}
        <Slider label={el.type === "text" ? "Kabur teks" : "Kabur"} value={fx.blur} min={0} max={12} step={0.5} onLive={(v) => setFx({ blur: v }, true)} onCommit={onCommit} />
        <Row label="Mode campur">
          <select value={fx.blend} onChange={(e) => setFx({ blend: e.target.value as Fx["blend"] })} className="field">
            {BLENDS.map((b) => <option key={b} value={b}>{BLEND_LABEL[b]}</option>)}
          </select>
        </Row>
      </div>

      <div className="grid gap-3 border-t border-slate-100 pt-4">
        <Slider label="Transparansi" value={el.opacity} min={0.05} max={1} step={0.05} onLive={(v) => onChange({ opacity: v })} onCommit={onCommit} />
        <Slider label="Putar" value={el.rot} min={-180} max={180} onLive={(v) => onChange({ rot: v })} onCommit={onCommit} suffix="°" />
        <div>
          <p className="mb-1.5 text-xs font-semibold text-slate-500">Ratakan ke halaman</p>
          <div className="flex flex-wrap gap-1">
            <Btn title="Kiri" onClick={() => align("l")}><AlignStartVertical size={16} /></Btn>
            <Btn title="Tengah horizontal" onClick={() => align("c")}><AlignCenterVertical size={16} /></Btn>
            <Btn title="Kanan" onClick={() => align("r")}><AlignEndVertical size={16} /></Btn>
            <Btn title="Atas" onClick={() => align("t")}><AlignStartHorizontal size={16} /></Btn>
            <Btn title="Tengah vertikal" onClick={() => align("m")}><AlignCenterHorizontal size={16} /></Btn>
            <Btn title="Bawah" onClick={() => align("b")}><AlignEndHorizontal size={16} /></Btn>
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-xs font-semibold text-slate-500">Lapisan</p>
          <div className="flex flex-wrap gap-1">
            <Btn title="Paling depan" onClick={() => onAction("front")}><ArrowUpToLine size={16} /></Btn>
            <Btn title="Maju satu" onClick={() => onAction("up")}><ChevronUp size={16} /></Btn>
            <Btn title="Mundur satu" onClick={() => onAction("down")}><ChevronDown size={16} /></Btn>
            <Btn title="Paling belakang" onClick={() => onAction("back")}><ArrowDownToLine size={16} /></Btn>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2 text-xs">
          {(["x", "y", "w", "h"] as const).map((k) => (
            <label key={k} className="grid gap-1 font-semibold text-slate-500">{k === "x" ? "X" : k === "y" ? "Y" : k === "w" ? "Lebar" : "Tinggi"}
              <input type="number" value={Math.round(el[k])} disabled={k === "h" && autoHeight(el)} onChange={(e) => onChange({ [k]: Number(e.target.value) })} className="field !min-h-9 !px-2 !py-1 text-sm" />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
