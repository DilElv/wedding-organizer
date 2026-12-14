"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, Check, Crop, Eye, Gift, Heart, ImagePlus, MapPin, MessageSquareText, Plus, Trash2, X } from "lucide-react";
import { saveAutoFlexInvitation } from "@/app/(dashboard)/events/auto-flex-actions";
import { autoFlexOptions } from "@/components/invitation/auto-flex/catalog";
import { AR_RUM } from "@/components/invitation/auto-flex/engine";
import type { InvitationEvent } from "@/components/invitation/types";
import { parseLocalDateTime, toLocalInput } from "@/lib/datetime";
import { GuidedInput, GuidedTextarea } from "@/components/admin/invite/character-note";
import { PhonePreview } from "./preview";
import { usePhotoCrop } from "@/components/admin/photo-crop";

type Account = { kind: "BANK" | "EWALLET"; provider: string; accountNumber: string; holder: string };
type PhotoProp = "coverImage" | "groomPhoto" | "bridePhoto" | "galleryImages";
type Story = { title: string; dateLabel: string; description: string };

const TABS = [
  { id: "couple", label: "Mempelai", icon: Heart },
  { id: "event", label: "Acara", icon: MapPin },
  { id: "media", label: "Foto", icon: ImagePlus },
  { id: "story", label: "Cerita & pesan", icon: MessageSquareText },
  { id: "gift", label: "Hadiah", icon: Gift },
] as const;
type TabId = typeof TABS[number]["id"];

const TEXT_FIELDS = ["groomName", "brideName", "groomParents", "brideParents", "venue", "address", "akadTime", "receptionTime", "akadVenue", "akadAddress", "receptionVenue", "receptionAddress", "mapsUrl", "liveStreamUrl", "coverNote", "closingMessage", "quote", "quoteSource"] as const;
const OPTION_FIELDS = ["groomNickname", "brideNickname", "groomInstagram", "brideInstagram", "giftAddress", "greeting", "introText"] as const;

function Field({ label, name, value, ideal = 60, max = 200, required = false, placeholder, multiline = false, type = "text", hint }: { label: string; name: string; value?: string | null; ideal?: number; max?: number; required?: boolean; placeholder?: string; multiline?: boolean; type?: string; hint?: string }) {
  const common = { className: "field", name, defaultValue: value ?? "", ideal, maxLength: max, required, placeholder };
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-medium text-slate-700">
      <span>{label}{required && <span className="text-rose-600"> *</span>}</span>
      {multiline ? <GuidedTextarea {...common} rows={3} /> : <GuidedInput {...common} type={type} />}
      {hint && <span className="text-xs font-normal text-slate-500">{hint}</span>}
    </label>
  );
}

