import type { CSSProperties } from "react";

// Aset budaya Nusantara yang seluruhnya digambar dengan SVG/CSS.
// Motif dibuat sebagai abstraksi dekoratif dari bentuk arsitektur dan tenun yang
// mudah dikenali, bukan klaim replika ukiran atau pakem tertentu. Semua memakai
// currentColor dan viewBox agar tetap tajam di layar apa pun.

export type Culture = "minang" | "jawa" | "sunda" | "betawi" | "bali" | "bugis";

type ArtProps = { className?: string; style?: CSSProperties; "aria-hidden"?: boolean | "true" | "false" };

const base = {
  "aria-hidden": true as const,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.1,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

// ---------------- Minangkabau ----------------

// Siluet gonjong Rumah Gadang: tiga atap runcing dengan lengkung landai.
export function MinangGonjong({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 360 150" className={className} style={style} {...base}>
      <g className="culture-draw">
        <path pathLength="1" d="M4 140C48 132 72 104 88 58c5-15 11-30 20-42 8 14 12 30 12 46 18-14 38-20 60-18 22-2 42 4 60 18 0-16 4-32 12-46 9 12 15 27 20 42 16 46 40 74 84 82" />
        <path pathLength="1" d="M60 140c24-10 38-32 48-58 12-30 42-44 72-44s60 14 72 44c10 26 24 48 48 58" strokeOpacity=".7" />
        <path pathLength="1" d="M108 140c10-12 18-28 24-44 8-18 24-28 48-28s40 10 48 28c6 16 14 32 24 44" strokeOpacity=".55" />
      </g>
      <path d="M180 62v78M156 140h48" strokeOpacity=".45" />
      <path d="M180 8v16M168 16h24" strokeOpacity=".8" />
      {[52, 128, 232, 308].map((x) => <path key={x} d={`M${x} 140v-16`} strokeOpacity=".5" />)}
    </svg>
  );
}

// Bingkai geometris netral; bukan reproduksi motif pucuak rabuang.
export function MinangCorner({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 260 260" className={className} style={style} {...base}>
      <path d="M6 6v118M6 6h118" strokeWidth="2" />
      <path d="M18 18v92M18 18h92" strokeOpacity=".55" />
      {[28, 48, 68, 88].map((n) => (
        <g key={n}>
          <path d={`M${n} 30l10 10-10 10-10-10z`} />
          <path d={`M30 ${n}l10 10-10 10-10-10z`} />
        </g>
      ))}
      <path d="M30 30l30 30M30 30l-4 20M30 30l20-4" strokeOpacity=".6" />
      <circle cx="30" cy="30" r="4.5" fill="currentColor" stroke="none" />
      <path d="M6 150l10 12-10 12M150 6l12 10-12 10" />
    </svg>
  );
}

export function MinangBand({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 320 30" preserveAspectRatio="xMidYMid slice" className={className} style={style} {...base}>
      <path d="M0 2h320M0 28h320" strokeOpacity=".8" />
      {Array.from({ length: 16 }, (_, i) => {
        const x = 10 + i * 20;
        return <g key={i}><path d={`M${x} 6l8 9-8 9-8-9z`} /><path d={`M${x} 11l4 4-4 4-4-4z`} fill="currentColor" stroke="none" /></g>;
      })}
    </svg>
  );
}

export function MinangEmblem({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} {...base}>
      <circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="49" strokeOpacity=".45" />
      <path d="M24 82c10-4 16-14 20-28 2-8 5-15 9-21 4 6 7 13 9 21 4 14 10 24 20 28" />
      <path d="M38 82c6-4 10-12 12-22 3-10 7-15 10-15s7 5 10 15c2 10 6 18 12 22" strokeOpacity=".6" />
      <path d="M60 34v48M48 82h24" strokeOpacity=".5" />
      <path d="M18 26l5 6-5 6M102 26l-5 6 5 6" strokeOpacity=".65" />
    </svg>
  );
}

