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
    let root = invitationScrollRoot(element);
    const story = element.querySelector<HTMLElement>("[data-af-part=blush-vine-story]");
    const timeline = story?.querySelector<HTMLElement>("[data-blush-timeline]");
    const tiles = [...element.querySelectorAll<HTMLElement>("[data-af-part=gallery-grid] button")];
    const ornaments = [...element.querySelectorAll<HTMLElement>("[data-garden-art]")];
    const activeOrnaments = new Set<HTMLElement>();
    let frame = 0;
    let visible = false;
    let observer: IntersectionObserver;
    let tileObserver: IntersectionObserver;
    let ornamentObserver: IntersectionObserver;
    const running = () => {
      element.dataset.chapterRunning = String(visible && !document.hidden);
      for (const ornament of ornaments) ornament.dataset.gardenRunning = String(visible && activeOrnaments.has(ornament) && !document.hidden);
    };
    const connect = () => {
      observer?.disconnect(); tileObserver?.disconnect(); ornamentObserver?.disconnect();
      activeOrnaments.clear();
      root = invitationScrollRoot(element);
      const viewport = invitationViewport(root);
      const bounds = element.getBoundingClientRect();
      visible = bounds.bottom > viewport.top && bounds.top < viewport.bottom;
      element.dataset.chapterActive = String(visible);
      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        element.dataset.chapterActive = String(visible);
        running();
        if (visible) schedule(); else { cancelAnimationFrame(frame); frame = 0; }
      }, { root });
      observer.observe(element);
      ornamentObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const ornament = entry.target as HTMLElement;
          if (entry.isIntersecting) activeOrnaments.add(ornament); else activeOrnaments.delete(ornament);
        }
        running();
      }, { root });
      for (const ornament of ornaments) ornamentObserver.observe(ornament);
      tileObserver = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) {
          (entry.target as HTMLElement).dataset.blushReveal = "visible";
          tileObserver.unobserve(entry.target);
        }
      }, { root, rootMargin: `0px 0px -${Math.round(viewport.height * .06)}px 0px` });
      for (const tile of tiles) {
        if (tile.dataset.blushReveal === "visible") continue;
        if (tile.getBoundingClientRect().top >= viewport.bottom) tile.dataset.blushReveal = "pending";
        tileObserver.observe(tile);
      }
      running();
    };
    const update = () => {
      frame = 0;
      // A dialog may become scrollable only after showModal/layout. Rebind the
      // observers if that root changed; never assume window is the scroll root.
      if (invitationScrollRoot(element) !== root) connect();
      if (!visible || document.hidden) return;
      const rect = element.getBoundingClientRect();
      const viewport = invitationViewport(root);
      const progress = Math.max(0, Math.min(1, (viewport.bottom - rect.top) / (viewport.height + rect.height)));
      element.style.setProperty("--chapter-travel", `${(parallax ? (progress - .5) * 36 * intensity : 0).toFixed(2)}px`);
      if (story && timeline) {
        const bounds = timeline.getBoundingClientRect();
        const growth = Math.max(0, Math.min(1, (viewport.bottom - viewport.height * .22 - bounds.top) / Math.max(1, bounds.height)));
        story.style.setProperty("--story-progress", growth.toFixed(4));
      }
    };
    const schedule = () => { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(update); };
    const visibility = () => {
      running();
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else schedule();
    };
    const focus = (event: FocusEvent) => {
      const tile = tiles.find(item => item.contains(event.target as Node));
      if (tile) { tile.dataset.blushReveal = "visible"; tileObserver.unobserve(tile); }
    };
    connect();
    schedule();
    // Capture includes document and dialog scrolling without attaching a second
    // wheel/touch handler or altering native scrolling/keyboard behavior.
    document.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.visualViewport?.addEventListener("resize", schedule, { passive: true });
    window.visualViewport?.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    element.addEventListener("focusin", focus);
    const resize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    resize?.observe(element);
    if (root) resize?.observe(root);
    return () => {
      observer.disconnect(); tileObserver.disconnect(); ornamentObserver.disconnect(); resize?.disconnect(); cancelAnimationFrame(frame);
      tiles.forEach(tile => { delete tile.dataset.blushReveal; });
      ornaments.forEach(ornament => { delete ornament.dataset.gardenRunning; });
      document.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", visibility);
      element.removeEventListener("focusin", focus);
      element.style.removeProperty("--chapter-travel");
      element.style.removeProperty("--garden-intensity");
      element.style.removeProperty("--garden-speed");
      story?.style.removeProperty("--story-progress");
      delete element.dataset.chapterActive;
      delete element.dataset.chapterRunning;
    };
  }, [ref, enabled, parallax, intensity, speed]);
}