function Card({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return <section className="card grid gap-4 p-5"><div><h3 className="font-bold">{title}</h3>{description && <p className="mt-0.5 text-xs leading-5 text-slate-500">{description}</p>}</div>{children}</section>;
}

/** Tahap 3: data undangan dibagi per tab kecil, dengan pratinjau langsung di kanan. */
export function DataStep({ eventId, event, onBack, backLabel, submitLabel, onSaved }: {
  eventId: string; event: InvitationEvent; onBack?: () => void; backLabel: string; submitLabel: string; onSaved: (slug: string) => void;
}) {
  const options = autoFlexOptions(event.design.autoFlex);
  const fresh = !event.groomName.trim();
  const [tab, setTab] = useState<TabId>("couple");
  const [draft, setDraft] = useState<InvitationEvent>(event);
  const [accounts, setAccounts] = useState<Account[]>(event.envelopeAccounts.map((a) => ({ kind: a.kind === "EWALLET" ? "EWALLET" : "BANK", provider: a.provider, accountNumber: a.accountNumber, holder: a.holder })));
  const [stories, setStories] = useState<Story[]>(event.loveStoryItems.map((s) => ({ title: s.title, dateLabel: s.dateLabel || "", description: s.description })));
  const [error, setError] = useState("");
  const [peek, setPeek] = useState(false);
  const [pending, startTransition] = useTransition();
  const objects = useRef<Record<string, string[]>>({});
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});
  const [picks, setPicks] = useState<Record<string, File[]>>({});
  const { crop, dialog: cropDialog } = usePhotoCrop();
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => () => { Object.values(objects.current).flat().forEach((url) => URL.revokeObjectURL(url)); }, []);
  useEffect(() => { setDraft((current) => ({ ...current, template: event.template, design: { ...event.design, autoFlex: current.design.autoFlex ?? event.design.autoFlex } })); }, [event.template, event.design]);

  const preview: InvitationEvent = { ...draft, envelopeAccounts: accounts.map((a, i) => ({ ...a, id: `account-${i}` })), loveStoryItems: stories.map((s, i) => ({ ...s, id: `story-${i}`, dateLabel: s.dateLabel || null })) };

  const sync = (change: FormEvent<HTMLFormElement>) => {
    const data = new FormData(change.currentTarget);
    setDraft((current) => {
      const patch = Object.fromEntries(TEXT_FIELDS.map((name) => [name, String(data.get(name) || "")]));
      const zone = String(data.get("timezone") || "Asia/Jakarta");
      const local = String(data.get("eventDate") || "");
      const date = local ? parseLocalDateTime(local, zone) : null;
      const autoFlex = autoFlexOptions({ ...autoFlexOptions(current.design.autoFlex), ...Object.fromEntries(OPTION_FIELDS.map((name) => [name, data.get(name)])) });
      return { ...current, ...patch, timezone: zone, ...(date ? { eventDate: date.toISOString() } : {}), design: { ...current.design, autoFlex } };
    });
  };

  const pickFiles = async (name: string, prop: PhotoProp, list: FileList | File[], multiple: boolean, replaceAt?: number) => {
    const ratio = prop === "coverImage" ? "9:16" : prop === "galleryImages" ? "4:5" : "3:4";
    const incoming = Array.from(list);
    if (incoming.some((f) => f.size > 15 * 1024 * 1024)) { setError("Maksimal 15 MB per foto."); return; }
    const cropped = await crop(incoming, ratio);
    if (!cropped) return;
    const current = picks[name] || [];
    let next = multiple ? (replaceAt === undefined ? [...current, ...cropped] : current.map((f, i) => (i === replaceAt ? cropped[0] : f))) : cropped.slice(0, 1);
    if (next.length > 16) { setError("Galeri maksimal 16 foto. Foto berlebih tidak ditambahkan."); next = next.slice(0, 16); } else setError("");
    setPhotoFiles(name, prop, next, multiple);
  };

  const setPhotoFiles = (name: string, prop: PhotoProp, next: File[], multiple: boolean) => {
    setPicks((p) => ({ ...p, [name]: next }));
    const input = inputs.current[name];
    if (input) { const dt = new DataTransfer(); next.forEach((f) => dt.items.add(f)); input.files = dt.files; }
    objects.current[name]?.forEach((url) => URL.revokeObjectURL(url));
    const urls = next.map((f) => URL.createObjectURL(f));
    objects.current[name] = urls;
    setDraft((current) => ({ ...current, [prop]: multiple ? (urls.length ? urls : event.galleryImages) : urls[0] ?? event[prop as Exclude<PhotoProp, "galleryImages">] }));
  };

  const file = (name: string, prop: PhotoProp, label: string, saved: boolean, multiple = false) => {
    const chosen = picks[name] || [];
    const urls = objects.current[name] || [];
    return (
      <div className="grid gap-2 rounded-xl border border-dashed bg-slate-50 p-3 text-sm font-medium text-slate-700">
        <span className="flex items-center gap-2"><ImagePlus size={16} aria-hidden />{label}{saved && !chosen.length && <span className="text-xs font-semibold text-emerald-700">Sudah tersimpan</span>}</span>
        <input ref={(el) => { inputs.current[name] = el; }} type="file" name={name} accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} hidden tabIndex={-1} />
        {chosen.length > 0 && (
          <div className={multiple ? "grid grid-cols-3 gap-2 sm:grid-cols-4" : "flex"}>
            {chosen.map((f, i) => (
              <div key={urls[i] || i} className={`relative overflow-hidden rounded-lg border bg-white ${multiple ? "aspect-square" : "aspect-[3/4] w-28"}`}>
                {urls[i] && <img src={urls[i]} alt={`${label} ${i + 1}`} className="h-full w-full object-cover" />}
                <div className="absolute inset-x-1 bottom-1 flex justify-between rounded-md bg-slate-900/70 text-white">
                  <button type="button" aria-label="Atur ulang potongan" title="Atur ulang potongan" onClick={() => void pickFiles(name, prop, [f], multiple, multiple ? i : undefined)} className="grid h-8 w-8 place-items-center"><Crop size={14} /></button>
                  <button type="button" aria-label="Hapus foto" title="Hapus" onClick={() => setPhotoFiles(name, prop, chosen.filter((_, j) => j !== i), multiple)} className="grid h-8 w-8 place-items-center text-rose-200"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
        {(!multiple || chosen.length < 16) && (
          <label className="inline-flex min-h-10 w-fit cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-3 text-sm font-semibold text-white">
            <ImagePlus size={15} aria-hidden />{multiple ? (chosen.length ? "Tambah foto lagi" : "Pilih foto (bisa beberapa)") : chosen.length ? "Ganti foto" : "Pilih foto"}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} hidden onChange={(e) => { const list = Array.from(e.target.files || []); e.target.value = ""; if (list.length) void pickFiles(name, prop, list, multiple); }} />
          </label>
        )}
        <span className="text-xs font-normal text-slate-500">{multiple ? "Maks. 16 foto. Galeri baru menggantikan galeri lama saat disimpan." : "Kosongkan untuk mempertahankan foto lama."} Setiap foto bisa digeser dan dipotong sebelum disimpan. Maks. 15 MB per foto.</span>
      </div>
    );
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const element = e.currentTarget;
    // Kolom wajib bisa berada di tab tersembunyi: buka tabnya dulu, lalu tunjukkan pesannya.
    const invalid = Array.from(element.elements).find((item): item is HTMLInputElement => "checkValidity" in item && !(item as HTMLInputElement).checkValidity());
    if (invalid) {
      const panel = invalid.closest<HTMLElement>("[data-tab]")?.dataset.tab as TabId | undefined;
      if (panel) setTab(panel);
      requestAnimationFrame(() => invalid.reportValidity());
      return;
    }
    const data = new FormData(element);
    setError("");
    startTransition(async () => {
      const result = await saveAutoFlexInvitation(data);
      if (result.ok && result.slug) onSaved(result.slug);
      else setError(result.message || "Data gagal disimpan.");
    });
  };

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-bold">Isi data undangan</h1>
        <p className="mt-1 text-sm text-slate-600">Isi per bagian. Kolom bertanda <span className="text-rose-600">*</span> wajib diisi, sisanya boleh menyusul. Pratinjau di kanan ikut berubah saat Anda mengetik.</p>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <form ref={form} noValidate onChange={sync} onSubmit={submit} className="grid gap-5">
          <input type="hidden" name="eventId" value={eventId} />
          <input type="hidden" name="template" value={event.template} />
          <input type="hidden" name="photoMode" value={autoFlexOptions(event.design.autoFlex).photoMode} />
          <input type="hidden" name="musicTitle" value={event.musicTitle ?? ""} />
          <input type="hidden" name="accounts" value={JSON.stringify(accounts)} />
          <input type="hidden" name="stories" value={JSON.stringify(stories)} />

          <div role="tablist" aria-label="Bagian data" className="no-scrollbar sticky top-0 z-10 -mx-1 flex gap-1 overflow-x-auto rounded-xl border bg-white p-1">
            {TABS.map(({ id, label, icon: Icon }, index) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold ${tab === id ? "bg-ink text-pearl" : "text-slate-600 hover:bg-pearl-2"}`}>
                <span className={`grid h-5 w-5 place-items-center rounded-full text-[11px] ${tab === id ? "bg-gold text-ink" : "bg-slate-200"}`}>{index + 1}</span><Icon size={15} aria-hidden />{label}
              </button>
            ))}
          </div>

          <div data-tab="couple" className={tab === "couple" ? "grid gap-5" : "hidden"}>
            <Card title="Nama mempelai" description="Nama panggilan tampil besar di sampul. Kosongkan untuk memakai nama lengkap.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nama lengkap pria + gelar" name="groomName" value={event.groomName} ideal={50} max={100} required placeholder="Muhammad Daffa Pratama, S.Kom." />
                <Field label="Nama lengkap wanita + gelar" name="brideName" value={event.brideName} ideal={50} max={100} required placeholder="Luffia Annisa Rahmawati, S.Kom." />
                <Field label="Nama panggilan pria" name="groomNickname" value={options.groomNickname} ideal={25} max={80} placeholder="Daffa" />
                <Field label="Nama panggilan wanita" name="brideNickname" value={options.brideNickname} ideal={25} max={80} placeholder="Luffia" />
              </div>
            </Card>
            <Card title="Orang tua" description="Tulis nama orang tua saja, atau lengkap dengan urutan anak.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Orang tua pria" name="groomParents" value={event.groomParents} ideal={100} max={200} multiline placeholder="Putra kedua dari Bapak … & Ibu …" />
                <Field label="Orang tua wanita" name="brideParents" value={event.brideParents} ideal={100} max={200} multiline placeholder="Putri pertama dari Bapak … & Ibu …" />
              </div>
            </Card>
            <Card title="Instagram (opsional)">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Instagram pria" name="groomInstagram" value={options.groomInstagram} ideal={80} max={2000} type="url" placeholder="https://instagram.com/…" />
                <Field label="Instagram wanita" name="brideInstagram" value={options.brideInstagram} ideal={80} max={2000} type="url" placeholder="https://instagram.com/…" />
              </div>
            </Card>
          </div>

          <div data-tab="event" className={tab === "event" ? "grid gap-5" : "hidden"}>
            <Card title="Tanggal & jam">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Tanggal dan jam acara<span className="text-rose-600"> *</span></span><input className="field" type="datetime-local" name="eventDate" required defaultValue={fresh ? "" : toLocalInput(new Date(event.eventDate), event.timezone)} /></label>
                <label className="grid gap-1.5 text-sm font-medium text-slate-700">Zona waktu<select name="timezone" className="field" defaultValue={event.timezone || "Asia/Jakarta"}><option value="Asia/Jakarta">WIB · Asia/Jakarta</option><option value="Asia/Makassar">WITA · Asia/Makassar</option><option value="Asia/Jayapura">WIT · Asia/Jayapura</option></select></label>
                <Field label="Jam akad" name="akadTime" value={event.akadTime ?? "08.00 – 10.00"} ideal={25} max={60} />
                <Field label="Jam resepsi" name="receptionTime" value={event.receptionTime ?? "11.00 – 13.00"} ideal={25} max={60} />
              </div>
            </Card>
            <Card title="Lokasi utama">
              <Field label="Nama tempat" name="venue" value={event.venue} ideal={60} max={160} required placeholder="Gedung Serbaguna …" />
              <Field label="Alamat lengkap" name="address" value={event.address} ideal={160} max={500} multiline required />
              <Field label="Link Google Maps" name="mapsUrl" value={event.mapsUrl} ideal={100} max={2000} type="url" placeholder="https://maps.app.goo.gl/…" />
            </Card>
            <details className="card group p-5">
              <summary className="cursor-pointer font-bold">Akad dan resepsi di tempat berbeda? <span className="text-sm font-normal text-slate-500">(opsional)</span></summary>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Tempat akad" name="akadVenue" value={event.akadVenue} ideal={60} max={160} placeholder="Kosong = tempat utama" />
                <Field label="Tempat resepsi" name="receptionVenue" value={event.receptionVenue} ideal={60} max={160} placeholder="Kosong = tempat utama" />
                <Field label="Alamat akad" name="akadAddress" value={event.akadAddress} ideal={160} max={500} multiline />
                <Field label="Alamat resepsi" name="receptionAddress" value={event.receptionAddress} ideal={160} max={500} multiline />
              </div>
            </details>
            <Card title="Live streaming (opsional)">
              <Field label="Link siaran langsung" name="liveStreamUrl" value={event.liveStreamUrl} ideal={100} max={2000} type="url" placeholder="https://youtube.com/…" />
            </Card>
          </div>

          <div data-tab="media" className={tab === "media" ? "grid gap-5" : "hidden"}>
            <Card title="Foto" description="Semua foto opsional. Foto kosong diganti ilustrasi atau monogram. Mode foto diatur di tahap Template & desain.">
              {file("coverFile", "coverImage", "Foto sampul", Boolean(event.coverImage))}
              <div className="grid gap-4 sm:grid-cols-2">
                {file("groomFile", "groomPhoto", "Foto mempelai pria", Boolean(event.groomPhoto))}
                {file("brideFile", "bridePhoto", "Foto mempelai wanita", Boolean(event.bridePhoto))}
              </div>
              {file("galleryFiles", "galleryImages", "Galeri foto", event.galleryImages.length > 0, true)}
              {(event.coverImage || event.groomPhoto || event.bridePhoto || event.galleryImages.length > 0) && (
                <fieldset className="grid gap-2 text-sm"><legend className="mb-1 font-medium text-slate-700">Hapus foto tersimpan</legend>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">{[["clearCover", "Sampul", event.coverImage], ["clearGroom", "Foto pria", event.groomPhoto], ["clearBride", "Foto wanita", event.bridePhoto], ["clearGallery", "Galeri", event.galleryImages.length ? "1" : null]].filter(([, , has]) => has).map(([name, label]) => <label key={name} className="flex items-center gap-2"><input type="checkbox" name={name!} />{label}</label>)}</div>
                </fieldset>
              )}
            </Card>
          </div>

          <div data-tab="story" className={tab === "story" ? "grid gap-5" : "hidden"}>
            <Card title="Pesan">
              <Field label="Pesan pembuka" name="coverNote" value={event.coverNote} ideal={180} max={600} multiline placeholder="Dengan memohon rahmat dan ridha Tuhan …" />
              <Field label="Pesan penutup" name="closingMessage" value={event.closingMessage} ideal={180} max={600} multiline placeholder="Merupakan kehormatan bagi kami …" />
            </Card>
            <Card title="Kata-kata & ayat" description="Ubah salam, kalimat pengantar, dan kutipan sesuai keyakinan atau gaya Anda. Kosongkan untuk memakai teks bawaan, atau isi tanda - untuk menyembunyikan salam/pengantar.">
              <Field label="Salam pembuka" name="greeting" value={options.greeting} ideal={40} max={120} placeholder="Bismillahirrahmanirrahim" />
              <Field label="Kalimat pengantar mempelai" name="introText" value={options.introText} ideal={160} max={400} multiline placeholder="Dengan memohon rahmat dan ridha Allah SWT, kami mempersatukan dua hati dalam ikatan suci pernikahan." />
              <Field label="Ayat / kutipan" name="quote" value={event.quote || AR_RUM} ideal={300} max={600} multiline />
              <Field label="Sumber kutipan" name="quoteSource" value={event.quote ? event.quoteSource : "QS. Ar-Rum: 21"} ideal={40} max={160} placeholder="QS. Ar-Rum: 21" />
            </Card>
            <Card title="Love story (opsional)" description="Ceritakan momen penting, misalnya pertama bertemu, lamaran, dan seterusnya.">
              {stories.map((story, i) => (
                <div key={i} className="grid gap-3 rounded-xl border p-3">
                  <div className="flex items-center justify-between"><h4 className="text-sm font-semibold">Momen {i + 1}</h4><button type="button" aria-label={`Hapus momen ${i + 1}`} className="text-slate-500 hover:text-rose-700" onClick={() => setStories(stories.filter((_, index) => index !== i))}><Trash2 size={16} /></button></div>
                  <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
                    <label className="grid gap-1 text-sm">Judul<input className="field" required maxLength={100} value={story.title} onChange={(e) => setStories(stories.map((s, index) => index === i ? { ...s, title: e.target.value } : s))} /></label>
                    <label className="grid gap-1 text-sm">Waktu<input className="field" maxLength={40} value={story.dateLabel} placeholder="2021" onChange={(e) => setStories(stories.map((s, index) => index === i ? { ...s, dateLabel: e.target.value } : s))} /></label>
                  </div>
                  <label className="grid gap-1 text-sm">Cerita<textarea className="field" rows={3} required maxLength={800} value={story.description} onChange={(e) => setStories(stories.map((s, index) => index === i ? { ...s, description: e.target.value } : s))} /></label>
                </div>
              ))}
              <button type="button" disabled={stories.length >= 12} className="btn-secondary justify-self-start" onClick={() => setStories([...stories, { title: "", dateLabel: "", description: "" }])}><Plus size={15} aria-hidden /> Tambah momen</button>
            </Card>
          </div>

          <div data-tab="gift" className={tab === "gift" ? "grid gap-5" : "hidden"}>
            <Card title="Amplop digital (opsional)" description="Rekening bank atau e-wallet untuk tamu yang ingin memberi tanda kasih.">
              {accounts.map((account, i) => (
                <div key={i} className="grid gap-3 rounded-xl border p-3 sm:grid-cols-2">
                  <div className="flex items-end gap-2 sm:col-span-2">
                    <label className="grid flex-1 gap-1 text-sm">Jenis<select className="field" value={account.kind} onChange={(e) => setAccounts(accounts.map((a, index) => index === i ? { ...a, kind: e.target.value as Account["kind"] } : a))}><option value="BANK">Bank</option><option value="EWALLET">E-wallet</option></select></label>
                    <button type="button" aria-label={`Hapus rekening ${i + 1}`} className="grid h-11 w-11 place-items-center rounded-xl border text-slate-500 hover:text-rose-700" onClick={() => setAccounts(accounts.filter((_, index) => index !== i))}><Trash2 size={16} /></button>
                  </div>
                  {([["provider", account.kind === "BANK" ? "Nama bank" : "Nama e-wallet", 60], ["accountNumber", "Nomor", 40], ["holder", "Atas nama", 80]] as const).map(([field, label, max]) => (
                    <label key={field} className={`grid gap-1 text-sm ${field === "holder" ? "sm:col-span-2" : ""}`}>{label}<input className="field" required maxLength={max} value={account[field]} onChange={(e) => setAccounts(accounts.map((a, index) => index === i ? { ...a, [field]: e.target.value } : a))} /></label>
                  ))}
                </div>
              ))}
              <button type="button" disabled={accounts.length >= 8} className="btn-secondary justify-self-start" onClick={() => setAccounts([...accounts, { kind: "BANK", provider: "", accountNumber: "", holder: "" }])}><Plus size={15} aria-hidden /> Tambah rekening</button>
            </Card>
            <Card title="Kirim kado (opsional)">
              <Field label="Alamat pengiriman kado" name="giftAddress" value={options.giftAddress} ideal={160} max={500} multiline />
            </Card>
          </div>

          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
          <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t bg-pearl/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
            {onBack ? <button type="button" onClick={onBack} className="btn-secondary"><ArrowLeft size={16} aria-hidden />{backLabel}</button> : <span />}
            <div className="flex gap-2">
              <button type="button" onClick={() => setPeek(true)} className="btn-secondary lg:hidden"><Eye size={16} aria-hidden /> Pratinjau</button>
              <button type="submit" disabled={pending} className="btn-primary">{pending ? "Menyimpan…" : <><Check size={16} aria-hidden />{submitLabel}</>}</button>
            </div>
          </div>
        </form>
        {cropDialog}

        <aside className="sticky top-4 hidden lg:block" aria-label="Pratinjau langsung">
          <PhonePreview event={preview} resetKey={`data-${event.template}`} />
        </aside>
      </div>

      {peek && (
        <div role="dialog" aria-modal="true" aria-label="Pratinjau undangan" className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/70 p-4 lg:hidden" onClick={(e) => { if (e.target === e.currentTarget) setPeek(false); }}>
          <div className="grid w-full max-w-[420px] gap-3">
            <button type="button" autoFocus onClick={() => setPeek(false)} className="inline-flex items-center gap-1 justify-self-end rounded-lg bg-white/10 px-3 py-2 text-sm text-pearl"><X size={16} aria-hidden /> Tutup</button>
            <PhonePreview event={preview} resetKey={`data-peek-${event.template}`} />
          </div>
        </div>
      )}
    </div>
  );
}
