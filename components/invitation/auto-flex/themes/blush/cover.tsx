"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Mail } from "lucide-react";
import { SectionShell } from "../../kit/section";
import type { ThemeLayoutProps } from "../../kit/types";
import { useMotion } from "../../kit/motion";
import { SatinCurtain } from "./scene";
import layerBounds from "@/public/auto-flex/blush/cover/layer-bounds.json";
import styles from "./cover.module.css";

const layers = [
  // name, depth, exit x/y, stem pivot, period, angle, phase. No shared sway clock.
  ["grove-horizon", "distant", 0, 1, "50% 90%", 29, .09, -8],
  ["grove-left", "distant", -1, 1, "6% 90%", 23, .18, -2],
  ["grove-right", "distant", 1, 1, "94% 90%", 27, .14, -11],
  ["tree-left-understory", "trees", -3, 1, "0% 83%", 18.1, .24, -6],
  ["tree-right-understory", "trees", 3, 1, "100% 85%", 20.2, .21, -8],
  ["tree-left-base", "trees", -5, 2, "0% 42%", 17, .06, -3],
  ["tree-left-bough", "trees", -5, 2, "1% 34%", 13.7, .33, -3.5],
  ["tree-left-crown", "trees", -5, 2, "2% 30%", 12.1, .43, -3.9],
  ["tree-left-tips", "trees", -5, 2, "4% 29%", 9.8, .65, -4.4],
  ["tree-right-base", "trees", 5, 2, "100% 45%", 19, .05, -7],
  ["tree-right-bough", "trees", 5, 2, "99% 37%", 15.3, .29, -7.4],
  ["tree-right-crown", "trees", 5, 2, "98% 33%", 13.6, .39, -7.9],
  ["tree-right-tips", "trees", 5, 2, "96% 31%", 10.7, .58, -8.3],
  ["branch-arch", "arch", 0, -1.5, "50% 0%", 20, 0, 0],
  ["flowers-upper-left", "upper", -8, -10, "0% 0%", 7.9, 1.1, -1.2],
  ["flowers-upper-right", "upper", 8, -12, "100% 0%", 9.7, -1.35, -5.8],
  ["flowers-lower-left", "lower", -11, 10, "0% 100%", 8.6, -1.3, -3.4],
  ["flowers-lower-right", "lower", 12, 11, "100% 100%", 10.3, 1.1, -7.1],
  ["sprigs-upper-left", "upper", -13, -16, "3% 0%", 5.8, 1.9, -4.2],
  ["sprigs-upper-right", "upper", 14, -15, "97% 0%", 6.7, -1.7, -1.6],
  ["sprigs-lower-left", "lower", -15, 13, "2% 100%", 6.2, -1.8, -2.5],
  ["sprigs-lower-right", "lower", 16, 14, "98% 100%", 7.3, 2, -6.3],
] as const;

type CoverProps = Pick<ThemeLayoutProps, "event" | "model" | "recipient" | "guest" | "guestName" | "opened" | "opening" | "onOpen">;

/** Blush-only choreography; the shared shell still owns opening, audio and scrolling. */
export function BlushGardenArt({ settled = false, opened = false }: { settled?: boolean; opened?: boolean }) {
  const { enabled, intensity, speed } = useMotion();
  const artRef = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    const section = artRef.current;
    if (!section || !enabled) return;
    let visible = false;
    const update = () => setRunning(visible && !document.hidden);
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; update(); });
    observer.observe(section);
    document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, [enabled]);
  return <div ref={artRef} className={`${styles.art} ${enabled ? styles.animatedArt : ""} ${settled ? styles.settled : ""}`} aria-hidden="true" data-af-part="blush-cover-art" data-running={enabled && running && !opened} data-settled={settled}>
    <div className={styles.horizon}/>
    {layers.map(([name, position, x, y, pivot, period, angle, phase], index) => {
      const bounds = layerBounds[name];
      return <div key={name} className={`${styles.frame} ${styles[position]}`} style={{ "--layer-index": Math.min(index, 12) * .6, "--exit-x": `${x}%`, "--exit-y": `${y}%`, "--stem-pivot": pivot, "--sway-period": `${period / speed * (settled ? 1.45 : 1)}s`, "--sway-angle": `${angle * intensity * (settled ? .55 : 1)}deg`, "--sway-phase": `${phase / speed}s`, "--art-left": `${bounds.left / 832 * 100}%`, "--art-width": `${bounds.width / 832 * 100}%`, "--art-top": `${bounds.top / 832 * 100}cqi`, "--art-bottom": `${bounds.bottom / 832 * 100}cqi`, "--space-top": `${bounds.top / 1620 * 100}%`, "--space-height": `${bounds.height / 1620 * 100}%` } as CSSProperties} data-blush-layer={name}>
      <div className={styles.sway}>
        <img src={`/auto-flex/blush/cover/${name}.webp`} width={bounds.width} height={bounds.height} alt="" draggable={false} decoding="async" fetchPriority={name === "grove-horizon" ? "high" : "auto"} className={styles.layer}/>
      </div>
    </div>; })}
    <div className={styles.light}/><div className={styles.paper}/>
  </div>;
}

export function BlushCover({ event, model, recipient, guest, guestName, opened, opening, onOpen }: CoverProps) {
  const { enabled, speed } = useMotion();
  const motionStyle = {
    "--blush-enter-duration": `${1.3 / speed}s`,
    "--blush-stagger": `${.085 / speed}s`,
    "--blush-open-duration": `${Math.max(0, event.design.openingDuration ?? 1.4) / speed}s`,
  } as CSSProperties;
  const parts = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: event.timezone }).formatToParts(new Date(event.eventDate));
  const numericDate = ["day", "month", "year"].map(type => parts.find(part => part.type === type)?.value).join(" . ");
  const bride = model.people.find(person => person.gender === "wanita")!;
  const groom = model.people.find(person => person.gender === "pria")!;
  const namedRecipient = Boolean(guest?.name?.trim() || guestName?.trim());
  const nameStyle = (name: string): CSSProperties => ({ "--name-scale": Math.max(.6, Math.min(1, 12 / Array.from(name.trim()).length)) } as CSSProperties);

  return <SectionShell type="cover" part="blush-layered-cover" className={`${styles.cover} ${enabled ? styles.motion : ""} ${opened ? styles.opened : ""}`} reveal={false} opening={opening}>
    <div className={styles.stage} style={motionStyle}>
    <BlushGardenArt opened={opened}/>
    <div className={styles.copy} data-af-part="cover-copy">
      <p className={styles.eyebrow}>THE WEDDING OF</p>
      <h1 className={styles.names} data-af-part="names">
        <span className={styles.name} style={nameStyle(bride.nickname)}>{bride.nickname}</span>
        <em>&amp;</em>
        <span className={styles.name} style={nameStyle(groom.nickname)}>{groom.nickname}</span>
      </h1>
      <p className={styles.date}>{numericDate}</p>
      <div className={styles.recipient} data-af-part="guest-card">
        <p>Kepada Yth.<br/>Bapak/Ibu/Saudara/i</p>
        {namedRecipient && <strong>{recipient}</strong>}
      </div>
      <button type="button" className={styles.button} onClick={onOpen} disabled={opening} aria-busy={opening}>
        <Mail aria-hidden="true" strokeWidth={1.4}/>
        <span>{opening ? "Membuka undangan…" : opened ? "Lihat Undangan" : "Buka Undangan"}</span>
      </button>
    </div>
    {opening && enabled && <SatinCurtain className={styles.curtain}/>}
    </div>
  </SectionShell>;
}
