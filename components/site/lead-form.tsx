"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowLeft, Check, Loader2, MessageCircle } from "lucide-react";
import { submitLead, type LeadState } from "@/app/(site)/lead-action";

const initial: LeadState = { ok: false, message: "" };

const NEEDS = ["Perencanaan penuh", "Dekorasi", "Koordinasi hari-H", "Katering", "Rias dan busana", "Dokumentasi", "MC dan hiburan", "Undangan digital"];
const GUESTS = ["Di bawah 200", "200 sampai 500", "500 sampai 1.000", "Lebih dari 1.000"];
const BUDGETS = ["Di bawah Rp 50 juta", "Rp 50 sampai 100 juta", "Rp 100 sampai 250 juta", "Di atas Rp 250 juta"];
const STEPS = ["Kebutuhan", "Acara", "Kontak"];

function Submit({ dark }: { dark: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className={`${dark ? "btn-light" : "btn-solid"} min-w-0 flex-1 !px-4 text-[15px] disabled:opacity-60`}>
      {pending ? <><Loader2 size={18} className="animate-spin" aria-hidden /> Mengirim</> : <><MessageCircle size={18} className="shrink-0" aria-hidden /> <span className="sm:hidden">Kirim ke WhatsApp</span><span className="hidden sm:inline">Kirim dan lanjut ke WhatsApp</span></>}
    </button>
  );
}

