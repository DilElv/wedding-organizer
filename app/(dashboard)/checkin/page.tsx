import { requireSession } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/kit";
import { CheckinClient } from "./checkin-client";

export const dynamic = "force-dynamic";

export default async function CheckinPage() {
  const user = await requireSession();
  const events = await prisma.event.findMany({ where: { archivedAt: null, ...(user.role === "ADMIN" ? {} : { members: { some: { userId: user.id } } }) }, select: { id: true, title: true }, orderBy: { eventDate: "asc" } });
  return (
    <>
      <PageHeader title="Check-in tamu" description="Pindai QR tamu di pintu masuk, atau tempel token bila kamera bermasalah." />
      <CheckinClient events={events} />
    </>
  );
}
