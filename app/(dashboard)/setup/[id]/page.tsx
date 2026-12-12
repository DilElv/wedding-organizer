import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";
import { invitationInclude, toInvitationEvent } from "@/lib/invitation";
import { InvitationSetup } from "@/components/admin/setup/invitation-setup";

export const dynamic = "force-dynamic";

// Lanjutan wizard proyek draft (tahap 2 template & desain, tahap 3 data).
export default async function SetupPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSession();
  const { id } = await params;
  if (!(await canAccessEvent(user.id, user.role, id))) notFound();
  const event = await prisma.event.findUnique({ where: { id }, include: invitationInclude });
  if (!event) notFound();
  if (event.setupStep === 0) redirect(`/events/${id}/undangan`);
  return (
    <>
      <nav aria-label="Jejak halaman" className="mb-4 flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/events" className="hover:text-gold-deep">Proyek</Link><ChevronRight size={14} aria-hidden /><span className="truncate">{event.title}</span><ChevronRight size={14} aria-hidden /><span>Pengaturan awal</span>
      </nav>
      <InvitationSetup eventId={event.id} title={event.title} event={toInvitationEvent(event)} mode="setup" initialStep={Math.min(3, Math.max(2, event.setupStep))} />
    </>
  );
}