// ---------------- Jawa ----------------

// Pintu gebyok: dua daun pintu berukir dengan kusen dan lengkung gunungan.
export function JawaGebyok({ className = "", style, open = false }: ArtProps & { open?: boolean }) {
  const door = (side: "left" | "right") => {
    const x = side === "left" ? 0 : 192;
    return (
      <g className={`jawa-door jawa-door-${side}`} style={{ transformOrigin: side === "left" ? "200px 300px" : "200px 300px", transform: open ? `translateX(${side === "left" ? "-102%" : "102%"})` : undefined, transition: "transform 1.15s cubic-bezier(.65,.02,.2,1)" }}>
        <rect x={x + 8} y="20" width="192" height="560" fill="var(--inv-deep)" stroke="currentColor" />
        <rect x={x + 20} y="34" width="168" height="532" strokeOpacity=".65" />
        <path d={`M${x + 20} 34h168v44c-26 22-50 34-84 34s-58-12-84-34z`} strokeOpacity=".8" />
        <path d={`M${x + 44} 100h120v430H${x + 44}z`} strokeOpacity=".35" />
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i} strokeOpacity=".55">
            <path d={`M${x + 60} ${130 + i * 58}h88`} />
            <path d={`M${x + 104} ${130 + i * 58}l18 18-18 18-18-18z`} />
          </g>
        ))}
        <path d={`M${x + 62} 480c14-24 42-28 62-12 20-16 48-12 62 12v50H${x + 62}z`} strokeOpacity=".7" />
        <circle cx={side === "left" ? x + 182 : x + 18} cy="310" r="5" fill="currentColor" stroke="none" />
        <path d={`M${side === "left" ? x + 200 : x + 8} 20v560`} strokeOpacity=".9" />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" className={className} style={style} {...base}>
      <path d="M0 4h400v592H0z" strokeOpacity=".8" />
      {door("left")}{door("right")}
      <g className="culture-draw">
        <path pathLength="1" d="M0 20h400M200 20v-8" strokeOpacity=".7" />
      </g>
    </svg>
  );
}

export function JogloRoof({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 360 120" className={className} style={style} {...base}>
      <g className="culture-draw">
        <path pathLength="1" d="M12 110c52-6 84-30 116-72 18-24 34-34 52-34s34 10 52 34c32 42 64 66 116 72" />
        <path pathLength="1" d="M60 110c40-8 64-30 88-64 12-18 22-26 32-26s20 8 32 26c24 34 48 56 88 64" strokeOpacity=".65" />
      </g>
      <path d="M180 4v16M166 14h28M0 110h360" strokeOpacity=".5" />
    </svg>
  );
}

// Kawung: empat bulatan tersusun diagonal, ditafsirkan sebagai bingkai.
export function JawaCorner({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 260 260" className={className} style={style} {...base}>
      <path d="M6 6h140M6 6v140" strokeWidth="1.8" />
      <path d="M18 18h112M18 18v112" strokeOpacity=".55" />
      {[0, 1].map((row) => [0, 1].map((col) => (
        <g key={`${row}-${col}`} transform={`translate(${34 + col * 44} ${34 + row * 44})`}>
          <ellipse rx="19" ry="12" transform="rotate(45)" />
          <ellipse rx="19" ry="12" transform="rotate(-45)" strokeOpacity=".6" />
          <circle r="2.4" fill="currentColor" stroke="none" />
        </g>
      )))}
      <path d="M6 168c0 48 24 72 72 72M168 6c48 0 72 24 72 72" strokeOpacity=".7" />
      <path d="M80 12l10 10-10 10-10-10zM12 80l10 10-10 10-10-10z" fill="currentColor" stroke="none" />
    </svg>
  );
}

