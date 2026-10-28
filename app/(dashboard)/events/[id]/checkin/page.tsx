import { notFound } from "next/navigation";
import { requireSession, canAccessEvent } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { CheckinClient } from "@/app/(dashboard)/checkin/checkin-client";

export const dynamic = "force-dynamic";

export default async function ProjectCheckin({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSession();
  const { id } = await params;
  if (!(await canAccessEvent(user.id, user.role, id))) notFound();
  const event = await prisma.event.findUnique({ where: { id }, select: { id: true, title: true } });
  if (!event) notFound();
  return <CheckinClient events={[event]} />;
}
