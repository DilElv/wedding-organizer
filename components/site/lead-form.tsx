"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";
import { submitLead, type LeadState } from "@/app/(site)/lead-action";

const initial: LeadState = { ok: false, message: "" };

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="btn-gold w-full disabled:opacity-60">
      {pending ? <><Loader2 size={18} className="animate-spin" aria-hidden /> Mengirim...</> : <><Send size={17} aria-hidden /> {label}</>}
    </button>
  );
}

const control = "mt-1.5 block min-h-12 min-w-0 max-w-full w-full rounded-xl border bg-white/90 px-4 text-[16px] text-ink placeholder:text-ink/40 hairline focus:border-gold focus-visible:outline-gold";

// compact = versi pendek (3 kolom) untuk ajakan di bagian bawah beranda.
export function LeadForm({ packages = [], compact = false, source = "kontak", dark = false }: { packages?: string[]; compact?: boolean; source?: string; dark?: boolean }) {
  const [state, action] = useActionState(submitLead, initial);

  if (state.ok) {
    return (
      <div role="status" className={`rounded-2xl border hairline p-8 text-center ${dark ? "bg-ink-2/60 text-pearl" : "bg-white text-ink"}`}>
        <CheckCircle2 className="mx-auto text-gold" size={40} aria-hidden />
        <p className="mt-4 font-sdisplay text-2xl">Terima kasih</p>
        <p className="mt-2 text-pretty opacity-80">{state.message}</p>
        {state.waUrl && (
          <a href={state.waUrl} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-gold mt-6">
            <MessageCircle size={18} aria-hidden /> Lanjut chat WhatsApp
          </a>
        )}
      </div>
    );
  }

  const label = `block min-w-0 text-sm font-medium ${dark ? "text-pearl/85" : "text-ink/80"}`;
  return (
    <form action={action} className="grid gap-4" noValidate={false}>
      <input type="hidden" name="source" value={source} />
      <div className="absolute -left-[9999px]" aria-hidden>
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className={compact ? "grid gap-4 sm:grid-cols-2" : "grid gap-4"}>
        <label className={label}>Nama Anda<input name="name" required maxLength={100} autoComplete="name" placeholder="Nama lengkap" className={control} /></label>
        <label className={label}>Nomor WhatsApp<input name="phone" required type="tel" inputMode="tel" autoComplete="tel" maxLength={30} placeholder="0812 3456 7890" className={control} /></label>
      </div>
      <div className={compact ? "grid gap-4 sm:grid-cols-2" : "grid gap-4 sm:grid-cols-2"}>
        <label className={label}>Rencana tanggal acara<input name="eventDate" type="date" className={`${control} [min-inline-size:0]`} style={{ minWidth: 0, maxWidth: "100%" }} /></label>
        {packages.length > 0 ? (
          <label className={label}>Paket yang diminati
            <select name="packageInterest" defaultValue="" className={control}>
              <option value="">Belum tahu, mau konsultasi dulu</option>
              {packages.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
        ) : (
          <label className={label}>Email (opsional)<input name="email" type="email" autoComplete="email" maxLength={254} placeholder="nama@email.com" className={control} /></label>
        )}
      </div>
      {!compact && (
        <>
          {packages.length > 0 && <label className={label}>Email (opsional)<input name="email" type="email" autoComplete="email" maxLength={254} placeholder="nama@email.com" className={control} /></label>}
          <label className={label}>Perkiraan anggaran (opsional)
            <select name="budget" defaultValue="" className={control}>
              <option value="">Pilih perkiraan</option>
              <option>Di bawah Rp 50 juta</option>
              <option>Rp 50 sampai 100 juta</option>
              <option>Rp 100 sampai 250 juta</option>
              <option>Di atas Rp 250 juta</option>
            </select>
          </label>
          <label className={label}>Ceritakan harapan Anda (opsional)
            <textarea name="message" rows={4} maxLength={1000} placeholder="Konsep, jumlah tamu, lokasi yang dipertimbangkan..." className={`${control} py-3`} />
          </label>
        </>
      )}
      {state.message && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{state.message}</p>}
      <Submit label="Minta konsultasi gratis" />
      <p className={`text-center text-xs ${dark ? "text-pearl/60" : "text-ink/55"}`}>Data hanya dipakai untuk menghubungi Anda terkait konsultasi.</p>
    </form>
  );
}
