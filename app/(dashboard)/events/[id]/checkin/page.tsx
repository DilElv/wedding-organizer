import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireSession, canAccessEvent } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { CheckinClient } from "@/app/(dashboard)/checkin/checkin-client";
export const dynamic = "force-dynamic";
export default async function ProjectCheckin({ params }: { params: Promise<{ id: string }> }) { const user=await requireSession(); const {id}=await params; if(!(await canAccessEvent(user.id,user.role,id)))notFound(); const event=await prisma.event.findUnique({where:{id},select:{id:true,title:true}});if(!event)notFound();return <><Link href={`/events/${id}`} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-emerald-700"><ArrowLeft size={16}/> Kembali ke proyek</Link><div className="mb-6"><h2 className="text-xl font-bold sm:text-2xl">QR Check-in · {event.title}</h2><p className="text-sm text-slate-500">Scanner dan check-in manual khusus untuk proyek ini.</p></div><CheckinClient events={[event]}/></>; }
