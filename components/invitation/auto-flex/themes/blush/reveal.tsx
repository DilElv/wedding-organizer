"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useReveal } from "../../kit/use-reveal";
import styles from "./theme.module.css";

export type BlushRevealVariant = "rise" | "clip" | "scale" | "left" | "right" | "unfold";

/** Blush-only reveal variants. The shared section shell keeps its single
 *  IntersectionObserver; this adds a second one only for a specific ornament. */
export function BlushReveal({ children, variant = "rise", delay = 0, className = "", style }: {
  children: ReactNode;
  variant?: BlushRevealVariant;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref);
  return <div ref={ref} className={`${styles.reveal} ${styles[`reveal-${variant}`]} ${className}`} style={{ "--reveal-delay": `${delay}s`, ...style } as CSSProperties}>{children}</div>;
}
