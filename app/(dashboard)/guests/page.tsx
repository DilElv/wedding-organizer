import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import QRCode from "qrcode";
import Link from "next/link";
import { Plus } from "lucide-react";
import { createGuest } from "./actions";

export const dynamic = "force-dynamic";

export default async function GuestsPage() {
  const user = await requireSession();
  const guests = await prisma.guest.findMany({
    where: user.role === "ADMIN" ? {} : { event: { members: { some: { userId: user.id } } } },
    include: { event: true, checkin: true },
    orderBy: { createdAt: "desc" },
  });
  const events = user.role === "ADMIN" ? await prisma.event.findMany({ select: { id: true, title: true }, orderBy: { eventDate: "asc" } }) : [];
  const rows = await Promise.all(guests.map(async (guest) => ({
    ...guest,
    qrDataUrl: guest.rsvp === "ATTENDING" ? await QRCode.toDataURL(guest.qrToken, { margin: 0 }) : null,
  })));

  return <><div className="mb-6 flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-2xl font-bold">Guestbook</h2><p className="text-sm text-slate-500">Tambahkan tamu, lalu bagikan link undangan personal mereka.</p></div>{user.role === "ADMIN" && <details className="relative"><summary className="btn-primary list-none"><Plus size={17}/> Tambah tamu</summary><form action={createGuest} className="card absolute right-0 z-10 mt-2 grid w-80 gap-3 p-4 shadow-lg"><select className="field" name="eventId" required><option value="">Pilih event</option>{events.map(event=><option key={event.id} value={event.id}>{event.title}</option>)}</select><input className="field" name="name" placeholder="Nama tamu" required/><input className="field" name="phone" placeholder="Nomor WhatsApp (opsional)"/><button className="btn-primary">Buat undangan</button></form></details>}</div><div className="card overflow-x-auto"><table className="w-full min-w-[980px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-4">Tamu</th><th>Event</th><th>RSVP</th><th>Check-in</th><th>Link undangan</th><th>Token manual</th><th>QR</th></tr></thead><tbody>{rows.map((guest) => <tr className="border-t" key={guest.id}><td className="p-4"><p className="font-semibold">{guest.name}</p><p className="text-xs text-slate-500">{guest.phone || "-"}</p></td><td>{guest.event.title}</td><td><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${guest.rsvp === "ATTENDING" ? "bg-emerald-50 text-emerald-700" : guest.rsvp === "DECLINED" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>{guest.rsvp}</span></td><td>{guest.checkin ? <span className="font-medium text-emerald-700">Hadir</span> : "Belum"}</td><td><Link className="text-xs font-semibold text-emerald-700 hover:underline" href={`/invite/${guest.event.slug}/guest/${guest.qrToken}`} target="_blank">Buka undangan</Link></td><td>{guest.rsvp === "ATTENDING" ? <code className="block max-w-52 break-all rounded-lg bg-slate-100 px-2 py-1.5 text-[11px] text-slate-700" title="Salin atau ketik token ini pada Check-in manual">{guest.qrToken}</code> : <span className="text-slate-400">Menunggu RSVP</span>}</td><td>{guest.qrDataUrl && <img alt={`QR ${guest.name}`} className="h-10 w-10" src={guest.qrDataUrl}/>}</td></tr>)}</tbody></table></div></>;
}
