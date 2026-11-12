import type { Design } from "./design";
import { PremiumDivider } from "./art-premium";

const PREMIUM_ORNAMENT = { moon: "celestial", petal: "bloom", batik: "javanese", fan: "artdeco" } as const;
export const isPremiumOrnament = (kind: string): kind is keyof typeof PREMIUM_ORNAMENT => kind in PREMIUM_ORNAMENT;

export function Ornament({ kind, className = "" }: { kind: Design["ornament"]; className?: string }) {
  if (kind === "none") return null;
  if (isPremiumOrnament(kind)) return <PremiumDivider pack={PREMIUM_ORNAMENT[kind]} className={className} />;
  if (kind === "songket") return <SongketDivider className={className} />;
  if (kind === "leaf") return <LeafDivider className={className} />;
  if (kind === "line") return <LineDivider className={className} />;
  return <NoirDivider className={className} />;
}

export function LineDivider({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 240 6" className={className} fill="none"><path d="M0 3h240" stroke="currentColor" strokeWidth="1" /></svg>
  );
}

export function SongketDivider({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 240 24" className={className} fill="none">
      <path d="M0 12h66M174 12h66" stroke="currentColor" strokeWidth="1" opacity=".55" />
      <path d="M120 2l10 10-10 10-10-10z" fill="currentColor" opacity=".85" />
      <path d="M120 7l5 5-5 5-5-5z" fill="var(--inv-bg)" />
      <path d="M96 12l6-6 6 6-6 6zM138 12l6-6 6 6-6 6z" stroke="currentColor" strokeWidth="1" opacity=".7" />
      <circle cx="82" cy="12" r="1.8" fill="currentColor" opacity=".7" />
      <circle cx="158" cy="12" r="1.8" fill="currentColor" opacity=".7" />
    </svg>
  );
}

export function Gonjong({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 46" className={className} fill="none">
      <path d="M6 44c10-2 16-9 22-19C34 15 44 6 60 1c16 5 26 14 32 24 6 10 12 17 22 19" stroke="currentColor" strokeWidth="1.4" />
      <path d="M18 44c8-5 12-12 16-19 6-9 13-16 26-20 13 4 20 11 26 20 4 7 8 14 16 19" stroke="currentColor" strokeWidth="1" opacity=".55" />
      <path d="M32 44c6-7 9-15 15-21 4-4 8-7 13-9 5 2 9 5 13 9 6 6 9 14 15 21" stroke="currentColor" strokeWidth=".9" opacity=".4" />
    </svg>
  );
}

export function LeafDivider({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 240 28" className={className} fill="none">
      <path d="M0 14h74M166 14h74" stroke="currentColor" strokeWidth="1" opacity=".5" />
      <path d="M120 25c0-9-6-17-15-21 2 10 6 17 15 21zM120 25c0-9 6-17 15-21-2 10-6 17-15 21z" fill="currentColor" opacity=".75" />
      <path d="M120 14c-6 0-10-4-11-9 6 0 10 4 11 9zM120 14c6 0 10-4 11-9-6 0-10 4-11 9z" fill="currentColor" opacity=".5" />
      <circle cx="120" cy="14" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function NoirDivider({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 240 14" className={className} fill="none">
      <path d="M0 7h108M132 7h108" stroke="currentColor" strokeWidth=".7" opacity=".6" />
      <path d="M120 1l5 6-5 6-5-6z" stroke="currentColor" strokeWidth=".8" />
    </svg>
  );
}

export function MinangFrame({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-3 border border-[color:var(--inv-line)] sm:inset-5 ${className}`}>
      <span className="absolute -left-px -top-px h-8 w-8 border-l-2 border-t-2 border-[color:var(--inv-accent)]" />
      <span className="absolute -right-px -top-px h-8 w-8 border-r-2 border-t-2 border-[color:var(--inv-accent)]" />
      <span className="absolute -bottom-px -left-px h-8 w-8 border-b-2 border-l-2 border-[color:var(--inv-accent)]" />
      <span className="absolute -bottom-px -right-px h-8 w-8 border-b-2 border-r-2 border-[color:var(--inv-accent)]" />
    </div>
  );
}
