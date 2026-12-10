"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useReveal } from "../../kit/use-reveal";
import { useMotion } from "../../kit/motion";
import styles from "./theme.module.css";

export type BlushRevealVariant = "rise" | "clip" | "scale" | "left" | "right" | "unfold" | "arch" | "paper" | "flip" | "pocket" | "stroke" | "album" | "postcard" | "garden";

/** Blush-only reveal variants. The shared section shell keeps its single
 *  IntersectionObserver; this adds a second one only for a specific ornament. */
export function BlushReveal({ children, variant = "rise", delay = 0, className = "", style, part }: {
  children: ReactNode;
  variant?: BlushRevealVariant;
  delay?: number;
  className?: string;
  style?: CSSProperties;
  part?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { enabled, speed } = useMotion();
  useReveal(ref);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || variant !== "postcard") return;
    // Focusing a form must finish its entrance permanently, not start it again
    // when the user tabs out or the mobile keyboard changes the viewport.
    const settle = () => {
      element.dataset.reveal = "visible";
      element.dataset.revealSettled = "true";
    };
    element.addEventListener("focusin", settle);
    return () => { element.removeEventListener("focusin", settle); };
  }, [variant]);
  return <div ref={ref} data-af-part={part} className={`${styles.reveal} ${styles[`reveal-${variant}`]} ${className}`} style={{ "--reveal-delay": `${delay / speed}s`, "--reveal-duration": enabled ? `${.72 / speed}s` : "0s", ...style } as CSSProperties}>{children}</div>;
}
