import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { createEvent } from "./actions";
import Link from "next/link";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const user = await requireSession();
  const events = await prisma.event.findMany({ where: user.role === "ADMIN" ? {} : { members: { some: { userId: user.id } } }, include: { _count: { select: { guests: true } } }, orderBy: { eventDate: "asc" } });
  return <><div className="mb-6 flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-xl font-bold sm:text-2xl">Proyek Pernikahan</h2><p className="text-sm text-slate-500">Setiap event memiliki tamu dan undangan terpisah.</p></div>{user.role === "ADMIN" && <details className="relative"><summary className="btn-primary list-none"><Plus size={17}/> Event baru</summary><form action={createEvent} className="card fixed inset-x-4 top-20 z-50 mt-2 grid max-h-[calc(100dvh-6rem)] gap-3 overflow-y-auto p-4 shadow-lg sm:inset-x-auto sm:right-0 sm:top-auto sm:w-80"><input className="field" name="title" placeholder="Judul event" required/><div className="grid grid-cols-1 gap-2 sm:grid-cols-2"><input className="field" name="groom" placeholder="Mempelai pria" required/><input className="field" name="bride" placeholder="Mempelai wanita" required/></div><input className="field" name="date" type="datetime-local" required/><input className="field" name="venue" placeholder="Venue" required/><input className="field" name="address" placeholder="Alamat" required/><button className="btn-primary">Simpan event</button></form></details>}</div><div className="grid gap-4 md:grid-cols-2">{events.map((event) => <div className="card p-5 sm:p-6" key={event.id}><p className="text-xs font-bold uppercase tracking-widest text-emerald-600">{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(event.eventDate)}</p><h3 className="mt-2 break-words text-xl font-bold">{event.title}</h3><p className="mt-1 break-words text-sm text-slate-500">{event.groomName} & {event.brideName} · {event.venue}</p><div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3"><span className="mr-auto text-sm text-slate-500">{event._count.guests} tamu</span><Link className="text-sm font-semibold text-slate-600 hover:text-emerald-700" href={`/invite/${event.slug}`} target="_blank">Lihat publik</Link><Link className="text-sm font-semibold text-emerald-700" href={`/events/${event.id}`}>Kelola undangan →</Link></div></div>)}</div></>;
}