// Pita gelombang dekoratif netral, bukan reproduksi batik parang.
export function ParangBand({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 320 30" preserveAspectRatio="xMidYMid slice" className={className} style={style} {...base}>
      <path d="M0 1h320M0 29h320" strokeOpacity=".8" />
      {Array.from({ length: 11 }, (_, i) => {
        const x = -10 + i * 32;
        return <path key={i} d={`M${x} 24c10 0 14-8 22-8s12 8 22 8M${x + 8} 12c8 0 12-6 18-6s10 6 18 6`} strokeOpacity={i % 2 ? 0.55 : 0.9} />;
      })}
    </svg>
  );
}

export function JawaEmblem({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} {...base}>
      <circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="49" strokeOpacity=".45" />
      <path d="M36 50c0-16 10-26 24-26s24 10 24 26v34H36z" />
      <path d="M42 56h36M42 66h36M42 76h36" strokeOpacity=".6" />
      <path d="M60 24v-8M48 20c8 4 16 4 24 0" strokeOpacity=".7" />
      <path d="M28 46h-8M100 46h-8M28 74h-8M100 74h-8" strokeOpacity=".5" />
    </svg>
  );
}

// ---------------- Sunda ----------------

function sundaPetal(len: number, wid: number) {
  return `M0 0C${-wid} ${-len * 0.3} ${-wid * 1.1} ${-len * 0.8} 0 ${-len}C${wid * 1.1} ${-len * 0.8} ${wid} ${-len * 0.3} 0 0Z`;
}

function SundaBloom({ x, y, size, rot = 0 }: { x: number; y: number; size: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} className="sunda-bloom">
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={sundaPetal(size, size * 0.34)} transform={`rotate(${i * 60})`} />
      ))}
      <circle r={size * 0.08} />
      {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={Number((Math.cos((i * 60 * Math.PI) / 180) * size * 0.17).toFixed(4))} cy={Number((Math.sin((i * 60 * Math.PI) / 180) * size * 0.17).toFixed(4))} r="0.9" />)}
    </g>
  );
}

export function SundaFloral({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 320 320" className={className} style={style} {...base}>
      <g className="culture-draw">
        <path pathLength="1" d="M8 312C38 250 74 216 120 196c36-16 58-44 70-88" />
        <path pathLength="1" d="M28 300c30-48 62-74 104-90" strokeOpacity=".55" />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${62 + i * 46} ${254 - i * 30}) rotate(${-36 + i * 18})`}>
          <path d={sundaPetal(24 - i * 3, 8)} />
          <path d={`M0 0L0 ${-20 + i * 3}`} strokeOpacity=".45" />
        </g>
      ))}
      <SundaBloom x={192} y={96} size={42} rot={-12} />
      <SundaBloom x={104} y={58} size={22} rot={18} />
      <SundaBloom x={250} y={158} size={18} rot={-24} />
      <circle cx="20" cy="20" r="4" fill="currentColor" stroke="none" />
    </svg>
  );
}

// Siger: mahkota pengantin Sunda, digambar sebagai kipas bertingkat yang simetris.
export function SigerCrown({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 240 140" className={className} style={style} {...base}>
      <g className="culture-draw">
        <path pathLength="1" d="M120 122c-34 0-58-18-58-44 0-14 8-26 20-34 8-6 10-14 8-24 12 6 22 4 30-6 8 10 18 12 30 6-2 10 0 18 8 24 12 8 20 20 20 34 0 26-24 44-58 44z" />
      </g>
      <path d="M120 20v18M96 30l6 18M144 30l-6 18M76 52l12 14M164 52l-12 14" strokeOpacity=".7" />
      <path d="M96 92c14 10 34 10 48 0" strokeOpacity=".55" />
      {[84, 96, 108, 120, 132, 144, 156].map((x, i) => <circle key={x} cx={x} cy={104 + (i % 2 ? 4 : 0)} r="1.6" fill="currentColor" stroke="none" />)}
      <path d="M120 122v10M96 132h48" strokeOpacity=".5" />
    </svg>
  );
}

export function SundaCorner({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 260 260" className={className} style={style} {...base}>
      <g className="culture-draw">
        <path pathLength="1" d="M6 120C6 54 54 6 120 6" />
        <path pathLength="1" d="M20 128C20 68 68 20 128 20" strokeOpacity=".55" />
      </g>
      <SundaBloom x={58} y={58} size={30} />
      <SundaBloom x={118} y={30} size={14} />
      <SundaBloom x={30} y={118} size={14} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${44 + i * 20} ${150 - i * 20}c14-4 22-12 26-26`} strokeOpacity=".55" />)}
      <path d="M6 170c14 0 24 10 24 24M170 6c0 14 10 24 24 24" strokeOpacity=".6" />
    </svg>
  );
}

