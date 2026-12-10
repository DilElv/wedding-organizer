"use client";

import { useRef, type ReactNode, type RefObject } from "react";
import type { AUTO_FLEX_FLOW } from "../../engine";
import { SectionShell } from "../../kit/section";
import { useChapterMotion } from "./use-chapter-motion";
import styles from "./theme.module.css";

/** Each chapter owns its composition; the shell only coordinates scroll/motion. */
export function BlushSection({ type, part, className = "", children, sectionRef, reveal = true, opening }: {
  type: typeof AUTO_FLEX_FLOW[number];
  part: string;
  className?: string;
  children: ReactNode;
  sectionRef?: RefObject<HTMLElement | null>;
  reveal?: boolean;
  opening?: boolean;
}) {
  const local = useRef<HTMLElement>(null);
  const ref = sectionRef ?? local;
  useChapterMotion(ref);
  return <SectionShell type={type} part={part} className={`${styles.section} ${className}`} sectionRef={ref} reveal={reveal} opening={opening}>
    {children}
  </SectionShell>;
}
