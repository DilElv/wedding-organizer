"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { toast } from "sonner";
import { CheckCircle2, Copy, Download, MessageCircle, Pencil, QrCode, Trash2, Undo2, XCircle } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/kit";
import { bulkGuests, deleteGuest, markWaSent, undoCheckin, updateGuest } from "@/app/(dashboard)/guests/actions";
import { DEFAULT_WA_TEMPLATE, guestVars, normalizePhone, renderWa, waUrl, type WaEventVars } from "@/lib/whatsapp";

export type GuestRow = {
  id: string; name: string; phone: string | null; category: string | null; pax: number;
  rsvp: "ATTENDING" | "DECLINED" | "PENDING"; source: "IMPORT" | "FORM" | "MANUAL";
  token: string; respondedAt: string | null; createdAt: string; checkedInAt: string | null; sentAt: string | null;
};

type Props = { rows: GuestRow[]; eventId: string; eventSlug: string; eventTitle: string; origin: string; admin: boolean; waTemplate: string; waVars: WaEventVars; waFallback: string };

const rsvpTone = { ATTENDING: "green", DECLINED: "rose", PENDING: "slate" } as const;
const rsvpText = { ATTENDING: "Hadir", DECLINED: "Tidak hadir", PENDING: "Menunggu" } as const;
const sourceText = { IMPORT: "Import", FORM: "Form undangan", MANUAL: "Manual" } as const;
const fmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });
const when = (iso: string | null) => (iso ? fmt.format(new Date(iso)) : "");

