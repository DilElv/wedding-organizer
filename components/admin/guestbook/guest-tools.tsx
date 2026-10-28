"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { ChevronDown, FileSpreadsheet, FileText, FileDown, Loader2, Plus, Upload } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { Dialog } from "@/components/ui/dialog";
import { createGuest, importGuests, type ImportResult } from "@/app/(dashboard)/guests/actions";
import { WaButtons, WaQueueDialog, WaTemplateDialog, type WaConfig } from "./wa-tools";
import { normalizePhone } from "@/lib/whatsapp";

const initial: ImportResult = { ok: false, message: "" };

function ImportSubmit() {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="btn-primary w-full">{pending ? <><Loader2 size={17} className="animate-spin" /> Mengimpor...</> : <><Upload size={17} /> Import tamu</>}</button>;
}

export function GuestTools({ eventId, admin, query, wa }: { eventId: string; admin: boolean; query: string; wa: WaConfig }) {
  const router = useRouter();
  const [dialog, setDialog] = useState<"add" | "import" | "wa-template" | "wa-queue" | null>(null);
  const hasFallback = Boolean(normalizePhone(wa.fallback));
  const unsent = wa.guests.filter((g) => (normalizePhone(g.phone) || hasFallback) && !g.sentAt).length;
  const noPhone = hasFallback ? 0 : wa.guests.filter((g) => !normalizePhone(g.phone)).length;
  const [result, action] = useActionState(async (previous: ImportResult, form: FormData) => {
    const next = await importGuests(previous, form);
    if (next.added) router.refresh();
    return next;
  }, initial);
  const exportUrl = (format: string) => `/api/events/${eventId}/guests/export?${query}${query ? "&" : ""}format=${format}`;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {admin && <WaButtons unsent={unsent} noPhone={noPhone} onTemplate={() => setDialog("wa-template")} onQueue={() => setDialog("wa-queue")} />}
        {admin && (
          <>
            <button type="button" onClick={() => setDialog("add")} className="btn-primary"><Plus size={18} aria-hidden /> Tambah tamu</button>
            <button type="button" onClick={() => setDialog("import")} className="btn-secondary"><Upload size={17} aria-hidden /> Import Excel</button>
          </>
        )}
        <details className="group relative">
          <summary className="btn-secondary cursor-pointer list-none"><FileDown size={17} aria-hidden /> Unduh <ChevronDown size={15} className="transition-transform group-open:rotate-180" aria-hidden /></summary>
          <div className="absolute right-0 z-30 mt-2 w-64 overflow-hidden rounded-2xl border bg-white p-1.5 shadow-xl">
            <p className="px-3 pb-1 pt-2 text-xs text-slate-500">{query ? "Sesuai filter yang aktif" : "Semua tamu"}</p>
            <a href={exportUrl("pdf")} className="flex min-h-12 items-center gap-3 rounded-xl px-3 hover:bg-pearl-2"><FileText size={19} className="text-rose-600" /><span><span className="block text-sm font-semibold">PDF rapi</span><span className="block text-xs text-slate-500">Tabel siap cetak dengan ringkasan</span></span></a>
            <a href={exportUrl("xlsx")} className="flex min-h-12 items-center gap-3 rounded-xl px-3 hover:bg-pearl-2"><FileSpreadsheet size={19} className="text-emerald-600" /><span><span className="block text-sm font-semibold">Excel</span><span className="block text-xs text-slate-500">Untuk diolah lagi</span></span></a>
            <a href={exportUrl("csv")} className="flex min-h-12 items-center gap-3 rounded-xl px-3 hover:bg-pearl-2"><FileText size={19} className="text-slate-500" /><span><span className="block text-sm font-semibold">CSV</span><span className="block text-xs text-slate-500">Format teks sederhana</span></span></a>
          </div>
        </details>
      </div>

      {admin && <WaTemplateDialog key={`tpl-${wa.template}`} open={dialog === "wa-template"} onClose={() => setDialog(null)} config={wa} />}
      {admin && <WaQueueDialog key={`fb-${wa.fallback}`} open={dialog === "wa-queue"} onClose={() => setDialog(null)} config={wa} />}

      <Dialog open={dialog === "add"} onClose={() => setDialog(null)} title="Tambah tamu" description="Tamu baru langsung punya QR dan link undangan personal.">
        <ActionForm action={async (form) => { await createGuest(form); router.refresh(); }} submitLabel="Simpan tamu" resetOnSuccess successMessage="Tamu ditambahkan." className="grid gap-4">
          <input type="hidden" name="eventId" value={eventId} />
          <label className="text-sm font-medium">Nama tamu<input className="field mt-1.5" name="name" required maxLength={100} autoFocus /></label>
          <label className="text-sm font-medium">WhatsApp (opsional)<input className="field mt-1.5" name="phone" inputMode="tel" placeholder="0812 3456 7890" /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm font-medium">Jumlah orang<input className="field mt-1.5" name="pax" type="number" min={1} max={20} defaultValue={1} /></label>
            <label className="text-sm font-medium">Keterangan<input className="field mt-1.5" name="category" maxLength={60} placeholder="Keluarga, Teman" /></label>
          </div>
        </ActionForm>
      </Dialog>

      <Dialog open={dialog === "import"} onClose={() => setDialog(null)} title="Import tamu dari Excel" description="Unggah daftar tamu sekaligus. Baris yang valid tetap masuk, sisanya dilaporkan." wide>
        <div className="grid gap-5">
          <a href={`/api/events/${eventId}/guests/template`} className="flex items-center gap-3 rounded-xl border border-dashed bg-pearl-2/60 p-4 hover:bg-pearl-2">
            <FileSpreadsheet className="shrink-0 text-emerald-600" aria-hidden />
            <span className="text-sm"><b>Unduh template Excel</b><br /><span className="text-slate-500">Kolom: NAMA, NO WHATSAPP, JUMLAH, KETERANGAN. Hanya NAMA yang wajib.</span></span>
          </a>
          <form action={action} className="grid gap-4">
            <input type="hidden" name="eventId" value={eventId} />
            <input type="file" name="file" accept=".xlsx,.xls,.csv" required className="block w-full rounded-xl border bg-white p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-ink file:px-4 file:py-2 file:text-sm file:font-semibold file:text-pearl" />
            <ImportSubmit />
          </form>
          {result.message && (
            <div role="status" className={`rounded-xl p-4 text-sm ${result.ok ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
              <p className="font-semibold">{result.message}</p>
              {result.invalid && result.invalid.length > 0 && (
                <ul className="mt-2 max-h-40 list-disc space-y-1 overflow-y-auto pl-5">
                  {result.invalid.slice(0, 20).map((item) => <li key={item.row}>Baris {item.row}: {item.reason}</li>)}
                  {result.invalid.length > 20 && <li>dan {result.invalid.length - 20} baris lainnya.</li>}
                </ul>
              )}
            </div>
          )}
        </div>
      </Dialog>
    </>
  );
}
