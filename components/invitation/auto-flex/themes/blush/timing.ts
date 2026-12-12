/** One clock for the shell, satin and garden; no competing opening timers. */
export function blushOpeningSeconds(duration: number | undefined, speed: number) {
  // Compress the reference's phases, not its geometry. Always skippable.
  // Preserve saved duration/speed preference within a usable choreography window.
  return Math.max(3.2, Math.min(8, ((duration ?? 1.8) / 1.8 * 6.4) / speed));
}
