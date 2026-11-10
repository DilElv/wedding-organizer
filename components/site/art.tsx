import type { CSSProperties } from "react";

// Ornamen vektor Javiera. Semua warna lewat token, jadi ikut berubah bila palet diganti.

export function Sprig({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const leaves = Array.from({ length: 9 }, (_, i) => i);
  return (
    <svg viewBox="0 0 120 320" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" className={className} style={style} aria-hidden>
      <path d="M60 318C58 250 66 170 56 90 52 55 58 28 60 6" />
      {leaves.map((i) => {
        const y = 40 + i * 30;
        const dir = i % 2 === 0 ? -1 : 1;
        const len = 34 - i * 1.6;
        return (
          <g key={i}>
            <path d={`M${60 + dir * 0} ${y}C${60 + dir * len * 0.6} ${y - 16} ${60 + dir * len} ${y - 14} ${60 + dir * len} ${y - 4}C${60 + dir * len * 0.6} ${y + 6} ${60 + dir * 8} ${y + 2} 60 ${y}Z`} />
            <path d={`M60 ${y}L${60 + dir * len * 0.85} ${y - 7}`} strokeOpacity=".5" />
          </g>
        );
      })}
    </svg>
  );
}

export function Rings({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden>
      <circle cx="46" cy="42" r="26" />
      <circle cx="74" cy="42" r="26" />
      <path d="M60 14l4 6-4 6-4-6z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 16" fill="none" stroke="currentColor" strokeWidth="1" className={className} aria-hidden>
      <path d="M0 8h96M144 8h96" />
      <path d="M120 1l7 7-7 7-7-7z" />
      <circle cx="104" cy="8" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="136" cy="8" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ArchOutline({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 400 520" fill="none" stroke="currentColor" strokeWidth="1.2" className={className} style={style} preserveAspectRatio="none" aria-hidden>
      <path d="M8 512V200C8 94 94 8 200 8s192 86 192 192v312z" />
      <path d="M24 512V200C24 102 102 24 200 24s176 78 176 176v312" strokeOpacity=".45" />
    </svg>
  );
}

// Bingkai foto: memakai foto dari CMS bila ada. Bila belum ada, tampil bidang gradien lembut agar tata letak tetap utuh.
export function Photo({
  src, alt, className = "", imgClassName = "", shape = "rect", priority = false, sizes = "(min-width: 1024px) 50vw, 100vw", position, clip = false, parallax = false,
}: {
  src?: string | null; alt: string; className?: string; imgClassName?: string; shape?: "rect" | "arch"; priority?: boolean; sizes?: string; position?: string;
  clip?: boolean; parallax?: boolean; // clip: terbuka dari bawah saat terlihat. parallax: gambar bergeser pelan di dalam bingkai.
}) {
  const radius = shape === "arch" ? "rounded-t-[999px]" : "";
  return (
    <div data-clip={clip || undefined} className={`relative isolate overflow-hidden bg-pearl-2 ${radius} ${className}`}>
      {src ? (
        <img data-parallax={parallax || undefined} src={src} alt={alt} sizes={sizes} loading={priority ? "eager" : "lazy"} decoding="async" className={`h-full w-full object-cover ${imgClassName}`} style={position ? { objectPosition: position } : undefined} />
      ) : (
        <div className="absolute inset-0 bg-[linear-gradient(150deg,var(--j-blush),var(--j-pearl-2)_55%,rgb(var(--j-gold-soft-rgb)/.6))]" role="img" aria-label={alt} />
      )}
    </div>
  );
}

export function Monogram({ letter, className = "" }: { letter: string; className?: string }) {
  return (
    <span className={`grid place-items-center rounded-full border border-gold text-gold font-sdisplay ${className}`} aria-hidden>
      {letter}
    </span>
  );
}
