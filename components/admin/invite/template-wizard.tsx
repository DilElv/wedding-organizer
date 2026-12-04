"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, Check, MapPin, Palette, Users } from "lucide-react";
import { createReadyInvitation } from "@/app/(dashboard)/events/actions";
import { GuidedInput, GuidedTextarea } from "./character-note";
import { googleFontsHref, type Palette as ThemePalette } from "@/components/invitation/design";

export type TemplateCardInfo = {
  key: string;
  title: string;
  label: string;
  category: string;
  mood: string;
  tags: string[];
  palette: ThemePalette;
  fonts: { display: string; body: string; script: string };
  coverVariant: string;
};

type Result = { ok: boolean; eventId?: string; message?: string };

const PARTS = [
  ["01", "Cover / sampul", "Nama mempelai, tanggal, tamu, tombol buka"],
  ["02", "Pembuka & profil", "Salam, doa, foto, nama, dan orang tua"],
  ["03", "Save the date", "Hitung mundur hari hingga detik"],
  ["04", "Detail acara", "Akad dan resepsi secara terpisah"],
  ["05", "Lokasi & peta", "Alamat, navigasi, dan Google Maps"],
  ["06", "Galeri, RSVP & penutup", "Galeri opsional, ucapan, dan amplop digital"],
];

function PreviewCard({ template, large = false }: { template: TemplateCardInfo; large?: boolean }) {
  const palette = template.palette;
  const fonts = googleFontsHref(template.fonts);
  const flourishes = template.coverVariant.includes("java") || template.coverVariant.includes("jawa") || template.coverVariant.includes("arch");
  const image = template.category === "Enchanted Java" ? "/studio/scenes/pasangan-taman.webp"
    : template.category === "Royal & Maroon" ? "/studio/scenes/resepsi.webp"
    : template.category === "Rustic Botanical" ? "/studio/scenes/bunga-mawar.webp"
    : template.category === "Classic Sage" ? "/studio/scenes/rumah-kaca.webp"
    : template.category === "Modern Minimalist" ? "/studio/scenes/pasangan-modern.webp"
    : "/studio/scenes/dekorasi.webp";
  return (
    <div className={`relative isolate flex ${large ? "min-h-[27rem]" : "min-h-[14rem]"} overflow-hidden rounded-2xl border border-black/10 p-5 text-center shadow-inner sm:p-7`}
      style={{ background: `linear-gradient(180deg, color-mix(in srgb, ${palette.bg} 66%, transparent), ${palette.bg} 92%), url("${image}") center 38% / cover`, color: palette.ink, fontFamily: `"${template.fonts.body}", serif` }}>
      {large && fonts && <link rel="stylesheet" href={fonts} />}
      <div aria-hidden className="pointer-events-none absolute inset-2 rounded-[1.25rem] border opacity-50" style={{ borderColor: palette.accent }} />
      <div aria-hidden className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full blur-2xl opacity-20" style={{ background: palette.accent }} />
      {flourishes && <>
        <span aria-hidden className="pointer-events-none absolute -left-7 top-1/2 h-36 w-24 -translate-y-1/2 rounded-r-full border border-current opacity-25" />
        <span aria-hidden className="pointer-events-none absolute -right-7 top-1/2 h-36 w-24 -translate-y-1/2 rounded-l-full border border-current opacity-25" />
      </>}
      <div className="relative z-10 m-auto grid w-full justify-items-center gap-2">
        <span className="rounded-full border px-3 py-1 text-[9px] font-semibold uppercase tracking-[.28em]" style={{ borderColor: `${palette.accent}80`, color: palette.accent }}>{template.category}</span>
        <p className="mt-2 text-[9px] uppercase tracking-[.35em] opacity-70">The Wedding Of</p>
        <p className="max-w-full text-balance text-3xl leading-tight sm:text-4xl" style={{ fontFamily: `"${template.fonts.script}", cursive`, overflowWrap: "anywhere" }}>Anisa <span className="text-[.58em]" style={{ color: palette.accent }}>&amp;</span> Rizky</p>
        <span aria-hidden className="my-1 h-px w-14" style={{ background: palette.accent }} />
        <p className="text-[10px] uppercase tracking-[.22em]">Minggu · 08 November 2026</p>
        <span className="mt-2 rounded-full px-4 py-2 text-[9px] font-semibold uppercase tracking-[.16em]" style={{ background: palette.btn, color: palette.onBtn }}>Buka Undangan</span>
      </div>
    </div>
  );
}