export function SundaEmblem({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} {...base}>
      <circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="49" strokeOpacity=".45" />
      <path d="M60 104c-18 0-30-10-30-24 0-8 4-14 10-18 4-3 5-8 4-13 6 3 12 2 16-3 4 5 10 6 16 3-1 5 0 10 4 13 6 4 10 10 10 18 0 14-12 24-30 24z" />
      <path d="M60 38v22M48 48l5 12M72 48l-5 12" strokeOpacity=".6" />
      <circle cx="60" cy="82" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

// ---------------- Betawi ----------------

// Gigi balang: papan bergerigi di bawah atap rumah Betawi.
export function BetawiGigiBalang({ className = "", style, flip = false }: ArtProps & { flip?: boolean }) {
  return (
    <svg viewBox="0 0 360 46" preserveAspectRatio="xMidYMid slice" className={className} style={{ ...style, transform: flip ? "scaleY(-1)" : undefined }} {...base}>
      <path d="M0 4h360M0 44h360" strokeOpacity=".8" />
      {Array.from({ length: 13 }, (_, i) => {
        const x = i * 29;
        return <path key={i} d={`M${x} 4h27l-4 16-9 10-10-10z`} fill="currentColor" fillOpacity=".08" />;
      })}
      <path d="M0 20h360" strokeOpacity=".5" />
    </svg>
  );
}

export function RumahKebaya({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 360 150" className={className} style={style} {...base}>
      <g className="culture-draw">
        <path pathLength="1" d="M18 70h324M46 70 118 18h124l72 52M82 70v72M278 70v72M82 142h196" />
        <path pathLength="1" d="M132 70V40h96v30M154 40V26h52v14" strokeOpacity=".65" />
      </g>
      <path d="M112 142v-38h136v38M150 142v-24h60v24" strokeOpacity=".6" />
      <path d="M18 70h28M314 70h28" strokeOpacity=".5" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${50 + i * 32} 58v8`} strokeOpacity=".5" />)}
    </svg>
  );
}

export function BetawiCorner({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 260 260" className={className} style={style} {...base}>
      <path d="M6 6h150M6 6v150" strokeWidth="2" />
      <path d="M18 18h126M18 18v126" strokeOpacity=".55" />
      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} d={`M${24 + i * 26} 24h26v10h-16v10h-10z`} fill="currentColor" fillOpacity=".1" strokeOpacity=".7" />
      ))}
      <path d="M24 90h10v10h-10zM44 110h10v10h-10zM64 130h10v10h-10zM84 150h10v10h-10z" fill="currentColor" stroke="none" opacity=".55" />
      <path d="M6 178h10v10H6zM178 6v10h-10V6z" fill="currentColor" stroke="none" />
      <path d="M154 6l10 10-10 10-10-10z" strokeOpacity=".7" />
    </svg>
  );
}

export function BetawiEmblem({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} {...base}>
      <circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="49" strokeOpacity=".45" />
      <path d="M24 50h72L82 34H38z" fill="currentColor" fillOpacity=".08" />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${30 + i * 12} 50l4-14h6l4 14z`} strokeOpacity=".7" />)}
      <path d="M34 50v34h52V50M50 84V68h20v16" />
      <path d="M44 58h8M68 58h8" strokeOpacity=".6" />
    </svg>
  );
}

