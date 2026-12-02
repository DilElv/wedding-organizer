"use client";

// Gerak Javiera Studio. Animasi masuk dan efek berulang memakai CSS keyframes (ringan, berjalan juga di editor),
// dipicu IntersectionObserver saat elemen terlihat. Efek scroll dan transisi halaman memakai GSAP ScrollTrigger.

import { useEffect, type CSSProperties, type ReactNode, type RefObject } from "react";
import { DEFAULT_ANIM, type Anim, type AnimIn, type AnimLoop, type El } from "@/lib/canvas/schema";

export const ANIM_IN_LABEL: Record<AnimIn, string> = {
  none: "Tanpa animasi", fade: "Muncul pelan", rise: "Naik", drop: "Turun", left: "Dari kiri", right: "Dari kanan", zoom: "Membesar",
  blur: "Dari kabur", wipe: "Tersapu", bloom: "Mekar", letters: "Huruf demi huruf", flip: "Membalik",
};
export const ANIM_LOOP_LABEL: Record<AnimLoop, string> = {
  none: "Tanpa efek", float: "Melayang", sway: "Bergoyang (bunga)", pulse: "Berdenyut", spin: "Berputar pelan", shimmer: "Kilau emas", twinkle: "Berkelip", swing: "Berayun (gantung)",
};
export const ANIM_SCROLL_LABEL: Record<Anim["scroll"], string> = {
  none: "Tanpa efek", parallax: "Parallax (bergerak lebih lambat)", fade: "Memudar masuk", scale: "Membesar saat digulir", rotate: "Berputar saat digulir", slide: "Bergeser masuk", depth: "Kedalaman 2.5D saat digulir", unfold: "Terbuka seperti panel saat digulir",
};

const LOOP_BASE: Record<AnimLoop, number> = { none: 0, float: 4, sway: 5, pulse: 2.4, spin: 24, shimmer: 3, twinkle: 2, swing: 3.2 };

export const MOTION_CSS = `
@keyframes st-fade{from{opacity:0}}
@keyframes st-rise{from{opacity:0;transform:translateY(calc(44*var(--u)))}}
@keyframes st-drop{from{opacity:0;transform:translateY(calc(-44*var(--u)))}}
@keyframes st-left{from{opacity:0;transform:translateX(calc(-70*var(--u)))}}
@keyframes st-right{from{opacity:0;transform:translateX(calc(70*var(--u)))}}
@keyframes st-zoom{from{opacity:0;transform:scale(.55)}}
@keyframes st-blur{from{opacity:0;filter:blur(14px);transform:scale(1.06)}}
@keyframes st-wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 -2% 0 0)}}
@keyframes st-bloom{from{opacity:0;transform:scale(.15) rotate(-30deg)}60%{opacity:1}}
@keyframes st-flip{from{opacity:0;transform:perspective(700px) rotateX(85deg)}}
@keyframes st-ch{from{opacity:0;transform:translateY(.45em);filter:blur(4px)}}
@keyframes st-float{0%,100%{transform:translateY(0)}50%{transform:translateY(calc(-9*var(--u)))}}
@keyframes st-sway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@keyframes st-swing{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}
@keyframes st-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
@keyframes st-spin{to{transform:rotate(360deg)}}
@keyframes st-shimmer{0%,100%{filter:brightness(1) drop-shadow(0 0 0 transparent)}50%{filter:brightness(1.3) drop-shadow(0 0 calc(6*var(--u)) rgb(255 220 140/.7))}}
@keyframes st-twinkle{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.85)}}
.st-live [data-in]:not([data-in="none"]):not([data-in="letters"]):not([data-on]){opacity:0}
.st-live [data-in][data-on]{animation:var(--st-k) var(--st-d) cubic-bezier(.2,.75,.25,1) var(--st-dl) both}
.st-live [data-in="letters"]:not([data-on]) .st-ch{opacity:0}
.st-live [data-in="letters"][data-on] .st-ch{animation:st-ch .7s cubic-bezier(.2,.75,.25,1) calc(var(--st-dl) + var(--i) * 45ms) both}
.st-ch{display:inline-block;white-space:pre}
.st-w{display:inline;overflow-wrap:anywhere}
.st-live [data-loop]:not([data-loop="none"]){animation:var(--st-lk) var(--st-ls) ease-in-out infinite}
.st-live [data-loop="spin"]{animation-timing-function:linear!important}
[data-loop="sway"]{transform-origin:50% 100%}
[data-loop="swing"]{transform-origin:50% 0}
@media (prefers-reduced-motion: reduce){
  .st-live [data-in],.st-live .st-ch{opacity:1!important;animation:none!important}
  .st-live [data-loop]{animation:none!important}
}
`;

