import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { CalendarDays, CheckCircle2, Heart, MapPin, QrCode } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function GuestInvitation({ params }: { params: Promise<{ slug: string; token: string }> }) {
  const { slug, token } = await params;
  const guest = await prisma.guest.findFirst({ where: { qrToken: token, event: { slug } }, include: { event: true, checkin: true } });
  if (!guest || guest.rsvp !== "ATTENDING") notFound();
  const qrCode = await QRCode.toDataURL(guest.qrToken, { width: 360, margin: 2, color: { dark: "#065f46", light: "#ffffff" } });
  const event = guest.event;
  return <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#d1fae5,_#f8fafc_46%)] px-4 py-8 sm:py-12"><article className="mx-auto max-w-md overflow-hidden rounded-[2rem] border bg-white shadow-2xl shadow-emerald-900/10"><header className="bg-gradient-to-br from-emerald-950 via-emerald-800 to-teal-700 px-7 py-10 text-center text-white"><Heart className="mx-auto mb-4" size={24} fill="currentColor"/><p className="text-[10px] font-semibold tracking-[.3em] text-emerald-200">UNDANGAN PERNIKAHAN</p><h1 className="mt-4 font-serif text-4xl italic leading-tight">{event.groomName}<br/><span className="text-xl not-italic">&</span><br/>{event.brideName}</h1><p className="mt-5 text-sm text-emerald-100">Kepada Yth. <b>{guest.name}</b></p></header><section className="p-7 text-center"><span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={22}/></span><h2 className="mt-3 text-xl font-bold text-slate-900">Kehadiran terkonfirmasi</h2><p className="mt-1 text-sm text-slate-500">Simpan undangan ini dan tunjukkan QR saat registrasi.</p><div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-25 p-4"><img src={qrCode} alt={`QR check-in untuk ${guest.name}`} className="mx-auto h-56 w-56"/><div className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold text-emerald-800"><QrCode size={15}/> QR check-in pribadi</div></div><div className="mt-7 space-y-4 border-t pt-6 text-left text-sm"><div className="flex gap-3"><CalendarDays className="shrink-0 text-emerald-600" size={19}/><span>{new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeStyle: "short" }).format(event.eventDate)}</span></div><div className="flex gap-3"><MapPin className="shrink-0 text-emerald-600" size={19}/><span><b>{event.venue}</b><br/>{event.address}</span></div></div>{guest.checkin ? <p className="mt-6 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">Anda sudah check-in.</p> : <p className="mt-6 text-xs text-slate-400">Token manual: <code className="break-all">{guest.qrToken}</code></p>}</section></article></main>;
}
