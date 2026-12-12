import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Star, Trash2 } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { entities, type EntityKey } from "@/lib/cms";
import { deleteEntity, moveEntity, saveEntity, toggleEntity } from "@/app/(dashboard)/website/actions";
import { formatRupiah } from "@/lib/money";
import { FieldInputs } from "./fields";
import { LazyDetails } from "./lazy-details";
import { RowAction } from "./row-action";

type Item = Record<string, unknown> & { id: string };

// Kelola satu jenis data (daftar + tambah + ubah + urut + tampil/sembunyi + hapus) dari konfigurasi di lib/cms.ts.
export function CollectionManager({ entity, items, intro }: { entity: EntityKey; items: Item[]; intro?: string }) {
  const config = entities[entity];
  return (
    <section className="card overflow-hidden" aria-labelledby={`h-${entity}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b bg-slate-50/70 px-4 py-4 sm:px-6">
        <div>
          <h3 id={`h-${entity}`} className="text-lg font-bold">{config.label}</h3>
          {intro && <p className="mt-1 max-w-2xl text-sm text-slate-500">{intro}</p>}
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">{items.length} item</span>
      </div>

      {!config.noCreate && (
        <details className="group border-b">
          <summary className="flex min-h-14 cursor-pointer items-center gap-3 px-4 py-3 font-semibold text-gold-deep hover:bg-gold/10 sm:px-6">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-gold/20 transition-transform group-open:rotate-45"><Plus size={18} /></span>
            Tambah {config.singular}
          </summary>
          <div className="border-t bg-white p-4 sm:p-6">
            <ActionForm action={saveEntity} submitLabel={`Simpan ${config.singular}`} successMessage="Berhasil ditambahkan." resetOnSuccess className="grid gap-5">
              <input type="hidden" name="entity" value={entity} />
              <FieldInputs fields={config.fields} />
            </ActionForm>
          </div>
        </details>
      )}

      {items.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-slate-500">{config.empty}</p>
      ) : (
        <ul className="divide-y">
          {items.map((item, index) => {
            const title = String(item[config.titleKey] ?? "") || "Tanpa judul";
            const rawSub = config.subtitleKey ? item[config.subtitleKey] : null;
            const discount = typeof item.discountPercent === "number" && item.discountPercent > 0 ? ` · diskon ${item.discountPercent}%` : "";
            const subtitle = typeof rawSub === "number" ? `${formatRupiah(rawSub)}${discount}` : String(rawSub ?? "");
            // Video tidak bisa jadi <img>: pakai poster.
            const image = item.kind === "VIDEO" ? (item.posterUrl as string | null) : config.imageKey ? (item[config.imageKey] as string | null) : null;
            const visible = config.published ? Boolean(item[config.published]) : true;
            const featured = config.featured ? Boolean(item[config.featured]) : false;
            return (
              <li key={item.id}>
                <LazyDetails className="group" summary={
                  <summary className="flex cursor-pointer items-center gap-3 px-3 py-3 hover:bg-slate-50 sm:px-6">
                    <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-slate-100 text-slate-300">
                      {image ? (
                        <img src={image} alt="" className="h-full w-full object-cover" />
                      ) : <span className="text-xs font-semibold text-slate-400">{index + 1}</span>}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{title}</span>
                      {subtitle && <span className="block truncate text-sm text-slate-500">{subtitle}</span>}
                      <span className="mt-1 flex flex-wrap gap-1.5">
                        {!visible && <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-600">Disembunyikan</span>}
                        {featured && <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[11px] font-semibold text-gold-deep">Unggulan</span>}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center">
                      {!config.noCreate && (
                        <>
                          <RowAction action={moveEntity} fields={{ entity, id: item.id, direction: "up" }} label="Naikkan urutan" className={`hidden sm:grid ${index === 0 ? "invisible" : ""}`}><ArrowUp size={17} /></RowAction>
                          <RowAction action={moveEntity} fields={{ entity, id: item.id, direction: "down" }} label="Turunkan urutan" className={`hidden sm:grid ${index === items.length - 1 ? "invisible" : ""}`}><ArrowDown size={17} /></RowAction>
                        </>
                      )}
                      {config.published && (
                        <RowAction action={toggleEntity} fields={{ entity, id: item.id, flag: config.published }} label={visible ? "Sembunyikan dari website" : "Tampilkan di website"} tone={visible ? "neutral" : "active"}>
                          {visible ? <Eye size={17} /> : <EyeOff size={17} />}
                        </RowAction>
                      )}
                    </span>
                  </summary>
                }>
                  <div className="border-t bg-slate-50/50 p-4 sm:p-6">
                    <ActionForm action={saveEntity} submitLabel="Simpan perubahan" successMessage="Perubahan tersimpan." className="grid gap-5">
                      <input type="hidden" name="entity" value={entity} />
                      <input type="hidden" name="id" value={item.id} />
                      <FieldInputs fields={config.fields} values={item} />
                      {(config.published || config.featured) && (
                        <div className="flex flex-wrap gap-3">
                          {config.published && (
                            <label className="flex min-h-11 items-center gap-3 rounded-xl border bg-white px-4 text-sm font-medium">
                              <input type="checkbox" name={config.published} defaultChecked={visible} className="h-5 w-5 accent-gold" /> Tampil di website
                            </label>
                          )}
                          {config.featured && (
                            <label className="flex min-h-11 items-center gap-3 rounded-xl border bg-white px-4 text-sm font-medium">
                              <input type="checkbox" name={config.featured} defaultChecked={featured} className="h-5 w-5 accent-gold" />
                              <Star size={15} className="text-gold-deep" /> Jadikan unggulan
                            </label>
                          )}
                        </div>
                      )}
                    </ActionForm>
                    {!config.noDelete && (
                      <div className="mt-4 flex justify-end border-t pt-4">
                        <RowAction action={deleteEntity} fields={{ entity, id: item.id }} label={`Hapus ${config.singular}`} confirm={`Hapus ${config.singular} ini secara permanen?`} tone="danger" className="!w-auto gap-2 px-4 text-sm font-semibold">
                          <span className="flex items-center gap-2"><Trash2 size={16} /> Hapus {config.singular}</span>
                        </RowAction>
                      </div>
                    )}
                  </div>
                </LazyDetails>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
