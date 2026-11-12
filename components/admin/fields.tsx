"use client";

import { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import type { Field } from "@/lib/cms";

type Values = Record<string, unknown>;

const control = "field mt-1.5";
const labelClass = "block text-sm font-medium text-slate-700";

function Hint({ children }: { children?: React.ReactNode }) {
  return children ? <span className="mt-1 block text-xs font-normal text-slate-500">{children}</span> : null;
}

function SingleImage({ field, value }: { field: Field; value: string }) {
  const [url, setUrl] = useState(value);
  const [preview, setPreview] = useState<string | null>(null);
  const shown = preview || url;
  return (
    <div>
      <span className={labelClass}>{field.label}{field.required && " *"}</span>
      <div className="mt-1.5 flex flex-wrap items-center gap-4 rounded-xl border border-dashed bg-slate-50 p-3">
        <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-lg border bg-white text-slate-300">
          {shown ? (
            <img src={shown} alt="" className="h-full w-full object-cover" />
          ) : <ImagePlus size={26} aria-hidden />}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input type="hidden" name={field.key} value={url} />
          <input type="hidden" name={`${field.key}__clear`} value={url ? "" : "on"} />
          <input type="file" name={`${field.key}__file`} accept="image/*" className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
            onChange={(event) => { const file = event.target.files?.[0]; setPreview(file ? URL.createObjectURL(file) : null); }} />
          {url && (
            <button type="button" onClick={() => { setUrl(""); setPreview(null); }} className="text-xs font-semibold text-rose-600 hover:underline">Hapus foto</button>
          )}
        </div>
      </div>
      <Hint>{field.hint}</Hint>
    </div>
  );
}

function MultiImage({ field, value }: { field: Field; value: string[] }) {
  const [urls, setUrls] = useState<string[]>(value);
  return (
    <div>
      <span className={labelClass}>{field.label}</span>
      <textarea name={field.key} value={urls.join("\n")} readOnly hidden />
      {urls.length > 0 && (
        <ul className="mt-1.5 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {urls.map((url) => (
            <li key={url} className="group relative aspect-square overflow-hidden rounded-lg border bg-slate-100">
              <img src={url} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => setUrls(urls.filter((item) => item !== url))} aria-label="Hapus foto ini"
                className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-slate-900/80 text-white"><X size={14} /></button>
            </li>
          ))}
        </ul>
      )}
      <input type="file" name={`${field.key}__file`} accept="image/*" multiple className="mt-2 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white" />
      <Hint>{field.hint}</Hint>
    </div>
  );
}

const idr = new Intl.NumberFormat("id-ID");

// Ketik angka saja; tampilan langsung jadi "Rp 35.000.000". Nilai yang dikirim tetap angka polos.
function RupiahInput({ field, value }: { field: Field; value: string }) {
  const [digits, setDigits] = useState(value.replace(/[^0-9]/g, ""));
  const shown = digits ? `Rp ${idr.format(Number(digits))}` : "";
  return (
    <label className={labelClass}>
      {field.label}{field.required && " *"}
      <input type="hidden" name={field.key} value={digits} />
      <input type="text" inputMode="numeric" autoComplete="off" value={shown} placeholder={field.placeholder} required={field.required} className={`${control} tabular-nums`}
        onChange={(event) => setDigits(event.target.value.replace(/[^0-9]/g, "").replace(/^0+(?=\d)/, "").slice(0, 10))} />
      <Hint>{field.hint}</Hint>
    </label>
  );
}

export function FieldInputs({ fields, values = {} }: { fields: Field[]; values?: Values }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => {
        const raw = values[field.key];
        const wide = field.wide || field.type === "textarea" || field.type === "lines" || field.type === "image" || field.type === "images";
        const cell = wide ? "sm:col-span-2" : "";
        if (field.type === "image") return <div key={field.key} className={cell}><SingleImage field={field} value={typeof raw === "string" ? raw : ""} /></div>;
        if (field.type === "images") return <div key={field.key} className={cell}><MultiImage field={field} value={Array.isArray(raw) ? (raw as string[]) : []} /></div>;
        if (field.type === "rupiah") return <div key={field.key} className={cell}><RupiahInput field={field} value={raw == null ? "" : String(raw)} /></div>;
        if (field.type === "percent") {
          return (
            <label key={field.key} className={`${cell} ${labelClass}`}>
              {field.label}
              <span className="relative mt-1.5 block">
                <input name={field.key} type="number" min={0} max={100} step={1} inputMode="numeric" defaultValue={raw == null ? "" : String(raw)} placeholder={field.placeholder} className="field pr-10 tabular-nums" />
                <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-sm text-slate-500">%</span>
              </span>
              <Hint>{field.hint}</Hint>
            </label>
          );
        }
        if (field.type === "bool") {
          return (
            <label key={field.key} className={`${cell} flex min-h-11 items-center gap-3 rounded-xl border bg-slate-50 px-4 py-2.5 text-sm font-medium`}>
              <input type="checkbox" name={field.key} defaultChecked={Boolean(raw)} className="h-5 w-5 accent-gold" />
              {field.label}
            </label>
          );
        }
        const common = { name: field.key, required: field.required, maxLength: field.max, placeholder: field.placeholder, className: control };
        const text = Array.isArray(raw) ? raw.join("\n") : raw == null ? "" : String(raw);
        return (
          <label key={field.key} className={`${cell} ${labelClass}`}>
            {field.label}{field.required && " *"}
            {field.type === "textarea" || field.type === "lines" ? (
              <textarea {...common} defaultValue={text} rows={field.type === "lines" ? 5 : 4} className={`${control} min-h-28`} />
            ) : field.type === "select" ? (
              <select name={field.key} required={field.required} defaultValue={text} className={control}>
                <option value="">Pilih</option>
                {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            ) : (
              <input {...common} type={field.type === "number" ? "number" : "text"} inputMode={field.type === "url" ? "url" : undefined} defaultValue={text} />
            )}
            <Hint>{field.hint}</Hint>
          </label>
        );
      })}
    </div>
  );
}