// Formulir konsultasi tiga langkah. Semua kolom tetap di dalam satu <form>; langkah lain hanya disembunyikan
// sehingga isiannya ikut terkirim. Setelah tersimpan, pengunjung langsung diarahkan ke WhatsApp admin.
export function LeadForm({ packages = [], source = "kontak", dark = false }: { packages?: string[]; source?: string; dark?: boolean }) {
  const [state, action] = useActionState(submitLead, initial);
  const [step, setStep] = useState(0);
  const [budget, setBudget] = useState("");
  const [custom, setCustom] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!state.ok || !state.waUrl) return;
    const timer = window.setTimeout(() => window.location.assign(state.waUrl!), 1600);
    return () => window.clearTimeout(timer);
  }, [state]);

  const go = (next: number) => {
    setStep(next);
    top.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  const muted = dark ? "text-pearl/60" : "text-ink/55";
  const chip = `flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[15px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${dark
    ? "border-white/20 text-pearl/85 hover:border-pearl/60 has-[:checked]:border-pearl has-[:checked]:bg-pearl has-[:checked]:text-ink has-[:focus-visible]:outline-gold-soft"
    : "border-ink/15 text-ink/80 hover:border-ink/50 has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-pearl has-[:focus-visible]:outline-gold-deep"}`;
  const field = `mt-2 block min-h-12 w-full min-w-0 border-0 border-b bg-transparent px-0 text-[16px] ring-0 transition-colors focus:ring-0 ${dark
    ? "border-white/25 text-pearl placeholder:text-pearl/35 focus:border-gold-soft"
    : "border-ink/20 text-ink placeholder:text-ink/35 focus:border-ink"}`;
  const label = `block text-sm ${dark ? "text-pearl/75" : "text-ink/70"}`;
  const legend = "display text-[1.5rem] leading-tight sm:text-[1.75rem]";

  if (state.ok) {
    return (
      <div role="status" className={`rounded-[28px] p-8 sm:p-10 ${dark ? "bg-ink-2 text-pearl" : "bg-white text-ink"}`}>
        <span className={`grid h-12 w-12 place-items-center rounded-full ${dark ? "bg-pearl text-ink" : "bg-ink text-pearl"}`}><Check size={22} aria-hidden /></span>
        <p className="display mt-6 text-3xl">Terima kasih</p>
        <p className={`mt-3 text-pretty ${muted}`}>{state.message}</p>
        {state.waUrl && (
          <a href={state.waUrl} data-track="whatsapp" className={`${dark ? "btn-light" : "btn-solid"} mt-8`}>
            <MessageCircle size={18} aria-hidden /> Buka WhatsApp sekarang
          </a>
        )}
      </div>
    );
  }

  return (
    <div ref={top} className={`scroll-mt-28 rounded-[28px] p-6 sm:p-10 ${dark ? "bg-ink-2" : "bg-white shadow-[0_30px_80px_-40px_rgb(26_17_20/.35)]"}`}>
      <div className="flex items-center justify-between gap-4">
        <p className={`text-sm ${muted}`}>Langkah {step + 1} dari 3 <span className="sr-only">: {STEPS[step]}</span></p>
        <ol className="flex gap-1.5" aria-hidden>
          {STEPS.map((name, i) => <li key={name} className={`h-1 w-8 rounded-full transition-colors ${i <= step ? (dark ? "bg-gold-soft" : "bg-ink") : dark ? "bg-white/15" : "bg-ink/10"}`} />)}
        </ol>
      </div>

      <form action={action} className="mt-8">
        <input type="hidden" name="source" value={source} />
        <input type="hidden" name="budget" value={budget} />
        <div className="absolute -left-[9999px]" aria-hidden>
          <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>

        <fieldset aria-label="Kebutuhan" className={step === 0 ? "grid gap-8" : "hidden"}>
          <div>
            <h3 className={legend}>Apa yang bisa kami bantu?</h3>
            <p className={`mt-2 text-sm ${muted}`}>Pilih semua yang sesuai. Boleh dilewati bila belum yakin.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {NEEDS.map((need) => (
                <label key={need} className={chip}><input type="checkbox" name="needs" value={need} className="sr-only" />{need}</label>
              ))}
            </div>
          </div>
          {packages.length > 0 && (
            <div role="radiogroup" aria-label="Paket yang diminati">
              <p className={label}>Paket yang diminati</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {[...packages, "Belum tahu"].map((name) => (
                  <label key={name} className={chip}><input type="radio" name="packageInterest" value={name === "Belum tahu" ? "" : name} className="sr-only" />{name}</label>
                ))}
              </div>
            </div>
          )}
          <button type="button" onClick={() => go(1)} className={dark ? "btn-light" : "btn-solid"}>Lanjut</button>
        </fieldset>

        <fieldset aria-label="Acara" className={step === 1 ? "grid gap-8" : "hidden"}>
          <h3 className={legend}>Ceritakan sedikit tentang acaranya</h3>
          <label className={label}>Rencana tanggal
            <input name="eventDate" type="date" className={`${field} [color-scheme:light] ${dark ? "[color-scheme:dark]" : ""}`} />
          </label>
          <div role="radiogroup" aria-label="Perkiraan jumlah tamu">
            <p className={label}>Perkiraan jumlah tamu</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {GUESTS.map((value) => <label key={value} className={chip}><input type="radio" name="guests" value={value} className="sr-only" />{value}</label>)}
            </div>
          </div>
          <div role="radiogroup" aria-label="Perkiraan anggaran">
            <p className={label}>Perkiraan anggaran</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {BUDGETS.map((value) => (
                <label key={value} className={chip}>
                  <input type="radio" name="budgetChoice" value={value} checked={!custom && budget === value} onChange={() => { setCustom(false); setBudget(value); }} className="sr-only" />{value}
                </label>
              ))}
              <label className={chip}>
                <input type="radio" name="budgetChoice" value="custom" checked={custom} onChange={() => { setCustom(true); setBudget(""); }} className="sr-only" />Tulis sendiri
              </label>
            </div>
            {custom && (
              <label className={`${label} mt-5`}>Anggaran Anda
                <input autoFocus inputMode="numeric" maxLength={60} placeholder="Contoh: Rp 80 juta" value={budget} onChange={(e) => setBudget(e.target.value)} className={field} />
              </label>
            )}
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => go(0)} aria-label="Kembali" className="btn-ghost !px-4"><ArrowLeft size={18} aria-hidden /></button>
            <button type="button" onClick={() => go(2)} className={`${dark ? "btn-light" : "btn-solid"} flex-1`}>Lanjut</button>
          </div>
        </fieldset>

        <fieldset aria-label="Kontak" className={step === 2 ? "grid gap-7" : "hidden"}>
          <h3 className={legend}>Ke mana kami membalas?</h3>
          <div className="grid gap-7 sm:grid-cols-2">
            <label className={label}>Nama Anda<input name="name" required={step === 2} maxLength={100} autoComplete="name" placeholder="Nama lengkap" className={field} /></label>
            <label className={label}>Nomor WhatsApp<input name="phone" required={step === 2} type="tel" inputMode="tel" autoComplete="tel" maxLength={30} pattern="[0-9+()\-\s]{8,30}" title="Contoh: 0812 3456 7890" placeholder="0812 3456 7890" className={field} /></label>
          </div>
          <label className={label}>Email <span className={muted}>(opsional)</span><input name="email" type="email" autoComplete="email" maxLength={254} placeholder="nama@email.com" className={field} /></label>
          <label className={label}>Pesan atau pertanyaan <span className={muted}>(opsional)</span>
            <textarea name="message" rows={3} maxLength={1000} placeholder="Konsep, lokasi yang dipertimbangkan, atau hal lain" className={`${field} resize-none py-3`} />
          </label>
          {state.message && <p role="alert" className={`rounded-2xl px-4 py-3 text-sm ${dark ? "bg-rose-500/15 text-rose-100" : "bg-rose-50 text-rose-800"}`}>{state.message}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={() => go(1)} aria-label="Kembali" className="btn-ghost !px-4"><ArrowLeft size={18} aria-hidden /></button>
            <Submit dark={dark} />
          </div>
          <p className={`text-xs ${muted}`}>Data hanya dipakai untuk menghubungi Anda tentang konsultasi ini.</p>
        </fieldset>
      </form>
    </div>
  );
}
