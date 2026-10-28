import { notFound, redirect } from "next/navigation";
import { Archive, Power, Trash2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { ActionForm } from "@/components/action-form";
import { Panel } from "@/components/ui/kit";
import { deleteEvent, setEventArchived, updateEventLifecycle } from "../../actions";

export const dynamic = "force-dynamic";

export default async function SettingsTab({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSession();
  if (user.role !== "ADMIN") redirect("/events");
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id }, select: { id: true, title: true, isPublished: true, activeUntil: true, archivedAt: true } });
  if (!event) notFound();

  return (
    <div className="grid max-w-3xl gap-6">
      <Panel title="Tayang atau nonaktif" description="Atur apakah tamu bisa membuka undangan, dan sampai kapan.">
        <ActionForm action={updateEventLifecycle} submitLabel="Simpan pengaturan" successMessage="Pengaturan tersimpan." className="grid gap-5">
          <input type="hidden" name="eventId" value={event.id} />
          <label className="flex min-h-14 items-center gap-4 rounded-xl border bg-pearl-2/60 px-4 py-3">
            <input type="checkbox" name="isPublished" defaultChecked={event.isPublished} className="h-6 w-6 accent-gold" />
            <span><span className="flex items-center gap-2 font-semibold"><Power size={16} aria-hidden /> Undangan tayang</span><span className="block text-sm text-slate-500">Matikan bila ingin menutup sementara. Tamu akan melihat halaman penutup.</span></span>
          </label>
          <label className="block text-sm font-medium">Aktif sampai tanggal
            <input className="field mt-1.5 max-w-xs" type="date" name="activeUntil" defaultValue={event.activeUntil ? event.activeUntil.toISOString().slice(0, 10) : ""} />
            <span className="mt-1 block text-xs font-normal text-slate-500">Setelah tanggal ini undangan otomatis tertutup. Kosongkan bila tanpa batas.</span>
          </label>
        </ActionForm>
      </Panel>

      <Panel title="Arsipkan proyek" description="Proyek diarsipkan tidak tampil di publik, tetapi semua data tetap tersimpan dan bisa diaktifkan lagi.">
        <ActionForm action={setEventArchived} submitLabel={event.archivedAt ? "Aktifkan kembali" : "Arsipkan proyek"} submitClassName="btn-secondary" successMessage="Status arsip diperbarui.">
          <input type="hidden" name="eventId" value={event.id} /><input type="hidden" name="archived" value={event.archivedAt ? "false" : "true"} />
          <p className="mb-4 flex items-center gap-2 text-sm text-slate-600"><Archive size={16} aria-hidden /> Status saat ini: {event.archivedAt ? "Diarsipkan" : "Aktif"}</p>
        </ActionForm>
      </Panel>

      <section className="card border-rose-200 p-4 sm:p-6">
        <h3 className="flex items-center gap-2 text-lg font-bold text-rose-700"><Trash2 size={18} aria-hidden /> Hapus proyek permanen</h3>
        <p className="mt-1 text-sm text-slate-500">Semua tamu, RSVP, check-in, ucapan, dan konten proyek ini akan dihapus. Tindakan ini tidak dapat dibatalkan.</p>
        <ActionForm action={deleteEvent} submitLabel="Hapus permanen" submitClassName="btn-danger" className="mt-4 flex flex-wrap items-end gap-3" confirm="Hapus proyek ini beserta seluruh data tamu secara permanen?" successMessage="Proyek dihapus.">
          <input type="hidden" name="eventId" value={event.id} />
          <label className="text-sm font-medium">Ketik HAPUS untuk konfirmasi<input className="field mt-1.5" name="confirmation" placeholder="HAPUS" required /></label>
        </ActionForm>
      </section>
    </div>
  );
}
