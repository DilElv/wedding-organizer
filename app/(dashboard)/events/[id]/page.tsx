import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus, Send } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";
import { createGuest, importGuests } from "@/app/(dashboard)/guests/actions";

export const dynamic = "force-dynamic";

export default async function EventInvitationPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSession();
  const { id } = await params;
  if (!(await canAccessEvent(user.id, user.role, id))) notFound();
  const event = await prisma.event.findUnique({ where: { id }, include: { guests: { orderBy: { createdAt: "desc" } } } });
  if (!event) notFound();
  return <><Link href="/events" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-emerald-700"><ArrowLeft size={16}/> Kembali ke proyek</Link><div className="mb-6 flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-emerald-600">Kelola undangan</p><h2 className="mt-1 text-2xl font-bold">{event.title}</h2><p className="text-sm text-slate-500">Tambahkan penerima, lalu kirim link undangan personal mereka.</p></div><Link href={`/invite/${event.slug}`} target="_blank" className="btn-secondary"><Send size={16}/> Lihat halaman publik</Link></div>{user.role === "ADMIN" && <form action={createGuest} className="card mb-6 grid gap-3 p-5 md:grid-cols-[1fr_1fr_auto]"><input type="hidden" name="eventId" value={event.id}/><input className="field" name="name" placeholder="Nama penerima undangan" required/><input className="field" name="phone" placeholder="Nomor WhatsApp (opsional)"/><button className="btn-primary"><Plus size={16}/> Tambah penerima</button></form>}{user.role === "ADMIN" && <form action={importGuests} className="card mb-6 flex flex-wrap items-center gap-3 p-5"><input type="hidden" name="eventId" value={event.id}/><div className="min-w-0 flex-1"><p className="text-sm font-semibold">Import Excel</p><p className="text-xs text-slate-500">Kolom: Nama, WhatsApp, Kategori. Maks. 500 baris.</p></div><input className="field max-w-xs" name="file" type="file" accept=".xlsx,.xls,.csv" required/><button className="btn-secondary">Import tamu</button></form>}<div className="card overflow-x-auto"><div className="border-b p-5"><h3 className="font-bold">Penerima undangan</h3><p className="text-sm text-slate-500">{event.guests.length} penerima pada event ini.</p></div><table className="w-full min-w-[750px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-4">Nama</th><th>WhatsApp</th><th>RSVP</th><th>Link personal</th></tr></thead><tbody>{event.guests.map((guest)=><tr className="border-t" key={guest.id}><td className="p-4 font-semibold">{guest.name}</td><td>{guest.phone || "-"}</td><td><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${guest.rsvp === "ATTENDING" ? "bg-emerald-50 text-emerald-700" : guest.rsvp === "DECLINED" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>{guest.rsvp}</span></td><td><Link className="font-semibold text-emerald-700 hover:underline" href={`/invite/${event.slug}/guest/${guest.qrToken}`} target="_blank">Buka / salin link</Link></td></tr>)}</tbody></table></div></>;
}
