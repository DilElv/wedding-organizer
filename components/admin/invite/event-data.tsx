"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, ImagePlus, Loader2, Music2, Plus, Trash2, Video, X } from "lucide-react";
import { toast } from "sonner";
import { CLOSING_PRESETS, GREETING_PRESETS, QUOTE_PRESETS } from "@/components/invitation/quick";
import { ZONE_LABEL, parseLocalDateTime } from "@/lib/datetime";
import {
  clearEventAsset, saveEnvelopes, saveEventData, saveGallery, saveStory, uploadEventAsset,
  type AssetKind, type EnvelopeRow, type StoryRow,
} from "@/app/(dashboard)/events/data-actions";
import { Field, TextInput } from "./controls";
import { usePhotoCrop } from "@/components/admin/photo-crop";
import { studioTextLimits } from "@/lib/canvas/text-limits";
import type { Doc } from "@/lib/canvas/schema";

export type EventData = {
  groomName: string; brideName: string; groomParents: string; brideParents: string;
  eventDate: string; timezone: string; akadTime: string; receptionTime: string; venue: string; address: string;
  akadVenue: string; akadAddress: string; receptionVenue: string; receptionAddress: string; mapsUrl: string;
  coverImage: string; groomPhoto: string; bridePhoto: string; galleryImages: string[];
  musicUrl: string; musicTitle: string; videoUrl: string; liveStreamUrl: string; instagramUrl: string;
  coverNote: string; closingMessage: string; quote: string; quoteSource: string;
};

export type SaveState = "idle" | "saving" | "saved" | "error" | "incomplete";
type Props = { eventId: string; initial: EventData; envelopes: EnvelopeRow[]; story: StoryRow[]; doc?: Doc; onPatch: (patch: Record<string, unknown>) => void; onStatus: (state: SaveState, message?: string) => void };

