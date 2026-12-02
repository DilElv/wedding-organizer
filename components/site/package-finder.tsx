"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { Check, Loader2, MessageCircle, Sparkles } from "lucide-react";
import { submitLead, type LeadState } from "@/app/(site)/lead-action";
import { formatJuta, suggestPackages, type MatchPackage } from "@/lib/package-match";

const BUDGETS = [50, 75, 100, 150, 250];
const GUESTS = [100, 200, 300, 500, 1000];
const NEEDS = ["Perencanaan penuh", "Dekorasi", "Koordinasi hari-H", "Katering", "Rias dan busana", "Dokumentasi", "MC dan hiburan", "Undangan digital"];
const initial: LeadState = { ok: false, message: "" };

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="btn-solid w-full disabled:opacity-60">
      {pending ? <><Loader2 size={18} className="animate-spin" aria-hidden /> Mengirim</> : <><MessageCircle size={18} aria-hidden /> Kirim ke admin lewat WhatsApp</>}
    </button>
  );
}

const chip = "flex min-h-11 max-w-full cursor-pointer items-center rounded-full border border-ink/15 px-3.5 text-sm sm:px-4 sm:text-[15px] font-medium text-ink/80 transition-colors hover:border-ink/50 has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-pearl has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-deep";
const field = "mt-2 block min-h-12 w-full min-w-0 rounded-2xl border border-ink/15 bg-white px-4 text-[16px] text-ink placeholder:text-ink/35 focus:border-ink focus:ring-0";

