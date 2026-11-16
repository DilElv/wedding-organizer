"use client";

// Deretan kartu horizontal: bergulir pelan sendiri, bisa diseret dengan mouse, digeser dengan jari/trackpad,
// atau lewat tombol panah. Berhenti saat disentuh, diarahkan kursor, atau difokus keyboard.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function DragRail({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const hold = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    // Gulir otomatis pelan; kembali ke awal setelah sampai ujung. Mati bila pengguna memilih gerak dikurangi.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, acc = 0, pauseUntil = 0;
    const tick = (t: number) => {
      const dt = last ? Math.min(64, t - last) : 0;
      last = t;
      const visible = el.getBoundingClientRect().top < window.innerHeight && el.getBoundingClientRect().bottom > 0;
      if (!reduce && !hold.current && visible && t > pauseUntil && el.scrollWidth > el.clientWidth + 8) {
        if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 2) { pauseUntil = t + 1800; el.scrollTo({ left: 0, behavior: "smooth" }); }
        else { acc += dt * 0.035; if (acc >= 1) { el.scrollLeft += Math.floor(acc); acc %= 1; } }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // Seret dengan mouse (sentuh dan trackpad sudah bergulir alami).
    let down = false, sx = 0, sl = 0, moved = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = el.scrollLeft;
      el.style.scrollSnapType = "none";
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 4) { moved = true; el.classList.add("cursor-grabbing"); }
      el.scrollLeft = sl - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      el.classList.remove("cursor-grabbing");
      el.style.scrollSnapType = "";
      pauseUntil = performance.now() + 2500;
    };
    // Setelah menyeret, klik tidak membuka tautan kartu.
    const onClick = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 320) + 24), behavior: "smooth" });
  };

  return (
    <div className="relative" onMouseEnter={() => { hold.current = true; }} onMouseLeave={() => { hold.current = false; }}
      onFocusCapture={() => { hold.current = true; }} onBlurCapture={() => { hold.current = false; }} onTouchStart={() => { hold.current = true; }} onTouchEnd={() => { hold.current = false; }}>
      <ul ref={ref} aria-label={label} onDragStart={(e) => e.preventDefault()} className="rail rail-bleed cursor-grab select-none lg:gap-8">{children}</ul>
      <div className="wrap mt-6 hidden justify-end gap-2 lg:flex">
        <button type="button" onClick={() => step(-1)} disabled={edge.start} aria-label="Sebelumnya" className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-white/70 text-ink transition hover:bg-white disabled:opacity-30"><ChevronLeft size={18} aria-hidden /></button>
        <button type="button" onClick={() => step(1)} disabled={edge.end} aria-label="Berikutnya" className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-white/70 text-ink transition hover:bg-white disabled:opacity-30"><ChevronRight size={18} aria-hidden /></button>
      </div>
    </div>
  );
}
