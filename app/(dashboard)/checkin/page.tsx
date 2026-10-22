import { requireSession } from "@/lib/access"; import { prisma } from "@/lib/prisma"; import { CheckinClient } from "./checkin-client";
export const dynamic = "force-dynamic";
export default async function CheckinPage(){const u=await requireSession();const events=await prisma.event.findMany({where:u.role==="ADMIN"?{}:{members:{some:{userId:u.id}}},select:{id:true,title:true}});return <><div className="mb-6"><h2 className="text-2xl font-bold">QR Check-in</h2><p className="text-sm text-slate-500">Scan QR atau gunakan token secara manual.</p></div><CheckinClient events={events}/></>}