// Pengunjung memilih budget, jumlah tamu, dan kebutuhan; saran paket muncul seketika.
// Saat dikirim, data tersimpan sebagai lead (saran dihitung ulang di server) lalu diteruskan ke WhatsApp admin.
export function PackageFinder({ packages }: { packages: MatchPackage[] }) {
  const [state, action] = useActionState(submitLead, initial);
  const [budget, setBudget] = useState<number | null>(null);
  const [customBudget, setCustomBudget] = useState(false);
  const [guests, setGuests] = useState<number | null>(null);
  const [customGuests, setCustomGuests] = useState(false);
  const [needs, setNeeds] = useState<string[]>([]);
  const [chosen, setChosen] = useState("");

  const suggestions = useMemo(() => (budget ? suggestPackages(packages, { budget, guests, needs }) : []), [packages, budget, guests, needs]);
  useEffect(() => { if (chosen && !suggestions.some((s) => s.pkg.title === chosen)) setChosen(""); }, [suggestions, chosen]);
  useEffect(() => {
    if (!state.ok || !state.waUrl) return;
    const timer = window.setTimeout(() => window.location.assign(state.waUrl!), 1600);
    return () => window.clearTimeout(timer);
  }, [state]);

  const toggleNeed = (need: string) => setNeeds((list) => (list.includes(need) ? list.filter((n) => n !== need) : [...list, need]));

  if (state.ok) {
    return (
      <div role="status" className="rounded-[24px] bg-white p-6 sm:rounded-[28px] sm:p-10">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-ink text-pearl"><Check size={22} aria-hidden /></span>
        <p className="display mt-6 text-3xl">Terkirim</p>
        <p className="mt-3 text-ink/60">{state.message}</p>
        {state.waUrl && <a href={state.waUrl} data-track="whatsapp" className="btn-solid mt-8"><MessageCircle size={18} aria-hidden /> Buka WhatsApp sekarang</a>}
      </div>
    );
  }

  return (
    <form action={action} className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_.9fr] lg:items-start">
      <input type="hidden" name="source" value="paket_custom" />
      <input type="hidden" name="budgetJuta" value={budget ?? ""} />
      <input type="hidden" name="budget" value={budget ? formatJuta(budget) : ""} />
      <input type="hidden" name="guestCount" value={guests ?? ""} />
      <input type="hidden" name="packageInterest" value={chosen} />
      {needs.map((need) => <input key={need} type="hidden" name="needs" value={need} />)}
      <div className="absolute -left-[9999px]" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      <div className="grid min-w-0 grid-cols-1 gap-7 rounded-[24px] bg-white p-5 sm:gap-8 sm:rounded-[28px] sm:p-9">
        <div role="radiogroup" aria-label="Budget">
          <p className="display text-lg sm:text-xl">Berapa budget Anda?</p>
          <div className="mt-3 flex flex-wrap gap-2 sm:mt-4">
            {BUDGETS.map((value) => (
              <label key={value} className={chip}><input type="radio" name="budgetPick" className="sr-only" checked={!customBudget && budget === value} onChange={() => { setCustomBudget(false); setBudget(value); }} />{value === 250 ? "250 juta ke atas" : `${value} juta`}</label>
            ))}
            <label className={chip}><input type="radio" name="budgetPick" className="sr-only" checked={customBudget} onChange={() => { setCustomBudget(true); setBudget(null); }} />Tulis sendiri</label>
          </div>
          {customBudget && (
            <label className="mt-4 block text-sm text-ink/65">Budget dalam juta rupiah
              <input autoFocus type="number" min={1} inputMode="numeric" placeholder="Contoh: 80" className={field} onChange={(e) => setBudget(Number(e.target.value) > 0 ? Number(e.target.value) : null)} />
            </label>
          )}
        </div>

        <div role="radiogroup" aria-label="Jumlah tamu">
          <p className="display text-lg sm:text-xl">Kira-kira berapa tamu?</p>
          <div className="mt-3 flex flex-wrap gap-2 sm:mt-4">
            {GUESTS.map((value) => (
              <label key={value} className={chip}><input type="radio" name="guestPick" className="sr-only" checked={!customGuests && guests === value} onChange={() => { setCustomGuests(false); setGuests(value); }} />{value === 1000 ? "1.000+" : value}</label>
            ))}
            <label className={chip}><input type="radio" name="guestPick" className="sr-only" checked={customGuests} onChange={() => { setCustomGuests(true); setGuests(null); }} />Tulis sendiri</label>
          </div>
          {customGuests && (
            <label className="mt-4 block text-sm text-ink/65">Jumlah tamu
              <input autoFocus type="number" min={1} inputMode="numeric" placeholder="Contoh: 350" className={field} onChange={(e) => setGuests(Number(e.target.value) > 0 ? Number(e.target.value) : null)} />
            </label>
          )}
        </div>

        <div>
          <p className="display text-lg sm:text-xl">Apa saja yang dibutuhkan?</p>
          <div className="mt-3 flex flex-wrap gap-2 sm:mt-4">
            {NEEDS.map((need) => (
              <label key={need} className={chip}><input type="checkbox" className="sr-only" checked={needs.includes(need)} onChange={() => toggleNeed(need)} />{need}</label>
            ))}
          </div>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 sm:gap-6 lg:sticky lg:top-28">
        <div className="on-dark rounded-[24px] bg-ink p-5 text-pearl sm:rounded-[28px] sm:p-8" aria-live="polite">
          <p className="flex items-center gap-2 text-sm text-gold-soft"><Sparkles size={16} aria-hidden /> Saran untuk Anda</p>
          {!budget ? (
            <p className="mt-4 text-pearl/70">Pilih budget dulu, saran paket muncul di sini.</p>
          ) : suggestions.length === 0 ? (
            <div className="mt-4">
              <p className="display text-xl leading-snug sm:text-2xl">Belum ada paket yang pas dengan budget ini.</p>
              <p className="mt-2 text-pearl/70">Kirim data Anda, admin kami akan meracik paket custom yang sesuai.</p>
            </div>
          ) : (
            <ul className="mt-5 grid gap-3">
              {suggestions.map((s, i) => {
                const picked = chosen === s.pkg.title;
                return (
                  <li key={s.pkg.slug}>
                    <button type="button" onClick={() => setChosen(picked ? "" : s.pkg.title)} aria-pressed={picked}
                      className={`w-full min-w-0 rounded-2xl border p-4 text-left sm:p-5 transition-colors ${picked ? "border-pearl bg-pearl text-ink" : "border-white/15 hover:border-white/40"}`}>
                      <span className="flex flex-col items-start gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                        <span className="display break-words text-xl sm:text-2xl">{s.pkg.title}</span>
                        <span className={`shrink-0 text-sm ${picked ? "text-ink/60" : "text-pearl/60"}`}>{i === 0 ? "Paling pas" : "Alternatif"}</span>
                      </span>
                      {s.price && <span className="mt-1 block font-semibold">{s.pkg.price || formatJuta(s.price)}</span>}
                      <span className={`mt-3 block text-sm ${picked ? "text-ink/70" : "text-pearl/70"}`}>{s.reasons.join(". ")}.</span>
                      <span className={`mt-3 block text-sm font-semibold ${picked ? "text-ink" : "text-gold-soft"}`}>{picked ? "Dipilih" : "Pilih paket ini"}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 rounded-[24px] bg-white p-5 sm:rounded-[28px] sm:p-8">
          <p className="display text-lg sm:text-xl">Kirim ke admin</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <label className="block text-sm text-ink/65">Nama<input name="name" required maxLength={100} autoComplete="name" placeholder="Nama lengkap" className={field} /></label>
            <label className="block text-sm text-ink/65">Nomor WhatsApp<input name="phone" required type="tel" inputMode="tel" autoComplete="tel" maxLength={30} pattern="[0-9+()\-\s]{8,30}" title="Contoh: 0812 3456 7890" placeholder="0812 3456 7890" className={field} /></label>
          </div>
          <label className="block text-sm text-ink/65">Rencana tanggal <span className="text-ink/40">(opsional)</span><input name="eventDate" type="date" className={`${field} appearance-none text-left`} /></label>
          <label className="block text-sm text-ink/65">Catatan <span className="text-ink/40">(opsional)</span><textarea name="message" rows={2} maxLength={1000} placeholder="Konsep atau permintaan khusus" className={`${field} resize-none py-3`} /></label>
          {state.message && <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{state.message}</p>}
          <Submit />
        </div>
      </div>
    </form>
  );
}