export function GuestTable({ rows, eventId, eventSlug, eventTitle, origin, admin, waTemplate, waVars, waFallback }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<GuestRow | null>(null);
  const [qr, setQr] = useState<GuestRow | null>(null);
  const [pending, start] = useTransition();
  const link = useCallback((row: GuestRow) => `${origin}/invite/${eventSlug}/guest/${row.token}`, [origin, eventSlug]);

  useEffect(() => setSelected(new Set()), [rows]);
  const allSelected = rows.length > 0 && selected.size === rows.length;
  const toggle = (id: string) => setSelected((prev) => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });

  const runBulk = (action: "delete" | "ATTENDING" | "DECLINED" | "PENDING") => {
    if ((action === "DECLINED" || action === "PENDING") && !window.confirm(`Ubah ${selected.size} tamu terpilih? Tamu yang sudah check-in akan dibatalkan check-in-nya.`)) return;
    if (action === "delete" && !window.confirm(`Hapus ${selected.size} tamu terpilih? Tamu yang sudah check-in akan dilewati.`)) return;
    start(async () => {
      const result = await bulkGuests(eventId, [...selected], action);
      if (result.ok) toast.success(result.message); else toast.error(result.message);
      router.refresh();
    });
  };

  const copy = async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast.success(`${label} disalin.`); } catch { toast.error("Tidak bisa menyalin. Salin manual dari kolom link."); }
  };

  const waLink = (row: GuestRow) => waUrl(normalizePhone(row.phone) ? row.phone : waFallback, renderWa(waTemplate || DEFAULT_WA_TEMPLATE, guestVars(waVars, { name: row.name, token: row.token })));
  const sendWa = (row: GuestRow) => {
    const url = waLink(row);
    if (!url) return toast.error("Tamu ini belum punya nomor WhatsApp. Isi lewat tombol Edit, atau simpan satu nomor cadangan di Kirim WhatsApp.");
    window.open(url, "_blank", "noopener,noreferrer");
    void markWaSent(row.id).then(() => router.refresh());
  };

  const actions = (row: GuestRow) => (
    <div className="flex items-center justify-end gap-0.5">
      {admin && <IconBtn label={normalizePhone(row.phone) ? "Kirim undangan lewat WhatsApp" : normalizePhone(waFallback) ? "Kirim ke nomor cadangan Anda" : "Belum ada nomor WhatsApp"} onClick={() => sendWa(row)}><MessageCircle size={18} className={row.sentAt ? "text-emerald-600" : normalizePhone(row.phone) || normalizePhone(waFallback) ? "text-emerald-700" : "opacity-40"} /></IconBtn>}
      <IconBtn label="Lihat QR dan link undangan" onClick={() => setQr(row)}><QrCode size={18} /></IconBtn>
      {admin && <IconBtn label="Edit tamu" onClick={() => setEditing(row)}><Pencil size={17} /></IconBtn>}
    </div>
  );

  return (
    <>
      {admin && selected.size > 0 && (
        <div role="region" aria-label="Aksi untuk tamu terpilih" className="sticky top-28 z-10 mb-3 flex flex-wrap items-center gap-2 rounded-2xl bg-ink px-4 py-3 text-pearl shadow-lg lg:top-14">
          <span className="mr-auto text-sm font-semibold">{selected.size} tamu dipilih</span>
          <BulkBtn onClick={() => runBulk("ATTENDING")} disabled={pending}><CheckCircle2 size={15} /> Hadir</BulkBtn>
          <BulkBtn onClick={() => runBulk("DECLINED")} disabled={pending}><XCircle size={15} /> Tidak hadir</BulkBtn>
          <BulkBtn onClick={() => runBulk("PENDING")} disabled={pending}>Menunggu</BulkBtn>
          <BulkBtn onClick={() => runBulk("delete")} disabled={pending} danger><Trash2 size={15} /> Hapus</BulkBtn>
          <button type="button" onClick={() => setSelected(new Set())} className="min-h-10 px-3 text-sm text-pearl/70 hover:text-pearl">Batal</button>
        </div>
      )}

      {/* Tabel di layar lebar */}
      <div className="card relative hidden overflow-x-auto lg:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-pearl-2/70 text-slate-600">
            <tr>
              {admin && <th className="w-12 p-3"><input type="checkbox" aria-label="Pilih semua di halaman ini" checked={allSelected} onChange={() => setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.id)))} className="h-5 w-5 accent-gold" /></th>}
              <th className="p-3 font-semibold">Nama</th><th className="p-3 font-semibold">Keterangan</th><th className="p-3 font-semibold">Jumlah</th>
              <th className="p-3 font-semibold">RSVP</th><th className="p-3 font-semibold">Sumber</th><th className="p-3 font-semibold">Check-in</th><th className="p-3"><span className="sr-only">Aksi</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className={`border-b last:border-0 hover:bg-pearl/60 ${selected.has(row.id) ? "bg-gold/10" : ""}`}>
                {admin && <td className="p-3"><input type="checkbox" aria-label={`Pilih ${row.name}`} checked={selected.has(row.id)} onChange={() => toggle(row.id)} className="h-5 w-5 accent-gold" /></td>}
                <td className="p-3"><p className="font-semibold">{row.name}</p><p className="text-xs text-slate-500">{row.phone || "Tanpa WhatsApp"}{row.sentAt && <span className="ml-2 font-semibold text-emerald-700">Undangan terkirim</span>}</p></td>
                <td className="p-3 text-slate-600">{row.category || "-"}</td>
                <td className="p-3 tabular-nums">{row.pax}</td>
                <td className="p-3"><Badge tone={rsvpTone[row.rsvp]}>{rsvpText[row.rsvp]}</Badge>{row.respondedAt && <p className="mt-1 text-xs text-slate-400">{when(row.respondedAt)}</p>}</td>
                <td className="p-3 text-slate-600">{sourceText[row.source]}</td>
                <td className="p-3">{row.checkedInAt ? <span className="inline-flex items-center gap-1.5 text-emerald-700"><CheckCircle2 size={15} /> {when(row.checkedInAt)}</span> : <span className="text-slate-400">Belum</span>}</td>
                <td className="p-2">{actions(row)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Kartu di HP */}
      <ul className="grid gap-3 md:grid-cols-2 lg:hidden">
        {rows.map((row) => (
          <li key={row.id} className={`card p-4 ${selected.has(row.id) ? "ring-2 ring-gold" : ""}`}>
            <div className="flex items-start gap-3">
              {admin && <input type="checkbox" aria-label={`Pilih ${row.name}`} checked={selected.has(row.id)} onChange={() => toggle(row.id)} className="mt-1 h-6 w-6 shrink-0 accent-gold" />}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2"><p className="break-words font-semibold">{row.name}</p><Badge tone={rsvpTone[row.rsvp]}>{rsvpText[row.rsvp]}</Badge></div>
                <p className="mt-0.5 text-sm text-slate-500">{[row.phone, `${row.pax} orang`, row.category].filter(Boolean).join(" · ")}</p>
                <p className="mt-1 text-xs text-slate-400">{sourceText[row.source]}{row.sentAt ? " · WA terkirim" : ""}{row.checkedInAt ? ` · Check-in ${when(row.checkedInAt)}` : ""}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t pt-3">
              <button type="button" onClick={() => setQr(row)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-gold-deep"><QrCode size={17} /> QR & link</button>
              {admin && <button type="button" onClick={() => sendWa(row)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-emerald-700"><MessageCircle size={17} /> Kirim WA</button>}
              {admin && <button type="button" onClick={() => setEditing(row)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600"><Pencil size={16} /> Edit</button>}
            </div>
          </li>
        ))}
      </ul>

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit tamu" description="Ubah data atau atur kehadiran secara manual.">
        {editing && (
          <div className="grid gap-5">
            <ActionForm action={async (form) => {
              if (editing.checkedInAt && form.get("rsvp") !== "ATTENDING" && !window.confirm(`${editing.name} sudah check-in. Mengubah status menjadi ${rsvpText[form.get("rsvp") as "DECLINED"]} akan membatalkan check-in-nya, sehingga Sudah check-in dan Total pax berkurang. Lanjutkan?`)) throw new Error("Perubahan tidak disimpan.");
              await updateGuest(form); setEditing(null); router.refresh(); }} submitLabel="Simpan perubahan" successMessage="Tamu diperbarui." className="grid gap-4">
              <input type="hidden" name="guestId" value={editing.id} />
              <label className="text-sm font-medium">Nama<input className="field mt-1.5" name="name" defaultValue={editing.name} required maxLength={100} /></label>
              <label className="text-sm font-medium">WhatsApp<input className="field mt-1.5" name="phone" defaultValue={editing.phone || ""} inputMode="tel" /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm font-medium">Jumlah orang<input className="field mt-1.5" name="pax" type="number" min={1} max={20} defaultValue={editing.pax} /></label>
                <label className="text-sm font-medium">Keterangan<input className="field mt-1.5" name="category" defaultValue={editing.category || ""} maxLength={60} /></label>
              </div>
              <fieldset>
                <legend className="mb-1.5 text-sm font-medium">Status kehadiran</legend>
                <div className="grid grid-cols-3 gap-2">
                  {(["ATTENDING", "DECLINED", "PENDING"] as const).map((value) => (
                    <label key={value} className="relative">
                      <input type="radio" name="rsvp" value={value} defaultChecked={editing.rsvp === value} className="peer sr-only" />
                      <span className="grid min-h-12 cursor-pointer place-items-center rounded-xl border px-2 text-center text-sm font-semibold text-slate-600 peer-checked:border-gold peer-checked:bg-gold/15 peer-checked:text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-gold">{rsvpText[value]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </ActionForm>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              {editing.checkedInAt ? (
                <form action={async (form) => { if (!window.confirm(`Batalkan check-in ${editing.name}? Tamu kembali ke Belum check-in dan Total pax berkurang ${editing.pax}.`)) return; try { await undoCheckin(form); toast.success("Check-in dibatalkan."); setEditing(null); router.refresh(); } catch (e) { toast.error(e instanceof Error ? e.message : "Gagal."); } }}>
                  <input type="hidden" name="guestId" value={editing.id} />
                  <button className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-ink"><Undo2 size={16} /> Batalkan check-in</button>
                </form>
              ) : <span />}
              <form action={async (form) => { if (!window.confirm(`Hapus ${editing.name} dari guestbook?`)) return; try { await deleteGuest(form); toast.success("Tamu dihapus."); setEditing(null); router.refresh(); } catch (e) { toast.error(e instanceof Error ? e.message : "Gagal menghapus."); } }}>
                <input type="hidden" name="guestId" value={editing.id} />
                <button className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-rose-600"><Trash2 size={16} /> Hapus tamu</button>
              </form>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog open={Boolean(qr)} onClose={() => setQr(null)} title={qr?.name || ""} description="QR dipakai tamu saat check-in. Link personal bisa dikirim lewat WhatsApp.">
        {qr && <QrPanel row={qr} url={link(qr)} wa={waLink(qr)} copy={copy} />}
      </Dialog>
    </>
  );
}

function QrPanel({ row, url, wa, copy }: { row: GuestRow; url: string; wa: string | null; copy: (text: string, label: string) => void }) {
  const dataUrl = useQrDataUrl(row.token);
  const name = useMemo(() => `qr-${row.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}.png`, [row.name]);
  return (
    <div className="grid gap-5 text-center">
      {row.rsvp !== "ATTENDING" && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Tamu ini berstatus <b>{rsvpText[row.rsvp]}</b>. QR baru bisa dipakai check-in setelah status diubah menjadi Hadir.</p>}
      <div className="mx-auto grid h-56 w-56 place-items-center rounded-2xl border bg-white p-3">
        {dataUrl ? <img src={dataUrl} alt={`QR check-in untuk ${row.name}`} className="h-full w-full" /> : <span className="text-sm text-slate-400">Membuat QR...</span>}
      </div>
      <div className="grid gap-2 text-left">
        <label className="text-xs font-semibold text-slate-500" htmlFor="guest-link">Link undangan personal</label>
        <div className="flex gap-2"><input id="guest-link" readOnly value={url} className="field min-w-0 flex-1 text-xs" onFocus={(e) => e.currentTarget.select()} /><button type="button" onClick={() => copy(url, "Link")} className="btn-secondary !px-3" aria-label="Salin link"><Copy size={17} /></button></div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {wa ? <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary"><MessageCircle size={17} /> Kirim lewat WhatsApp</a> : <span className="btn-secondary cursor-not-allowed opacity-50" title="Tamu belum punya nomor WhatsApp"><MessageCircle size={17} /> Tanpa nomor WA</span>}
        <a href={dataUrl || "#"} download={name} className={`btn-secondary ${dataUrl ? "" : "pointer-events-none opacity-50"}`}><Download size={17} /> Unduh QR</a>
      </div>
    </div>
  );
}

function useQrDataUrl(token: string) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(token, { width: 640, margin: 2, errorCorrectionLevel: "M", color: { dark: "#1a1114", light: "#ffffff" } }).then((value) => alive && setUrl(value)).catch(() => alive && setUrl(null));
    return () => { alive = false; };
  }, [token]);
  return url;
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} aria-label={label} title={label} className="grid h-10 w-10 place-items-center rounded-lg text-slate-500 hover:bg-pearl-2 hover:text-ink">{children}</button>;
}

function BulkBtn({ children, onClick, disabled, danger }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return <button type="button" onClick={onClick} disabled={disabled} className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold disabled:opacity-50 ${danger ? "bg-rose-600 text-white" : "bg-white/10 hover:bg-white/20"}`}>{children}</button>;
}

