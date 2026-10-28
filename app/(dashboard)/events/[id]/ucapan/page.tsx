import { notFound, redirect } from "next/navigation";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { deleteWish, toggleWish } from "../../actions";

export const dynamic = "force-dynamic";

export default async function WishesTab({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSession();
  if (user.role !== "ADMIN") redirect("/events");
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id }, select: { id: true, wishes: { orderBy: { createdAt: "desc" }, take: 200 } } });
  if (!event) notFound();
  const wishTotal = event.wishes.length;
  const wishHidden = event.wishes.filter((wish) => wish.isHidden).length;

  return (
    <div className="grid gap-6">
          <section className="card p-5 ">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div><h3 className="text-lg font-bold">Wedding wish</h3><p className="text-sm text-slate-500">{wishTotal} ucapan · {wishHidden} disembunyikan</p></div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {event.wishes.length === 0 && <p className="text-sm text-slate-400">Belum ada ucapan dari tamu.</p>}
              {event.wishes.map((wish) => (
                <article key={wish.id} className={`rounded-xl border p-4 ${wish.isHidden ? "opacity-60" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div><p className="text-sm font-semibold">{wish.name}</p><p className="text-xs text-slate-400">{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(wish.createdAt)}</p></div>
                    <div className="flex gap-1">
                      <form action={toggleWish}><input type="hidden" name="id" value={wish.id} /><button className="btn-secondary !min-h-11 !min-w-11 !p-2.5" aria-label={wish.isHidden ? "Tampilkan" : "Sembunyikan"}>{wish.isHidden ? <Eye size={14} /> : <EyeOff size={14} />}</button></form>
                      <form action={deleteWish}><input type="hidden" name="id" value={wish.id} /><button className="btn-secondary !min-h-11 !min-w-11 !p-2.5 text-rose-600" aria-label="Hapus"><Trash2 size={14} /></button></form>
                    </div>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{wish.message}</p>
                </article>
              ))}
            </div>
          </section>
    </div>
  );
}
