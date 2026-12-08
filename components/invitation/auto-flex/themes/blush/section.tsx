"use client";

import { useRef, type ReactNode, type RefObject } from "react";
import type { AUTO_FLEX_FLOW } from "../../engine";
import { SectionShell } from "../../kit/section";
import { useParallax } from "../../kit/use-parallax";
import { BlushCornerVine } from "./scene";
import { useChapterMotion } from "./use-chapter-motion";
import styles from "./theme.module.css";

/** One consistent stationery frame for every Blush chapter: number, corner
 *  vines and an organic rule, without touching the shared SectionShell. */
export function BlushSection({ type, part, className = "", children, sectionRef, reveal = true, opening, ornament = true }: {
  type: typeof AUTO_FLEX_FLOW[number];
  part: string;
  className?: string;
  children: ReactNode;
  sectionRef?: RefObject<HTMLElement | null>;
  reveal?: boolean;
  opening?: boolean;
  ornament?: boolean;
}) {
  const vines = useParallax(20);
  const local = useRef<HTMLElement>(null);
  const ref = sectionRef ?? local;
  useChapterMotion(ref);
  return <SectionShell type={type} part={part} className={`${styles.section} ${className}`} sectionRef={ref} reveal={reveal} opening={opening}>
    <span className={styles.sectionNumber} aria-hidden="true"/>
    {ornament && <div ref={vines} className={styles.vines} aria-hidden="true">
      <BlushCornerVine className={`${styles.cornerVine} ${styles.cornerTopLeft}`}/>
      <BlushCornerVine className={`${styles.cornerVine} ${styles.cornerBottomRight}`}/>
      <span className={styles.organicRule} aria-hidden="true"/>
    </div>}
    {children}
  </SectionShell>;
}