/** Lapisan gerak di sekitar isi elemen: masuk (sekali) di luar, efek berulang di dalam, supaya tidak saling menimpa transform. */
export function MotionLayers({ el, children }: { el: El; children: ReactNode }) {
  const a = el.anim ?? DEFAULT_ANIM;
  const inStyle = { "--st-k": a.in === "none" || a.in === "letters" ? "none" : `st-${a.in}`, "--st-d": `${a.dur}s`, "--st-dl": `${a.delay}s` } as CSSProperties;
  const loopStyle = { "--st-lk": `st-${a.loop}`, "--st-ls": `${(LOOP_BASE[a.loop] || 1) / a.speed}s` } as CSSProperties;
  return (
    <div data-scroll={el.type === "asset" ? a.scroll : "none"} data-amount={a.amount} className="h-full w-full">
      <div data-in={a.in} style={inStyle} className="h-full w-full">
        <div data-loop={el.type === "asset" ? a.loop : "none"} style={loopStyle} className="h-full w-full">{children}</div>
      </div>
    </div>
  );
}

/** Teks dipecah per huruf untuk animasi "huruf demi huruf"; kata tetap utuh saat pindah baris. */
export function Letters({ text }: { text: string }) {
  let i = 0;
  return (
    <>
      {text.split(/(\s+)/).map((word, w) =>
        /^\s+$/.test(word) ? <span key={w}>{word}</span> : (
          <span key={w} className="st-w">{[...word].map((ch, c) => <span key={c} className="st-ch" style={{ "--i": i++ } as CSSProperties}>{ch}</span>)}</span>
        ),
      )}
    </>
  );
}

/** Menyalakan animasi masuk saat elemen terlihat. `ready` = false menahan animasi (mis. layar pembuka belum dibuka). */
export function useReveal(root: RefObject<HTMLElement | null>, ready = true, key: unknown = null) {
  useEffect(() => {
    const node = root.current;
    if (!node || !ready) return;
    const targets = node.querySelectorAll<HTMLElement>('[data-in]:not([data-in="none"])');
    if (!("IntersectionObserver" in window)) { targets.forEach((t) => t.setAttribute("data-on", "")); return; }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.setAttribute("data-on", ""); io.unobserve(e.target); }
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach((t) => { t.removeAttribute("data-on"); io.observe(t); });
    return () => io.disconnect();
  }, [root, ready, key]);
}

/** Efek scroll per elemen dan transisi antarhalaman (undangan publik saja). */
export function useScrollMotion(root: RefObject<HTMLElement | null>, ready = true) {
  useEffect(() => {
    const node = root.current;
    if (!node || !ready || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let cleanup = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        const unit = () => node.clientWidth / 390;
        node.querySelectorAll<HTMLElement>('[data-scroll]:not([data-scroll="none"])').forEach((el) => {
          const amount = Number(el.dataset.amount || 40);
          const st = { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 };
          const half = { trigger: el, start: "top bottom", end: "center 55%", scrub: 0.6 };
          switch (el.dataset.scroll) {
            case "parallax": gsap.fromTo(el, { y: () => amount * unit() }, { y: () => -amount * unit(), ease: "none", scrollTrigger: st }); break;
            case "fade": gsap.fromTo(el, { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: half }); break;
            case "scale": gsap.fromTo(el, { scale: Math.max(0.2, 1 - amount / 100) }, { scale: 1, ease: "none", scrollTrigger: half }); break;
            case "rotate": gsap.fromTo(el, { rotation: -amount }, { rotation: amount, ease: "none", scrollTrigger: st }); break;
            case "slide": gsap.fromTo(el, { x: () => -amount * 2 * unit(), opacity: 0 }, { x: 0, opacity: 1, ease: "none", scrollTrigger: half }); break;
            case "depth": gsap.fromTo(el, { z: () => -amount * unit(), y: () => amount * unit() * 0.6, rotationY: -7, rotationX: 5, scale: 0.92, transformPerspective: 900 }, { z: () => amount * unit(), y: () => -amount * unit() * 0.6, rotationY: 7, rotationX: -5, scale: 1.04, ease: "none", scrollTrigger: st }); break;
            case "unfold": gsap.fromTo(el, { rotationY: -65, z: () => -amount * unit(), opacity: 0.3, transformOrigin: "0% 50%", transformPerspective: 900 }, { rotationY: 0, z: 0, opacity: 1, ease: "none", scrollTrigger: half }); break;
          }
        });
        node.querySelectorAll<HTMLElement>("[data-tr]").forEach((sec) => {
          const inner = sec.querySelector<HTMLElement>("[data-tr-inner]") ?? sec;
          const st = { trigger: sec, start: "top bottom", end: "top 25%", scrub: 0.5 };
          switch (sec.dataset.tr) {
            case "fade": gsap.fromTo(inner, { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: st }); break;
            case "rise": gsap.fromTo(inner, { y: () => sec.clientHeight * 0.08, opacity: 0.3 }, { y: 0, opacity: 1, ease: "none", scrollTrigger: st }); break;
            case "zoom": gsap.fromTo(inner, { scale: 0.9, opacity: 0.4, transformOrigin: "50% 0%" }, { scale: 1, opacity: 1, ease: "none", scrollTrigger: st }); break;
            // Tirai membuka seluruh halaman (latar ikut), halaman sebelumnya terlihat di sisi yang belum terbuka.
            case "curtain": gsap.fromTo(sec, { clipPath: "inset(0% 12% 0% 12% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: st }); break;
          }
        });
      }, node);
      cleanup = () => ctx.revert();
    })();
    return () => { cancelled = true; cleanup(); };
  }, [root, ready]);
}
