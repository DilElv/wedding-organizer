"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { TemplateKey } from "./themes";

export function Gallery({ images, template, names }: { images: string[]; template: TemplateKey; names: string }) {
  const [active, setActive] = useState<number | null>(null);
  const close = useCallback(() => setActive(null), []);
  const move = useCallback((delta: number) => setActive((current) => (current === null ? null : (current + delta + images.length) % images.length)), [images.length]);

  useEffect(() => {
    if (active === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, close, move]);

  if (!images.length) return null;
  const gap = template === "NOIR" ? "gap-2" : "gap-3";
  return (
    <>
      <div className={`mx-auto mt-8 grid max-w-4xl auto-rows-[104px] grid-cols-2 sm:mt-10 sm:auto-rows-[170px] sm:grid-cols-4 ${gap}`}>
        {images.map((image, index) => (
          <button
            key={image + index}
            onClick={() => setActive(index)}
            className={`group relative overflow-hidden ${index === 0 ? "col-span-2 row-span-2" : ""} ${index === 5 ? "sm:col-span-2" : ""} ${template === "NOIR" ? "rounded-none" : index === 0 ? "rounded-[1.75rem]" : "rounded-2xl"}`}
            aria-label={`Perbesar foto ${index + 1}`}
          >
            <img src={image} alt={`${names} ${index + 1}`} loading={index < 3 ? "eager" : "lazy"} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            <span className="absolute inset-0 bg-black/0 transition group-hover:bg-black/15" />
          </button>
        ))}
      </div>
      {active !== null && (
        <div role="dialog" aria-modal="true" aria-label="Galeri foto" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/92 p-4" onClick={close}>
          <button onClick={close} className="absolute right-4 top-4 rounded-full border border-white/20 p-2 text-white/80 hover:bg-white/10" aria-label="Tutup galeri"><X size={20} /></button>
          <button onClick={(event) => { event.stopPropagation(); move(-1); }} className="absolute left-3 rounded-full border border-white/20 p-2 text-white/80 hover:bg-white/10" aria-label="Foto sebelumnya"><ChevronLeft size={22} /></button>
          <img src={images[active]} alt={`${names} ${active + 1}`} className="max-h-[85svh] max-w-full object-contain" onClick={(event) => event.stopPropagation()} />
          <button onClick={(event) => { event.stopPropagation(); move(1); }} className="absolute right-3 rounded-full border border-white/20 p-2 text-white/80 hover:bg-white/10" aria-label="Foto berikutnya"><ChevronRight size={22} /></button>
          <p className="absolute bottom-5 text-xs tracking-[0.3em] text-white/60">{active + 1} / {images.length}</p>
        </div>
      )}
    </>
  );
}
