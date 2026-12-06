"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useMotion } from "./motion";
import styles from "./kit.module.css";

export function Particles({ kind, count = 14 }: { kind: "petals" | "dust" | "pollen" | "gold"; count?: number }) {
  const { particles, intensity, speed } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!particles || !element) return;
    let visible = false;
    const update = () => setRunning(visible && !document.hidden);
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; update(); });
    observer.observe(element); document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, [particles]);
  if (!particles) return null;
  const amount = Math.min(kind === "petals" ? 18 : 24, Math.max(0, Math.round(count * Math.min(1, intensity))));
  return <div ref={ref} aria-hidden="true" data-af-part="particles" data-kind={kind} data-running={running} className={styles.particles}>{Array.from({ length: amount }, (_, index) => <i key={index} style={{ "--x": `${(index * 47 + 13) % 100}%`, "--drift": `${(index % 2 ? 1 : -1) * (18 + index % 4 * 10)}px`, "--duration": `${(11 + index % 7 * 1.7) / speed}s`, "--delay": `${-index * 1.9}s`, "--size": `${kind === "petals" ? 7 + index % 5 : 2 + index % 3}px` } as CSSProperties}/>)}</div>;
}
