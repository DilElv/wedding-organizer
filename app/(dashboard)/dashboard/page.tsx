import Link from "next/link";
import { ArrowRight, CalendarHeart, Eye, Inbox, MessageCircle, MousePointerClick, Plus, QrCode, Users } from "lucide-react";
import { requireSession } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { clickTotals, devices, pageLabel, sources, topPages, trafficSeries, visitTotals } from "@/lib/analytics";
import { AreaChart, BarList, Donut, Progress } from "@/components/ui/charts";
import { Badge, EmptyState, PageHeader, Panel, StatCard } from "@/components/ui/kit";

export const dynamic = "force-dynamic";

const RANGES = [7, 30, 90];
const fmt = new Intl.NumberFormat("id-ID");
const shortDate = (iso: string) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(new Date(`${iso}T00:00:00`));

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const user = await requireSession();
  const admin = user.role === "ADMIN";
  const days = RANGES.includes(Number(((await searchParams).range))) ? Number((await searchParams).range) : 30;

  const where = admin ? {} : { members: { some: { userId: user.id } } };
  const now = new Date();
  const [events, upcoming] = await Promise.all([
    prisma.event.findMany({ where, select: { id: true, archivedAt: true, isPublished: true, eventDate: true } }),
    prisma.event.findMany({
      where: { ...where, archivedAt: null, eventDate: { gte: new Date(now.getTime() - 24 * 3600 * 1000) } },
      orderBy: { eventDate: "asc" }, take: 5,
      include: { _count: { select: { guests: true, checkins: true } } },
    }),
  ]);
  const eventIds = events.map((e) => e.id);
  const [guestTotal, attending, checkedIn] = await Promise.all([
    prisma.guest.count({ where: { eventId: { in: eventIds } } }),
    prisma.guest.count({ where: { eventId: { in: eventIds }, rsvp: "ATTENDING" } }),
    prisma.checkin.count({ where: { eventId: { in: eventIds } } }),
  ]);
  const live = events.filter((e) => !e.archivedAt && e.isPublished).length;
  const archived = events.filter((e) => e.archivedAt).length;
  const draft = events.length - live - archived;

  const header = <PageHeader title={`Halo, ${user.name.split(" ")[0]}`} description={admin ? "Ringkasan proyek dan pengunjung website Javiera Wedding." : "Ringkasan proyek yang Anda tangani."} />;

  if (!admin) {
    return (
      <>
        {header}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Proyek aktif" value={live} icon={CalendarHeart} />
          <StatCard label="Total tamu" value={fmt.format(guestTotal)} icon={Users} tone="slate" />
          <StatCard label="Konfirmasi hadir" value={fmt.format(attending)} icon={Users} tone="green" />
          <StatCard label="Sudah check-in" value={fmt.format(checkedIn)} icon={QrCode} tone="gold" />
        </div>
        <UpcomingPanel upcoming={upcoming} className="mt-6" />
      </>
    );
  }

  const site = { kind: "SITE" as const };
  const invite = { kind: "INVITATION" as const };
  const [series, totals, pages, device, source, clicks, inviteTotals, leadsNew, leadsRecent, topInvites] = await Promise.all([
    trafficSeries(site, days), visitTotals(site, days), topPages(site, days), devices(site, days), sources(site, days), clickTotals(site, days), visitTotals(invite, days),
    prisma.leadInquiry.count({ where: { status: "NEW" } }),
    prisma.leadInquiry.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.pageView.groupBy({ by: ["eventId"], where: { kind: "INVITATION", eventId: { not: null }, createdAt: { gte: new Date(Date.now() - days * 86400000) } }, _count: { _all: true }, orderBy: { _count: { eventId: "desc" } }, take: 5 }),
  ]);
  const inviteNames = await prisma.event.findMany({ where: { id: { in: topInvites.map((t) => t.eventId!).filter(Boolean) } }, select: { id: true, title: true } });
  const deviceNames: Record<string, string> = { mobile: "HP", desktop: "Komputer", tablet: "Tablet" };
  const deviceColors: Record<string, string> = { mobile: "var(--j-gold)", desktop: "var(--j-ink)", tablet: "var(--j-petal)" };
  const waClicks = clicks.whatsapp ?? 0;

  return (
    <>
      <PageHeader
        title={`Halo, ${user.name.split(" ")[0]}`}
        description="Ringkasan proyek dan pengunjung website Javiera Wedding."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Rentang waktu" className="inline-flex rounded-xl border bg-white p-1">
              {RANGES.map((range) => (
                <Link key={range} href={`/dashboard?range=${range}`} aria-current={range === days ? "true" : undefined}
                  className={`grid min-h-10 min-w-[4.25rem] place-items-center rounded-lg px-3 text-sm font-semibold ${range === days ? "bg-ink text-pearl" : "text-slate-600 hover:bg-pearl-2"}`}>{range} hari</Link>
              ))}
            </div>
            <Link href="/events/new" className="btn-primary"><Plus size={16} /> Buat undangan</Link>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
        <StatCard label="Total proyek" value={events.length} hint={`${live} tayang, ${draft} draft, ${archived} arsip`} icon={CalendarHeart} href="/events" />
        <StatCard label="Pengunjung website" value={fmt.format(totals.visitors)} hint={`${days} hari terakhir`} icon={Users} tone="slate" />
        <StatCard label="Halaman dilihat" value={fmt.format(totals.views)} hint={`${days} hari terakhir`} icon={Eye} tone="slate" />
        <StatCard label="Klik WhatsApp" value={fmt.format(waClicks)} hint="Calon klien menghubungi" icon={MessageCircle} tone="green" />
        <StatCard label="Pesan baru" value={leadsNew} hint="Belum dihubungi" icon={Inbox} href="/website/pesan-masuk" />
        <StatCard label="Kunjungan undangan" value={fmt.format(inviteTotals.views)} hint="Semua proyek" icon={MousePointerClick} tone="slate" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Pengunjung website" description={`Per hari, ${days} hari terakhir. Kunjungan Anda sebagai admin tidak dihitung.`}>
          {totals.views === 0 ? (
            <EmptyState icon={Eye} title="Belum ada kunjungan tercatat" description="Data muncul begitu ada pengunjung yang membuka website. Bagikan tautan website ke media sosial untuk mulai." />
          ) : (
            <AreaChart title="Pengunjung website per hari" aLabel="Halaman dilihat" bLabel="Pengunjung unik" data={series.map((d) => ({ label: shortDate(d.date), a: d.views, b: d.visitors }))} />
          )}
        </Panel>
        <Panel title="Perangkat pengunjung">
          {device.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">Belum ada data.</p> : (
            <Donut caption="Perangkat" center={fmt.format(totals.views)} segments={device.map((d) => ({ label: deviceNames[d.label] || d.label, value: d.value, color: deviceColors[d.label] || "var(--j-gold-soft)" }))} />
          )}
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <Panel title="Halaman terpopuler"><BarList items={pages.map((p) => ({ label: pageLabel(p.label), value: p.value }))} /></Panel>
        <Panel title="Sumber pengunjung" description="Dari mana pengunjung datang."><BarList items={source} empty="Mayoritas pengunjung datang langsung." /></Panel>
        <Panel title="Undangan paling banyak dilihat" className="md:col-span-2 xl:col-span-1">
          <BarList items={topInvites.map((t) => ({ label: inviteNames.find((n) => n.id === t.eventId)?.title || "Proyek", value: t._count._all }))} empty="Belum ada kunjungan undangan." />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <UpcomingPanel upcoming={upcoming} />
        <Panel title="Pesan terbaru" action={<Link href="/website/pesan-masuk" className="inline-flex min-h-10 items-center text-sm font-semibold text-gold-deep hover:underline">Lihat semua</Link>}>
          {leadsRecent.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">Belum ada pesan dari form website.</p> : (
            <ul className="divide-y">
              {leadsRecent.map((lead) => (
                <li key={lead.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0"><p className="truncate font-semibold">{lead.name}</p><p className="truncate text-sm text-slate-500">{lead.phone}{lead.packageInterest ? ` · ${lead.packageInterest}` : ""}</p></div>
                  <Badge tone={lead.status === "NEW" ? "gold" : "slate"}>{lead.status === "NEW" ? "Baru" : lead.status === "CONTACTED" ? "Dihubungi" : "Selesai"}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

type Upcoming = { id: string; title: string; groomName: string; brideName: string; eventDate: Date; isPublished: boolean; _count: { guests: number; checkins: number } }[];

function UpcomingPanel({ upcoming, className = "" }: { upcoming: Upcoming; className?: string }) {
  const now = Date.now();
  return (
    <Panel title="Proyek terdekat" className={className} action={<Link href="/events" className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-gold-deep hover:underline">Semua proyek <ArrowRight size={15} /></Link>}>
      {upcoming.length === 0 ? (
        <EmptyState icon={CalendarHeart} title="Belum ada proyek mendatang" description="Buat proyek pernikahan baru dari menu Proyek." />
      ) : (
        <ul className="divide-y">
          {upcoming.map((event) => {
            const left = Math.ceil((event.eventDate.getTime() - now) / 86400000);
            return (
              <li key={event.id}>
                <Link href={`/events/${event.id}`} className="-mx-2 flex min-w-0 items-center gap-3 rounded-xl px-2 py-3.5 transition-colors hover:bg-pearl-2 sm:gap-4">
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-ink text-center text-pearl">
                    <span><span className="block text-lg font-bold leading-none">{event.eventDate.getDate()}</span><span className="block text-[11px] text-gold-soft">{new Intl.DateTimeFormat("id-ID", { month: "short" }).format(event.eventDate)}</span></span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1"><p className="min-w-0 truncate font-semibold">{event.title}</p><Badge tone={left <= 0 ? "green" : left <= 7 ? "amber" : "slate"}>{left <= 0 ? "Hari ini" : `${left} hari lagi`}</Badge></div>
                    <p className="truncate text-sm text-slate-500">{event.groomName} & {event.brideName}</p>
                    <div className="mt-2"><Progress value={event._count.checkins} total={event._count.guests} label="Check-in" /></div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
