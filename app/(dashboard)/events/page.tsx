import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { createEvent } from "./actions";
import { templateLabels, templateKeys } from "@/components/invitation/themes";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const user = await requireSession();
  const events = await prisma.event.findMany({
    where: user.role === "ADMIN" ? {} : { members: { some: { userId: user.id } } },
    include: { _count: { select: { guests: true } } },
    orderBy: [{ archivedAt: "asc" }, { eventDate: "asc" }],
  });
  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold sm:text-2xl">Proyek Pernikahan</h2>
          <p className="text-sm text-slate-500">Setiap event memiliki tamu, undangan, dan check-in terpisah.</p>
        </div>
        {user.role === "ADMIN" && (
          <details className="w-full sm:relative sm:w-auto">
            <summary className="btn-primary list-none sm:w-auto"><Plus size={17} /> Event baru</summary>
            <form action={createEvent} className="card fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] top-16 z-50 mt-2 grid gap-3 overflow-y-auto p-4 shadow-xl sm:inset-x-auto sm:right-0 sm:top-auto sm:bottom-auto sm:w-96">
              <input className="field" name="title" placeholder="Judul event" required />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2"><input className="field" name="groom" placeholder="Mempelai pria" required /><input className="field" name="bride" placeholder="Mempelai wanita" required /></div>
              <input className="field" name="date" type="datetime-local" required />
              <select className="field" name="template" defaultValue="MINANG">{templateKeys.map((key) => <option key={key} value={key}>{templateLabels[key]}</option>)}</select>
              <input className="field" name="venue" placeholder="Venue" required />
              <input className="field" name="address" placeholder="Alamat" required />
              <button className="btn-primary">Simpan event</button>
            </form>
          </details>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {events.map((event) => (
          <div className={`card p-5 sm:p-6 ${event.archivedAt ? "opacity-70" : ""}`} key={event.id}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(event.eventDate)}</p>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${event.archivedAt ? "bg-slate-100 text-slate-600" : event.isPublished ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{event.archivedAt ? "Arsip" : event.isPublished ? "Tayang" : "Draft"}</span>
            </div>
            <h3 className="mt-2 break-words text-xl font-bold">{event.title}</h3>
            <p className="mt-1 break-words text-sm text-slate-500">{event.groomName} & {event.brideName} · {event.venue}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
              <span className="mr-auto text-sm text-slate-500">{event._count.guests} tamu</span>
              <Link className="text-sm font-semibold text-slate-600 hover:text-emerald-700" href={`/invite/${event.slug}`} target="_blank">Lihat publik</Link>
              <Link className="text-sm font-semibold text-emerald-700" href={`/events/${event.id}`}>Kelola undangan →</Link>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
