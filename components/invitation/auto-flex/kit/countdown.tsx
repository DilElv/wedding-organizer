"use client";

import { useEffect, useState } from "react";
import { countdownParts } from "../engine";
import styles from "./kit.module.css";

export function Countdown({ date, className = "" }: { date: string; className?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const update = () => setNow(Date.now());
    const resume = () => { clearInterval(timer); if (!document.hidden) { update(); timer = setInterval(update, 1000); } };
    resume(); document.addEventListener("visibilitychange", resume);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", resume); };
  }, [date]);
  const parts = now === null ? [0, 0, 0, 0] : countdownParts(date, now);
  return <div data-af-part="countdown-timer" className={`${styles.countdown} ${className}`} role="timer" aria-label="Hitung mundur acara">{parts.map((value, index) => <div key={index}><b>{String(value).padStart(2, "0")}</b><small>{["Hari", "Jam", "Menit", "Detik"][index]}</small></div>)}</div>;
}
