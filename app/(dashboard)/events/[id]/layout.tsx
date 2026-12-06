import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, ChevronRight, ExternalLink, MapPin, Palette, Power } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";
import { CopyButton } from "@/components/copy-button";
import { EventTabs, type EventTab } from "@/components/admin/event-tabs";
import { RowAction } from "@/components/admin/row-action";
import { Badge } from "@/components/ui/kit";
import { setEventPublished } from "../actions";

export const dynamic = "force-dynamic";

export default async function EventLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const user = await requireSession();
  const { id } = await params;
  if (!(await canAccessEvent(user.id, user.role, id))) notFound();
  const event = await prisma.event.findUnique({
    where: { id },
    select: { id: true, slug: true, title: true, venue: true, eventDate: true, timezone: true, isPublished: true, archivedAt: true, activeUntil: true },
  });
  if (!event) notFound();
  const admin = user.role === "ADMIN";
  const expired = Boolean(event.activeUntil && event.activeUntil.getTime() < Date.now());
  const status = event.archivedAt ? { label: "Diarsipkan", tone: "slate" as const } : expired ? { label: "Masa aktif habis", tone: "rose" as const } : event.isPublished ? { label: "Tayang", tone: "green" as const } : { label: "Draft", tone: "amber" as const };
  const base = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");

  const tabs: EventTab[] = admin
    ? [{ slug: "", label: "Ringkasan" }, { slug: "undangan", label: "Undangan" }, { slug: "guestbook", label: "Guestbook" }, { slug: "checkin", label: "Check-in" }, { slug: "ucapan", label: "Ucapan" }, { slug: "pengaturan", label: "Pengaturan" }]
    : [{ slug: "", label: "Ringkasan" }, { slug: "undangan", label: "Undangan" }, { slug: "guestbook", label: "Guestbook" }, { slug: "checkin", label: "Check-in" }];

  return (
    <>
      <nav aria-label="Jejak halaman" className="mb-3 flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/events" className="inline-flex min-h-10 items-center hover:text-gold-deep">Proyek</Link><ChevronRight size={14} aria-hidden /><span className="truncate text-slate-700">{event.title}</span>
      </nav>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">{event.title}</h2>
            <Badge tone={status.tone}>{status.label}</Badge>
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} aria-hidden />{new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: event.timezone }).format(event.eventDate)}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin size={15} aria-hidden />{event.venue}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {admin && !event.archivedAt && (
            <RowAction action={setEventPublished} fields={{ eventId: event.id, published: event.isPublished ? "false" : "true" }} label={event.isPublished ? "Nonaktifkan undangan" : "Tayangkan undangan"}
              confirm={event.isPublished ? "Nonaktifkan undangan? Tamu tidak bisa membukanya sampai ditayangkan lagi." : undefined} className={`!w-auto gap-2 border px-4 text-sm font-semibold ${event.isPublished ? "bg-white text-slate-700" : "!bg-gold !text-ink"}`}>
              <span className="flex items-center gap-2"><Power size={16} aria-hidden />{event.isPublished ? "Nonaktifkan" : "Tayangkan"}</span>
            </RowAction>
          )}
          <Link href={`/invite/${event.slug}`} target="_blank" className="btn-secondary"><ExternalLink size={16} aria-hidden /> Lihat undangan</Link>
          {admin && <Link href={`/events/${event.id}/undangan?mode=canvas`} className="btn-secondary"><Palette size={16} aria-hidden /> Edit di Canvas Editor</Link>}
          <CopyButton value={`${base}/invite/${event.slug}`} label="Salin link" className="btn-secondary" />
        </div>
      </div>
      <EventTabs eventId={event.id} tabs={tabs} />
      {children}
    </>
  );
}
