/** One clock for the shell, satin and garden; no competing opening timers. */
export function blushOpeningSeconds(duration: number | undefined, speed: number) {
  return Math.max(1.8, Math.min(2.4, (duration ?? 1.8) / speed));
}
