"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";

export type WaTopic = { label: string; href: string };

// Tombol chat melayang. Dibuka jadi panel kecil berisi pertanyaan siap kirim,
// masing-masing membuka WhatsApp admin dengan pesan yang sudah terisi (tautan dibuat di server).
export function WhatsAppFab({ topics }: { topics: WaTopic[] }) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const onClick = (event: MouseEvent) => { if (panel.current && !panel.current.contains(event.target as Node)) setOpen(false); };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onClick); };
  }, [open]);

  if (topics.length === 0) return null;

  return (
    <div ref={panel} className="on-dark fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <div id="wa-panel" role="dialog" aria-label="Chat WhatsApp" className="w-[min(20rem,calc(100vw-2rem))] origin-bottom-right animate-[rise_.3s_ease-out] overflow-hidden rounded-3xl bg-ink text-pearl shadow-[0_24px_60px_-20px_rgb(26_17_20/.6)]">
          <div className="border-b border-white/10 px-5 py-4">
            <p className="display text-xl">Ada yang ingin ditanyakan?</p>
            <p className="mt-1 text-sm text-pearl/65">Pilih topik, pesan akan terisi otomatis di WhatsApp.</p>
          </div>
          <ul className="p-2">
            {topics.map((topic) => (
              <li key={topic.label}>
                <a href={topic.href} target="_blank" rel="noopener noreferrer" data-track="whatsapp" onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center rounded-2xl px-4 text-[15px] transition-colors hover:bg-white/10">
                  {topic.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="wa-panel" aria-label={open ? "Tutup chat" : "Chat WhatsApp"}
        className="grid h-14 w-14 place-items-center rounded-full bg-ink text-pearl shadow-[0_14px_34px_-12px_rgb(26_17_20/.55)] ring-1 ring-gold/50 transition-transform hover:-translate-y-0.5">
        {open ? <X size={22} aria-hidden /> : <MessageCircle size={24} aria-hidden />}
      </button>
    </div>
  );
}
