// Kelas Tailwind yang membaca token undangan (CSS variable), sehingga komponen ikut berganti tema.
export const tk = {
  ink: "text-[color:var(--inv-ink)]",
  muted: "text-[color:var(--inv-muted)]",
  accent: "text-[color:var(--inv-accent)]",
  accentSoft: "bg-[color:var(--inv-accent-soft)]",
  panel: "bg-[color:var(--inv-surface)]",
  panelBorder: "border-[color:var(--inv-line)]",
  button: "bg-[color:var(--inv-btn)] text-[color:var(--inv-on-btn)] hover:opacity-90 rounded-[var(--inv-btn-radius)]",
  buttonGhost: "border border-[color:var(--inv-accent)] text-[color:var(--inv-ink)] hover:bg-[color:var(--inv-accent-soft)] rounded-[var(--inv-btn-radius)]",
  serif: "font-[family-name:var(--inv-display)]",
  script: "font-[family-name:var(--inv-script)]",
} as const;
