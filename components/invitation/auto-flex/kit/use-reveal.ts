"use client";

import { useEffect, type RefObject } from "react";
import { useMotion } from "./motion";
import { invitationScrollRoot, invitationViewport } from "./scroll-root";

export function useReveal(ref: RefObject<HTMLElement | null>, reveal = true) {
  const { enabled } = useMotion();
  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled || !reveal || !("IntersectionObserver" in window)) return;
    // Never hide already visible content, or leave a section invisible without JS.
    const root = invitationScrollRoot(element);
    const viewport = invitationViewport(root);
    const rect = element.getBoundingClientRect();
    if (rect.top < viewport.bottom - viewport.height * .08 && rect.bottom > viewport.top) return;
    element.dataset.reveal = "pending";
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        element.dataset.reveal = "visible";
        observer.disconnect();
      }
    }, { root, rootMargin: "0px 0px -8% 0px", threshold: 0 });
    observer.observe(element);
    return () => { observer.disconnect(); delete element.dataset.reveal; };
  }, [ref, enabled, reveal]);
}
