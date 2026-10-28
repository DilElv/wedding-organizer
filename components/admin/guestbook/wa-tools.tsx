"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, MessageCircle, Phone, RotateCcw, Send } from "lucide-react";
import { toast } from "sonner";
import { Dialog } from "@/components/ui/dialog";
import { markWaSent, saveWaTemplate, setGuestPhone } from "@/app/(dashboard)/guests/actions";
import { DEFAULT_WA_TEMPLATE, WA_PRESETS, WA_VARIABLES, guestVars, normalizePhone, renderWa, waUrl, type WaEventVars } from "@/lib/whatsapp";

export type WaGuest = { id: string; name: string; phone: string | null; token: string; sentAt: string | null };
export type WaConfig = { eventId: string; template: string; vars: WaEventVars; guests: WaGuest[] };

// Editor pesan: variabel bisa disisipkan sekali klik, dan hasilnya terlihat seperti gelembung chat WhatsApp.
export function WaTemplateDialog({ open, onClose, config }: { open: boolean; onClose: () => void; config: WaConfig }) {
  const router = useRouter();
  const [text, setText] = useState(config.template || DEFAULT_WA_TEMPLATE);
  const [saving, setSaving] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const sample = config.guests[0];
  const preview = useMemo(() => {
    const base: Record<string, string> = Object.fromEntries(WA_VARIABLES.map((v) => [v.key, v.sample]));
    const own = sample ? guestVars(config.vars, sample) : {};
    return renderWa(text, { ...base, ...Object.fromEntries(Object.entries(config.vars).filter(([k]) => ["pasangan", "tanggal", "jam", "lokasi", "alamat"].includes(k))), ...own });
  }, [text, config.vars, sample]);

  const insert = (key: string) => {
    const el = area.current;
    const token = `{${key}}`;
    if (!el) return setText((t) => t + token);
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    setText(text.slice(0, start) + token + text.slice(end));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(start + token.length, start + token.length); });
  };

  const save = async () => {
    setSaving(true);
    const result = await saveWaTemplate(config.eventId, text);
    setSaving(false);
    if (!result.ok) return toast.error(result.message || "Gagal menyimpan.");
    toast.success("Pesan WhatsApp disimpan.");
    router.refresh();
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} title="Pesan WhatsApp" description="Pesan ini terkirim ke setiap tamu dengan nama dan link undangannya sendiri." wide>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="grid content-start gap-4">
          <div>
            <p className="mb-2 text-sm font-medium">Mulai dari contoh</p>
            <div className="flex flex-wrap gap-2">{WA_PRESETS.map((preset) => <button key={preset.label} type="button" onClick={() => setText(preset.text)} className="min-h-10 rounded-full border bg-white px-4 text-sm font-semibold hover:border-gold">{preset.label}</button>)}</div>
          </div>
          <label className="text-sm font-medium">Isi pesan
            <textarea ref={area} className="field mt-1.5 min-h-64 font-[inherit] leading-relaxed" value={text} onChange={(e) => setText(e.target.value)} maxLength={1500} />
          </label>
          <div>
            <p className="mb-2 text-sm font-medium">Sisipkan data otomatis</p>
            <div className="flex flex-wrap gap-2">{WA_VARIABLES.map((v) => <button key={v.key} type="button" onClick={() => insert(v.key)} title={v.label} className="min-h-10 rounded-lg border border-dashed bg-pearl-2 px-3 font-mono text-xs font-semibold text-gold-deep hover:border-gold">{`{${v.key}}`}</button>)}</div>
            <p className="mt-2 text-xs text-slate-500">Setiap {"{nama}"} dan {"{link}"} diganti dengan data masing-masing tamu saat dikirim.</p>
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium">Tampilan di WhatsApp tamu{sample ? `, contoh untuk ${sample.name}` : ""}</p>
          <div className="rounded-2xl bg-[#e9e2d6] p-4">
            <div className="ml-auto max-w-[92%] whitespace-pre-line break-words rounded-2xl rounded-tr-sm bg-[#dcf8c6] p-3.5 text-[15px] leading-snug text-slate-900 shadow-sm">{preview || "Pesan masih kosong."}</div>
          </div>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <button type="button" onClick={() => setText(DEFAULT_WA_TEMPLATE)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600"><RotateCcw size={15} /> Kembalikan bawaan</button>
        <button type="button" onClick={save} disabled={saving} className="btn-primary">{saving ? <><Loader2 size={16} className="animate-spin" /> Menyimpan</> : "Simpan pesan"}</button>
      </div>
    </Dialog>
  );
}

