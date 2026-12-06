"use client";

import { useRef, type ReactNode, type RefObject } from "react";
import type { AUTO_FLEX_FLOW } from "../engine";
import { useReveal } from "./use-reveal";
import styles from "./kit.module.css";

export function SectionShell({ type, part, className = "", children, sectionRef, reveal = true, opening }: {
  type: typeof AUTO_FLEX_FLOW[number]; part: string; className?: string; children: ReactNode;
  sectionRef?: RefObject<HTMLElement | null>; reveal?: boolean; opening?: boolean;
}) {
  const local = useRef<HTMLElement>(null);
  const ref = sectionRef ?? local;
  useReveal(ref, reveal);
  return <section ref={ref} id={`af-${type}`} data-af-section={type} data-af-part={part} data-opening={opening} className={`${styles.reveal} ${className}`}>{children}</section>;
}

export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref);
  return <div ref={ref} className={`${styles.reveal} ${className}`}>{children}</div>;
}

export function Divider({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <div aria-hidden="true" data-af-part="divider" className={className}>{children}</div>;
}
