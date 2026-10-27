import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PremiumInvitation } from "@/components/premium-invitation";

export const dynamic = "force-dynamic";
export default async function Invite({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const event = await prisma.event.findUnique({ where: { slug } }); if (!event) notFound(); return <PremiumInvitation event={event}/>; }
