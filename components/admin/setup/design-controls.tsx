"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, Music2, RotateCcw, Trash2 } from "lucide-react";
import { FONTS, PALETTE_LABELS, fontKinds, type Design, type Palette } from "@/components/invitation/design";
import { AUTO_FLEX_KEYS, autoFlexOptions } from "@/components/invitation/auto-flex/catalog";
import { AUTO_FLEX_THEMES } from "@/components/invitation/auto-flex/themes";

export type MusicState = { file: File | null; previewUrl: string | null; savedUrl: string | null; title: string; clear: boolean };

const MAIN_COLORS: (keyof Palette)[] = ["bg", "surface", "ink", "muted", "accent", "btn", "onBtn"];
const HEX = /^#[0-9a-f]{6}$/i;

function Group({ title, hint, open = false, children }: { title: string; hint: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group rounded-2xl border bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 [&::-webkit-details-marker]:hidden">
        <span><span className="block font-semibold text-ink">{title}</span><span className="block text-xs text-slate-500">{hint}</span></span>
        <ChevronDown size={18} className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="grid gap-4 border-t px-4 py-4">{children}</div>
    </details>
  );
}

function ColorField({ label, note, value, onChange }: { label: string; note: string; value: string; onChange: (value: string) => void }) {
  const [text, setText] = useState(value);
  const [shown, setShown] = useState(value);
  if (shown !== value) { setShown(value); setText(value); }
  return (
    <div className="flex items-center gap-3">
      <input type="color" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border bg-white p-1" />
      <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-700">{label}</span><span className="block truncate text-xs text-slate-500">{note}</span></span>
      <input aria-label={`Kode warna ${label}`} value={text} maxLength={7} onChange={(e) => { setText(e.target.value); if (HEX.test(e.target.value)) onChange(e.target.value.toLowerCase()); }} className="field !min-h-9 w-24 shrink-0 !px-2 !py-1 font-mono text-xs uppercase" />
    </div>
  );
}

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (value: T) => void }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-medium text-slate-700">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([option, text]) => (
          <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)}
            className={`min-h-9 rounded-lg border px-3 text-sm font-medium ${value === option ? "border-ink bg-ink text-pearl" : "bg-white text-slate-700 hover:bg-pearl-2"}`}>{text}</button>
        ))}
      </div>
    </fieldset>
  );
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <span><span className="block text-sm font-medium text-slate-700">{label}</span><span className="block text-xs text-slate-500">{hint}</span></span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 shrink-0 accent-[#b08d4a]" />
    </label>
  );
}

function Range({ label, value, min, max, step, unit, onChange }: { label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (value: number) => void }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium text-slate-700">
      <span className="flex justify-between">{label}<span className="font-mono text-xs text-slate-500">{value.toFixed(1)}{unit}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="accent-[#b08d4a]" />
    </label>
  );
}