// Antrean kirim: satu tombol per tamu. Browser memblokir banyak jendela sekaligus, jadi tiap kirim dibuka dengan satu klik.
export function WaQueueDialog({ open, onClose, config }: { open: boolean; onClose: () => void; config: WaConfig }) {
  const router = useRouter();
  const [tab, setTab] = useState<"unsent" | "sent" | "nophone">("unsent");
  const [done, setDone] = useState<Set<string>>(new Set());
  const [phones, setPhones] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const template = config.template || DEFAULT_WA_TEMPLATE;

  const hasPhone = (g: WaGuest) => Boolean(normalizePhone(g.phone));
  const isSent = (g: WaGuest) => Boolean(g.sentAt) || done.has(g.id);
  const lists = {
    unsent: config.guests.filter((g) => hasPhone(g) && !isSent(g)),
    sent: config.guests.filter((g) => hasPhone(g) && isSent(g)),
    nophone: config.guests.filter((g) => !hasPhone(g)),
  };

  const send = (guest: WaGuest, phone: string | null) => {
    const url = waUrl(phone, renderWa(template, guestVars(config.vars, guest)));
    if (!url) return toast.error("Nomor WhatsApp tamu ini tidak valid.");
    window.open(url, "_blank", "noopener,noreferrer");
    setDone((prev) => new Set(prev).add(guest.id));
    void markWaSent(guest.id).then(() => router.refresh());
  };

  const savePhone = async (guest: WaGuest) => {
    const value = (phones[guest.id] ?? "").trim();
    setBusy(guest.id);
    const result = await setGuestPhone(guest.id, value);
    setBusy(null);
    if (!result.ok) return toast.error(result.message || "Gagal menyimpan nomor.");
    toast.success("Nomor disimpan.");
    router.refresh();
  };

  const rows = lists[tab];
  return (
    <Dialog open={open} onClose={onClose} title="Kirim undangan lewat WhatsApp" description="Klik Kirim di tiap tamu. WhatsApp terbuka dengan pesan dan link undangan pribadinya, tinggal tekan kirim." wide>
      <div role="tablist" aria-label="Daftar tamu" className="mb-4 grid grid-cols-3 gap-1 rounded-2xl border bg-pearl-2/50 p-1">
        {([["unsent", "Belum dikirim"], ["sent", "Sudah dikirim"], ["nophone", "Tanpa nomor"]] as const).map(([value, label]) => (
          <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => setTab(value)} className={`min-h-12 rounded-xl px-1 text-sm font-semibold ${tab === value ? "bg-ink text-pearl" : "text-slate-600"}`}>
            {label}<span className="ml-1.5 rounded-full bg-white/20 px-1.5 text-xs">{lists[value].length}</span>
          </button>
        ))}
      </div>
      {tab === "nophone" && <p className="mb-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">Isi nomor WhatsApp tamu di sini, lalu mereka pindah ke daftar Belum dikirim.</p>}
      {rows.length === 0 ? <p className="py-10 text-center text-sm text-slate-500">{tab === "unsent" ? "Semua tamu bernomor sudah dikirimi undangan." : tab === "sent" ? "Belum ada undangan yang dikirim." : "Semua tamu sudah punya nomor."}</p> : (
        <ul className="divide-y rounded-2xl border bg-white">
          {rows.map((guest) => (
            <li key={guest.id} className="flex flex-wrap items-center gap-3 p-3.5">
              <div className="min-w-0 flex-1 basis-40">
                <p className="truncate font-semibold">{guest.name}</p>
                {tab === "nophone" ? null : <p className="text-xs text-slate-500">{guest.phone}{guest.sentAt ? ` · terkirim ${new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(guest.sentAt))}` : ""}</p>}
              </div>
              {tab === "nophone" ? (
                <div className="flex w-full gap-2 sm:w-auto">
                  <input className="field min-w-0 flex-1 sm:w-44" inputMode="tel" placeholder="0812 3456 7890" aria-label={`Nomor WhatsApp ${guest.name}`} value={phones[guest.id] ?? ""} onChange={(e) => setPhones((p) => ({ ...p, [guest.id]: e.target.value }))} />
                  <button type="button" onClick={() => savePhone(guest)} disabled={busy === guest.id || !(phones[guest.id] ?? "").trim()} className="btn-secondary shrink-0">{busy === guest.id ? <Loader2 size={16} className="animate-spin" /> : <><Phone size={15} /> Simpan</>}</button>
                </div>
              ) : tab === "sent" ? (
                <div className="flex items-center gap-2"><span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700"><Check size={16} /> Terkirim</span><button type="button" onClick={() => send(guest, guest.phone)} className="btn-secondary !min-h-10 !px-3 text-sm">Kirim lagi</button></div>
              ) : (
                <button type="button" onClick={() => send(guest, guest.phone)} className="btn-primary !bg-emerald-600 !text-white hover:!bg-emerald-700"><Send size={16} /> Kirim</button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}

export function WaButtons({ unsent, noPhone, onTemplate, onQueue }: { unsent: number; noPhone: number; onTemplate: () => void; onQueue: () => void }) {
  return (
    <>
      <button type="button" onClick={onQueue} className="btn-primary !bg-emerald-600 !text-white hover:!bg-emerald-700"><MessageCircle size={18} aria-hidden /> Kirim WhatsApp{unsent > 0 && <span className="rounded-full bg-white/25 px-2 text-xs">{unsent}</span>}</button>
      <button type="button" onClick={onTemplate} className="btn-secondary">Atur pesan</button>
      {noPhone > 0 && <span className="text-xs text-amber-700">{noPhone} tamu belum punya nomor</span>}
    </>
  );
}
