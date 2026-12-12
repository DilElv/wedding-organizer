"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { createDraftProject, type SetupResult } from "@/app/(dashboard)/events/setup-actions";
import { Stepper } from "./stepper";

/** Tahap 1 untuk proyek baru: cukup nama. Proyek langsung tersimpan sebagai draft. */
export function NewProjectStep() {
  const [state, action, pending] = useActionState<SetupResult, FormData>(createDraftProject, { ok: false });
  return (
    <div className="mx-auto grid max-w-xl gap-8 py-6">
      <Stepper step={1} maxStep={1} />
      <form action={action} className="card grid gap-5 p-6 sm:p-8">
        <div>
          <h1 className="text-2xl font-bold">Buat proyek baru</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Beri nama proyek dulu. Template, desain, dan data mempelai diisi di tahap berikutnya. Progres tersimpan otomatis sebagai draft.</p>
        </div>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          Nama proyek
          <input name="title" className="field" required minLength={3} maxLength={120} autoFocus placeholder="Contoh: Pernikahan Daffa & Luffia" />
        </label>
        {state.message && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{state.message}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/events" className="btn-secondary">Batal</Link>
          <button type="submit" disabled={pending} className="btn-primary">{pending ? "Menyimpan…" : <>Lanjut pilih template <ArrowRight size={16} aria-hidden /></>}</button>
        </div>
      </form>
    </div>
  );
}
