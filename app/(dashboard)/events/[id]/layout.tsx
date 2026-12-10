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
import styles from "@/components/admin/event-layout.module.css";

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
      <nav aria-label="Jejak halaman" className={styles.breadcrumb}>
        <Link href="/events" className="hover:text-gold-deep">Proyek</Link><ChevronRight size={14} aria-hidden /><span>{event.title}</span>
      </nav>
      <div className={styles.header}>
        <div className={styles.identity}>
          <div className={styles.titleRow}>
            <h2>{event.title}</h2>
            <Badge tone={status.tone}>{status.label}</Badge>
          </div>
          <p className={styles.meta}>
            <span><CalendarDays size={15} aria-hidden />{new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: event.timezone }).format(event.eventDate)}</span>
            <span><MapPin size={15} aria-hidden />{event.venue}</span>
          </p>
        </div>
        <div className={styles.actions}>
          <Link href={`/invite/${event.slug}`} target="_blank" rel="noopener noreferrer" className={`btn-secondary ${styles.view}`}><ExternalLink size={16} aria-hidden /> Lihat undangan</Link>
          {admin && <Link href={`/events/${event.id}/undangan?mode=canvas`} className="btn-secondary"><Palette size={16} aria-hidden /> Edit di Canvas Editor</Link>}
          <CopyButton value={`${base}/invite/${event.slug}`} label="Salin link" className="btn-secondary" />
          {admin && !event.archivedAt && (
            <div className={styles.deactivation}><RowAction action={setEventPublished} fields={{ eventId: event.id, published: event.isPublished ? "false" : "true" }} label={event.isPublished ? "Nonaktifkan undangan" : "Tayangkan undangan"}
              confirm={event.isPublished ? "Nonaktifkan undangan? Tamu tidak bisa membukanya sampai ditayangkan lagi." : undefined} className={`gap-2 ${event.isPublished ? "" : "!bg-gold !text-ink"}`}>
              <span className="flex items-center gap-2"><Power size={16} aria-hidden />{event.isPublished ? "Nonaktifkan" : "Tayangkan"}</span>
            </RowAction></div>
          )}
        </div>
      </div>
      <EventTabs eventId={event.id} tabs={tabs} />
      {children}
    </>
  );
}
