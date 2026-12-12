"use client";

import { SectionShell } from "../../kit/section";
import type { ThemeLayoutProps } from "../../kit/types";
import { ReferenceOpening } from "./reference-opening";
import styles from "./reference.module.css";

/**
 * S01–S03 cover wrapper. One section, one shared opening clock; the layered
 * reference composition is in reference-opening.tsx.
 */
export function BlushCover(props: ThemeLayoutProps) {
  const { opened, opening } = props;
  return <SectionShell type="cover" part="blush-layered-cover" className={`${styles.cover} ${opened && !opening ? styles.coverGone : ""}`} reveal={false} opening={opening}>
    <ReferenceOpening {...props}/>
  </SectionShell>;
}
