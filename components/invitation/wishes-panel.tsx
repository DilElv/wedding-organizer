"use client";

import { useState } from "react";
import { Heart, Loader2, Send } from "lucide-react";
import type { InvitationWish } from "./types";
import { tk } from "./tokens";

export function WishesPanel({ slug, initial, defaultName, compact = false, preview = false }: { slug: string; initial: InvitationWish[]; defaultName?: string; compact?: boolean; preview?: boolean }) {
  const theme = tk;
  const [wishes, setWishes] = useState(initial);
  const [name, setName] = useState(defaultName || "");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [showAll, setShowAll] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (loading) return;
    if (preview) { setSent(true); return; }
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/wishes/${slug}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, message }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Ucapan gagal dikirim.");
      setWishes((current) => [data.wish, ...current]);
      setMessage("");
      setSent(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Ucapan gagal dikirim.");
    } finally {
      setLoading(false);
    }
  }

  const visible = showAll ? wishes : wishes.slice(0, 6);

  return (
    <div className="mx-auto max-w-3xl">
      <div className={`grid gap-6 ${compact ? "" : "lg:grid-cols-[.9fr_1.1fr]"}`}>
        <form onSubmit={submit} className={`rounded-2xl border p-6 ${theme.panel} ${theme.panelBorder}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-[0.25em] ${theme.accent}`}>Kirim ucapan</p>
          <label className={`mt-4 block text-[11px] uppercase tracking-[0.18em] ${theme.muted}`} htmlFor="wish-name">Nama</label>
          <input id="wish-name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={80} className={`mt-2 w-full rounded-xl border bg-transparent px-4 py-3 text-sm outline-none focus:ring-2 ${theme.panelBorder}`} placeholder="Nama Anda" />
          <label className={`mt-4 block text-[11px] uppercase tracking-[0.18em] ${theme.muted}`} htmlFor="wish-message">Ucapan & doa</label>
          <textarea id="wish-message" value={message} onChange={(event) => setMessage(event.target.value)} required maxLength={600} rows={4} className={`mt-2 w-full resize-none rounded-xl border bg-transparent px-4 py-3 text-sm outline-none focus:ring-2 ${theme.panelBorder}`} placeholder="Tulis doa terbaik Anda..." />
          {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}
          {sent && !error && <p role="status" className={`mt-3 flex items-center gap-2 text-sm ${theme.accent}`}><Heart size={14} fill="currentColor" /> {preview ? "Pratinjau: ucapan tidak dikirim." : "Terima kasih, ucapan Anda sudah tampil."}</p>}
          <button disabled={loading} className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] transition disabled:opacity-60 ${theme.button}`}>
            {loading ? <><Loader2 size={15} className="animate-spin" /> Mengirim...</> : <><Send size={15} /> Kirim ucapan</>}
          </button>
        </form>
        <div>
          {wishes.length === 0 ? (
            <p className={`rounded-2xl border border-dashed px-6 py-10 text-center text-sm ${theme.panelBorder} ${theme.muted}`}>Jadilah yang pertama mengirim ucapan dan doa.</p>
          ) : (
            <div className="space-y-3">
              {visible.map((wish) => (
                <article key={wish.id} className={`rounded-2xl border p-5 ${theme.panelBorder} bg-[color:var(--inv-surface)]`}>
                  <div className="flex items-center gap-2">
                    <span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${theme.accentSoft} ${theme.accent}`}>{wish.name.slice(0, 1).toUpperCase()}</span>
                    <div>
                      <p className="text-sm font-semibold">{wish.name}</p>
                      <p className={`text-[10px] ${theme.muted}`}>{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(wish.createdAt))}</p>
                    </div>
                  </div>
                  <p className={`mt-3 whitespace-pre-line text-sm leading-6 ${theme.muted}`}>{wish.message}</p>
                </article>
              ))}
              {wishes.length > 6 && (
                <button onClick={() => setShowAll((value) => !value)} className={`w-full rounded-full border py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] ${theme.panelBorder} ${theme.muted}`}>
                  {showAll ? "Tampilkan lebih sedikit" : `Lihat ${wishes.length - 6} ucapan lainnya`}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
