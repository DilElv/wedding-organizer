"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { countdownParts } from "../../engine";

type Styles = { countdown: string; countdownPast: string; countUnit: string; digits?: string; label?: string };

/** Shared countdown markup and clock for the original template and its editable copy. */
export function RoyalCountdownView({ date, styles, canvas = false }: { date: string; styles: Styles; canvas?: boolean }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const tick = () => setNow(Date.now());
    const resume = () => { clearInterval(timer); if (!document.hidden) { tick(); timer = setInterval(tick, 1000); } };
    resume(); document.addEventListener("visibilitychange", resume);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", resume); };
  }, [date]);
  if (now !== null && new Date(date).getTime() <= now) {
    return <p className={styles.countdownPast} role="status">Hari bahagia telah berlangsung. Terima kasih atas doa dan restu yang menyertai kami.</p>;
  }
  const parts = now === null ? [0, 0, 0, 0] : countdownParts(date, now);
  return <div className={styles.countdown} role="timer" aria-label="Hitung mundur menuju hari pernikahan" data-af-part={canvas ? undefined : "countdown-timer"}>
    {parts.map((value, index) => <div key={index} className={styles.countUnit} style={{ "--d": `${index * 80}ms` } as CSSProperties}>
      <b key={value} className={styles.digits}>{String(value).padStart(2, "0")}</b><small className={styles.label}>{["Hari", "Jam", "Menit", "Detik"][index]}</small>
    </div>)}
  </div>;
}
