"use client";

// Tab "Desain": contoh undangan siap pakai dan desain yang disimpan tim (tema undangan bernama).
// Desain tersimpan bisa dipakai di acara lain, diperbarui, diganti nama, atau dihapus.

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Loader2, Pencil, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { BASE_W, sanitizeDoc, type Doc, type TextVars } from "@/lib/canvas/schema";
import { EXAMPLES } from "@/lib/canvas/examples";
import { deleteDesign, listDesigns, saveDesign, type SavedDesign } from "@/app/(dashboard)/events/canvas-actions";
import { PageCanvas, themeVars } from "../render";
import type { WidgetCtx } from "../widgets";
import { AUTO_FLEX_KEYS } from "@/components/invitation/auto-flex/catalog";
import { AUTO_FLEX_THEMES } from "@/components/invitation/auto-flex/themes";
import { ThemeScene } from "@/components/invitation/auto-flex/artwork";
import { autoFlexCanvas } from "@/lib/canvas/auto-flex";

/** Gambar mini halaman pertama, dirender dengan renderer yang sama (satuan --u menyesuaikan lebar kartu). */
function Thumb({ doc, vars, ctx }: { doc: Doc; vars: TextVars; ctx: WidgetCtx }) {
  const first = doc.pages[0];
  if (!first) return null;
  return (
    <div className="pointer-events-none relative aspect-[390/560] w-full overflow-hidden rounded-lg border border-slate-200" aria-hidden
      style={{ containerType: "inline-size", ...themeVars(doc.theme), ["--u" as string]: `calc(100cqw / ${BASE_W})`, color: doc.theme.ink, fontFamily: "var(--inv-body)" } as CSSProperties}>
      <PageCanvas page={{ ...first, els: first.els.filter((e) => e.type !== "widget") }} vars={vars} ctx={ctx} measure={false} />
    </div>
  );
}

