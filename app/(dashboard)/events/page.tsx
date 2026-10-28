import Link from "next/link";
import { ArrowRight, CalendarHeart, MapPin, Plus, Search, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { createEvent } from "./actions";
import { ActionForm } from "@/components/action-form";
import { Progress } from "@/components/ui/charts";
import { Badge, EmptyState, PageHeader } from "@/components/ui/kit";
import { templateLabels, templateKeys } from "@/components/invitation/themes";

export const dynamic = "force-dynamic";

const FILTERS = [["", "Semua"], ["live", "Tayang"], ["draft", "Draft"], ["archived", "Arsip"]] as const;

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const user = await requireSession();
  const { q = "", status = "" } = await searchParams;
  const admin = user.role === "ADMIN";
  const search = q.trim();
  const events = await prisma.event.findMany({
    where: {
      ...(admin ? {} : { members: { some: { userId: user.id } } }),
      ...(search ? { OR: [{ title: { contains: search, mode: "insensitive" } }, { groomName: { contains: search, mode: "insensitive" } }, { brideName: { contains: search, mode: "insensitive" } }, { venue: { contains: search, mode: "insensitive" } }] } : {}),
      ...(status === "live" ? { archivedAt: null, isPublished: true } : status === "draft" ? { archivedAt: null, isPublished: false } : status === "archived" ? { archivedAt: { not: null } } : {}),
    },
    include: { _count: { select: { guests: true, checkins: true } } },
    orderBy: [{ archivedAt: "asc" }, { eventDate: "asc" }],
  });
  const attending = await prisma.guest.groupBy({ by: ["eventId"], where: { eventId: { in: events.map((e) => e.id) }, rsvp: "ATTENDING" }, _count: { _all: true } });
  const attendingOf = (id: string) => attending.find((a) => a.eventId === id)?._count._all ?? 0;
  const now = Date.now();

  return (
    <>
      <PageHeader
        title="Proyek pernikahan"
        description="Setiap proyek punya undangan, guestbook, dan check-in sendiri. Pilih proyek untuk mengelolanya."
        actions={admin && (
          <details className="group relative">
            <summary className="btn-primary cursor-pointer list-none"><Plus size={18} aria-hidden /> Proyek baru</summary>
            <div className="fixed inset-0 z-[55] bg-ink/50 group-[:not([open])]:hidden" aria-hidden />
            <div className="card fixed inset-x-3 bottom-3 z-[60] max-h-[85vh] overflow-y-auto p-5 shadow-2xl sm:inset-x-auto sm:bottom-auto sm:right-8 sm:top-24 sm:w-[28rem]">
              <h3 className="text-lg font-bold">Proyek pernikahan baru</h3>
              <p className="mb-4 mt-1 text-sm text-slate-500">Cukup data dasar. Detail dan desain bisa dilengkapi setelahnya.</p>
              <ActionForm action={createEvent} submitLabel="Buat proyek" successMessage="Proyek dibuat. Buka dari daftar proyek." className="grid gap-3">
                <label className="text-sm font-medium">Judul proyek<input className="field mt-1" name="title" placeholder="Pernikahan Anisa & Rizky" required /></label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-sm font-medium">Mempelai pria<input className="field mt-1" name="groom" required /></label>
                  <label className="text-sm font-medium">Mempelai wanita<input className="field mt-1" name="bride" required /></label>
                </div>
                <label className="text-sm font-medium">Tanggal dan waktu<input className="field mt-1" name="date" type="datetime-local" required /></label>
                <label className="text-sm font-medium">Tema awal
                  <select className="field mt-1" name="template" defaultValue="MINANG">{templateKeys.map((key) => <option key={key} value={key}>{templateLabels[key]}</option>)}</select>
                </label>
                <label className="text-sm font-medium">Nama lokasi<input className="field mt-1" name="venue" required /></label>
                <label className="text-sm font-medium">Alamat<input className="field mt-1" name="address" required /></label>
              </ActionForm>
            </div>
          </details>
        )}
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <form className="relative w-full sm:w-auto sm:min-w-[18rem] sm:max-w-sm sm:flex-1" role="search">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
          <input name="q" defaultValue={search} placeholder="Cari nama, judul, atau lokasi" className="field !pl-10" aria-label="Cari proyek" />
          {status && <input type="hidden" name="status" value={status} />}
        </form>
        <div role="group" aria-label="Filter status" className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border bg-white p-1">
          {FILTERS.map(([value, label]) => (
            <Link key={value} href={`/events?${new URLSearchParams({ ...(search ? { q: search } : {}), ...(value ? { status: value } : {}) })}`} aria-current={status === value ? "true" : undefined}
              className={`grid min-h-10 shrink-0 place-items-center rounded-lg px-4 text-sm font-semibold ${status === value ? "bg-ink text-pearl" : "text-slate-600 hover:bg-pearl-2"}`}>{label}</Link>
          ))}
        </div>
      </div>

      {events.length === 0 ? (
        <EmptyState icon={CalendarHeart} title={search || status ? "Tidak ada proyek yang cocok" : "Belum ada proyek"} description={search || status ? "Coba kata kunci atau filter lain." : admin ? "Buat proyek pertama untuk mulai mengelola undangan dan tamu." : "Anda belum ditugaskan ke proyek mana pun. Hubungi admin."} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {events.map((event) => {
            const left = Math.ceil((event.eventDate.getTime() - now) / 86400000);
            const expired = Boolean(event.activeUntil && event.activeUntil.getTime() < now);
            const tone = event.archivedAt ? "slate" : expired ? "rose" : event.isPublished ? "green" : "amber";
            const label = event.archivedAt ? "Arsip" : expired ? "Kedaluwarsa" : event.isPublished ? "Tayang" : "Draft";
            return (
              <li key={event.id} className={event.archivedAt ? "opacity-70" : ""}>
                <Link href={`/events/${event.id}`} className="card group flex h-full flex-col p-5 transition-shadow hover:shadow-md sm:p-6">
                  <div className="flex items-start gap-4">
                    <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-ink text-center text-pearl">
                      <span><span className="block text-2xl font-bold leading-none">{event.eventDate.getDate()}</span><span className="mt-0.5 block text-xs text-gold-soft">{new Intl.DateTimeFormat("id-ID", { month: "short", year: "2-digit" }).format(event.eventDate)}</span></span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1"><h3 className="min-w-0 flex-1 break-words text-lg font-bold leading-snug">{event.title}</h3><Badge tone={tone}>{label}</Badge></div>
                      <p className="mt-1 break-words text-sm text-slate-500">{event.groomName} & {event.brideName}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><MapPin size={14} aria-hidden /><span className="truncate">{event.venue}</span></p>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-3 border-t pt-4">
                    <Progress value={event._count.checkins} total={attendingOf(event.id)} label="Check-in dari yang hadir" />
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="inline-flex items-center gap-1.5 text-slate-600"><Users size={15} aria-hidden /> {event._count.guests} tamu</span>
                      {!event.archivedAt && left >= 0 && <span className="text-slate-500">{left === 0 ? "Hari ini" : `${left} hari lagi`}</span>}
                      <span className="inline-flex items-center gap-1 font-semibold text-gold-deep">Kelola <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden /></span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
