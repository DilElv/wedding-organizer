"use client";

import { useEffect, type RefObject } from "react";
import { useMotion } from "../../kit/motion";
import { invitationScrollRoot, invitationViewport } from "../../kit/scroll-root";

/** Scroll-linked ornaments only. Reading content never gets scrubbed or pinned. */
export function useChapterMotion(ref: RefObject<HTMLElement | null>) {
  const { enabled, parallax, intensity, speed } = useMotion();
  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled || !("IntersectionObserver" in window)) return;
    element.style.setProperty("--garden-intensity", String(intensity));
    element.style.setProperty("--garden-speed", String(speed));
    const root = invitationScrollRoot(element);
    const target = root ?? window;
    let frame = 0;
    let visible = false;
    const update = () => {
      frame = 0;
      if (!visible || document.hidden) return;
      const rect = element.getBoundingClientRect();
      const viewport = invitationViewport(root);
      const progress = Math.max(0, Math.min(1, (viewport.bottom - rect.top) / (viewport.height + rect.height)));
      element.style.setProperty("--chapter-travel", `${(parallax ? (progress - .5) * 36 * intensity : 0).toFixed(2)}px`);
      const story = element.querySelector<HTMLElement>("[data-af-part=blush-vine-story]");
      if (story) {
        const bounds = story.getBoundingClientRect();
        const growth = Math.max(0, Math.min(1, (viewport.bottom - viewport.height * .22 - bounds.top) / bounds.height));
        story.style.setProperty("--story-progress", growth.toFixed(4));
      }
    };
    const schedule = () => { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(update); };
    const visibility = () => {
      element.dataset.chapterRunning = String(visible && !document.hidden);
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else schedule();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      element.dataset.chapterActive = String(visible);
      element.dataset.chapterRunning = String(visible && !document.hidden);
      if (visible) schedule(); else { cancelAnimationFrame(frame); frame = 0; }
    }, { root });
    observer.observe(element);
    const tiles = [...element.querySelectorAll<HTMLElement>("[data-af-part=gallery-grid] button")];
    const tileObserver = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        (entry.target as HTMLElement).dataset.blushReveal = "visible";
        tileObserver.unobserve(entry.target);
      }
    }, { root, rootMargin: "0px 0px -6% 0px" });
    for (const tile of tiles) {
      if (tile.getBoundingClientRect().top >= invitationViewport(root).bottom) tile.dataset.blushReveal = "pending";
      tileObserver.observe(tile);
    }
    target.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect(); tileObserver.disconnect(); cancelAnimationFrame(frame);
      tiles.forEach(tile => { delete tile.dataset.blushReveal; });
      target.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", visibility);
      element.style.removeProperty("--chapter-travel");
      element.style.removeProperty("--garden-intensity");
      element.style.removeProperty("--garden-speed");
      element.querySelector<HTMLElement>("[data-af-part=blush-vine-story]")?.style.removeProperty("--story-progress");
      delete element.dataset.chapterActive;
      delete element.dataset.chapterRunning;
    };
  }, [ref, enabled, parallax, intensity, speed]);
}