export function DesignsPanel({ doc, vars, ctx, onApply }: { doc: Doc; vars: TextVars; ctx: WidgetCtx; onApply: (raw: unknown, name: string) => void }) {
  const [list, setList] = useState<SavedDesign[] | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const examples = useMemo(() => EXAMPLES.map((e) => ({ ...e, doc: e.build() })), []);
  const saved = useMemo(() => (list ?? []).map((d) => ({ ...d, clean: sanitizeDoc(d.doc) })), [list]);

  const refresh = () => listDesigns().then(setList).catch(() => setList([]));
  useEffect(() => { void refresh(); }, []);

  const create = async () => {
    setBusy("new");
    const r = await saveDesign(name, doc);
    setBusy(null);
    if (!r.ok) return toast.error(r.message);
    toast.success(`Desain "${name.trim()}" disimpan. Bisa dipakai di acara lain dari tab Desain.`);
    setName("");
    void refresh();
  };
  const overwrite = async (d: SavedDesign) => {
    if (!window.confirm(`Timpa "${d.name}" dengan desain yang sedang dibuka?`)) return;
    setBusy(d.id);
    const r = await saveDesign(d.name, doc, d.id);
    setBusy(null);
    if (r.ok) { toast.success("Desain diperbarui."); void refresh(); } else toast.error(r.message);
  };
  const rename = async (d: SavedDesign) => {
    const next = window.prompt("Nama baru desain", d.name)?.trim();
    if (!next || next === d.name) return;
    setBusy(d.id);
    const r = await saveDesign(next, d.doc, d.id);
    setBusy(null);
    if (r.ok) void refresh(); else toast.error(r.message);
  };
  const remove = async (d: SavedDesign) => {
    if (!window.confirm(`Hapus desain "${d.name}"? Undangan yang sudah memakainya tidak berubah.`)) return;
    setBusy(d.id);
    const r = await deleteDesign(d.id);
    setBusy(null);
    if (r.ok) void refresh(); else toast.error(r.message);
  };

  return (
    <div className="grid gap-6">
      <section className="grid gap-2 rounded-xl border border-amber-200 bg-amber-50/60 p-3">
        <p className="text-sm font-bold text-slate-800">Simpan desain ini sebagai tema</p>
        <p className="text-xs text-slate-600">Beri nama, lalu desain bisa dipakai lagi di acara lain atau disunting kembali.</p>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="mis. Jawa Hijau Emas" className="field" aria-label="Nama tema" />
        <button type="button" onClick={create} disabled={!name.trim() || busy === "new"} className="btn-primary !min-h-10 text-sm">
          {busy === "new" ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Simpan tema
        </button>
      </section>

      <section className="grid gap-3 rounded-xl border border-[#d7b9c5] bg-[#fff8f5] p-3">
        <h2 className="text-sm font-bold text-[#754052]">Tema Auto-Flex</h2>
        <p className="text-xs leading-5 text-slate-600">Termasuk Blush Blossom. Pilihan ini membuat salinan komposisi Canvas dari data acara, dengan teks, foto, widget, dan ornamen yang bisa digeser. Bukan salinan persis motion/layout Auto-Flex. Undangan publik baru berubah setelah Terbitkan.</p>
        <div className="grid grid-cols-2 gap-3">
          {AUTO_FLEX_KEYS.map(key => <button key={key} type="button" onClick={() => onApply(autoFlexCanvas({ ...ctx.event, template: key, design: { ...AUTO_FLEX_THEMES[key].design, autoFlex: ctx.event.design.autoFlex } }), `${AUTO_FLEX_THEMES[key].label} · Canvas`)} className="grid min-w-0 gap-2 rounded-xl border bg-white p-1.5 text-left transition hover:ring-2 hover:ring-amber-400">
            <ThemeScene scene={AUTO_FLEX_THEMES[key].scene} className="aspect-[6/4] w-full rounded-lg" compact/>
            <span className="px-1 pb-1 text-xs font-semibold">{AUTO_FLEX_THEMES[key].label}<span className="block text-[11px] font-normal text-slate-500">Versi Canvas</span></span>
          </button>)}
        </div>
      </section>

      <section className="grid gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tema tersimpan</p>
        {list === null ? <p className="py-4 text-center text-sm text-slate-500"><Loader2 size={16} className="mx-auto animate-spin" /></p>
          : saved.length === 0 ? <p className="text-sm text-slate-500">Belum ada tema tersimpan.</p>
          : (
            <div className="grid grid-cols-2 gap-3">
              {saved.map((d) => (
                <div key={d.id} className="grid gap-1.5">
                  <button type="button" onClick={() => onApply(d.clean, d.name)} className="rounded-lg transition hover:ring-2 hover:ring-amber-400" title={`Pakai ${d.name}`}><Thumb doc={d.clean} vars={vars} ctx={ctx} /></button>
                  <p className="truncate text-xs font-semibold text-slate-800" title={d.name}>{d.name}</p>
                  {d.mine && (
                    <div className="flex gap-1">
                      <button type="button" onClick={() => overwrite(d)} disabled={busy === d.id} title="Timpa dengan desain sekarang" aria-label="Timpa" className="grid h-7 flex-1 place-items-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"><Save size={13} /></button>
                      <button type="button" onClick={() => rename(d)} disabled={busy === d.id} title="Ganti nama" aria-label="Ganti nama" className="grid h-7 flex-1 place-items-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"><Pencil size={13} /></button>
                      <button type="button" onClick={() => remove(d)} disabled={busy === d.id} title="Hapus" aria-label="Hapus" className="grid h-7 flex-1 place-items-center rounded-md border border-slate-200 text-rose-500 hover:bg-rose-50"><Trash2 size={13} /></button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
      </section>

      <section className="grid gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Contoh siap pakai</p>
        <div className="grid grid-cols-2 gap-3">
          {examples.map((e) => (
            <button key={e.id} type="button" onClick={() => onApply(e.build(), e.name)} className="grid gap-1.5 text-left" title={e.note}>
              <span className="rounded-lg transition hover:ring-2 hover:ring-amber-400"><Thumb doc={e.doc} vars={vars} ctx={ctx} /></span>
              <span className="text-xs font-semibold text-slate-800">{e.name}</span>
              <span className="line-clamp-2 text-[11px] text-slate-500">{e.note}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
