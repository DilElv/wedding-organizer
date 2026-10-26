import { requireSession } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { Users, CheckCircle2, UserCheck, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const user = await requireSession();
  const where = user.role === "ADMIN" ? {} : { members: { some: { userId: user.id } } };
  const events = await prisma.event.findMany({ where, include: { guests: { include: { checkin: true } } } });
  const guests = events.flatMap((event) => event.guests);
  const stats = [["Total tamu", guests.length, Users, "text-slate-700"], ["Konfirmasi hadir", guests.filter((guest) => guest.rsvp === "ATTENDING").length, CheckCircle2, "text-emerald-600"], ["Sudah check-in", guests.filter((guest) => guest.checkin).length, UserCheck, "text-blue-600"], ["Menunggu RSVP", guests.filter((guest) => guest.rsvp === "PENDING").length, Clock, "text-amber-600"]] as const;
  return <><div className="mb-6 md:mb-7"><h2 className="text-xl font-bold sm:text-2xl">Ringkasan Dashboard</h2><p className="mt-1 text-sm text-slate-500">Pantau RSVP dan kedatangan tamu secara real-time.</p></div><div className="grid gap-3 sm:grid-cols-2 lg:gap-4 xl:grid-cols-4">{stats.map(([label, value, Icon, color]) => <div key={label} className="card p-4 sm:p-5"><div className="flex items-center justify-between gap-3"><p className="text-sm text-slate-500">{label}</p><Icon className={`shrink-0 ${color}`} size={20}/></div><p className="mt-3 text-3xl font-bold">{value}</p><p className="mt-1 text-xs text-slate-400">dari {events.length} event aktif</p></div>)}</div><div className="card mt-5 overflow-hidden sm:mt-6"><div className="border-b p-4 sm:p-5"><h3 className="font-bold">Event Anda</h3></div>{events.map((event) => <div key={event.id} className="flex flex-col gap-3 border-b p-4 last:border-0 sm:flex-row sm:items-center sm:justify-between sm:p-5"><div className="min-w-0"><p className="truncate font-semibold">{event.title}</p><p className="text-sm text-slate-500">{event.guests.length} tamu · {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(event.eventDate)}</p></div><span className="w-fit shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">{event.guests.filter((guest) => guest.checkin).length} hadir</span></div>)}</div></>;
}
