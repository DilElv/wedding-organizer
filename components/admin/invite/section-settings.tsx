"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Palette, RotateCcw } from "lucide-react";
import type { Field as FieldDef } from "@/lib/cms";
import { SECTION_DEFS } from "@/components/invitation/registry";
import type { SectionData, SectionStyle } from "@/components/invitation/design";
import { ColorInput, Field, ImageInput, Segmented, TextInput, Toggle } from "./controls";

type ColorKeys = "ink" | "accent" | "card" | "btn";
export type FocusRequest = { key: string | null; n: number };
type Props = { section: SectionData; eventId: string; onChange: (next: SectionData) => void; focus?: FocusRequest; onApplyColors: (patch: Pick<SectionStyle, ColorKeys>) => void };

const TEXTLIKE = new Set(["text", "textarea", "lines", "url"]);

function FieldControl({ def, section, onChange, eventId }: { def: FieldDef; section: SectionData; onChange: (patch: Record<string, string | boolean | null>) => void; eventId: string }) {
  const value = section.content[def.key];
  const hidden = section.content[`hide_${def.key}`] === true;
  if (def.type === "bool") return <Toggle checked={Boolean(value)} onChange={(v) => onChange({ [def.key]: v })} label={def.label} />;
  const canHide = TEXTLIKE.has(def.type) || def.type === "image";
  const toggle = canHide && (
    <button type="button" onClick={() => onChange({ [`hide_${def.key}`]: !hidden })} aria-pressed={hidden} title={hidden ? "Tampilkan lagi di undangan" : "Sembunyikan dari undangan"}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold ${hidden ? "bg-rose-50 text-rose-700" : "text-slate-500 hover:bg-white hover:text-ink"}`}>
      {hidden ? <><EyeOff size={14} aria-hidden /> Disembunyikan</> : <><Eye size={14} aria-hidden /> Tampil</>}
    </button>
  );
  const label = (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm font-medium text-slate-700">{def.label}</span>
      {toggle}
    </div>
  );
  return (
    <div data-field={def.key} className={`grid gap-1.5 rounded-xl p-1 transition-colors ${hidden ? "opacity-60" : ""}`}>
      {label}
      {def.type === "image" ? (
        <ImageInput value={typeof value === "string" ? value : null} onChange={(url) => onChange({ [def.key]: url })} eventId={eventId} label={def.label} />
      ) : def.type === "select" ? (
        <select value={value == null ? "" : String(value)} onChange={(event) => onChange({ [def.key]: event.target.value })} className="field">
          {(def.options ?? []).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : (
        <TextInput value={value == null ? "" : String(value)} onChange={(v) => onChange({ [def.key]: v })} placeholder={def.placeholder} max={def.max} multiline={def.type === "textarea" || def.type === "lines"} rows={def.type === "lines" ? 4 : 3} />
      )}
      {def.hint && <span className="text-xs text-slate-500">{def.hint}</span>}
    </div>
  );
}

function OptionalColor({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="grid gap-1.5">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {value ? (
        <div className="flex flex-wrap items-center gap-2">
          <ColorInput label={label} value={value} onChange={onChange} />
          <button type="button" onClick={() => onChange("")} className="inline-flex min-h-10 items-center gap-1.5 px-2 text-sm font-semibold text-slate-600"><RotateCcw size={14} /> Ikuti tema</button>
        </div>
      ) : (
        <button type="button" onClick={() => onChange("#c8a25a")} className="flex min-h-11 items-center justify-between rounded-xl border bg-white px-4 text-left text-sm"><span className="text-slate-500">Mengikuti tema</span><span className="font-semibold text-gold-deep">Atur warna</span></button>
      )}
    </div>
  );
}

export function SectionSettings({ section, eventId, onChange, focus, onApplyColors }: Props) {
  const def = SECTION_DEFS[section.type];
  const [tab, setTab] = useState<"isi" | "tampilan">("isi");
  const wrap = useRef<HTMLDivElement>(null);
  const style = section.style;
  const setStyle = (patch: Partial<SectionStyle>) => onChange({ ...section, style: { ...style, ...patch } });
  const setContent = (patch: Record<string, string | boolean | null>) => onChange({ ...section, content: { ...section.content, ...patch } });
  const hasManual = Boolean(style.ink || style.accent || style.card || style.btn);

  // Teks yang diklik di pratinjau langsung difokuskan di sini.
  useEffect(() => {
    if (!focus) return;
    setTab("isi");
    const id = window.setTimeout(() => {
      const holder = focus.key ? wrap.current?.querySelector<HTMLElement>(`[data-field="${focus.key}"]`) : null;
      const target = holder ?? wrap.current;
      target?.scrollIntoView({ block: "center", behavior: "smooth" });
      if (holder) {
        holder.classList.add("bg-gold/20");
        window.setTimeout(() => holder.classList.remove("bg-gold/20"), 1600);
        holder.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
      }
    }, 80);
    return () => window.clearTimeout(id);
  }, [focus]);

  return (
    <div ref={wrap} className="grid gap-5 border-t bg-pearl/60 p-4">
      <Segmented label="Pengaturan bagian" value={tab} onChange={setTab} options={[{ value: "isi", label: "Isi" }, { value: "tampilan", label: "Tampilan" }]} />

      {tab === "isi" ? (
        <div className="grid gap-3">
          <p className="text-xs text-slate-500">Tip: klik teks apa pun di pratinjau untuk langsung mengubahnya di sini. Ikon mata menyembunyikan teks dari undangan.</p>
          {def.fields.length === 0 && <p className="text-sm text-slate-500">Bagian ini tidak punya teks yang bisa diubah. Datanya diambil dari Data acara.</p>}
          {def.fields.map((field) => <FieldControl key={field.key} def={field} section={section} onChange={setContent} eventId={eventId} />)}
        </div>
      ) : (
        <div className="grid gap-5">
          {def.variants.length > 1 && (
            <Field label="Gaya tata letak">
              <div className="grid gap-2 sm:grid-cols-2">
                {def.variants.map((variant) => (
                  <button key={variant.value} type="button" aria-pressed={section.variant === variant.value} onClick={() => onChange({ ...section, variant: variant.value })}
                    className={`rounded-xl border p-3 text-left transition-colors ${section.variant === variant.value ? "border-gold bg-gold/15" : "bg-white hover:border-gold/60"}`}>
                    <span className="block text-sm font-semibold">{variant.label}</span><span className="block text-xs text-slate-500">{variant.hint}</span>
                  </button>
                ))}
              </div>
            </Field>
          )}
          <Field label="Latar bagian">
            <div className="grid gap-2">
              <Segmented label="Jenis latar" value={style.bg} onChange={(bg) => setStyle({ bg })} options={[{ value: "page", label: "Halaman" }, { value: "surface", label: "Kartu" }, { value: "deep", label: "Gelap" }, { value: "accent", label: "Aksen" }, { value: "color", label: "Warna" }, { value: "image", label: "Foto" }]} />
              {style.bg === "color" && <ColorInput label="latar bagian" value={style.color} onChange={(color) => setStyle({ color })} />}
              {style.bg === "image" && (
                <>
                  <ImageInput value={style.image} onChange={(image) => setStyle({ image })} eventId={eventId} label="Foto latar" />
                  <label className="grid gap-1.5 text-sm font-medium">Kegelapan lapisan foto ({style.overlay}%)
                    <input type="range" min={0} max={90} step={5} value={style.overlay} onChange={(e) => setStyle({ overlay: Number(e.target.value) })} className="accent-gold" />
                  </label>
                </>
              )}
            </div>
          </Field>

          <details className="group rounded-2xl border bg-white" open={hasManual}>
            <summary className="flex min-h-12 cursor-pointer items-center gap-2 px-4 text-sm font-semibold"><Palette size={16} className="text-gold-deep" aria-hidden /> Warna manual bagian ini{hasManual && <span className="rounded-full bg-gold/25 px-2 py-0.5 text-xs text-gold-deep">aktif</span>}</summary>
            <div className="grid gap-4 border-t p-4">
              <p className="text-xs text-slate-500">Timpa warna tema khusus untuk bagian ini. Warna latar diatur lewat pilihan Latar bagian di atas.</p>
              <OptionalColor label="Warna teks" value={style.ink} onChange={(ink) => setStyle({ ink })} />
              <OptionalColor label="Warna aksen (garis, ikon, hiasan)" value={style.accent} onChange={(accent) => setStyle({ accent })} />
              <OptionalColor label="Warna kartu" value={style.card} onChange={(card) => setStyle({ card })} />
              <OptionalColor label="Warna tombol" value={style.btn} onChange={(btn) => setStyle({ btn })} />
              <div className="flex flex-wrap gap-2 border-t pt-4">
                <button type="button" onClick={() => setStyle({ ink: "", accent: "", card: "", btn: "" })} disabled={!hasManual} className="btn-secondary !min-h-10 text-sm disabled:opacity-40"><RotateCcw size={15} /> Kembalikan ke tema</button>
                <button type="button" onClick={() => onApplyColors({ ink: style.ink, accent: style.accent, card: style.card, btn: style.btn })} className="btn-secondary !min-h-10 text-sm">Terapkan warna ini ke semua bagian</button>
              </div>
            </div>
          </details>

          {(style.bg === "color" || style.bg === "image") && (
            <Field label="Warna teks otomatis" hint="Dipakai bila Warna teks manual tidak diatur.">
              <Segmented label="Warna teks" value={style.tone} onChange={(tone) => setStyle({ tone })} options={[{ value: "auto", label: "Otomatis" }, { value: "light", label: "Terang" }, { value: "dark", label: "Gelap" }]} />
            </Field>
          )}
          <Toggle checked={style.decor} onChange={(decor) => setStyle({ decor })} label="Hiasan bergambar di bagian ini" />
          <Field label="Jarak atas dan bawah"><Segmented label="Jarak" value={style.pad} onChange={(pad) => setStyle({ pad })} options={[{ value: "sm", label: "Rapat" }, { value: "md", label: "Sedang" }, { value: "lg", label: "Lega" }]} /></Field>
          <Field label="Rata teks"><Segmented label="Rata teks" value={style.align} onChange={(align) => setStyle({ align })} options={[{ value: "center", label: "Tengah" }, { value: "left", label: "Kiri" }]} /></Field>
          <Field label="Lebar isi"><Segmented label="Lebar isi" value={style.width} onChange={(width) => setStyle({ width })} options={[{ value: "narrow", label: "Sempit" }, { value: "normal", label: "Normal" }, { value: "wide", label: "Lebar" }]} /></Field>
          <Field label="Animasi saat muncul"><Segmented label="Animasi" value={style.motion} onChange={(motion) => setStyle({ motion })} options={[{ value: "inherit", label: "Ikuti tema" }, { value: "fade", label: "Pudar" }, { value: "slide", label: "Naik" }, { value: "zoom", label: "Zoom" }, { value: "none", label: "Tanpa" }]} /></Field>
        </div>
      )}
    </div>
  );
}
