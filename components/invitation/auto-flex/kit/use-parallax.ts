"use client";

import { useEffect, useRef } from "react";
import { useMotion } from "./motion";
import { invitationScrollRoot, invitationViewport } from "./scroll-root";

/** A single scheduled frame per scroll; no perpetual animation loop or React updates. */
export function useParallax(distance = 14) {
  const ref = useRef<HTMLDivElement>(null);
  const { parallax, intensity } = useMotion();
  useEffect(() => {
    const element = ref.current;
    if (!element || !parallax) return;
    const root = invitationScrollRoot(element);
    const scrollTarget = root ?? window;
    let frame = 0;
    let visible = false;
    const update = () => {
      frame = 0;
      if (!visible || document.hidden) return;
      const rect = element.getBoundingClientRect();
      const viewport = invitationViewport(root);
      const progress = Math.max(-1, Math.min(1, (viewport.top + viewport.height / 2 - rect.top - rect.height / 2) / viewport.height));
      element.style.setProperty("--af-parallax", `${(progress * distance * intensity).toFixed(2)}px`);
    };
    const schedule = () => { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(update); };
    const visibility = () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else schedule(); };
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (visible) schedule(); else { cancelAnimationFrame(frame); frame = 0; } }, { root });
    observer.observe(element);
    scrollTarget.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect(); cancelAnimationFrame(frame);
      scrollTarget.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", visibility);
      element.style.removeProperty("--af-parallax");
    };
  }, [parallax, intensity, distance]);
  return ref;
}