// ---------------- Bali ----------------

// Candi bentar: gapura terbelah dua dengan puncak bertingkat.
export function BaliGate({ className = "", style, open = false }: ArtProps & { open?: boolean }) {
  const half = (side: "left" | "right") => {
    const flip = side === "right";
    const x = flip ? 440 : 0;
    const dir = flip ? -1 : 1;
    return (
      <g className={`bali-gate bali-gate-${side}`} style={{ transformOrigin: flip ? "290px 500px" : "70px 500px", transform: open ? `translateX(${flip ? "22%" : "-22%"})` : undefined, transition: "transform 1.3s cubic-bezier(.6,.02,.2,1)" }}>
        <path d={`M${x} 500V190l${dir * 18} -22v-34l${dir * 16} -20V74l${dir * 22} -38v-36h${flip ? -84 : 84}v36l${dir * 22} 38v40l${dir * 16} 20v34l${dir * 18} 22v310z`} fill="var(--inv-deep)" fillOpacity=".55" />
        <path d={`M${x + (flip ? -16 : 16)} 500V198M${x + (flip ? -40 : 40)} 500V82M${x + (flip ? -64 : 64)} 500V46`} strokeOpacity=".55" />
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${x + (flip ? -12 : 12)} ${210 + i * 52}h${flip ? -48 : 48}`} strokeOpacity=".35" />)}
        <path d={`M${x + (flip ? -20 : 20)} 420c${dir * 20}-26 ${dir * 34}-26 ${dir * 44} 0`} strokeOpacity=".6" />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 440 520" preserveAspectRatio="none" className={className} style={style} {...base}>
      {half("left")}{half("right")}
    </svg>
  );
}

export function BalineseCarving({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 260 120" className={className} style={style} {...base}>
      <g className="culture-draw">
        <path pathLength="1" d="M6 60h58c12 0 18-10 26-10 6 0 10 4 14 10 4-6 8-10 14-10 8 0 14 10 26 10h58" />
        <path pathLength="1" d="M76 60c8-18 20-26 38-24 10 1 16 8 16 16 0 10-10 16-20 12-8-3-8-14 2-14" strokeOpacity=".7" />
        <path pathLength="1" d="M184 60c-8-18-20-26-38-24-10 1-16 8-16 16 0 10 10 16 20 12 8-3 8-14-2-14" strokeOpacity=".7" />
      </g>
      <path d="M130 46l6 8-6 8-6-8z" fill="currentColor" stroke="none" />
      <path d="M6 90h40M214 90h40" strokeOpacity=".5" />
    </svg>
  );
}

export function Frangipani({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} {...base}>
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={sundaPetal(34, 12)} transform={`translate(50 54) rotate(${i * 72})`} />)}
      <circle cx="50" cy="54" r="5" />
      <circle cx="50" cy="54" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function BaliCorner({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 260 260" className={className} style={style} {...base}>
      <path d="M6 6h130M6 6v130" strokeWidth="1.8" />
      <path d="M18 18h106M18 18v106" strokeOpacity=".5" />
      <path d="M34 96c0-26 18-44 44-44M96 34c0 26-18 44-44 44" strokeOpacity=".65" />
      <g transform="translate(34 34)">
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={sundaPetal(13, 4.5)} transform={`rotate(${i * 72})`} />)}
        <circle r="1.6" fill="currentColor" stroke="none" />
      </g>
      {[0, 1, 2].map((i) => <path key={i} d={`M${30 + i * 18} ${112 - i * 18}c14-6 22-14 26-28`} strokeOpacity=".55" />)}
      <path d="M6 150l8 10-8 10M150 6l10 8-10 8" />
      <circle cx="34" cy="34" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function BaliEmblem({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} {...base}>
      <circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="49" strokeOpacity=".45" />
      <path d="M30 96V62l8-8V44l7-7V26h15v12l7 7v10l8 8v34zM90 96V62l-8-8V44l-7-7V26H60v12l-7 7v10l-8 8v34z" />
      <path d="M60 26v70M30 96h60" strokeOpacity=".5" />
      <g transform="translate(60 82)">
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={sundaPetal(11, 4)} transform={`rotate(${i * 72})`} strokeOpacity=".75" />)}
        <circle r="1.4" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

// ---------------- Bugis-Makassar ----------------

// Sulapa eppa: susunan empat sisi yang menjadi dasar geometri Bugis.
export function BugisSulapaEppa({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 300 300" className={className} style={style} {...base}>
      <g className="culture-draw">
        <path pathLength="1" d="M150 14l136 136-136 136L14 150z" />
        <path pathLength="1" d="M150 48l102 102-102 102-102-102z" strokeOpacity=".72" />
        <path pathLength="1" d="M150 82l68 68-68 68-68-68z" strokeOpacity=".55" />
        <path pathLength="1" d="M150 116l34 34-34 34-34-34z" strokeOpacity=".8" />
      </g>
      <path d="M150 14v272M14 150h272" strokeOpacity=".18" />
      <path d="M150 116l34 34-34 34-34-34z" fill="currentColor" fillOpacity=".1" />
      {[0, 90, 180, 270].map((a) => <path key={a} d="M150 14l7 9-7 9-7-9z" transform={`rotate(${a} 150 150)`} fill="currentColor" stroke="none" />)}
    </svg>
  );
}

export function RumahPanggung({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 360 160" className={className} style={style} {...base}>
      <g className="culture-draw">
        <path pathLength="1" d="M20 52h320M54 52 120 14h120l66 38M54 52v44M306 52v44M66 96h228" />
        <path pathLength="1" d="M66 96v34M110 96v34M150 96v34M210 96v34M250 96v34M294 96v34" strokeOpacity=".55" />
      </g>
      <path d="M100 96V66h160v30M132 66V48h96v18" strokeOpacity=".6" />
      <path d="M20 96h40M300 96h40M54 130h252" strokeOpacity=".5" />
    </svg>
  );
}

export function BugisBand({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 320 30" preserveAspectRatio="xMidYMid slice" className={className} style={style} {...base}>
      <path d="M0 1h320M0 29h320" strokeOpacity=".8" />
      {Array.from({ length: 10 }, (_, i) => {
        const x = 16 + i * 32;
        return <g key={i}><path d={`M${x} 6l10 9-10 9-10-9z`} /><path d={`M${x} 11l5 4-5 4-5-4z`} fill="currentColor" stroke="none" /></g>;
      })}
      <path d="M0 15h320" strokeOpacity=".3" />
    </svg>
  );
}

export function BugisCorner({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 260 260" className={className} style={style} {...base}>
      {[0, 1, 2].map((i) => <path key={i} d={`M${8 + i * 14} ${148 - i * 14}L${148 - i * 14} ${8 + i * 14}L${208 - i * 14} ${68 - i * 14}L${68 - i * 14} ${208 - i * 14}z`} strokeOpacity={0.8 - i * 0.2} />)}
      <path d="M52 52l12 12-12 12-12-12zM104 18l8 8-8 8-8-8zM18 104l8 8-8 8-8-8z" fill="currentColor" stroke="none" />
      <path d="M6 170v-30M170 6h-30" strokeOpacity=".6" />
    </svg>
  );
}

export function BugisEmblem({ className = "", style }: ArtProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} {...base}>
      <circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="49" strokeOpacity=".45" />
      {[0, 1, 2].map((i) => <path key={i} d={`M60 ${12 + i * 10}L${108 - i * 10} 60L60 ${108 - i * 10}L${12 + i * 10} 60z`} strokeOpacity={0.85 - i * 0.22} />)}
      <path d="M60 40l20 20-20 20-20-20z" fill="currentColor" fillOpacity=".12" />
      <circle cx="60" cy="60" r="2.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

// ---------------- registry kecil ----------------

export function culturalCorner(culture: Culture, props: ArtProps) {
  switch (culture) {
    case "minang": return <MinangCorner {...props} />;
    case "jawa": return <JawaCorner {...props} />;
    case "sunda": return <SundaCorner {...props} />;
    case "betawi": return <BetawiCorner {...props} />;
    case "bali": return <BaliCorner {...props} />;
    case "bugis": return <BugisCorner {...props} />;
  }
}

export function culturalBand(culture: Culture, props: ArtProps) {
  switch (culture) {
    case "minang": return <MinangBand {...props} />;
    case "jawa": return <ParangBand {...props} />;
    case "sunda": return null;
    case "betawi": return <BetawiGigiBalang {...props} />;
    case "bali": return <BalineseCarving {...props} />;
    case "bugis": return <BugisBand {...props} />;
  }
}

export function CulturalEmblem({ culture, className = "", style }: ArtProps & { culture: Culture }) {
  switch (culture) {
    case "minang": return <MinangEmblem className={className} style={style} />;
    case "jawa": return <JawaEmblem className={className} style={style} />;
    case "sunda": return <SundaEmblem className={className} style={style} />;
    case "betawi": return <BetawiEmblem className={className} style={style} />;
    case "bali": return <BaliEmblem className={className} style={style} />;
    case "bugis": return <BugisEmblem className={className} style={style} />;
  }
}

// Pola latar berupa data URI agar tidak ada permintaan gambar tambahan.
export function culturalPattern(culture: Culture, color: string): string {
  const stroke = color.replace(/"/g, "'");
  const tile: Record<Culture, { size: number; body: string }> = {
    minang: { size: 64, body: `<path d='M32 6l26 26-26 26L6 32z'/><path d='M32 19l13 13-13 13-13-13z'/><path d='M0 0l6 6M64 0l-6 6M0 64l6-6M64 64l-6-6' stroke-opacity='.6'/>` },
    jawa: { size: 72, body: `<path d='M0 36c12 0 18-12 24-12s12 12 24 12 18-12 24-12'/><path d='M18 0c0 10 6 14 12 18M54 72c0-10-6-14-12-18' stroke-opacity='.55'/><circle cx='36' cy='36' r='2' fill='${stroke}' stroke='none'/>` },
    sunda: { size: 96, body: `<path d='M48 78V42c0-16 10-26 24-30-4 16-12 24-24 30'/><path d='M48 58c-14-2-20-10-20-20 10 2 16 8 20 20z'/><circle cx='48' cy='26' r='2' fill='${stroke}' stroke='none'/>` },
    betawi: { size: 60, body: `<path d='M0 20h60M0 40h60' stroke-opacity='.45'/><path d='M0 20l10-10 10 10 10-10 10 10 10-10 10 10'/><path d='M30 40l5 5-5 5-5-5z'/>` },
    bali: { size: 84, body: `<path d='M42 10c12 8 12 20 0 28-12-8-12-20 0-28z'/><path d='M42 54c12 8 12 20 0 28-12-8-12-20 0-28z'/><path d='M10 42c8-12 20-12 28 0-8 12-20 12-28 0zM54 42c8-12 20-12 28 0-8 12-20 12-28 0z' stroke-opacity='.6'/>` },
    bugis: { size: 64, body: `<path d='M32 4l28 28-28 28L4 32z'/><path d='M32 20l12 12-12 12-12-12z' stroke-opacity='.65'/><path d='M0 32h64M32 0v64' stroke-opacity='.25'/>` },
  };
  const t = tile[culture];
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${t.size}' height='${t.size}' viewBox='0 0 ${t.size} ${t.size}' fill='none' stroke='${stroke}' stroke-width='1'>${t.body}</svg>`)}")`;
}

export const CULTURES: Culture[] = ["minang", "jawa", "sunda", "betawi", "bali", "bugis"];
export const isCulture = (value: unknown): value is Culture => typeof value === "string" && CULTURES.includes(value as Culture);