const uid = () => `r${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
const SIMPLE_KEYS = ["groomName", "brideName", "groomParents", "brideParents", "eventDate", "timezone", "akadTime", "receptionTime", "venue", "address", "akadVenue", "akadAddress", "receptionVenue", "receptionAddress", "mapsUrl", "coverNote", "closingMessage", "quote", "quoteSource", "musicTitle", "videoUrl", "liveStreamUrl", "instagramUrl"] as const;

export function EventDataEditor({ eventId, initial, envelopes: initialEnvelopes, story: initialStory, doc, onPatch, onStatus }: Props) {
  const limits = studioTextLimits(doc);
  const [data, setData] = useState(initial);
  const [envelopes, setEnvelopes] = useState(initialEnvelopes);
  const [story, setStory] = useState(initialStory);
  const [open, setOpen] = useState<string | null>("mempelai");
  const [busy, setBusy] = useState<string | null>(null);
  const { crop, dialog: cropDialog } = usePhotoCrop();
  const pending = useRef<Record<string, unknown>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const first = useRef({ env: true, story: true });

  const flush = useCallback(async () => {
    const patch = pending.current;
    pending.current = {};
    if (!Object.keys(patch).length) return;
    onStatus("saving");
    const result = await saveEventData(eventId, patch);
    if (result.ok) onStatus("saved"); else { onStatus("error", result.message); toast.error(result.message || "Gagal menyimpan."); }
  }, [eventId, onStatus]);

  // Tiap ketikan langsung tampil di pratinjau, lalu disimpan 700 ms setelah berhenti mengetik.
  const set = useCallback((patch: Partial<EventData>) => {
    setData((current) => ({ ...current, ...patch }));
    const simple = Object.fromEntries(Object.entries(patch).filter(([key]) => (SIMPLE_KEYS as readonly string[]).includes(key)));
    if (Object.keys(simple).length) {
      pending.current = { ...pending.current, ...simple };
      onStatus("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), 700);
    }
    const preview: Record<string, unknown> = { ...patch };
    if ("eventDate" in patch || "timezone" in patch) {
      const date = parseLocalDateTime(patch.eventDate ?? data.eventDate, patch.timezone ?? data.timezone);
      if (date) preview.eventDate = date.toISOString();
    }
    onPatch(preview);
  }, [data.eventDate, data.timezone, flush, onPatch, onStatus]);

  useEffect(() => () => { if (timer.current) { clearTimeout(timer.current); void flush(); } }, [flush]);

  // Daftar rekening dan kisah cinta disimpan bila semua barisnya lengkap.
  useEffect(() => {
    if (first.current.env) { first.current.env = false; return; }
    onPatch({ envelopeAccounts: envelopes });
    const filled = envelopes.filter((r) => r.provider || r.accountNumber || r.holder);
    if (filled.some((r) => !r.provider || !r.accountNumber || !r.holder)) { onStatus("incomplete", "Lengkapi data rekening agar tersimpan."); return; }
    onStatus("saving");
    const id = setTimeout(async () => { const r = await saveEnvelopes(eventId, envelopes); onStatus(r.ok ? "saved" : "error", r.message); if (!r.ok) toast.error(r.message || "Gagal menyimpan."); }, 700);
    return () => clearTimeout(id);
  }, [envelopes, eventId, onPatch, onStatus]);

  useEffect(() => {
    if (first.current.story) { first.current.story = false; return; }
    onPatch({ loveStoryItems: story.map((s) => ({ id: s.id, dateLabel: s.dateLabel || null, title: s.title, description: s.description })) });
    const filled = story.filter((r) => r.title || r.description);
    if (filled.some((r) => !r.title || !r.description)) { onStatus("incomplete", "Lengkapi judul dan cerita agar tersimpan."); return; }
    onStatus("saving");
    const id = setTimeout(async () => { const r = await saveStory(eventId, story); onStatus(r.ok ? "saved" : "error", r.message); if (!r.ok) toast.error(r.message || "Gagal menyimpan."); }, 700);
    return () => clearTimeout(id);
  }, [story, eventId, onPatch, onStatus]);

  const upload = async (kind: AssetKind, picked: FileList | File[]) => {
    let files: File[] = Array.from(picked);
    if (kind === "cover" || kind === "groom" || kind === "bride" || kind === "gallery") {
      const cropped = await crop(files, kind === "cover" ? "9:16" : kind === "gallery" ? "4:5" : "3:4");
      if (!cropped) return;
      files = cropped;
    }
    const form = new FormData();
    for (const file of Array.from(files)) form.append("file", file);
    setBusy(kind);
    onStatus("saving");
    const result = await uploadEventAsset(eventId, kind, form);
    setBusy(null);
    if (!result.ok) { onStatus("error", result.message); return toast.error(result.message || "Unggah gagal."); }
    onStatus("saved");
    if (result.message) toast.message(result.message);
    if (kind === "gallery" && result.urls) { setData((d) => ({ ...d, galleryImages: result.urls! })); onPatch({ galleryImages: result.urls }); }
    else if (result.url) {
      const column = { cover: "coverImage", groom: "groomPhoto", bride: "bridePhoto", music: "musicUrl", video: "videoUrl" }[kind as Exclude<AssetKind, "gallery">];

      setData((d) => ({ ...d, [column]: result.url!, ...(result.title ? { musicTitle: result.title } : {}) }));
      onPatch({ [column]: result.url, ...(result.title ? { musicTitle: result.title } : {}) });
    }
  };

  const clear = async (kind: Exclude<AssetKind, "gallery">) => {
    const column = { cover: "coverImage", groom: "groomPhoto", bride: "bridePhoto", music: "musicUrl", video: "videoUrl" }[kind];
    setData((d) => ({ ...d, [column]: "", ...(kind === "music" ? { musicTitle: "" } : {}) }));
    onPatch({ [column]: "" });
    onStatus("saving");
    const result = await clearEventAsset(eventId, kind);
    onStatus(result.ok ? "saved" : "error", result.message);
  };

  const gallery = (urls: string[]) => {
    setData((d) => ({ ...d, galleryImages: urls }));
    onPatch({ galleryImages: urls });
    onStatus("saving");
    void saveGallery(eventId, urls).then((r) => onStatus(r.ok ? "saved" : "error", r.message));
  };

  const card = (id: string, title: string, hint: string, done: boolean, children: React.ReactNode) => (
    <section className="overflow-hidden rounded-2xl border bg-white">
      <button type="button" onClick={() => setOpen(open === id ? null : id)} aria-expanded={open === id} className="flex min-h-16 w-full items-center gap-3 px-4 text-left">
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${done ? "bg-emerald-100 text-emerald-700" : "bg-pearl-2 text-slate-400"}`}><Check size={16} aria-hidden /></span>
        <span className="min-w-0 flex-1"><span className="block font-semibold">{title}</span><span className="block truncate text-xs text-slate-500">{hint}</span></span>
        <ChevronDown size={18} className={`shrink-0 text-slate-400 transition-transform ${open === id ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open === id && <div className="grid gap-5 border-t bg-pearl/50 p-4">{children}</div>}
    </section>
  );

  const chips = (items: { label: string }[], pick: (index: number) => void) => (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Contoh isi">
      {items.map((item, index) => <button key={item.label} type="button" onClick={() => pick(index)} className="min-h-10 rounded-full border bg-white px-4 text-sm font-semibold text-slate-700 hover:border-gold">{item.label}</button>)}
    </div>
  );

  return (
    <div className="grid gap-3">
      <p className="rounded-xl bg-gold/10 px-4 py-3 text-sm text-slate-700">Isi bagian di bawah. Semua perubahan tersimpan otomatis dan langsung terlihat di pratinjau.</p>

      {card("mempelai", "Mempelai", `${data.groomName} dan ${data.brideName}`, Boolean(data.groomName && data.brideName), (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <PersonFoto limits={limits} label="Mempelai pria" name={data.groomName} onName={(v) => set({ groomName: v })} parents={data.groomParents} onParents={(v) => set({ groomParents: v })} photo={data.groomPhoto} busy={busy === "groom"} onUpload={(f) => upload("groom", f)} onClear={() => clear("groom")} placeholder="Bapak ... dan Ibu ..." />
            <PersonFoto limits={limits} label="Mempelai wanita" name={data.brideName} onName={(v) => set({ brideName: v })} parents={data.brideParents} onParents={(v) => set({ brideParents: v })} photo={data.bridePhoto} busy={busy === "bride"} onUpload={(f) => upload("bride", f)} onClear={() => clear("bride")} placeholder="Bapak ... dan Ibu ..." />
          </div>
        </>
      ))}

      {card("acara", "Hari dan lokasi", data.eventDate ? `${data.eventDate.replace("T", " ")} ${ZONE_LABEL[data.timezone] ?? ""}, ${data.venue}` : "Belum diisi", Boolean(data.eventDate && data.venue && data.address), (
        <>
          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
            <Field label="Tanggal dan jam acara"><input type="datetime-local" className="field" value={data.eventDate} onChange={(e) => set({ eventDate: e.target.value })} /></Field>
            <Field label="Zona waktu"><select className="field" value={data.timezone} onChange={(e) => set({ timezone: e.target.value })}>{Object.entries(ZONE_LABEL).map(([zone, label]) => <option key={zone} value={zone}>{label}</option>)}</select></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Jam akad nikah"><TextInput value={data.akadTime} onChange={(v) => set({ akadTime: v })} placeholder="08.00 - 10.00" max={60} /></Field>
            <Field label="Jam resepsi"><TextInput value={data.receptionTime} onChange={(v) => set({ receptionTime: v })} placeholder="11.00 - 13.00" max={60} /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Gedung / tempat akad"><TextInput ideal={limits.venue} label="Gedung / tempat akad" value={data.akadVenue || data.venue} onChange={(v) => set({ akadVenue: v })} placeholder="Mengikuti nama tempat utama" max={160} /></Field>
            <Field label="Gedung / tempat resepsi"><TextInput ideal={limits.venue} label="Gedung / tempat resepsi" value={data.receptionVenue || data.venue} onChange={(v) => set({ receptionVenue: v })} placeholder="Mengikuti nama tempat utama" max={160} /></Field>
            <Field label="Alamat akad"><TextInput ideal={limits.address} label="Alamat akad" multiline rows={2} value={data.akadAddress || data.address} onChange={(v) => set({ akadAddress: v })} max={500} /></Field>
            <Field label="Alamat resepsi"><TextInput ideal={limits.address} label="Alamat resepsi" multiline rows={2} value={data.receptionAddress || data.address} onChange={(v) => set({ receptionAddress: v })} max={500} /></Field>
          </div>
          <Field label="Nama tempat"><TextInput ideal={limits.venue} label="Nama tempat" value={data.venue} onChange={(v) => set({ venue: v })} placeholder="Gedung Serbaguna, Masjid, Hotel..." max={160} /></Field>
          <Field label="Alamat lengkap"><TextInput ideal={limits.address} label="Alamat lengkap" multiline rows={2} value={data.address} onChange={(v) => set({ address: v })} max={500} /></Field>
          <Field label="Tautan Google Maps" hint="Buka Google Maps, pilih Bagikan, salin tautannya."><TextInput value={data.mapsUrl} onChange={(v) => set({ mapsUrl: v })} placeholder="https://maps.app.goo.gl/..." max={500} /></Field>
        </>
      ))}

      {card("foto", "Foto sampul dan galeri", `${data.coverImage ? "Sampul ada" : "Belum ada sampul"}, ${data.galleryImages.length} foto galeri`, Boolean(data.coverImage), (
        <>
          <Field label="Foto sampul" hint="Foto pertama yang dilihat tamu. Pilih foto tegak (portrait).">
            <MediaTile value={data.coverImage} busy={busy === "cover"} shape="portrait" label="Pilih foto sampul" onFiles={(f) => upload("cover", f)} onClear={() => clear("cover")} />
          </Field>
          <Field label={`Galeri foto (${data.galleryImages.length} dari 16)`} hint="Pilih beberapa foto sekaligus. Geser panah untuk mengatur urutan.">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {data.galleryImages.map((url, i) => (
                <div key={url} className="group relative aspect-square overflow-hidden rounded-xl border bg-slate-100">
                  <img src={url} alt={`Foto galeri ${i + 1}`} className="h-full w-full object-cover" />
                  <div className="absolute inset-x-1 bottom-1 flex items-center justify-between rounded-lg bg-ink/70 p-0.5 text-white">
                    <button type="button" disabled={i === 0} aria-label="Geser ke kiri" onClick={() => { const next = [...data.galleryImages]; [next[i - 1], next[i]] = [next[i], next[i - 1]]; gallery(next); }} className="grid h-8 w-8 place-items-center disabled:opacity-30"><ArrowLeft size={14} /></button>
                    <button type="button" aria-label="Hapus foto" onClick={() => gallery(data.galleryImages.filter((u) => u !== url))} className="grid h-8 w-8 place-items-center text-rose-200"><Trash2 size={14} /></button>
                    <button type="button" disabled={i === data.galleryImages.length - 1} aria-label="Geser ke kanan" onClick={() => { const next = [...data.galleryImages]; [next[i + 1], next[i]] = [next[i], next[i + 1]]; gallery(next); }} className="grid h-8 w-8 place-items-center disabled:opacity-30"><ArrowRight size={14} /></button>
                  </div>
                </div>
              ))}
              {data.galleryImages.length < 16 && (
                <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed bg-white text-center text-xs font-semibold text-slate-500 hover:border-gold">
                  {busy === "gallery" ? <Loader2 className="animate-spin" /> : <span className="grid place-items-center gap-1"><ImagePlus size={22} />Tambah foto</span>}
                  <input type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files?.length) void upload("gallery", e.target.files); e.target.value = ""; }} />
                </label>
              )}
            </div>
          </Field>
        </>
      ))}

      {card("musik", "Musik dan video", data.musicUrl ? `Lagu: ${data.musicTitle || "terpasang"}` : "Belum ada lagu", Boolean(data.musicUrl), (
        <>
          <Field label="Lagu latar" hint="Unggah file MP3 (maksimal 15 MB). Lagu diputar saat tamu menekan Buka Undangan.">
            {data.musicUrl ? (
              <div className="grid gap-3 rounded-xl border bg-white p-3">
                <audio controls src={data.musicUrl} className="w-full" preload="none" />
                <TextInput value={data.musicTitle} onChange={(v) => set({ musicTitle: v })} placeholder="Judul lagu (ditampilkan di undangan)" max={120} />
                <button type="button" onClick={() => clear("music")} className="inline-flex min-h-10 items-center gap-2 justify-self-start text-sm font-semibold text-rose-600"><Trash2 size={15} /> Hapus lagu</button>
              </div>
            ) : (
              <label className="flex min-h-24 cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed bg-white p-4 text-sm font-semibold text-slate-600 hover:border-gold">
                {busy === "music" ? <><Loader2 className="animate-spin" /> Mengunggah lagu...</> : <><Music2 className="text-gold-deep" /> Pilih file lagu</>}
                <input type="file" accept="audio/*" hidden onChange={(e) => { if (e.target.files?.length) void upload("music", e.target.files); e.target.value = ""; }} />
              </label>
            )}
          </Field>
          <Field label="Video prewedding" hint="Tempel tautan YouTube atau Vimeo, atau unggah file video (maksimal 60 MB).">
            <TextInput value={data.videoUrl} onChange={(v) => set({ videoUrl: v })} placeholder="https://youtube.com/watch?v=..." max={500} />
            <label className="mt-2 inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm font-semibold text-gold-deep"><Video size={16} />{busy === "video" ? "Mengunggah video..." : "Unggah file video"}
              <input type="file" accept="video/*" hidden onChange={(e) => { if (e.target.files?.length) void upload("video", e.target.files); e.target.value = ""; }} />
            </label>
          </Field>
        </>
      ))}

      {card("pesan", "Pesan dan ayat", data.coverNote || data.quote ? "Sudah diisi" : "Belum diisi", Boolean(data.coverNote), (
        <>
          <Field label="Pesan pembuka untuk tamu" hint="Ketik {nama} agar diganti nama tamu. Pilih contoh lalu ubah sesuka Anda.">
            {chips(GREETING_PRESETS, (i) => set({ coverNote: GREETING_PRESETS[i].text }))}
            <TextInput multiline rows={3} value={data.coverNote} onChange={(v) => set({ coverNote: v })} max={600} />
          </Field>
          <Field label="Ayat atau kutipan">
            {chips(QUOTE_PRESETS, (i) => set({ quote: QUOTE_PRESETS[i].text, quoteSource: QUOTE_PRESETS[i].source }))}
            <TextInput multiline rows={3} value={data.quote} onChange={(v) => set({ quote: v })} max={800} />
            <TextInput value={data.quoteSource} onChange={(v) => set({ quoteSource: v })} placeholder="Sumber, misalnya QS. Ar-Rum: 21" max={160} />
          </Field>
          <Field label="Pesan penutup">
            {chips(CLOSING_PRESETS, (i) => set({ closingMessage: CLOSING_PRESETS[i].text }))}
            <TextInput multiline rows={3} value={data.closingMessage} onChange={(v) => set({ closingMessage: v })} max={600} />
          </Field>
        </>
      ))}

      {card("amplop", "Amplop digital", envelopes.length ? `${envelopes.length} rekening` : "Belum ada rekening", envelopes.length > 0, (
        <>
          <div className="grid gap-3">
            {envelopes.map((row, i) => (
              <div key={row.id} className="grid gap-2 rounded-xl border bg-white p-3 sm:grid-cols-[7rem_1fr]">
                <select aria-label="Jenis" className="field" value={row.kind} onChange={(e) => setEnvelopes(envelopes.map((r, j) => (j === i ? { ...r, kind: e.target.value as "BANK" | "EWALLET" } : r)))}><option value="BANK">Bank</option><option value="EWALLET">E-wallet</option></select>
                <input aria-label="Nama bank atau e-wallet" className="field" placeholder="BCA, Mandiri, GoPay..." value={row.provider} maxLength={60} onChange={(e) => setEnvelopes(envelopes.map((r, j) => (j === i ? { ...r, provider: e.target.value } : r)))} />
                <input aria-label="Nomor" className="field sm:col-span-1" placeholder="Nomor rekening" value={row.accountNumber} maxLength={40} inputMode="numeric" onChange={(e) => setEnvelopes(envelopes.map((r, j) => (j === i ? { ...r, accountNumber: e.target.value } : r)))} />
                <div className="flex gap-2"><input aria-label="Atas nama" className="field" placeholder="Atas nama" value={row.holder} maxLength={80} onChange={(e) => setEnvelopes(envelopes.map((r, j) => (j === i ? { ...r, holder: e.target.value } : r)))} />
                  <button type="button" aria-label="Hapus rekening" onClick={() => setEnvelopes(envelopes.filter((_, j) => j !== i))} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border text-rose-600"><X size={18} /></button></div>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setEnvelopes([...envelopes, { id: uid(), kind: "BANK", provider: "", accountNumber: "", holder: "" }])} disabled={envelopes.length >= 8} className="btn-secondary justify-self-start"><Plus size={17} /> Tambah rekening</button>
        </>
      ))}

      {card("kisah", "Kisah cinta", story.length ? `${story.length} momen` : "Belum ada momen", story.length > 0, (
        <>
          <div className="grid gap-3">
            {story.map((row, i) => (
              <div key={row.id} className="grid gap-2 rounded-xl border bg-white p-3">
                <div className="grid gap-2 sm:grid-cols-[9rem_1fr_auto]">
                  <input aria-label="Waktu" className="field" placeholder="April 2024" value={row.dateLabel} maxLength={40} onChange={(e) => setStory(story.map((r, j) => (j === i ? { ...r, dateLabel: e.target.value } : r)))} />
                  <input aria-label="Judul momen" className="field" placeholder="Judul momen" value={row.title} maxLength={100} onChange={(e) => setStory(story.map((r, j) => (j === i ? { ...r, title: e.target.value } : r)))} />
                  <button type="button" aria-label="Hapus momen" onClick={() => setStory(story.filter((_, j) => j !== i))} className="grid h-11 w-11 place-items-center rounded-xl border text-rose-600"><X size={18} /></button>
                </div>
                <textarea aria-label="Cerita" className="field min-h-20" placeholder="Ceritakan momen ini singkat saja" value={row.description} maxLength={800} onChange={(e) => setStory(story.map((r, j) => (j === i ? { ...r, description: e.target.value } : r)))} />
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setStory([...story, { id: uid(), dateLabel: "", title: "", description: "" }])} disabled={story.length >= 12} className="btn-secondary justify-self-start"><Plus size={17} /> Tambah momen</button>
        </>
      ))}

      {card("tautan", "Tautan lain", data.instagramUrl || data.liveStreamUrl ? "Sudah diisi" : "Opsional", Boolean(data.instagramUrl || data.liveStreamUrl), (
        <>
          <Field label="Instagram mempelai"><TextInput value={data.instagramUrl} onChange={(v) => set({ instagramUrl: v })} placeholder="https://instagram.com/nama" max={500} /></Field>
          <Field label="Live streaming" hint="Untuk tamu yang tidak bisa hadir. Tampil sebagai tombol bila diisi."><TextInput value={data.liveStreamUrl} onChange={(v) => set({ liveStreamUrl: v })} placeholder="https://youtube.com/live/..." max={500} /></Field>
        </>
      ))}
      {cropDialog}
    </div>
  );
}

function PersonFoto({ limits, label, name, onName, parents, onParents, photo, busy, onUpload, onClear, placeholder }: { limits: ReturnType<typeof studioTextLimits>; label: string; name: string; onName: (v: string) => void; parents: string; onParents: (v: string) => void; photo: string; busy: boolean; onUpload: (f: FileList) => void; onClear: () => void; placeholder: string }) {
  return (
    <div className="grid gap-3 rounded-xl border bg-white p-3">
      <p className="text-sm font-semibold text-slate-600">{label}</p>
      <MediaTile value={photo} busy={busy} shape="circle" label="Foto" onFiles={onUpload} onClear={onClear} />
      <TextInput ideal={limits.nickname} label={`Nama ${label.toLowerCase()}`} value={name} onChange={onName} placeholder="Nama lengkap / panggilan" max={100} />
      <p className="text-xs leading-5 text-slate-500">Nama panggilan ideal maks. {limits.nickname} karakter pada desain ini; nama lengkap ideal maks. {limits.fullName} karakter. Nama panjang tetap utuh dan otomatis turun baris.</p>
      <TextInput ideal={limits.parents} label={`Orang tua ${label.toLowerCase()}`} value={parents} onChange={onParents} placeholder={placeholder} max={200} />
      <p className="text-xs leading-5 text-slate-500">Isi nama orang tua saja, atau keterangan lengkap seperti “Putra Kedua dari …”. Label tidak akan diulang.</p>
    </div>
  );
}

function MediaTile({ value, busy, shape, label, onFiles, onClear }: { value: string; busy: boolean; shape: "circle" | "portrait"; label: string; onFiles: (files: FileList) => void; onClear: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const size = shape === "circle" ? "h-28 w-28 rounded-full" : "aspect-[3/4] w-40 rounded-2xl";
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={() => input.current?.click()} aria-label={value ? "Ganti foto" : label} className={`relative grid shrink-0 place-items-center overflow-hidden border-2 border-dashed bg-white text-slate-400 hover:border-gold ${size}`}>
        {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <span className="grid place-items-center gap-1 text-xs font-semibold"><ImagePlus size={24} />{label}</span>}
        {busy && <span className="absolute inset-0 grid place-items-center bg-white/80"><Loader2 className="animate-spin text-gold-deep" /></span>}
      </button>
      <div className="grid gap-1">
        <button type="button" onClick={() => input.current?.click()} className="min-h-10 text-left text-sm font-semibold text-gold-deep">{value ? "Ganti foto" : "Pilih foto"}</button>
        {value && <button type="button" onClick={onClear} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-rose-600"><Trash2 size={14} /> Hapus</button>}
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { if (e.target.files?.length) onFiles(e.target.files); e.target.value = ""; }} />
    </div>
  );
}
