"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { renameProject, saveSetupDesign } from "@/app/(dashboard)/events/setup-actions";
import { AUTO_FLEX_THEMES } from "@/components/invitation/auto-flex/themes";
import { autoFlexOptions, isAutoFlexKey, type AutoFlexKey } from "@/components/invitation/auto-flex/catalog";
import type { Design } from "@/components/invitation/design";
import type { InvitationEvent } from "@/components/invitation/types";
import type { MusicState } from "./design-controls";
import { DesignStep } from "./design-step";
import { DataStep } from "./data-step";
import { Stepper } from "./stepper";

/**
 * Alur 3 tahap: nama proyek, template & desain, data undangan.
 * mode "setup" untuk draft baru (selesai = buka dashboard proyek); mode "edit" untuk tab Undangan proyek yang sudah jadi.
 */
export function InvitationSetup({ eventId, title, event, mode, initialStep }: { eventId: string; title: string; event: InvitationEvent; mode: "setup" | "edit"; initialStep: number }) {
  const router = useRouter();
  const setup = mode === "setup";
  const [step, setStep] = useState(initialStep);
  const [maxStep, setMaxStep] = useState(setup ? initialStep : 3);
  const [name, setName] = useState(title);
  const [template, setTemplate] = useState<AutoFlexKey>(isAutoFlexKey(event.template) ? event.template : "BLUSH_BLOSSOM");
  const [design, setDesign] = useState<Design>(event.design);
  const [music, setMusic] = useState<MusicState>({ file: null, previewUrl: null, savedUrl: event.musicUrl, title: event.musicTitle ?? "", clear: false });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, startTransition] = useTransition();

  const go = (next: number) => { setError(""); setNotice(""); setStep(next); setMaxStep((value) => Math.max(value, next)); window.scrollTo({ top: 0 }); };

  const chooseTemplate = (key: AutoFlexKey) => {
    if (key === template) return;
    // Ganti template = desain bawaan template itu, tapi pilihan foto dan data mempelai tetap.
    setTemplate(key);
    setDesign({ ...AUTO_FLEX_THEMES[key].design, autoFlex: autoFlexOptions(design.autoFlex) });
  };

  const saveName = () => startTransition(async () => {
    const form = new FormData(); form.set("eventId", eventId); form.set("title", name);
    const result = await renameProject(form);
    if (!result.ok) return setError(result.message || "Nama gagal disimpan.");
    router.refresh();
    if (setup) go(2); else setNotice("Nama proyek tersimpan.");
  });

  // Simpan template + desain, lalu (bila `canvasKey`) buka Javiera Studio yang disusun dari template tersebut.
  const saveDesign = (canvasKey?: AutoFlexKey) => startTransition(async () => {
    const key = canvasKey ?? template;
    const chosen = key === template ? design : { ...AUTO_FLEX_THEMES[key].design, autoFlex: autoFlexOptions(design.autoFlex) };
    if (canvasKey) { setTemplate(key); setDesign(chosen); }
    const form = new FormData();
    form.set("eventId", eventId); form.set("template", key); form.set("design", JSON.stringify(chosen)); form.set("musicTitle", music.title);
    if (music.file) form.set("musicFile", music.file);
    if (music.clear) form.set("clearMusic", "on");
    const result = await saveSetupDesign(form);
    if (!result.ok) return setError(result.message || "Desain gagal disimpan.");
    setMusic((current) => ({ ...current, file: null, clear: false, savedUrl: current.clear ? null : current.previewUrl ?? current.savedUrl }));
    if (canvasKey) { router.push(`/events/${eventId}/undangan?mode=canvas`); return; }
    router.refresh();
    if (setup) go(3); else setNotice("Desain tersimpan dan langsung tayang.");
  });

  const current: InvitationEvent = { ...event, template, design, musicUrl: music.clear ? null : music.previewUrl ?? music.savedUrl, musicTitle: music.title || null };

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Stepper step={step} maxStep={maxStep} onSelect={pending ? undefined : go} />
        {!setup && <Link href={`/invite/${event.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-gold-deep">Buka undangan <ExternalLink size={14} aria-hidden /></Link>}
      </div>
      {notice && <p role="status" className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"><Check size={16} aria-hidden />{notice}</p>}

      {step === 1 && (
        <div className="card mx-auto grid w-full max-w-xl gap-5 p-6 sm:p-8">
          <div><h1 className="text-2xl font-bold">Nama proyek</h1><p className="mt-1 text-sm text-slate-600">Nama ini hanya terlihat di dashboard, tidak di undangan.</p></div>
          <label className="grid gap-1.5 text-sm font-medium text-slate-700">Nama proyek<input className="field" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} /></label>
          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
          <div className="flex justify-end"><button type="button" disabled={pending} onClick={saveName} className="btn-primary">{pending ? "Menyimpan…" : setup ? <>Lanjut pilih template <ArrowRight size={16} aria-hidden /></> : "Simpan nama"}</button></div>
        </div>
      )}

      {step === 2 && (
        <DesignStep event={current} template={template} design={design} music={music} onTemplate={chooseTemplate} onDesign={setDesign} onMusic={setMusic}
          onBack={() => go(1)} backLabel="Kembali" onNext={() => saveDesign()} onCanvas={(key) => saveDesign(key)} nextLabel={setup ? "Simpan & lanjut isi data" : "Simpan desain"} pending={pending} error={error} />
      )}

      {step === 3 && (
        <DataStep eventId={eventId} event={current} onBack={() => go(2)} backLabel="Kembali" submitLabel={setup ? "Simpan & selesai" : "Simpan data"}
          onSaved={() => {
            if (setup) { router.push(`/events/${eventId}`); router.refresh(); }
            else { setNotice("Data undangan tersimpan dan langsung tayang."); router.refresh(); window.scrollTo({ top: 0 }); }
          }} />
      )}
    </div>
  );
}
