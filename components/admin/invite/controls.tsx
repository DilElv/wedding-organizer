"use client";

import { useId, useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { uploadInviteImage } from "@/app/(dashboard)/events/builder-actions";
import { FONTS, HEX, fontKinds, type FontOption } from "@/components/invitation/design";
import { CharacterNote } from "./character-note";

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </div>
  );
}

export function TextInput({ value, onChange, placeholder, max, ideal, label, multiline = false, rows = 3 }: { value: string; onChange: (value: string) => void; placeholder?: string; max?: number; ideal?: number; label?: string; multiline?: boolean; rows?: number }) {
  const cls = "field";
  const note = useId();
  const budget = ideal ?? Math.min(max ?? 160, multiline ? 200 : 60);
  const a11y = { "aria-label": label ?? placeholder, "aria-describedby": note };
  return <>{multiline
    ? <textarea {...a11y} className={`${cls} min-h-24`} rows={rows} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    : <input {...a11y} className={cls} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />}
    <CharacterNote id={note} value={value} ideal={budget} /></>;
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (value: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1 rounded-xl border bg-pearl-2/50 p-1">
      {options.map((option) => (
        <button key={option.value} type="button" role="radio" aria-checked={value === option.value} onClick={() => onChange(option.value)}
          className={`min-h-10 flex-1 rounded-lg px-3 text-sm font-semibold transition-colors ${value === option.value ? "bg-ink text-pearl shadow-sm" : "text-slate-600 hover:bg-white"}`}>{option.label}</button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex min-h-11 w-full items-center justify-between gap-4 rounded-xl border bg-white px-4 text-left text-sm font-medium">
      {label}
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-gold" : "bg-slate-300"}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} /></span>
    </button>
  );
}

export function ColorInput({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  const [draft, setDraft] = useState(value);
  const id = useId();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="relative grid h-11 w-11 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-xl border" style={{ background: value }}>
        <span className="sr-only">Pilih warna {label}</span>
        <input id={id} type="color" value={HEX.test(value) ? value : "#000000"} onChange={(e) => { setDraft(e.target.value); onChange(e.target.value); }} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
      </label>
      <input className="field !w-28 font-mono text-sm uppercase" value={draft} maxLength={7} aria-label={`Kode warna ${label}`}
        onChange={(e) => { const next = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`; setDraft(next); if (HEX.test(next)) onChange(next); }}
        onBlur={() => setDraft(value)} />
    </div>
  );
}

export function ImageInput({ value, onChange, eventId, label }: { value: string | null; onChange: (url: string | null) => void; eventId: string; label: string }) {
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const upload = async (file: File) => {
    setBusy(true);
    const form = new FormData();
    form.set("file", file);
    const result = await uploadInviteImage(eventId, form);
    setBusy(false);
    if (result.ok && result.url) onChange(result.url); else toast.error(result.message || "Unggah gagal.");
  };
  return (
    <div className="flex items-center gap-3 rounded-xl border border-dashed bg-slate-50 p-3">
      <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg border bg-white text-slate-300">
        {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <ImagePlus size={22} />}
      </div>
      <div className="flex min-w-0 flex-1 flex-wrap gap-2">
        <button type="button" onClick={() => input.current?.click()} disabled={busy} className="btn-secondary !min-h-10 !px-4 text-sm">{busy ? <><Loader2 size={15} className="animate-spin" /> Mengunggah</> : value ? "Ganti foto" : `Pilih ${label.toLowerCase()}`}</button>
        {value && <button type="button" onClick={() => onChange(null)} className="inline-flex min-h-10 items-center gap-1.5 px-2 text-sm font-semibold text-rose-600"><Trash2 size={15} /> Hapus</button>}
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { const file = e.target.files?.[0]; if (file) void upload(file); e.target.value = ""; }} />
      </div>
    </div>
  );
}

export function FontSelect({ kind, value, onChange, label }: { kind: FontOption["kind"]; value: string; onChange: (family: string) => void; label: string }) {
  const options = fontKinds(kind);
  const list = options.some((o) => o.family === value) ? options : [...options, ...FONTS.filter((f) => f.family === value)];
  return (
    <Field label={label}>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value)}>{list.map((f) => <option key={f.family} value={f.family}>{f.family} ({f.note})</option>)}</select>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${value.replace(/ /g, "+")}&display=swap`} />
      <p className="rounded-xl border bg-white px-4 py-3 text-2xl leading-tight" style={{ fontFamily: `"${value}", serif` }}>Anisa & Rizky 09.11.2026</p>
    </Field>
  );
}
