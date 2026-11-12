"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";

export type GalleryItem = { id: string; src: string; alt: string; caption?: string | null; category?: string | null; kind?: "IMAGE" | "VIDEO"; poster?: string | null; duration?: number | null };

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// Galeri masonry dengan filter kategori dan lightbox yang bisa dioperasikan keyboard maupun geser jari.
export function GalleryGrid({ items, filter = true, order = [] }: { items: GalleryItem[]; filter?: boolean; order?: string[] }) {
  // Urutan kategori mengikuti daftar dari dashboard; kategori lain yang dipakai foto menyusul di belakang.
  const categories = useMemo(() => {
    const used = new Set(items.map((item) => item.category?.trim()).filter((c): c is string => Boolean(c)));
    return [...order.filter((c) => used.has(c)), ...[...used].filter((c) => !order.includes(c))];
  }, [items, order]);
  const [active, setActive] = useState<string>("Semua");
  const [index, setIndex] = useState<number | null>(null);
  const visible = useMemo(() => (active === "Semua" ? items : items.filter((item) => item.category?.trim() === active)), [items, active]);

  const close = useCallback(() => setIndex(null), []);
  const step = useCallback((delta: number) => setIndex((current) => (current === null ? current : (current + delta + visible.length) % visible.length)), [visible.length]);

  useEffect(() => {
    if (index === null) return;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [index, close, step]);

  const current = index === null ? null : visible[index];
  const [touch, setTouch] = useState<number | null>(null);

  return (
    <div>
      {filter && categories.length > 0 && (
        <div role="group" aria-label="Filter kategori" className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {["Semua", ...categories].map((category) => (
            <button key={category} type="button" onClick={() => setActive(category)} aria-pressed={active === category}
              className={`min-h-11 shrink-0 rounded-full border px-5 text-sm transition-colors ${active === category ? "border-ink bg-ink text-pearl" : "border-ink/15 text-ink/75 hover:border-ink/50"}`}>
              {category}
            </button>
          ))}
        </div>
      )}
      <ul className="columns-2 gap-3 sm:gap-4 lg:columns-3">
        {visible.map((item, i) => (
          <li key={item.id} className="mb-3 break-inside-avoid sm:mb-4">
            <button type="button" onClick={() => setIndex(i)} aria-label={`${item.kind === "VIDEO" ? "Putar video" : "Perbesar foto"}: ${item.caption || item.alt}`} className="group relative block w-full overflow-hidden rounded-[14px] bg-ink-2">
              {item.kind === "VIDEO" ? (
                <>
                  {item.poster ? <img src={item.poster} alt={item.alt} loading="lazy" decoding="async" className="w-full transition-transform duration-700 group-hover:scale-[1.04]" />
                    : <video src={`${item.src}#t=0.5`} muted playsInline preload="metadata" className="w-full" aria-hidden />}
                  <span aria-hidden className="absolute inset-0 grid place-items-center">
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-pearl/90 text-ink shadow-lg transition-transform duration-300 group-hover:scale-110"><Play size={22} className="translate-x-0.5" fill="currentColor" /></span>
                  </span>
                  {item.duration ? <span className="absolute right-3 top-3 rounded-full bg-ink/75 px-2 py-0.5 text-xs tabular-nums text-pearl">{clock(item.duration)}</span> : null}
                </>
              ) : (
                <img src={item.src} alt={item.alt} loading="lazy" decoding="async" className="w-full transition-transform duration-700 group-hover:scale-[1.04]" />
              )}
              {item.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-4 pt-12 text-left text-sm text-pearl opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:opacity-100">{item.caption}</span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {current && (
        <div role="dialog" aria-modal="true" aria-label="Pratinjau galeri" className="on-dark fixed inset-0 z-[70] flex flex-col bg-ink/95 text-pearl"
          onClick={close} onTouchStart={(e) => setTouch(e.touches[0].clientX)}
          onTouchEnd={(e) => { if (touch !== null) { const dx = e.changedTouches[0].clientX - touch; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); } setTouch(null); }}>
          <div className="flex items-center justify-between p-4">
            <p className="text-sm text-pearl/70">{(index ?? 0) + 1} dari {visible.length}</p>
            <button type="button" onClick={close} aria-label="Tutup" className="grid h-12 w-12 place-items-center rounded-full border hairline"><X size={22} aria-hidden /></button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-6 sm:px-16" onClick={(e) => e.stopPropagation()}>
            {current.kind === "VIDEO" ? (
              <video key={current.id} src={current.src} poster={current.poster ?? undefined} controls autoPlay playsInline preload="metadata" className="max-h-full max-w-full rounded-lg bg-black" />
            ) : (
              <img src={current.src} alt={current.alt} className="max-h-full max-w-full object-contain" />
            )}
            <button type="button" onClick={() => step(-1)} aria-label="Sebelumnya" className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border hairline bg-ink/70 sm:grid"><ChevronLeft aria-hidden /></button>
            <button type="button" onClick={() => step(1)} aria-label="Berikutnya" className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border hairline bg-ink/70 sm:grid"><ChevronRight aria-hidden /></button>
          </div>
          {current.caption && <p className="px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-pearl/80">{current.caption}</p>}
        </div>
      )}
    </div>
  );
}
