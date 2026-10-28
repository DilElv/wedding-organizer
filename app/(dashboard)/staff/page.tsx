import { redirect } from "next/navigation";
import { KeyRound, UserMinus } from "lucide-react";
import { requireSession } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { assignEvent, createStaff, deleteStaff, resetStaffPassword, unassignEvent } from "./actions";
import { ActionForm } from "@/components/action-form";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const user = await requireSession();
  if (user.role !== "ADMIN") redirect("/dashboard");
  const [staff, events] = await Promise.all([
    prisma.user.findMany({ where: { role: "STAFF" }, include: { memberships: { include: { event: true } } }, orderBy: { createdAt: "desc" } }),
    prisma.event.findMany({ select: { id: true, title: true }, orderBy: { eventDate: "asc" } }),
  ]);
  return (
    <>
      <div className="mb-6">
        <h2 className="text-xl font-bold sm:text-2xl">Akun Petugas</h2>
        <p className="text-sm text-slate-500">Buat petugas, atur penugasan per event, reset kata sandi, atau hapus akun.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <ActionForm action={createStaff} submitLabel="Buat akun" className="card h-fit p-4 sm:p-5" successMessage="Akun petugas dibuat.">
          <h3 className="mb-4 font-bold">Tambah petugas</h3>
          <input className="field mb-3" name="name" placeholder="Nama" required />
          <input className="field mb-3" name="email" type="email" placeholder="Email" required />
          <input className="field mb-3" name="password" type="password" minLength={8} placeholder="Kata sandi min. 8" required />
          <select className="field mb-4" name="eventId" required>
            <option value="">Tugaskan ke event</option>
            {events.map((event) => <option value={event.id} key={event.id}>{event.title}</option>)}
          </select>
        </ActionForm>
        <div className="card lg:col-span-2">
          <div className="border-b p-4 font-bold sm:p-5">Daftar petugas ({staff.length})</div>
          {staff.length === 0 && <p className="p-5 text-sm text-slate-400">Belum ada petugas.</p>}
          {staff.map((member) => (
            <div className="border-b p-4 last:border-0 sm:p-5" key={member.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{member.name}</p>
                  <p className="text-sm text-slate-500">{member.email}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {member.memberships.length === 0 && <span className="text-xs text-slate-400">Belum ditugaskan</span>}
                    {member.memberships.map((membership) => (
                      <span key={membership.id} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700">
                        {membership.event.title}
                        <form action={unassignEvent}><input type="hidden" name="userId" value={member.id} /><input type="hidden" name="eventId" value={membership.eventId} /><button title="Lepas penugasan" aria-label={`Lepas ${membership.event.title}`} className="text-emerald-600 hover:text-rose-600"><UserMinus size={12} /></button></form>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                  <form action={assignEvent} className="flex w-full gap-1 sm:w-auto">
                    <input type="hidden" name="userId" value={member.id} />
                    <select className="min-w-0 flex-1 rounded-lg border px-2 py-1.5 text-xs sm:w-44 sm:flex-none" name="eventId">{events.map((event) => <option value={event.id} key={event.id}>{event.title}</option>)}</select>
                    <button className="btn-secondary !px-3 !py-1.5 text-xs">Tugaskan</button>
                  </form>
                  <ActionForm action={deleteStaff} submitLabel="Hapus" submitClassName="btn-secondary !p-2 text-rose-600" confirm={`Hapus akun ${member.name}?`} successMessage="Akun dihapus.">
                    <input type="hidden" name="userId" value={member.id} />
                  </ActionForm>
                </div>
              </div>
              <details className="mt-3">
                <summary className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-500"><KeyRound size={13} /> Reset kata sandi</summary>
                <ActionForm action={resetStaffPassword} submitLabel="Reset" submitClassName="btn-secondary !px-3 !py-1.5 text-xs" className="mt-2 flex flex-wrap items-center gap-2" successMessage="Kata sandi diperbarui.">
                  <input type="hidden" name="userId" value={member.id} />
                  <input className="field w-full sm:max-w-56" name="password" type="password" minLength={8} placeholder="Kata sandi baru (min. 8)" required />
                </ActionForm>
              </details>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
