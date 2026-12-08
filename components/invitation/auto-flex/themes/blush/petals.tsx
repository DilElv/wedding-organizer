"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useMotion } from "../../kit/motion";
import { invitationScrollRoot } from "../../kit/scroll-root";
import styles from "./theme.module.css";

/** Blush petals: three depth bands, wind drift and a long 9–16s fall. Mobile
 *  gets a reduced count; hidden tabs and reduced motion stop the animation. */
export function BlushPetals({ count = 34, className = "" }: { count?: number; className?: string }) {
  const { particles, speed } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 520px)");
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const element = ref.current;
    if (!element || !particles) return;
    let visible = false;
    const update = () => setRunning(visible && !document.hidden);
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; update(); }, { root: invitationScrollRoot(element) });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, [particles]);
  if (!particles) return null;
  const amount = Math.round(count * (mobile ? .55 : 1));
  return <div ref={ref} aria-hidden="true" data-af-part="blush-petals" data-running={running} className={`${styles.petals} ${className}`}>
    {Array.from({ length: amount }, (_, index) => {
      const depth = index % 3;
      return <i key={index} style={{
        "--x": `${(index * 37 + 11) % 100}%`,
        "--size": `${[10, 7, 5][depth]}px`,
        "--opacity": [.55, .4, .28][depth],
        "--duration": `${Math.max(9, Math.min(16, (9 + (index % 6) * 1.4) / speed))}s`,
        "--delay": `${-((index * 1.7) % 16)}s`,
        "--drift": `${(index % 2 ? 1 : -1) * (20 + (index % 4) * 12)}px`,
        "--rot": `${(index % 2 ? 1 : -1) * (180 + (index % 3) * 120)}deg`,
      } as CSSProperties}/>;
    })}
  </div>;
}
