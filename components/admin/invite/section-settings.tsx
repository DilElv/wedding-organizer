"use client";

import { useState } from "react";
import type { Field as FieldDef } from "@/lib/cms";
import { SECTION_DEFS } from "@/components/invitation/registry";
import type { SectionData, SectionStyle } from "@/components/invitation/design";
import { ColorInput, Field, ImageInput, Segmented, TextInput, Toggle } from "./controls";

type Props = { section: SectionData; eventId: string; onChange: (next: SectionData) => void };

function FieldControl({ def, value, onChange, eventId }: { def: FieldDef; value: SectionData["content"][string]; onChange: (value: string | boolean | null) => void; eventId: string }) {
  if (def.type === "bool") return <Toggle checked={Boolean(value)} onChange={onChange} label={def.label} />;
  if (def.type === "image") return <Field label={def.label} hint={def.hint}><ImageInput value={typeof value === "string" ? value : null} onChange={onChange} eventId={eventId} label={def.label} /></Field>;
  const text = value == null ? "" : String(value);
  const multi = def.type === "textarea" || def.type === "lines";
  return <Field label={def.label} hint={def.hint}><TextInput value={text} onChange={onChange} placeholder={def.placeholder} max={def.max} multiline={multi} rows={def.type === "lines" ? 4 : 3} /></Field>;
}

export function SectionSettings({ section, eventId, onChange }: Props) {
  const def = SECTION_DEFS[section.type];
  const [tab, setTab] = useState<"isi" | "tampilan">("isi");
  const style = section.style;
  const setStyle = (patch: Partial<SectionStyle>) => onChange({ ...section, style: { ...style, ...patch } });
  const setContent = (key: string, value: string | boolean | null) => onChange({ ...section, content: { ...section.content, [key]: value } });

  return (
    <div className="grid gap-5 border-t bg-pearl/60 p-4">
      <Segmented label="Pengaturan bagian" value={tab} onChange={setTab} options={[{ value: "isi", label: "Isi" }, { value: "tampilan", label: "Tampilan" }]} />

      {tab === "isi" ? (
        <div className="grid gap-4">
          {def.fields.length === 0 && <p className="text-sm text-slate-500">Bagian ini tidak punya teks yang bisa diubah. Datanya diambil dari Data acara.</p>}
          {def.fields.map((field) => <FieldControl key={field.key} def={field} value={section.content[field.key]} onChange={(value) => setContent(field.key, value)} eventId={eventId} />)}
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
          {(style.bg === "color" || style.bg === "image") && (
            <Field label="Warna teks" hint="Otomatis memilih terang atau gelap sesuai latar.">
              <Segmented label="Warna teks" value={style.tone} onChange={(tone) => setStyle({ tone })} options={[{ value: "auto", label: "Otomatis" }, { value: "light", label: "Terang" }, { value: "dark", label: "Gelap" }]} />
            </Field>
          )}
          <Field label="Jarak atas dan bawah"><Segmented label="Jarak" value={style.pad} onChange={(pad) => setStyle({ pad })} options={[{ value: "sm", label: "Rapat" }, { value: "md", label: "Sedang" }, { value: "lg", label: "Lega" }]} /></Field>
          <Field label="Rata teks"><Segmented label="Rata teks" value={style.align} onChange={(align) => setStyle({ align })} options={[{ value: "center", label: "Tengah" }, { value: "left", label: "Kiri" }]} /></Field>
          <Field label="Lebar isi"><Segmented label="Lebar isi" value={style.width} onChange={(width) => setStyle({ width })} options={[{ value: "narrow", label: "Sempit" }, { value: "normal", label: "Normal" }, { value: "wide", label: "Lebar" }]} /></Field>
          <Field label="Animasi saat muncul"><Segmented label="Animasi" value={style.motion} onChange={(motion) => setStyle({ motion })} options={[{ value: "inherit", label: "Ikuti tema" }, { value: "fade", label: "Pudar" }, { value: "slide", label: "Naik" }, { value: "zoom", label: "Zoom" }, { value: "none", label: "Tanpa" }]} /></Field>
        </div>
      )}
    </div>
  );
}