function TextField({ name, label, ideal, maxLength, placeholder, required = false }: { name: string; label: string; ideal: number; maxLength: number; placeholder?: string; required?: boolean }) {
  return <label className="grid gap-1.5 text-sm font-medium text-slate-700">{label}
    <GuidedInput name={name} className="field" ideal={ideal} maxLength={maxLength} placeholder={placeholder} required={required} />
  </label>;
}

export function TemplateWizard({ templates }: { templates: TemplateCardInfo[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [category, setCategory] = useState("Semua tema");
  const [result, submit, pending] = useActionState<Result, FormData>(async (_previous, form) => createReadyInvitation(form), { ok: false });
  const router = useRouter();
  const active = templates.find((template) => template.key === selected) ?? null;
  const categories = useMemo(() => ["Semua tema", ...Array.from(new Set(templates.map((template) => template.category)))], [templates]);
  const filtered = category === "Semua tema" ? templates : templates.filter((template) => template.category === category);

  useEffect(() => {
    if (result.ok && result.eventId) router.push(`/events/${result.eventId}`);
  }, [result, router]);

  if (!active) {
    return (
      <div className="grid gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-gold-deep">Galeri Template Wedding</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Pilih template undangan</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Pilih tampilan, isi data acara sekali, lalu undangan langsung tayang. Setiap template memakai struktur enam bagian yang sama.</p></div>
          <Link href="/events" className="btn-secondary"><ArrowLeft size={16} /> Kembali ke proyek</Link>
        </header>
        <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Kategori tema">
          {categories.map((item) => <button key={item} type="button" role="tab" aria-selected={category === item} onClick={() => setCategory(item)} className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold ${category === item ? "border-ink bg-ink text-white" : "bg-white text-slate-600 hover:border-gold"}`}>{item}</button>)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((template) => (
            <article key={template.key} className="card overflow-hidden p-3 sm:p-4">
              <PreviewCard template={template} />
              <div className="grid gap-2 p-1 pt-4">
                <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="font-semibold">{template.title}</h2>{template.title !== template.label && <p className="mt-0.5 text-xs text-slate-500">{template.label}</p>}</div><span className="rounded-full bg-pearl-2 px-2.5 py-1 text-[10px] font-semibold text-slate-600">{template.category}</span></div>
                <p className="line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">{template.mood}</p>
                <div className="flex flex-wrap gap-1.5">{template.tags.slice(0, 3).map((tag) => <span key={tag} className="rounded-full border px-2 py-1 text-[10px] text-slate-500">{tag}</span>)}</div>
                <button type="button" onClick={() => setSelected(template.key)} className="btn-primary mt-1 w-full"><Check size={16} /> Pilih template</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><button type="button" onClick={() => setSelected(null)} className="mb-3 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-gold-deep hover:underline"><ArrowLeft size={15} /> Ganti template</button><h1 className="text-3xl font-bold tracking-tight">Isi data undangan</h1><p className="mt-2 text-sm text-slate-600">Setelah disimpan, undangan langsung tayang dan bisa dibagikan. Foto, galeri, RSVP, dan amplop digital dapat dilengkapi kapan saja.</p></div>
      </header>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <form action={submit} className="card grid gap-6 p-4 sm:p-6">
          <input type="hidden" name="template" value={active.key} />
          <section className="grid gap-4" aria-labelledby="new-couple">
            <div className="flex items-center gap-2"><Users size={18} className="text-gold-deep" /><h2 id="new-couple" className="font-bold">Mempelai & sampul</h2></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="groom" label="Nama lengkap mempelai pria" ideal={25} maxLength={100} placeholder="Muhammad Daffa" required />
              <TextField name="bride" label="Nama lengkap mempelai wanita" ideal={25} maxLength={100} placeholder="Luffia Annisa" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="groomParents" label="Nama kedua orang tua mempelai pria (opsional)" ideal={45} maxLength={200} placeholder="Bapak ... dan Ibu ..." />
              <TextField name="brideParents" label="Nama kedua orang tua mempelai wanita (opsional)" ideal={45} maxLength={200} placeholder="Bapak ... dan Ibu ..." />
            </div>
            <TextField name="title" label="Judul undangan (opsional)" ideal={40} maxLength={160} placeholder="Otomatis mengikuti nama mempelai" />
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">Salam pembuka (opsional)
              <GuidedTextarea name="greetingText" className="field min-h-24" ideal={160} maxLength={800} placeholder="Dengan memohon rahmat dan ridha Tuhan, kami mengundang Anda..." />
            </label>
          </section>

          <section className="grid gap-4 border-t pt-5" aria-labelledby="new-date">
            <div className="flex items-center gap-2"><CalendarDays size={18} className="text-gold-deep" /><h2 id="new-date" className="font-bold">Save the date & acara</h2></div>
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">Tanggal dan waktu acara
              <input className="field" type="datetime-local" name="date" required />
              <span className="text-xs font-normal text-slate-500">Zona waktu WIB (Asia/Jakarta).</span>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="akadTime" label="Rentang jam akad nikah (WIB)" ideal={30} maxLength={60} placeholder="08.00 – 10.00" />
              <TextField name="receptionTime" label="Rentang jam resepsi (WIB)" ideal={30} maxLength={60} placeholder="11.00 – 13.00" />
            </div>
          </section>

          <section className="grid gap-4 border-t pt-5" aria-labelledby="new-place">
            <div className="flex items-center gap-2"><MapPin size={18} className="text-gold-deep" /><h2 id="new-place" className="font-bold">Lokasi & peta</h2></div>
            <p className="text-xs leading-5 text-slate-500">Isi nama tempat dan alamat terpisah bila akad dan resepsi berlangsung di lokasi berbeda. Kolom utama dipakai untuk pin peta umum.</p>
            <TextField name="venue" label="Nama tempat utama / peta" ideal={35} maxLength={160} placeholder="Gedung Serbaguna Cendana" required />
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">Alamat utama / peta
              <GuidedTextarea name="address" className="field min-h-24" ideal={100} maxLength={500} placeholder="Jalan, kelurahan, kota, provinsi" required />
            </label>
            <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
              <TextField name="akadVenue" label="Nama tempat akad (opsional)" ideal={35} maxLength={160} placeholder="Kosongkan jika sama" />
              <TextField name="receptionVenue" label="Nama tempat resepsi (opsional)" ideal={35} maxLength={160} placeholder="Kosongkan jika sama" />
              <label className="grid gap-1.5 text-sm font-medium text-slate-700">Alamat akad (opsional)<GuidedTextarea name="akadAddress" className="field min-h-24" ideal={100} maxLength={500} placeholder="Kosongkan jika sama" /></label>
              <label className="grid gap-1.5 text-sm font-medium text-slate-700">Alamat resepsi (opsional)<GuidedTextarea name="receptionAddress" className="field min-h-24" ideal={100} maxLength={500} placeholder="Kosongkan jika sama" /></label>
            </div>
            <TextField name="mapsUrl" label="Tautan Google Maps (opsional)" ideal={50} maxLength={2000} placeholder="https://maps.app.goo.gl/..." />
          </section>

          <label className="grid gap-1.5 border-t pt-5 text-sm font-medium text-slate-700">Salam penutup (opsional)
            <GuidedTextarea name="closingMessage" className="field min-h-24" ideal={160} maxLength={800} placeholder="Terima kasih atas kehadiran dan doa restu Anda." />
          </label>
          {result.message && !result.ok && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{result.message}</p>}
          <button type="submit" disabled={pending} className="btn-primary w-full sm:w-auto">{pending ? "Menyimpan & menerbitkan..." : "Simpan / Publish"}<ArrowRight size={16} /></button>
        </form>

        <aside className="grid gap-4 xl:sticky xl:top-20">
          <div className="card grid gap-3 p-4"><div className="flex items-center gap-2"><Palette size={17} className="text-gold-deep" /><h2 className="font-bold">Template terpilih</h2></div><PreviewCard template={active} large /><div><p className="font-semibold">{active.title}</p><p className="mt-1 text-xs leading-5 text-slate-500">{active.mood}</p></div></div>
          <div className="card p-4"><h2 className="font-bold">6 bagian standar</h2><ol className="mt-3 grid gap-3">{PARTS.map(([number, title, hint]) => <li key={number} className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-pearl-2 text-xs font-bold text-gold-deep">{number}</span><span><span className="block text-sm font-semibold">{title}</span><span className="block text-xs leading-5 text-slate-500">{hint}</span></span></li>)}</ol></div>
        </aside>
      </div>
    </div>
  );
}
