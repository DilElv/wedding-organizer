import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Archive, ArrowLeft, ArrowUp, ArrowDown, CalendarDays, CheckCircle2, Clock, Eye, EyeOff, Heart,
  MapPin, QrCode, Search, Send, Trash2, Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";
import { createGuest, deleteGuest, importGuests, updateGuest } from "@/app/(dashboard)/guests/actions";
import {
  createEnvelope, createStoryItem, deleteEnvelope, deleteEvent, deleteGalleryImage, deleteStoryItem,
  deleteWish, moveGalleryImage, setEventArchived, toggleWish, updateEventDetails, updateInvitationDesign,
  updatePremiumContent, updateStoryItem, uploadEventMedia,
} from "../actions";
import { templateLabels, templateKeys } from "@/components/invitation/themes";
import { ActionForm } from "@/components/action-form";
import { CopyButton } from "@/components/copy-button";

export const dynamic = "force-dynamic";

const rsvpBadge: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  ATTENDING: "bg-emerald-50 text-emerald-700",
  DECLINED: "bg-rose-50 text-rose-700",
};

export default async function EventInvitationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const user = await requireSession();
  const { id } = await params;
  if (!(await canAccessEvent(user.id, user.role, id))) notFound();
  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      envelopeAccounts: { orderBy: { sortOrder: "asc" } },
      loveStoryItems: { orderBy: { sortOrder: "asc" } },
      wishes: { orderBy: { createdAt: "desc" }, take: 80 },
    },
  });
  if (!event) notFound();
  const isAdmin = user.role === "ADMIN";

  const query = await searchParams;
  const q = (query.q || "").trim();
  const status = ["PENDING", "ATTENDING", "DECLINED"].includes(query.status || "") ? query.status : "";
  const page = Math.max(1, Number(query.page) || 1);
  const perPage = 50;
  const guestWhere = {
    eventId: event.id,
    ...(status ? { rsvp: status as "PENDING" | "ATTENDING" | "DECLINED" } : {}),
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { phone: { contains: q } }, { category: { contains: q, mode: "insensitive" as const } }] } : {}),
  };

  const [total, attending, declined, pending, checkedIn, guestCount, guests, wishTotal, wishHidden] = await Promise.all([
    prisma.guest.count({ where: { eventId: event.id } }),
    prisma.guest.count({ where: { eventId: event.id, rsvp: "ATTENDING" } }),
    prisma.guest.count({ where: { eventId: event.id, rsvp: "DECLINED" } }),
    prisma.guest.count({ where: { eventId: event.id, rsvp: "PENDING" } }),
    prisma.checkin.count({ where: { eventId: event.id } }),
    prisma.guest.count({ where: guestWhere }),
    prisma.guest.findMany({ where: guestWhere, orderBy: { createdAt: "desc" }, skip: (page - 1) * perPage, take: perPage, include: { checkin: true } }),
    prisma.weddingWish.count({ where: { eventId: event.id } }),
    prisma.weddingWish.count({ where: { eventId: event.id, isHidden: true } }),
  ]);

  const base = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  const publicUrl = `${base}/invite/${event.slug}`;
  const pages = Math.max(1, Math.ceil(guestCount / perPage));
  const stats = [
    { label: "Total tamu", value: total, icon: Users },
    { label: "Hadir (RSVP)", value: attending, icon: CheckCircle2 },
    { label: "Tidak hadir", value: declined, icon: Heart },
    { label: "Menunggu", value: pending, icon: Clock },
    { label: "Check-in", value: checkedIn, icon: QrCode },
  ];
  const eventDateLocal = new Date(event.eventDate).toISOString().slice(0, 16);

  return (
    <>
      <Link href="/events" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-emerald-700"><ArrowLeft size={16} /> Kembali ke proyek</Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">Kelola undangan</p>
          <h2 className="mt-1 break-words text-2xl font-bold sm:text-3xl">{event.title}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} /> {new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: event.timezone }).format(event.eventDate)}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin size={14} /> {event.venue}</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${event.archivedAt ? "bg-slate-100 text-slate-600" : event.isPublished ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
              {event.archivedAt ? "Diarsipkan" : event.isPublished ? "Tayang" : "Draft"}
            </span>
          </p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <Link href={`/events/${event.id}/checkin`} className="btn-secondary"><QrCode size={16} /> QR Check-in</Link>
          <Link href={`/invite/${event.slug}`} target="_blank" className="btn-secondary"><Send size={16} /> Lihat publik</Link>
          <CopyButton value={publicUrl} label="Salin link publik" className="btn-secondary col-span-2 sm:col-auto" />
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {stats.map((stat, index) => (
          <div key={stat.label} className={`card p-4 ${index === stats.length - 1 ? "col-span-2 lg:col-span-1" : ""}`}>
            <div className="flex items-center justify-between gap-2"><p className="text-xs text-slate-500">{stat.label}</p><stat.icon size={16} className="text-emerald-600" /></div>
            <p className="mt-2 text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      {!isAdmin && (
        <div className="card mb-6 p-5 text-sm text-slate-600">Anda masuk sebagai petugas. Data tamu dan check-in dapat dilihat, tetapi perubahan konten hanya dapat dilakukan Admin.</div>
      )}

      {isAdmin && (
        <div className="grid gap-6 xl:grid-cols-2">
          {/* Event details */}
          <section className="card p-5">
            <h3 className="text-lg font-bold">Detail acara & mempelai</h3>
            <p className="mb-4 text-sm text-slate-500">Semua data ini tampil di undangan publik dan personal.</p>
            <ActionForm action={updateEventDetails} submitLabel="Simpan detail acara" className="grid gap-3">
              <input type="hidden" name="eventId" value={event.id} />
              <label className="text-xs font-semibold text-slate-600">Judul proyek<input className="field mt-1" name="title" defaultValue={event.title} required /></label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-600">Mempelai pria<input className="field mt-1" name="groomName" defaultValue={event.groomName} required /></label>
                <label className="text-xs font-semibold text-slate-600">Mempelai wanita<input className="field mt-1" name="brideName" defaultValue={event.brideName} required /></label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-600">Orang tua mempelai pria<input className="field mt-1" name="groomParents" defaultValue={event.groomParents || ""} placeholder="Putra dari Bapak ... & Ibu ..." /></label>
                <label className="text-xs font-semibold text-slate-600">Orang tua mempelai wanita<input className="field mt-1" name="brideParents" defaultValue={event.brideParents || ""} placeholder="Putri dari Bapak ... & Ibu ..." /></label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-600">Tanggal & waktu acara<input className="field mt-1" type="datetime-local" name="eventDate" defaultValue={eventDateLocal} required /></label>
                <label className="text-xs font-semibold text-slate-600">Timezone<input className="field mt-1" name="timezone" defaultValue={event.timezone} required /></label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-600">Waktu akad<input className="field mt-1" name="akadTime" defaultValue={event.akadTime || ""} placeholder="08.00 – 10.00" /></label>
                <label className="text-xs font-semibold text-slate-600">Waktu resepsi<input className="field mt-1" name="receptionTime" defaultValue={event.receptionTime || ""} placeholder="11.00 – 13.00" /></label>
              </div>
              <label className="text-xs font-semibold text-slate-600">Venue<input className="field mt-1" name="venue" defaultValue={event.venue} required /></label>
              <label className="text-xs font-semibold text-slate-600">Alamat lengkap<textarea className="field mt-1 min-h-20" name="address" defaultValue={event.address} required /></label>
              <label className="text-xs font-semibold text-slate-600">Link Google Maps<input className="field mt-1" name="mapsUrl" defaultValue={event.mapsUrl || ""} placeholder="https://maps.app.goo.gl/..." /></label>
              <label className="text-xs font-semibold text-slate-600">Ayat / kutipan<textarea className="field mt-1 min-h-20" name="quote" defaultValue={event.quote || ""} /></label>
              <label className="text-xs font-semibold text-slate-600">Sumber kutipan<input className="field mt-1" name="quoteSource" defaultValue={event.quoteSource || ""} placeholder="QS. Ar-Rum: 21" /></label>
              <label className="text-xs font-semibold text-slate-600">Undangan aktif hingga<input className="field mt-1" type="date" name="activeUntil" defaultValue={event.activeUntil ? event.activeUntil.toISOString().slice(0, 10) : ""} /></label>
            </ActionForm>
          </section>

          {/* Design */}
          <section className="card p-5">
            <h3 className="text-lg font-bold">Tema & pesan undangan</h3>
            <p className="mb-4 text-sm text-slate-500">Gunakan <code className="rounded bg-slate-100 px-1">{"{nama}"}</code> untuk nama tamu.</p>
            <ActionForm action={updateInvitationDesign} submitLabel="Simpan tema" className="grid gap-3">
              <input type="hidden" name="eventId" value={event.id} />
              <label className="text-xs font-semibold text-slate-600">Tema
                <select className="field mt-1" name="template" defaultValue={event.template}>
                  {templateKeys.map((key) => <option key={key} value={key}>{templateLabels[key]}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600">Preset pesan
                <select className="field mt-1" name="messageTemplate" defaultValue="CUSTOM">
                  <option value="FORMAL">Formal</option><option value="ISLAMI">Islami</option><option value="SANTAI">Santai</option><option value="CUSTOM">Custom (gunakan pesan di bawah)</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600">Pesan pembuka<textarea className="field mt-1 min-h-24" name="coverNote" defaultValue={event.coverNote || ""} placeholder="Halo {nama}, selamat datang..." /></label>
              <label className="text-xs font-semibold text-slate-600">Pesan penutup<textarea className="field mt-1 min-h-20" name="closingMessage" defaultValue={event.closingMessage || ""} /></label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-600">Fokus foto cover<input className="field mt-1" name="coverFocus" defaultValue={event.coverFocus || ""} placeholder="50% 35%" /></label>
                <label className="text-xs font-semibold text-slate-600">Judul musik<input className="field mt-1" name="musicTitle" defaultValue={event.musicTitle || ""} placeholder="Nama lagu" /></label>
              </div>
              <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="isPublished" defaultChecked={event.isPublished} /> Tayangkan undangan ke publik</label>
            </ActionForm>
            <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
              <ActionForm action={setEventArchived} submitLabel={event.archivedAt ? "Aktifkan kembali" : "Arsipkan proyek"} submitClassName="btn-secondary" successMessage="Status arsip diperbarui.">
                <input type="hidden" name="eventId" value={event.id} /><input type="hidden" name="archived" value={event.archivedAt ? "false" : "true"} />
              </ActionForm>
            </div>
          </section>

          {/* Media */}
          <section className="card p-5 xl:col-span-2">
            <h3 className="text-lg font-bold">Foto, video, musik & konten premium</h3>
            <p className="mb-4 text-sm text-slate-500">Upload file (tersimpan permanen di server) atau tempel URL. Bagian yang kosong tidak ditampilkan di undangan.</p>
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-sm font-semibold">Foto cover</p>
                  {event.coverImage && <img src={event.coverImage} alt="Cover" className="mb-2 h-32 w-full rounded-xl object-cover" />}
                  <ActionForm action={uploadEventMedia} submitLabel="Upload cover" submitClassName="btn-secondary" className="flex flex-wrap items-center gap-2" successMessage="Cover diunggah.">
                    <input type="hidden" name="eventId" value={event.id} /><input type="hidden" name="kind" value="cover" />
                    <input className="field max-w-xs" type="file" name="files" accept="image/*" required />
                  </ActionForm>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-sm font-semibold">Foto mempelai pria</p>
                    {event.groomPhoto && <img src={event.groomPhoto} alt={event.groomName} className="mb-2 h-24 w-24 rounded-full object-cover" />}
                    <ActionForm action={uploadEventMedia} submitLabel="Upload" submitClassName="btn-secondary !px-3 !py-2 text-xs" className="flex flex-wrap items-center gap-2" successMessage="Foto diunggah.">
                      <input type="hidden" name="eventId" value={event.id} /><input type="hidden" name="kind" value="groom" />
                      <input className="field max-w-[9rem] text-xs" type="file" name="files" accept="image/*" required />
                    </ActionForm>
                  </div>
                  <div>
                    <p className="mb-2 text-sm font-semibold">Foto mempelai wanita</p>
                    {event.bridePhoto && <img src={event.bridePhoto} alt={event.brideName} className="mb-2 h-24 w-24 rounded-full object-cover" />}
                    <ActionForm action={uploadEventMedia} submitLabel="Upload" submitClassName="btn-secondary !px-3 !py-2 text-xs" className="flex flex-wrap items-center gap-2" successMessage="Foto diunggah.">
                      <input type="hidden" name="eventId" value={event.id} /><input type="hidden" name="kind" value="bride" />
                      <input className="field max-w-[9rem] text-xs" type="file" name="files" accept="image/*" required />
                    </ActionForm>
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold">Galeri ({event.galleryImages.length}/16)</p>
                  {event.galleryImages.length > 0 && (
                    <div className="mb-3 grid grid-cols-4 gap-2">
                      {event.galleryImages.map((image, index) => (
                        <div key={image + index} className="group relative">
                          <img src={image} alt={`Galeri ${index + 1}`} className="aspect-square w-full rounded-lg object-cover" />
                          <div className="absolute inset-x-1 bottom-1 flex items-center justify-center gap-1 rounded-md bg-black/50 p-1.5 transition sm:opacity-0 sm:group-hover:opacity-100">
                            <form action={moveGalleryImage}><input type="hidden" name="eventId" value={event.id} /><input type="hidden" name="index" value={index} /><input type="hidden" name="direction" value="up" /><button aria-label="Naikkan" className="text-white disabled:opacity-30" disabled={index === 0}><ArrowUp size={13} /></button></form>
                            <form action={moveGalleryImage}><input type="hidden" name="eventId" value={event.id} /><input type="hidden" name="index" value={index} /><input type="hidden" name="direction" value="down" /><button aria-label="Turunkan" className="text-white disabled:opacity-30" disabled={index === event.galleryImages.length - 1}><ArrowDown size={13} /></button></form>
                            <form action={deleteGalleryImage}><input type="hidden" name="eventId" value={event.id} /><input type="hidden" name="index" value={index} /><button aria-label="Hapus foto" className="text-white"><Trash2 size={13} /></button></form>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <ActionForm action={uploadEventMedia} submitLabel="Tambah foto" submitClassName="btn-secondary !px-3 !py-2 text-xs" className="flex flex-wrap items-center gap-2" successMessage="Foto galeri ditambahkan.">
                    <input type="hidden" name="eventId" value={event.id} /><input type="hidden" name="kind" value="gallery" />
                    <input className="field max-w-xs text-xs" type="file" name="files" accept="image/*" multiple required />
                  </ActionForm>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ActionForm action={uploadEventMedia} submitLabel="Upload video" submitClassName="btn-secondary !px-3 !py-2 text-xs" className="flex flex-col gap-2" successMessage="Video diunggah.">
                    <input type="hidden" name="eventId" value={event.id} /><input type="hidden" name="kind" value="video" />
                    <span className="text-xs font-semibold text-slate-600">Video prewedding (mp4/webm)</span>
                    <input className="field text-xs" type="file" name="files" accept="video/mp4,video/webm,video/quicktime" required />
                  </ActionForm>
                  <ActionForm action={uploadEventMedia} submitLabel="Upload musik" submitClassName="btn-secondary !px-3 !py-2 text-xs" className="flex flex-col gap-2" successMessage="Musik diunggah.">
                    <input type="hidden" name="eventId" value={event.id} /><input type="hidden" name="kind" value="music" />
                    <span className="text-xs font-semibold text-slate-600">Backsound (mp3/wav)</span>
                    <input className="field text-xs" type="file" name="files" accept="audio/*" required />
                  </ActionForm>
                </div>
              </div>

              <ActionForm action={updatePremiumContent} submitLabel="Simpan konten premium" className="grid gap-3" successMessage="Konten premium tersimpan.">
                <input type="hidden" name="eventId" value={event.id} />
                <label className="text-xs font-semibold text-slate-600">URL cover<input className="field mt-1" name="coverImage" defaultValue={event.coverImage || ""} /></label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-slate-600">URL foto pria<input className="field mt-1" name="groomPhoto" defaultValue={event.groomPhoto || ""} /></label>
                  <label className="text-xs font-semibold text-slate-600">URL foto wanita<input className="field mt-1" name="bridePhoto" defaultValue={event.bridePhoto || ""} /></label>
                </div>
                <label className="text-xs font-semibold text-slate-600">URL galeri (satu per baris, maks. 16)<textarea className="field mt-1 min-h-28" name="galleryImages" defaultValue={event.galleryImages.join("\n")} /></label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-slate-600">Google Maps<input className="field mt-1" name="mapsUrl" defaultValue={event.mapsUrl || ""} /></label>
                  <label className="text-xs font-semibold text-slate-600">Video (YouTube/Vimeo/mp4)<input className="field mt-1" name="videoUrl" defaultValue={event.videoUrl || ""} /></label>
                  <label className="text-xs font-semibold text-slate-600">Backsound (mp3)<input className="field mt-1" name="musicUrl" defaultValue={event.musicUrl || ""} /></label>
                  <label className="text-xs font-semibold text-slate-600">Instagram<input className="field mt-1" name="instagramUrl" defaultValue={event.instagramUrl || ""} /></label>
                  <label className="text-xs font-semibold text-slate-600">Live streaming<input className="field mt-1" name="liveStreamUrl" defaultValue={event.liveStreamUrl || ""} /></label>
                </div>
                <label className="text-xs font-semibold text-slate-600">Love story (teks cadangan bila timeline kosong)<textarea className="field mt-1 min-h-24" name="loveStory" defaultValue={event.loveStory || ""} /></label>
                <div className="rounded-xl border border-dashed p-3">
                  <p className="text-xs font-semibold text-slate-500">Rekening utama lama (opsional)</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    <input className="field" name="envelopeBank" defaultValue={event.envelopeBank || ""} placeholder="Bank / e-wallet" />
                    <input className="field" name="envelopeNumber" defaultValue={event.envelopeNumber || ""} placeholder="Nomor rekening" />
                    <input className="field" name="envelopeName" defaultValue={event.envelopeName || ""} placeholder="Atas nama" />
                  </div>
                </div>
              </ActionForm>
            </div>
          </section>

          {/* Envelopes */}
          <section className="card p-5">
            <h3 className="text-lg font-bold">Amplop digital</h3>
            <p className="mb-4 text-sm text-slate-500">Bisa menambahkan beberapa rekening / e-wallet.</p>
            <div className="mb-4 space-y-2">
              {event.envelopeAccounts.length === 0 && <p className="text-sm text-slate-400">Belum ada rekening.</p>}
              {event.envelopeAccounts.map((account) => (
                <div key={account.id} className="flex items-center justify-between gap-3 rounded-xl border p-3">
                  <div><p className="text-xs uppercase tracking-wide text-slate-500">{account.kind === "EWALLET" ? "E-Wallet" : "Bank"} · {account.provider}</p><p className="font-mono text-sm font-semibold">{account.accountNumber}</p><p className="text-xs text-slate-500">a.n. {account.holder}</p></div>
                  <form action={deleteEnvelope}><input type="hidden" name="id" value={account.id} /><button className="btn-secondary !p-2 text-rose-600" aria-label="Hapus rekening"><Trash2 size={15} /></button></form>
                </div>
              ))}
            </div>
            <ActionForm action={createEnvelope} submitLabel="Tambah rekening" submitClassName="btn-secondary" className="grid gap-2 sm:grid-cols-2" successMessage="Rekening ditambahkan.">
              <input type="hidden" name="eventId" value={event.id} />
              <select className="field" name="kind"><option value="BANK">Bank</option><option value="EWALLET">E-Wallet</option></select>
              <input className="field" name="provider" placeholder="BCA / GoPay" required />
              <input className="field" name="accountNumber" placeholder="Nomor rekening" required />
              <input className="field" name="holder" placeholder="Atas nama" required />
            </ActionForm>
          </section>

          {/* Love story */}
          <section className="card p-5">
            <h3 className="text-lg font-bold">Love story timeline</h3>
            <p className="mb-4 text-sm text-slate-500">Ditampilkan sebagai timeline di undangan.</p>
            <div className="mb-4 space-y-2">
              {event.loveStoryItems.length === 0 && <p className="text-sm text-slate-400">Belum ada timeline. Selama kosong, teks love story akan ditampilkan.</p>}
              {event.loveStoryItems.map((item) => (
                <details key={item.id} className="rounded-xl border p-3">
                  <summary className="cursor-pointer text-sm font-semibold">{item.dateLabel ? `${item.dateLabel} — ` : ""}{item.title}</summary>
                  <ActionForm action={updateStoryItem} submitLabel="Simpan" submitClassName="btn-secondary !px-3 !py-2 text-xs" className="mt-3 grid gap-2" successMessage="Timeline diperbarui.">
                    <input type="hidden" name="eventId" value={event.id} /><input type="hidden" name="id" value={item.id} />
                    <input className="field" name="dateLabel" defaultValue={item.dateLabel || ""} placeholder="April 2025" />
                    <input className="field" name="title" defaultValue={item.title} placeholder="Judul momen" required />
                    <textarea className="field min-h-20" name="description" defaultValue={item.description} required />
                  </ActionForm>
                  <form action={deleteStoryItem} className="mt-2"><input type="hidden" name="id" value={item.id} /><button className="text-xs font-semibold text-rose-600">Hapus momen</button></form>
                </details>
              ))}
            </div>
            <ActionForm action={createStoryItem} submitLabel="Tambah momen" submitClassName="btn-secondary" className="grid gap-2" successMessage="Momen ditambahkan.">
              <input type="hidden" name="eventId" value={event.id} />
              <div className="grid gap-2 sm:grid-cols-[.4fr_.6fr]"><input className="field" name="dateLabel" placeholder="Maret 2026" /><input className="field" name="title" placeholder="Judul momen" required /></div>
              <textarea className="field min-h-20" name="description" placeholder="Cerita singkat momen ini" required />
            </ActionForm>
          </section>

          {/* Wishes */}
          <section className="card p-5 xl:col-span-2">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div><h3 className="text-lg font-bold">Wedding wish</h3><p className="text-sm text-slate-500">{wishTotal} ucapan · {wishHidden} disembunyikan</p></div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {event.wishes.length === 0 && <p className="text-sm text-slate-400">Belum ada ucapan dari tamu.</p>}
              {event.wishes.map((wish) => (
                <article key={wish.id} className={`rounded-xl border p-4 ${wish.isHidden ? "opacity-60" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div><p className="text-sm font-semibold">{wish.name}</p><p className="text-xs text-slate-400">{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(wish.createdAt)}</p></div>
                    <div className="flex gap-1">
                      <form action={toggleWish}><input type="hidden" name="id" value={wish.id} /><button className="btn-secondary !p-2" aria-label={wish.isHidden ? "Tampilkan" : "Sembunyikan"}>{wish.isHidden ? <Eye size={14} /> : <EyeOff size={14} />}</button></form>
                      <form action={deleteWish}><input type="hidden" name="id" value={wish.id} /><button className="btn-secondary !p-2 text-rose-600" aria-label="Hapus"><Trash2 size={14} /></button></form>
                    </div>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{wish.message}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Guestbook */}
          <section className="card p-5 xl:col-span-2">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
              <div><h3 className="text-lg font-bold">Guestbook proyek</h3><p className="text-sm text-slate-500">{total} tamu · {checkedIn} sudah check-in</p></div>
              <form className="flex flex-wrap gap-2" action={`/events/${event.id}`}>
                <input className="field max-w-48" name="q" defaultValue={q} placeholder="Cari nama / WhatsApp" />
                <select className="field max-w-36" name="status" defaultValue={status}><option value="">Semua RSVP</option><option value="ATTENDING">Hadir</option><option value="DECLINED">Tidak hadir</option><option value="PENDING">Menunggu</option></select>
                <button className="btn-secondary"><Search size={15} /> Cari</button>
              </form>
            </div>

            <div className="mb-4 grid gap-3 lg:grid-cols-2">
              <ActionForm action={createGuest} submitLabel="Tambah tamu" className="grid gap-2 rounded-xl border p-3 sm:grid-cols-2" successMessage="Tamu ditambahkan.">
                <input type="hidden" name="eventId" value={event.id} />
                <input className="field sm:col-span-2" name="name" placeholder="Nama tamu" required />
                <input className="field" name="phone" placeholder="WhatsApp (opsional)" />
                <div className="grid grid-cols-2 gap-2"><input className="field" name="pax" type="number" min={1} max={20} defaultValue={1} placeholder="Jumlah" /><input className="field" name="category" placeholder="Keterangan" /></div>
              </ActionForm>
              <ActionForm action={importGuests} submitLabel="Import Excel" className="flex flex-col gap-2 rounded-xl border p-3" successMessage="Import selesai.">
                <input type="hidden" name="eventId" value={event.id} />
                <p className="text-sm font-semibold">Import Excel <span className="font-normal text-slate-500">· kolom NAMA | JUMLAH | KETERANGAN</span></p>
                <input className="field" type="file" name="file" accept=".xlsx,.xls,.csv" required />
              </ActionForm>
            </div>

            <div className="space-y-3 sm:hidden">
              {guests.map((guest) => (
                <article key={guest.id} className="rounded-xl border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{guest.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{guest.phone || "Tanpa WhatsApp"} · {guest.pax} orang{guest.category ? ` · ${guest.category}` : ""}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">{guest.checkin ? `Check-in ${new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short" }).format(guest.checkin.checkedInAt)}` : "Belum check-in"}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${rsvpBadge[guest.rsvp]}`}>{guest.rsvp}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <Link className="text-xs font-semibold text-emerald-700" href={`/invite/${event.slug}/guest/${guest.qrToken}`} target="_blank">Buka undangan</Link>
                    <CopyButton value={`${base}/invite/${event.slug}/guest/${guest.qrToken}`} label="Salin link" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500" />
                  </div>
                  <details className="mt-2 rounded-lg bg-slate-50 p-3">
                    <summary className="cursor-pointer text-xs font-semibold text-slate-500">Edit data tamu</summary>
                    <ActionForm action={updateGuest} submitLabel="Simpan" submitClassName="btn-primary !px-3 !py-1.5 text-xs" className="mt-3 grid gap-2" successMessage="Tamu diperbarui.">
                      <input type="hidden" name="guestId" value={guest.id} />
                      <input className="field" name="name" defaultValue={guest.name} required />
                      <input className="field" name="phone" defaultValue={guest.phone || ""} placeholder="WhatsApp" />
                      <div className="grid grid-cols-2 gap-2"><input className="field" name="pax" type="number" min={1} max={20} defaultValue={guest.pax} /><input className="field" name="category" defaultValue={guest.category || ""} /></div>
                    </ActionForm>
                    <form action={deleteGuest} className="mt-3 border-t pt-3">
                      <input type="hidden" name="guestId" value={guest.id} />
                      <button disabled={Boolean(guest.checkin)} className="text-xs font-semibold text-rose-600 disabled:text-slate-300">Hapus tamu</button>
                    </form>
                  </details>
                </article>
              ))}
              {guests.length === 0 && <p className="rounded-xl border border-dashed p-6 text-center text-sm text-slate-400">Tidak ada tamu yang cocok.</p>}
            </div>

            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Nama</th><th>WhatsApp</th><th>Pax</th><th>Keterangan</th><th>RSVP</th><th>Check-in</th><th>Link personal</th><th>Aksi</th></tr></thead>
                <tbody>
                  {guests.map((guest) => (
                    <tr className="border-t align-top" key={guest.id}>
                      <td className="p-3 font-semibold">{guest.name}</td>
                      <td className="py-3 text-slate-600">{guest.phone || "-"}</td>
                      <td className="py-3">{guest.pax}</td>
                      <td className="py-3 text-slate-500">{guest.category || "-"}</td>
                      <td className="py-3"><span className={`rounded-full px-2 py-1 text-xs font-semibold ${rsvpBadge[guest.rsvp]}`}>{guest.rsvp}</span></td>
                      <td className="py-3 text-xs">{guest.checkin ? new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short" }).format(guest.checkin.checkedInAt) : "-"}</td>
                      <td className="py-3"><div className="flex flex-wrap items-center gap-1"><Link className="font-semibold text-emerald-700 hover:underline" href={`/invite/${event.slug}/guest/${guest.qrToken}`} target="_blank">Buka</Link><CopyButton value={`${base}/invite/${event.slug}/guest/${guest.qrToken}`} label="Salin" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-emerald-700" /></div></td>
                      <td className="py-3">
                        <details>
                          <summary className="cursor-pointer text-xs font-semibold text-slate-500">Edit</summary>
                          <div className="mt-2 w-64 rounded-xl border bg-white p-3 shadow-lg">
                            <ActionForm action={updateGuest} submitLabel="Simpan" submitClassName="btn-primary !px-3 !py-1.5 text-xs" className="grid gap-2" successMessage="Tamu diperbarui.">
                              <input type="hidden" name="guestId" value={guest.id} />
                              <input className="field" name="name" defaultValue={guest.name} required />
                              <input className="field" name="phone" defaultValue={guest.phone || ""} />
                              <div className="grid grid-cols-2 gap-2"><input className="field" name="pax" type="number" min={1} max={20} defaultValue={guest.pax} /><input className="field" name="category" defaultValue={guest.category || ""} /></div>
                            </ActionForm>
                            <form action={deleteGuest} className="mt-2 border-t pt-2">
                              <input type="hidden" name="guestId" value={guest.id} />
                              <button disabled={Boolean(guest.checkin)} className="text-xs font-semibold text-rose-600 disabled:text-slate-300">Hapus tamu</button>
                            </form>
                          </div>
                        </details>
                      </td>
                    </tr>
                  ))}
                  {guests.length === 0 && <tr><td colSpan={8} className="p-6 text-center text-sm text-slate-400">Tidak ada tamu yang cocok.</td></tr>}
                </tbody>
              </table>
            </div>
            {pages > 1 && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {Array.from({ length: pages }, (_, index) => index + 1).slice(Math.max(0, page - 3), page + 3).map((number) => (
                  <Link key={number} href={`/events/${event.id}?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), page: String(number) }).toString()}`} className={`rounded-lg px-3 py-1.5 text-sm ${number === page ? "bg-emerald-600 text-white" : "border bg-white"}`}>{number}</Link>
                ))}
              </div>
            )}
          </section>

          {/* Danger */}
          <section className="card border-rose-200 p-5 xl:col-span-2">
            <h3 className="flex items-center gap-2 text-lg font-bold text-rose-700"><Archive size={18} /> Hapus proyek permanen</h3>
            <p className="mt-1 text-sm text-slate-500">Semua tamu, RSVP, check-in, ucapan, dan konten proyek ini akan dihapus. Tindakan ini tidak dapat dibatalkan.</p>
            <ActionForm action={deleteEvent} submitLabel="Hapus permanen" submitClassName="btn bg-rose-600 text-white hover:bg-rose-700" className="mt-3 flex flex-wrap items-end gap-3" confirm="Hapus proyek ini beserta seluruh data tamu secara permanen?" successMessage="Proyek dihapus.">
              <input type="hidden" name="eventId" value={event.id} />
              <label className="text-xs font-semibold text-slate-600">Ketik HAPUS untuk konfirmasi<input className="field mt-1" name="confirmation" placeholder="HAPUS" required /></label>
            </ActionForm>
          </section>
        </div>
      )}

      {!isAdmin && (
        <section className="card overflow-x-auto">
          <div className="border-b p-5"><h3 className="font-bold">Guestbook</h3><p className="text-sm text-slate-500">{total} tamu · {checkedIn} check-in</p></div>
          <table className="w-full min-w-[640px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-4">Nama</th><th>Pax</th><th>RSVP</th><th>Check-in</th></tr></thead><tbody>{guests.map((guest) => <tr className="border-t" key={guest.id}><td className="p-4 font-semibold">{guest.name}</td><td>{guest.pax}</td><td>{guest.rsvp}</td><td>{guest.checkin ? "Ya" : "-"}</td></tr>)}</tbody></table>
        </section>
      )}
    </>
  );
}
