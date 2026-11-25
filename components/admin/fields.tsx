"use client";

import { useState } from "react";
import { ImagePlus, Plus, Trash2, X } from "lucide-react";
import type { Field } from "@/lib/cms";
import { packageBenefitGroups, packageBundles } from "@/lib/package-content";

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

type BenefitDraft = { category: string; items: string };
type BundleDraft = { name: string; priceAmount: string; discountPercent: string; items: string };

function BenefitGroupsInput({ field, value }: { field: Field; value: unknown }) {
  const [groups, setGroups] = useState<BenefitDraft[]>(() => packageBenefitGroups(value).map((group) => ({ category: group.category, items: group.items.join("\n") })));
  const update = (index: number, patch: Partial<BenefitDraft>) => setGroups((current) => current.map((group, i) => i === index ? { ...group, ...patch } : group));
  const serialized = groups.map((group) => ({ category: group.category, items: group.items.split(/\r?\n/).map((item) => item.trim()).filter(Boolean) }));
  return (
    <div className="grid gap-3">
      <input type="hidden" name={field.key} value={JSON.stringify(serialized)} />
      {groups.length === 0 && <p className="rounded-xl border border-dashed p-4 text-sm text-slate-500">Belum ada kategori manfaat. Tambahkan kategori seperti Dekorasi atau Konsumsi.</p>}
      {groups.map((group, index) => (
        <section key={index} className="rounded-2xl border bg-slate-50/70 p-4">
          <div className="flex items-start gap-3">
            <label className="min-w-0 flex-1 text-sm font-medium text-slate-700">
              Kategori manfaat {index + 1}
              <input value={group.category} maxLength={80} onChange={(event) => update(index, { category: event.target.value })} placeholder="Contoh: Dekorasi" className={control} />
            </label>
            <button type="button" onClick={() => setGroups((current) => current.filter((_, i) => i !== index))} aria-label={`Hapus kategori ${index + 1}`} className="mt-6 grid h-11 w-11 shrink-0 place-items-center rounded-xl border bg-white text-rose-600 hover:bg-rose-50"><Trash2 size={17} aria-hidden /></button>
          </div>
          <label className="mt-3 block text-sm font-medium text-slate-700">
            Isi kategori <span className="font-normal text-slate-500">(satu item per baris)</span>
            <textarea value={group.items} onChange={(event) => update(index, { items: event.target.value })} placeholder={"Pelaminan\nBunga meja\nBackdrop"} rows={3} className={`${control} min-h-24`} />
          </label>
        </section>
      ))}
      <button type="button" onClick={() => setGroups((current) => [...current, { category: "", items: "" }])} className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl border border-dashed px-4 text-sm font-semibold text-gold-deep hover:bg-gold/10"><Plus size={16} aria-hidden /> Tambah kategori manfaat</button>
      <Hint>{field.hint}</Hint>
    </div>
  );
}

function BundlesInput({ field, value }: { field: Field; value: unknown }) {
  const [bundles, setBundles] = useState<BundleDraft[]>(() => packageBundles(value).map((bundle) => ({ name: bundle.name, priceAmount: String(bundle.priceAmount), discountPercent: String(bundle.discountPercent), items: bundle.items.join("\n") })));
  const update = (index: number, patch: Partial<BundleDraft>) => setBundles((current) => current.map((bundle, i) => i === index ? { ...bundle, ...patch } : bundle));
  const serialized = bundles.map((bundle) => ({
    name: bundle.name,
    priceAmount: bundle.priceAmount ? Number(bundle.priceAmount) : null,
    discountPercent: bundle.discountPercent ? Number(bundle.discountPercent) : 0,
    items: bundle.items.split(/\r?\n/).map((item) => item.trim()).filter(Boolean),
  }));
  return (
    <div className="grid gap-3">
      <input type="hidden" name={field.key} value={JSON.stringify(serialized)} />
      {bundles.length === 0 && <p className="rounded-xl border border-dashed p-4 text-sm text-slate-500">Belum ada bundle tambahan. Bundle yang dibuat akan tampil pada kartu paket.</p>}
      {bundles.map((bundle, index) => (
        <section key={index} className="rounded-2xl border bg-slate-50/70 p-4">
          <div className="flex items-start justify-between gap-3">
            <h4 className="pt-2 text-sm font-semibold">Bundle {index + 1}</h4>
            <button type="button" onClick={() => setBundles((current) => current.filter((_, i) => i !== index))} aria-label={`Hapus bundle ${index + 1}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border bg-white text-rose-600 hover:bg-rose-50"><Trash2 size={17} aria-hidden /></button>
          </div>
          <div className="mt-2 grid gap-3 sm:grid-cols-3">
            <label className="text-sm font-medium text-slate-700">Nama bundle
              <input value={bundle.name} maxLength={100} onChange={(event) => update(index, { name: event.target.value })} placeholder="Contoh: Bundle Dokumentasi" className={control} />
            </label>
            <label className="text-sm font-medium text-slate-700">Harga bundle (Rp)
              <input type="text" inputMode="numeric" autoComplete="off" value={bundle.priceAmount ? idr.format(Number(bundle.priceAmount)) : ""} onChange={(event) => update(index, { priceAmount: event.target.value.replace(/[^0-9]/g, "").slice(0, 10) })} placeholder="5.000.000" className={`${control} tabular-nums`} />
            </label>
            <label className="text-sm font-medium text-slate-700">Diskon (%)
              <input type="number" min={0} max={100} step={1} inputMode="numeric" value={bundle.discountPercent} onChange={(event) => update(index, { discountPercent: event.target.value })} placeholder="0" className={`${control} tabular-nums`} />
            </label>
          </div>
          <label className="mt-3 block text-sm font-medium text-slate-700">Isi bundle <span className="font-normal text-slate-500">(satu item per baris)</span>
            <textarea value={bundle.items} onChange={(event) => update(index, { items: event.target.value })} placeholder={"Foto dan video\nAlbum digital"} rows={3} className={`${control} min-h-24`} />
          </label>
        </section>
      ))}
      <button type="button" onClick={() => setBundles((current) => [...current, { name: "", priceAmount: "", discountPercent: "0", items: "" }])} className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl border border-dashed px-4 text-sm font-semibold text-gold-deep hover:bg-gold/10"><Plus size={16} aria-hidden /> Tambah bundle</button>
      <Hint>{field.hint}</Hint>
    </div>
  );
}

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
        const wide = field.wide || field.type === "textarea" || field.type === "lines" || field.type === "image" || field.type === "images" || field.type === "benefitGroups" || field.type === "bundles";
        const cell = wide ? "sm:col-span-2" : "";
        if (field.type === "image") return <div key={field.key} className={cell}><SingleImage field={field} value={typeof raw === "string" ? raw : ""} /></div>;
        if (field.type === "images") return <div key={field.key} className={cell}><MultiImage field={field} value={Array.isArray(raw) ? (raw as string[]) : []} /></div>;
        if (field.type === "benefitGroups") return <div key={field.key} className={`${cell} ${labelClass}`}><span>{field.label}</span><BenefitGroupsInput field={field} value={raw} /></div>;
        if (field.type === "bundles") return <div key={field.key} className={`${cell} ${labelClass}`}><span>{field.label}</span><BundlesInput field={field} value={raw} /></div>;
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
