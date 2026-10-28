"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Forward, Loader2, MessageCircle, Phone, RotateCcw, Send } from "lucide-react";
import { toast } from "sonner";
import { Dialog } from "@/components/ui/dialog";
import { markWaSent, saveWaFallback, saveWaTemplate, setGuestPhone } from "@/app/(dashboard)/guests/actions";
import { DEFAULT_WA_TEMPLATE, WA_PRESETS, WA_VARIABLES, guestVars, normalizePhone, renderWa, waUrl, type WaEventVars } from "@/lib/whatsapp";

export type WaGuest = { id: string; name: string; phone: string | null; token: string; sentAt: string | null };
export type WaConfig = { eventId: string; template: string; fallback: string; vars: WaEventVars; guests: WaGuest[] };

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
// Nomor cadangan: tamu tanpa nomor dikirim ke satu nomor milik admin, lalu pesannya diteruskan manual ke kontak tamu.
export function WaQueueDialog({ open, onClose, config }: { open: boolean; onClose: () => void; config: WaConfig }) {
  const router = useRouter();
  const [tab, setTab] = useState<"unsent" | "sent" | "nophone">("unsent");
  const [done, setDone] = useState<Set<string>>(new Set());
  const [phones, setPhones] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [fallback, setFallback] = useState(config.fallback);
  const [savedFallback, setSavedFallback] = useState(config.fallback);
  const [allToOne, setAllToOne] = useState(false);
  const [savingFallback, setSavingFallback] = useState(false);
  const template = config.template || DEFAULT_WA_TEMPLATE;

  const fallbackOk = Boolean(normalizePhone(savedFallback));
  const ownPhone = (g: WaGuest) => (normalizePhone(g.phone) ? g.phone : null);
  const target = (g: WaGuest) => (allToOne && fallbackOk ? savedFallback : ownPhone(g) ?? (fallbackOk ? savedFallback : null));
  const viaFallback = (g: WaGuest) => Boolean(target(g)) && target(g) === savedFallback && target(g) !== ownPhone(g);
  const isSent = (g: WaGuest) => Boolean(g.sentAt) || done.has(g.id);
  const lists = {
    unsent: config.guests.filter((g) => Boolean(target(g)) && !isSent(g)),
    sent: config.guests.filter((g) => Boolean(target(g)) && isSent(g)),
    nophone: config.guests.filter((g) => !target(g)),
  };

  const send = (guest: WaGuest) => {
    const phone = target(guest);
    const url = waUrl(phone, renderWa(template, guestVars(config.vars, guest)));
    if (!url) return toast.error("Nomor WhatsApp tujuan tidak valid.");
    window.open(url, "_blank", "noopener,noreferrer");
    setDone((prev) => new Set(prev).add(guest.id));
    void markWaSent(guest.id).then(() => router.refresh());
  };

  const savePhone = async (guest: WaGuest) => {
    setBusy(guest.id);
    const result = await setGuestPhone(guest.id, (phones[guest.id] ?? "").trim());
    setBusy(null);
    if (!result.ok) return toast.error(result.message || "Gagal menyimpan nomor.");
    toast.success("Nomor disimpan.");
    router.refresh();
  };

  const saveFallback = async () => {
    setSavingFallback(true);
    const result = await saveWaFallback(config.eventId, fallback);
    setSavingFallback(false);
    if (!result.ok) return toast.error(result.message || "Gagal menyimpan nomor.");
    setSavedFallback(fallback.trim());
    if (!fallback.trim()) setAllToOne(false);
    toast.success(fallback.trim() ? "Nomor cadangan disimpan." : "Nomor cadangan dihapus.");
    router.refresh();
  };

  const rows = lists[tab];
  return (
    <Dialog open={open} onClose={onClose} title="Kirim undangan lewat WhatsApp" description="Klik Kirim di tiap tamu. WhatsApp terbuka dengan pesan dan link undangan pribadinya, tinggal tekan kirim." wide>
      <section className="mb-5 rounded-2xl border bg-pearl-2/50 p-4" aria-labelledby="wa-fallback">
        <h4 id="wa-fallback" className="flex items-center gap-2 font-semibold"><Forward size={17} className="text-gold-deep" aria-hidden /> Kirim ke satu nomor saja</h4>
        <p className="mt-1 text-sm text-slate-600">Belum punya nomor tamu? Isi nomor WhatsApp Anda sendiri. Semua pesan masuk ke chat Anda, lalu tinggal diteruskan ke kontak masing-masing tamu.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input className="field min-w-0 flex-1 basis-48" inputMode="tel" placeholder="0812 3456 7890" aria-label="Nomor WhatsApp penerima semua pesan" value={fallback} onChange={(e) => setFallback(e.target.value)} />
          <button type="button" onClick={saveFallback} disabled={savingFallback || fallback.trim() === savedFallback} className="btn-secondary shrink-0">{savingFallback ? <Loader2 size={16} className="animate-spin" /> : "Simpan nomor"}</button>
        </div>
        {fallbackOk && (
          <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
            <input type="checkbox" checked={allToOne} onChange={(e) => setAllToOne(e.target.checked)} className="h-5 w-5 accent-gold" />
            Kirim juga tamu yang sudah punya nomor ke nomor ini
          </label>
        )}
      </section>

      <div role="tablist" aria-label="Daftar tamu" className="mb-4 grid grid-cols-3 gap-1 rounded-2xl border bg-pearl-2/50 p-1">
        {([["unsent", "Belum dikirim"], ["sent", "Sudah dikirim"], ["nophone", "Tanpa nomor"]] as const).map(([value, label]) => (
          <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => setTab(value)} className={`min-h-12 rounded-xl px-1 text-sm font-semibold ${tab === value ? "bg-ink text-pearl" : "text-slate-600"}`}>
            {label}<span className="ml-1.5 rounded-full bg-white/20 px-1.5 text-xs">{lists[value].length}</span>
          </button>
        ))}
      </div>
      {tab === "nophone" && <p className="mb-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">Isi nomor WhatsApp tamu di sini, atau simpan satu nomor di atas agar semuanya bisa dikirim.</p>}
      {rows.length === 0 ? <p className="py-10 text-center text-sm text-slate-500">{tab === "unsent" ? "Semua undangan sudah dikirim." : tab === "sent" ? "Belum ada undangan yang dikirim." : "Semua tamu sudah punya tujuan kirim."}</p> : (
        <ul className="divide-y rounded-2xl border bg-white">
          {rows.map((guest) => (
            <li key={guest.id} className="flex flex-wrap items-center gap-3 p-3.5">
              <div className="min-w-0 flex-1 basis-40">
                <p className="truncate font-semibold">{guest.name}</p>
                {tab !== "nophone" && (
                  <p className="text-xs text-slate-500">
                    {viaFallback(guest) ? `Lewat nomor Anda (${savedFallback})` : guest.phone}
                    {guest.sentAt ? ` · terkirim ${new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(guest.sentAt))}` : ""}
                  </p>
                )}
              </div>
              {tab === "nophone" ? (
                <div className="flex w-full gap-2 sm:w-auto">
                  <input className="field min-w-0 flex-1 sm:w-44" inputMode="tel" placeholder="0812 3456 7890" aria-label={`Nomor WhatsApp ${guest.name}`} value={phones[guest.id] ?? ""} onChange={(e) => setPhones((p) => ({ ...p, [guest.id]: e.target.value }))} />
                  <button type="button" onClick={() => savePhone(guest)} disabled={busy === guest.id || !(phones[guest.id] ?? "").trim()} className="btn-secondary shrink-0">{busy === guest.id ? <Loader2 size={16} className="animate-spin" /> : <><Phone size={15} /> Simpan</>}</button>
                </div>
              ) : tab === "sent" ? (
                <div className="flex items-center gap-2"><span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700"><Check size={16} /> Terkirim</span><button type="button" onClick={() => send(guest)} className="btn-secondary !min-h-10 !px-3 text-sm">Kirim lagi</button></div>
              ) : (
                <button type="button" onClick={() => send(guest)} className="btn-primary !bg-emerald-600 !text-white hover:!bg-emerald-700"><Send size={16} /> Kirim</button>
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
