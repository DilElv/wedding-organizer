import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Filter, Search, Users, X } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";
import { filterQuery, guestOrder, guestWhere, parseGuestFilters, type GuestFilters } from "@/lib/guestbook";
import { GuestTable, type GuestRow } from "@/components/admin/guestbook/guest-table";
import { GuestTools } from "@/components/admin/guestbook/guest-tools";
import { EmptyState } from "@/components/ui/kit";
import { getGuestStats } from "@/lib/guest-stats";
import { GuestStatGrid } from "@/components/admin/guest-stat-grid";
import { DEFAULT_WA_TEMPLATE, type WaEventVars } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

const PER_PAGE = 30;

export default async function GuestbookTab({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireSession();
  const { id } = await params;
  if (!(await canAccessEvent(user.id, user.role, id))) notFound();
  const event = await prisma.event.findUnique({ where: { id }, select: { id: true, slug: true, title: true, waTemplate: true, waFallbackPhone: true, groomName: true, brideName: true, eventDate: true, timezone: true, akadTime: true, receptionTime: true, venue: true, address: true } });
  if (!event) notFound();
  const admin = user.role === "ADMIN";
  const f = parseGuestFilters(await searchParams);
  const where = guestWhere(id, f);

  const [matching, guests, stats, categories] = await Promise.all([
    prisma.guest.count({ where }),
    prisma.guest.findMany({ where, orderBy: guestOrder(f), skip: (f.page - 1) * PER_PAGE, take: PER_PAGE, include: { checkin: { select: { checkedInAt: true } } } }),
    getGuestStats(id),
    prisma.guest.groupBy({ by: ["category"], where: { eventId: id, category: { not: null } }, _count: { _all: true }, orderBy: { category: "asc" } }),
  ]);
  const total = stats.total;
  const pages = Math.max(1, Math.ceil(matching / PER_PAGE));
  const rows: GuestRow[] = guests.map((g) => ({
    id: g.id, name: g.name, phone: g.phone, category: g.category, pax: g.pax, rsvp: g.rsvp, source: g.source, token: g.qrToken,
    respondedAt: g.respondedAt?.toISOString() ?? null, createdAt: g.createdAt.toISOString(), checkedInAt: g.checkin?.checkedInAt.toISOString() ?? null, sentAt: g.waSentAt?.toISOString() ?? null,
  }));
  const origin = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  const waVars: WaEventVars = {
    pasangan: `${event.groomName} & ${event.brideName}`,
    tanggal: new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: event.timezone }).format(event.eventDate),
    jam: [event.akadTime, event.receptionTime].filter(Boolean).join(" / "), lokasi: event.venue, alamat: event.address, origin, slug: event.slug,
  };
  const waGuests = admin ? await prisma.guest.findMany({ where: { eventId: id }, orderBy: { name: "asc" }, take: 600, select: { id: true, name: true, phone: true, qrToken: true, waSentAt: true } }) : [];
  const wa = { eventId: id, template: event.waTemplate ?? "", fallback: event.waFallbackPhone ?? "", vars: waVars, guests: waGuests.map((g) => ({ id: g.id, name: g.name, phone: g.phone, token: g.qrToken, sentAt: g.waSentAt?.toISOString() ?? null })) };
  const base = `/events/${id}/guestbook`;
  const activeFilters = [f.rsvp, f.source, f.checkin, f.wa, f.category, f.from, f.to].filter(Boolean).length;
  const exportQuery = filterQuery({ ...f, page: 1 }, {});
  const quick: [string, string, number, Partial<GuestFilters>][] = [
    ["Semua", "", stats.total, { rsvp: "", checkin: "" }], ["Hadir", "text-emerald-700", stats.attending, { rsvp: "ATTENDING", checkin: "" }],
    ["Tidak hadir", "text-rose-700", stats.declined, { rsvp: "DECLINED", checkin: "" }], ["Menunggu", "", stats.pending, { rsvp: "PENDING", checkin: "" }],
    ["Sudah check-in", "text-gold-deep", stats.checkedIn, { rsvp: "", checkin: "yes" }], ["Belum check-in", "", stats.total - stats.checkedIn, { rsvp: "", checkin: "no" }],
  ];

  return (
    <div className="grid min-w-0 gap-5 [&>*]:min-w-0">
      <GuestStatGrid stats={stats} base={base} />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div role="group" aria-label="Filter cepat" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {quick.map(([label, tone, value, patch]) => {
            const on = (patch.rsvp ?? "") === f.rsvp && (patch.checkin ?? "") === f.checkin;
            return (
              <Link key={label} href={`${base}?${filterQuery({ ...f, ...patch, page: 1 } as GuestFilters)}`} aria-current={on ? "true" : undefined}
                className={`flex min-h-12 shrink-0 flex-col justify-center rounded-xl border px-4 transition-colors ${on ? "border-ink bg-ink text-pearl" : "bg-white hover:border-gold"}`}>
                <span className={`text-lg font-bold leading-tight tabular-nums ${on ? "" : tone}`}>{value.toLocaleString("id-ID")}</span>
                <span className={`mt-1 text-xs ${on ? "text-pearl/70" : "text-slate-500"}`}>{label}</span>
              </Link>
            );
          })}
        </div>
        <GuestTools eventId={id} admin={admin} query={exportQuery} wa={wa} />
      </div>

      <form method="get" className="card p-3 sm:p-4" role="search">
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-0 flex-1 basis-64">
            <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
            <input name="q" defaultValue={f.q} className="field !pl-10" placeholder="Cari nama, WhatsApp, atau keterangan" aria-label="Cari tamu" />
          </div>
          <button className="btn-primary"><Search size={17} aria-hidden /> Cari</button>
          {(f.q || activeFilters > 0) && <Link href={base} className="btn-secondary"><X size={16} aria-hidden /> Reset</Link>}
        </div>
        <details className="group mt-3" open={activeFilters > 0}>
          <summary className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm font-semibold text-slate-600"><Filter size={16} aria-hidden /> Filter lanjutan{activeFilters > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1.5 text-xs text-ink">{activeFilters}</span>}</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Select label="Status RSVP" name="rsvp" value={f.rsvp} options={[["", "Semua"], ["ATTENDING", "Hadir"], ["DECLINED", "Tidak hadir"], ["PENDING", "Menunggu"]]} />
            <Select label="Check-in" name="checkin" value={f.checkin} options={[["", "Semua"], ["yes", "Sudah check-in"], ["no", "Belum check-in"]]} />
            <Select label="Undangan WhatsApp" name="wa" value={f.wa} options={[["", "Semua"], ["unsent", "Belum dikirim"], ["sent", "Sudah dikirim"], ["nophone", "Tanpa nomor"]]} />
            <Select label="Sumber data" name="source" value={f.source} options={[["", "Semua"], ["IMPORT", "Import"], ["FORM", "Form undangan"], ["MANUAL", "Manual"]]} />
            <Select label="Keterangan" name="category" value={f.category} options={[["", "Semua"], ...categories.map((c) => [c.category as string, `${c.category} (${c._count._all})`] as [string, string])]} />
            <label className="text-sm font-medium">Dari tanggal<input type="date" name="from" defaultValue={f.from} className="field mt-1.5" /></label>
            <label className="text-sm font-medium">Sampai tanggal<input type="date" name="to" defaultValue={f.to} className="field mt-1.5" /></label>
            <Select label="Urutkan" name="sort" value={f.sort} options={[["date", "Tanggal masuk"], ["name", "Nama"], ["rsvp", "Status RSVP"], ["pax", "Jumlah orang"]]} />
            <Select label="Arah" name="dir" value={f.dir} options={[["desc", "Terbaru / Z ke A"], ["asc", "Terlama / A ke Z"]]} />
          </div>
          <p className="mt-3 text-xs text-slate-500">Tanggal dihitung dari waktu tamu menjawab RSVP, atau waktu didaftarkan bila belum menjawab.</p>
        </details>
      </form>

      <p className="text-sm text-slate-500" aria-live="polite">{matching === total ? `${total} tamu` : `${matching} dari ${total} tamu cocok dengan filter`}</p>

      {rows.length === 0 ? (
        <EmptyState icon={Users} title={total === 0 ? "Belum ada tamu" : "Tidak ada tamu yang cocok"} description={total === 0 ? (admin ? "Tambahkan tamu satu per satu atau import dari Excel. Tamu yang mengisi form undangan juga akan muncul di sini otomatis." : "Admin belum menambahkan tamu.") : "Coba ubah kata kunci atau reset filter."} />
      ) : (
        <GuestTable rows={rows} eventId={id} eventSlug={event.slug} eventTitle={event.title} origin={origin} admin={admin} waTemplate={event.waTemplate ?? DEFAULT_WA_TEMPLATE} waVars={waVars} waFallback={event.waFallbackPhone ?? ""} />
      )}

      {pages > 1 && (
        <nav aria-label="Halaman" className="flex items-center justify-between gap-3">
          <PageLink disabled={f.page <= 1} href={`${base}?${filterQuery(f, { page: f.page - 1 })}`}><ChevronLeft size={17} aria-hidden /> Sebelumnya</PageLink>
          <span className="text-sm text-slate-500">Halaman {f.page} dari {pages}</span>
          <PageLink disabled={f.page >= pages} href={`${base}?${filterQuery(f, { page: f.page + 1 })}`}>Berikutnya <ChevronRight size={17} aria-hidden /></PageLink>
        </nav>
      )}
    </div>
  );
}

function Select({ label, name, value, options }: { label: string; name: string; value: string; options: [string, string][] }) {
  return (
    <label className="text-sm font-medium">{label}
      <select name={name} defaultValue={value} className="field mt-1.5">{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select>
    </label>
  );
}

function PageLink({ href, disabled, children }: { href: string; disabled: boolean; children: React.ReactNode }) {
  return disabled ? <span className="btn-secondary pointer-events-none opacity-40">{children}</span> : <Link href={href} className="btn-secondary">{children}</Link>;
}
