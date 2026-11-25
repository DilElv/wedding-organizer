import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle, Eye, QrCode } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";
import { trafficSeries, visitTotals } from "@/lib/analytics";
import { getGuestStats, percent } from "@/lib/guest-stats";
import { GuestStatGrid } from "@/components/admin/guest-stat-grid";
import { AreaChart, Donut, Progress } from "@/components/ui/charts";
import { EmptyState, Panel } from "@/components/ui/kit";

export const dynamic = "force-dynamic";

const shortDate = (iso: string) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(new Date(`${iso}T00:00:00`));
const time = new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short" });

export default async function EventOverview({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSession();
  const { id } = await params;
  if (!(await canAccessEvent(user.id, user.role, id))) notFound();
  const admin = user.role === "ADMIN";
  const event = await prisma.event.findUnique({
    where: { id },
    include: { _count: { select: { envelopeAccounts: true, loveStoryItems: true, wishes: true } } },
  });
  if (!event) notFound();

  const scope = { kind: "INVITATION" as const, eventIds: [id] };
  const [stats, series, visits, recentCheckins, recentRsvps] = await Promise.all([
    getGuestStats(id),
    trafficSeries(scope, 14),
    visitTotals(scope, 14),
    prisma.checkin.findMany({ where: { eventId: id }, orderBy: { checkedInAt: "desc" }, take: 6, include: { guest: { select: { name: true, pax: true } } } }),
    prisma.guest.findMany({ where: { eventId: id, respondedAt: { not: null } }, orderBy: { respondedAt: "desc" }, take: 6, select: { id: true, name: true, rsvp: true, respondedAt: true, pax: true } }),
  ]);
  const { total, attending, declined, pending, checkedIn } = stats;

  const checklist = [
    { done: Boolean(event.coverImage), label: "Foto cover undangan", hint: "Foto pertama yang dilihat tamu." },
    { done: Boolean(event.groomPhoto && event.bridePhoto), label: "Foto kedua mempelai" },
    { done: event.galleryImages.length >= 3, label: "Galeri minimal 3 foto" },
    { done: Boolean(event.mapsUrl), label: "Tautan Google Maps lokasi" },
    { done: Boolean(event.musicUrl), label: "Musik latar" },
    { done: event._count.envelopeAccounts > 0, label: "Rekening amplop digital" },
    { done: total > 0, label: "Daftar tamu sudah diisi", href: `/events/${id}/guestbook` },
    { done: event.isPublished, label: "Undangan sudah tayang" },
  ];
  const done = checklist.filter((item) => item.done).length;

  return (
    <div className="grid gap-6">
      <GuestStatGrid stats={stats} base={`/events/${id}/guestbook`} />

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Kunjungan undangan" description="14 hari terakhir. Kunjungan Anda sebagai admin tidak dihitung.">
          {visits.views === 0 ? (
            <EmptyState icon={Eye} title="Belum ada yang membuka undangan" description="Bagikan link undangan ke tamu. Statistik muncul otomatis di sini." />
          ) : (
            <AreaChart title="Kunjungan undangan per hari" aLabel="Dibuka" bLabel="Tamu unik" data={series.map((d) => ({ label: shortDate(d.date), a: d.views, b: d.visitors }))} />
          )}
        </Panel>
        <Panel title="RSVP & kedatangan" description="RSVP adalah jawaban tamu. Check-in mencatat tamu yang benar-benar sudah datang.">
          {total === 0 ? <p className="py-8 text-center text-sm text-slate-500">Belum ada tamu.</p> : (
            <>
              <Donut caption="Jawaban RSVP" center={String(total)} segments={[
                { label: "Konfirmasi hadir", value: attending, color: "#059669" },
                { label: "Tidak hadir", value: declined, color: "#e11d48" },
                { label: "Belum menjawab", value: pending, color: "#cbd5e1" },
              ]} />
              <section className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4" aria-label="Ringkasan kedatangan">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-700">Tamu sudah check-in</p>
                    <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{checkedIn.toLocaleString("id-ID")} <span className="text-base font-medium text-slate-500">/ {attending.toLocaleString("id-ID")} konfirmasi hadir</span></p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1.5 text-sm font-bold tabular-nums text-emerald-800 shadow-sm">{attending > 0 ? `${percent(checkedIn, attending)}% sudah datang` : "Belum ada target"}</span>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={attending > 0 ? Math.min(100, Math.round((checkedIn / attending) * 100)) : 0} aria-valuemin={0} aria-valuemax={100} aria-label="Persentase tamu konfirmasi hadir yang sudah check-in">
                  <div className="h-full rounded-full bg-emerald-600 transition-[width]" style={{ width: `${attending > 0 ? Math.min(100, (checkedIn / attending) * 100) : 0}%` }} />
                </div>
                <div className="mt-2 flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs text-slate-600">
                  <span>{stats.notCheckedIn.toLocaleString("id-ID")} tamu konfirmasi hadir belum check-in</span>
                  <span>{stats.paxIn.toLocaleString("id-ID")} orang sudah masuk</span>
                </div>
              </section>
            </>
          )}
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Check-in terbaru" action={<Link href={`/events/${id}/checkin`} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-gold-deep hover:underline"><QrCode size={15} /> Buka scanner</Link>}>
          {recentCheckins.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">Belum ada tamu yang check-in.</p> : (
            <ul className="divide-y">
              {recentCheckins.map((c) => <li key={c.id} className="flex items-center justify-between gap-3 py-3"><span className="truncate font-medium">{c.guest.name}<span className="ml-2 text-sm font-normal text-slate-500">{c.guest.pax} orang</span></span><span className="shrink-0 text-xs text-slate-500">{time.format(c.checkedInAt)}</span></li>)}
            </ul>
          )}
        </Panel>
        <Panel title="Jawaban RSVP terbaru" action={<Link href={`/events/${id}/guestbook`} className="inline-flex min-h-10 items-center text-sm font-semibold text-gold-deep hover:underline">Lihat guestbook</Link>}>
          {recentRsvps.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">Belum ada tamu yang menjawab.</p> : (
            <ul className="divide-y">
              {recentRsvps.map((g) => (
                <li key={g.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="truncate font-medium">{g.name}</span>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${g.rsvp === "ATTENDING" ? "bg-emerald-50 text-emerald-700" : g.rsvp === "DECLINED" ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-600"}`}>{g.rsvp === "ATTENDING" ? "Hadir" : g.rsvp === "DECLINED" ? "Tidak hadir" : "Menunggu"}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {admin && (
        <Panel title="Kelengkapan undangan" description={`${done} dari ${checklist.length} langkah selesai`} action={<Link href={`/events/${id}/undangan`} className="btn-secondary !min-h-10">Lengkapi undangan</Link>}>
          <div className="mb-5"><Progress value={done} total={checklist.length} label="Progres" /></div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {checklist.map((item) => (
              <li key={item.label} className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${item.done ? "bg-emerald-50/50" : "bg-white"}`}>
                {item.done ? <CheckCircle2 size={19} className="shrink-0 text-emerald-600" aria-hidden /> : <Circle size={19} className="shrink-0 text-slate-300" aria-hidden />}
                <span className={item.done ? "text-slate-600" : "font-medium"}>{item.label}</span>
                <span className="sr-only">{item.done ? "selesai" : "belum"}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