/** Kustomisasi yang penting saja: warna, font, musik, tampilan, animasi. Bukan editor bebas seperti kanvas. */
export function DesignControls({ template, design, onDesign, music, onMusic }: {
  template: keyof typeof AUTO_FLEX_THEMES; design: Design; onDesign: (design: Design) => void; music: MusicState; onMusic: (music: MusicState) => void;
}) {
  const base = AUTO_FLEX_THEMES[template].design;
  const options = autoFlexOptions(design.autoFlex);
  const set = (patch: Partial<Design>) => onDesign({ ...design, ...patch });
  const setColor = (key: keyof Palette, value: string) => set({ palette: { ...design.palette, [key]: value } });
  const [musicError, setMusicError] = useState("");
  const [showAllColors, setShowAllColors] = useState(false);
  const colors = showAllColors ? PALETTE_LABELS : PALETTE_LABELS.filter(([key]) => MAIN_COLORS.includes(key));
  const hasMusic = Boolean(music.previewUrl || (music.savedUrl && !music.clear));
  const fontNote = (family: string) => FONTS.find((font) => font.family === family)?.note ?? "";

  return (
    <div className="grid gap-3">
      <Group title="Warna" hint="Palet siap pakai atau atur satu per satu" open>
        <div className="grid gap-2">
          <span className="text-sm font-medium text-slate-700">Palet siap pakai</span>
          <div className="grid grid-cols-4 gap-2">
            {AUTO_FLEX_KEYS.map((key) => {
              const palette = AUTO_FLEX_THEMES[key].design.palette;
              const active = MAIN_COLORS.every((name) => palette[name] === design.palette[name]);
              return (
                <button key={key} type="button" aria-pressed={active} title={AUTO_FLEX_THEMES[key].label} onClick={() => set({ palette: { ...palette } })}
                  className={`grid gap-1 rounded-xl border p-1.5 text-[11px] font-medium ${active ? "border-ink ring-1 ring-ink" : "hover:bg-pearl-2"}`}>
                  <span className="flex h-7 overflow-hidden rounded-md">{[palette.bg, palette.accent, palette.ink, palette.btn].map((color, i) => <span key={i} className="flex-1" style={{ background: color }} />)}</span>
                  <span className="truncate text-slate-600">{AUTO_FLEX_THEMES[key].label}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid gap-3">
          {colors.map(([key, label, note]) => <ColorField key={key} label={label} note={note} value={design.palette[key]} onChange={(value) => setColor(key, value)} />)}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="text-sm font-semibold text-gold-deep underline-offset-2 hover:underline" onClick={() => setShowAllColors(!showAllColors)}>{showAllColors ? "Tampilkan warna utama saja" : "Tampilkan semua warna"}</button>
          <button type="button" className="ml-auto inline-flex items-center gap-1 text-sm text-slate-600 hover:text-ink" onClick={() => set({ palette: { ...base.palette } })}><RotateCcw size={14} aria-hidden /> Warna bawaan</button>
        </div>
        {template === "BLUSH_BLOSSOM" && <p className="rounded-lg bg-amber-50 p-2.5 text-xs leading-5 text-amber-900">Blush Blossom memakai ilustrasi watercolor, jadi warna latar dan bunga tetap bawaan. Font dan aksen tetap bisa diubah.</p>}
      </Group>

      <Group title="Font" hint="Judul, isi, dan tulisan tangan">
        {([["display", "Font judul"], ["body", "Font isi"], ["script", "Font tulisan tangan"]] as const).map(([kind, label]) => (
          <label key={kind} className="grid gap-1.5 text-sm font-medium text-slate-700">
            {label}
            <select className="field" value={design.fonts[kind]} onChange={(e) => set({ fonts: { ...design.fonts, [kind]: e.target.value } })}>
              {fontKinds(kind).map((font) => <option key={font.family} value={font.family}>{font.family} · {font.note}</option>)}
            </select>
            <span className="truncate text-lg text-ink" style={{ fontFamily: `"${design.fonts[kind]}", serif` }}>{kind === "script" ? "Daffa & Luffia" : "The Wedding of Daffa & Luffia"}</span>
            <span className="text-xs font-normal text-slate-500">{fontNote(design.fonts[kind])}</span>
          </label>
        ))}
        <button type="button" className="inline-flex items-center gap-1 justify-self-start text-sm text-slate-600 hover:text-ink" onClick={() => set({ fonts: { ...base.fonts } })}><RotateCcw size={14} aria-hidden /> Font bawaan</button>
      </Group>

      <Group title="Musik latar" hint="Unggah lagu MP3 untuk diputar saat undangan dibuka">
        <label className="grid gap-2 rounded-xl border border-dashed bg-slate-50 p-3 text-sm font-medium text-slate-700">
          <span className="flex items-center gap-2"><Music2 size={16} aria-hidden />{hasMusic ? "Ganti lagu" : "Pilih lagu"}</span>
          <input type="file" accept="audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/aac" onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            if (file && file.size > 15 * 1024 * 1024) { setMusicError("Ukuran lagu maksimal 15 MB."); e.target.value = ""; return; }
            setMusicError("");
            if (music.previewUrl) URL.revokeObjectURL(music.previewUrl);
            onMusic({ ...music, file, previewUrl: file ? URL.createObjectURL(file) : null, clear: false, title: music.title || (file ? file.name.replace(/\.[^.]+$/, "").slice(0, 120) : "") });
          }} />
          <span className="text-xs font-normal text-slate-500">MP3, M4A, OGG, WAV, atau AAC. Maksimal 15 MB.</span>
        </label>
        {musicError && <p role="alert" className="text-sm text-rose-700">{musicError}</p>}
        {hasMusic && <audio controls preload="none" src={music.previewUrl ?? music.savedUrl ?? undefined} className="w-full" />}
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">Judul lagu<input className="field" maxLength={120} value={music.title} placeholder="Contoh: A Thousand Years" onChange={(e) => onMusic({ ...music, title: e.target.value })} /></label>
        {hasMusic && <button type="button" className="inline-flex items-center gap-1 justify-self-start text-sm text-rose-700" onClick={() => { if (music.previewUrl) URL.revokeObjectURL(music.previewUrl); onMusic({ ...music, file: null, previewUrl: null, clear: true }); }}><Trash2 size={14} aria-hidden /> Hapus lagu</button>}
      </Group>

      <Group title="Tampilan" hint="Foto, bentuk tombol, sudut kartu, dan gaya label">
        <Choice label="Mode foto" value={options.photoMode} options={[["with", "Dengan foto"], ["without", "Tanpa foto (ilustrasi)"]] as const} onChange={(photoMode) => set({ autoFlex: { ...options, photoMode } })} />
        <Choice label="Bentuk tombol" value={design.button} options={[["pill", "Bulat"], ["soft", "Lembut"], ["square", "Kotak"]] as const} onChange={(button) => set({ button })} />
        <Choice label="Sudut kartu" value={design.radius} options={[["round", "Bulat"], ["soft", "Lembut"], ["none", "Tajam"]] as const} onChange={(radius) => set({ radius })} />
        <Choice label="Gaya label" value={design.labels} options={[["caps", "HURUF KAPITAL"], ["plain", "Biasa"]] as const} onChange={(labels) => set({ labels })} />
      </Group>

      <Group title="Animasi" hint="Gerak, pembuka, dan efek partikel">
        <Toggle label="Animasi saat menggulir" hint="Bagian muncul perlahan saat tamu menggulir" checked={design.motion !== "none"} onChange={(on) => set({ motion: on ? "fade" : "none" })} />
        <Toggle label="Partikel" hint="Kelopak atau cahaya melayang" checked={design.effects.particles} onChange={(particles) => set({ effects: { ...design.effects, particles } })} />
        <Toggle label="Efek kedalaman (parallax)" hint="Ilustrasi bergerak halus mengikuti gulir" checked={design.effects.parallax} onChange={(parallax) => set({ effects: { ...design.effects, parallax } })} />
        <Choice label="Intensitas gerak" value={design.motionIntensity} options={[["subtle", "Halus"], ["normal", "Normal"], ["dynamic", "Dinamis"]] as const} onChange={(motionIntensity) => set({ motionIntensity })} />
        <Range label="Kecepatan animasi" value={design.motionSpeed || 1} min={0.7} max={1.6} step={0.1} unit="×" onChange={(motionSpeed) => set({ motionSpeed })} />
        <Range label="Durasi pembuka" value={design.openingDuration ?? 1.4} min={0.6} max={3} step={0.1} unit=" dtk" onChange={(openingDuration) => set({ openingDuration })} />
      </Group>
    </div>
  );
}
