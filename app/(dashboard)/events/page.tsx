import Link from "next/link";
import { ArrowRight, CalendarHeart, MapPin, Plus, Search, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { Progress } from "@/components/ui/charts";
import { Badge, EmptyState, PageHeader } from "@/components/ui/kit";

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
        actions={admin && <Link href="/events/new" className="btn-primary"><Plus size={18} aria-hidden /> Buat proyek</Link>}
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
            const label = event.setupStep > 0 ? "Belum selesai" : event.archivedAt ? "Arsip" : expired ? "Kedaluwarsa" : event.isPublished ? "Tayang" : "Draft";
            return (
              <li key={event.id} className={event.archivedAt ? "opacity-70" : ""}>
                <Link href={event.setupStep > 0 ? `/setup/${event.id}` : `/events/${event.id}`} className="card group flex h-full flex-col p-5 transition-shadow hover:shadow-md sm:p-6">
                  <div className="flex items-start gap-4">
                    <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-ink text-center text-pearl">
                      <span><span className="block text-2xl font-bold leading-none">{event.eventDate.getDate()}</span><span className="mt-0.5 block text-xs text-gold-soft">{new Intl.DateTimeFormat("id-ID", { month: "short", year: "2-digit" }).format(event.eventDate)}</span></span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1"><h3 className="min-w-0 flex-1 break-words text-lg font-bold leading-snug">{event.title}</h3><Badge tone={tone}>{label}</Badge></div>
                      <p className="mt-1 break-words text-sm text-slate-500">{event.groomName ? `${event.groomName} & ${event.brideName}` : "Data mempelai belum diisi"}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><MapPin size={14} aria-hidden /><span className="truncate">{event.venue || "Lokasi belum diisi"}</span></p>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-3 border-t pt-4">
                    <Progress value={event._count.checkins} total={attendingOf(event.id)} label="Sudah datang / RSVP hadir" />
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="inline-flex items-center gap-1.5 text-slate-600"><Users size={15} aria-hidden /> {event._count.guests} tamu</span>
                      {!event.archivedAt && left >= 0 && <span className="text-slate-500">{left === 0 ? "Hari ini" : `${left} hari lagi`}</span>}
                      <span className="inline-flex items-center gap-1 font-semibold text-gold-deep">{event.setupStep > 0 ? "Lanjutkan" : "Kelola"} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden /></span>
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
