import type { CSSProperties } from "react";

// Empat paket ilustrasi premium. Tiap paket punya bahasa visual sendiri, bukan sekadar warna lain:
//   celestial : bulan sabit, fase bulan, bintang berkilau, orbit bertitik
//   bloom     : peony dan mawar bertumpuk (isian transparan seperti cat air), daun eucalyptus bulat
//   javanese  : gunungan wayang, motif kawung dan parang, bunga melati, tumpal
//   artdeco   : bingkai bertingkat, kipas sisik, pilar chevron, berlian geometris
// Semua memakai currentColor, jadi warna mengikuti palet yang dipilih di editor.

export type PremiumPack = "celestial" | "bloom" | "javanese" | "artdeco";
export const PREMIUM_PACKS: PremiumPack[] = ["celestial", "bloom", "javanese", "artdeco"];
export const isPremium = (pack: string): pack is PremiumPack => (PREMIUM_PACKS as string[]).includes(pack);

const r = (n: number) => Math.round(n * 10) / 10;
const rad = (deg: number) => (deg * Math.PI) / 180;
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.1, strokeLinecap: "round", strokeLinejoin: "round" } as const;
type Svg = { className?: string; style?: CSSProperties };

// ---------- bahan dasar ----------

/** Bintang empat sudut (kilau). */
const sparkle = (x: number, y: number, s: number) =>
  `M${r(x)} ${r(y - s)}Q${r(x + s * 0.18)} ${r(y - s * 0.18)} ${r(x + s)} ${r(y)}Q${r(x + s * 0.18)} ${r(y + s * 0.18)} ${r(x)} ${r(y + s)}Q${r(x - s * 0.18)} ${r(y + s * 0.18)} ${r(x - s)} ${r(y)}Q${r(x - s * 0.18)} ${r(y - s * 0.18)} ${r(x)} ${r(y - s)}Z`;

/** Bulan sabit menghadap kanan. */
const crescent = (cx: number, cy: number, R: number) => `M${r(cx)} ${r(cy - R)}A${R} ${R} 0 1 0 ${r(cx)} ${r(cy + R)}A${r(R * 0.78)} ${R} 0 1 1 ${r(cx)} ${r(cy - R)}Z`;

/** Peony: kelopak bulat berlapis dengan isian transparan, inti bertitik. */
function Peony({ x, y, s, rot = 0, open = 1 }: { x: number; y: number; s: number; rot?: number; open?: number }) {
  const rings = [{ n: 7, k: 1, a: 0, o: 0.1 }, { n: 7, k: 0.8, a: 26, o: 0.16 }, { n: 6, k: 0.6, a: 8, o: 0.22 }, { n: 5, k: 0.4, a: 30, o: 0.3 }];
  return (
    <g transform={`translate(${r(x)} ${r(y)}) rotate(${rot})`}>
      {rings.map((ring, ri) => Array.from({ length: ring.n }, (_, i) => (
        <ellipse key={`${ri}-${i}`} cx="0" cy={r(-s * ring.k * 0.48 * open)} rx={r(s * ring.k * 0.34)} ry={r(s * ring.k * 0.5)}
          transform={`rotate(${r((i * 360) / ring.n + ring.a)})`} fill="currentColor" fillOpacity={ring.o} />
      )))}
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={r(Math.cos(rad(i * 40)) * s * 0.11)} cy={r(Math.sin(rad(i * 40)) * s * 0.11)} r={r(Math.max(0.8, s * 0.025))} fill="currentColor" stroke="none" />)}
    </g>
  );
}

/** Kuncup mawar: spiral kelopak. */
function Rosebud({ x, y, s, rot = 0 }: { x: number; y: number; s: number; rot?: number }) {
  return (
    <g transform={`translate(${r(x)} ${r(y)}) rotate(${rot})`}>
      <path d={`M0 ${r(s * 0.1)}C${r(-s * 0.55)} ${r(s * 0.05)} ${r(-s * 0.5)} ${r(-s * 0.7)} 0 ${r(-s * 0.75)}C${r(s * 0.5)} ${r(-s * 0.7)} ${r(s * 0.55)} ${r(s * 0.05)} 0 ${r(s * 0.1)}Z`} fill="currentColor" fillOpacity=".14" />
      <path d={`M${r(-s * 0.18)} ${r(-s * 0.3)}c${r(s * 0.1)} ${r(-s * 0.22)} ${r(s * 0.36)} ${r(-s * 0.18)} ${r(s * 0.32)} ${r(s * 0.04)}c${r(-s * 0.04)} ${r(s * 0.14)} ${r(-s * 0.26)} ${r(s * 0.16)} ${r(-s * 0.3)} ${r(s * 0.02)}`} />
      <path d={`M0 ${r(s * 0.1)}L0 ${r(s * 0.5)}`} />
    </g>
  );
}

/** Ranting eucalyptus: daun bulat di kiri-kanan batang lurus-melengkung. */
function Eucalyptus({ x1, y1, x2, y2, n = 7, s = 9 }: { x1: number; y1: number; x2: number; y2: number; n?: number; s?: number }) {
  const mx = (x1 + x2) / 2 + (y2 - y1) * 0.12;
  const my = (y1 + y2) / 2 - (x2 - x1) * 0.12;
  const at = (t: number) => ({ x: (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t ** 2 * x2, y: (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t ** 2 * y2 });
  return (
    <g>
      <path d={`M${x1} ${y1}Q${r(mx)} ${r(my)} ${x2} ${y2}`} />
      {Array.from({ length: n }, (_, i) => {
        const t = 0.12 + (i / Math.max(1, n - 1)) * 0.82;
        const p = at(t);
        const k = s * (1 - t * 0.35);
        const side = i % 2 ? 1 : -1;
        return <circle key={i} cx={r(p.x + side * k * 0.9)} cy={r(p.y - k * 0.3)} r={r(k * 0.75)} fill="currentColor" fillOpacity=".12" />;
      })}
    </g>
  );
}

/** Melati: lima kelopak membulat. */
function Melati({ x, y, s, rot = 0 }: { x: number; y: number; s: number; rot?: number }) {
  return (
    <g transform={`translate(${r(x)} ${r(y)}) rotate(${rot})`}>
      {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cy={r(-s * 0.55)} rx={r(s * 0.28)} ry={r(s * 0.5)} transform={`rotate(${i * 72})`} fill="currentColor" fillOpacity=".16" />)}
      <circle r={r(s * 0.14)} fill="currentColor" stroke="none" />
    </g>
  );
}

/** Kawung: empat elips mengelilingi titik pusat. */
function Kawung({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${r(x)} ${r(y)})`}>
      {[45, 135, 225, 315].map((a) => <ellipse key={a} cy={r(-s * 0.5)} rx={r(s * 0.26)} ry={r(s * 0.46)} transform={`rotate(${a})`} />)}
      <circle r={r(s * 0.08)} fill="currentColor" stroke="none" />
    </g>
  );
}

/** Gunungan wayang: siluet daun/gunung dengan pohon hayat, gapura, dan sulur. */
export function Gunungan({ className = "", style, parallax }: Svg & { parallax?: string }) {
  return (
    <svg viewBox="0 0 200 300" aria-hidden className={className} style={style} data-parallax={parallax} {...base}>
      <path d="M100 6C128 40 164 92 178 150c10 44 4 86-8 118H30C18 236 12 194 22 150 36 92 72 40 100 6Z" fill="currentColor" fillOpacity=".06" strokeWidth="1.6" />
      <path d="M100 22C124 52 154 98 166 150c8 38 4 74-6 104H40c-10-30-14-66-6-104 12-52 42-98 66-128Z" strokeOpacity=".6" />
      <path d="M100 250V70" strokeWidth="1.4" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const y = 92 + i * 26;
        const w = 22 + i * 9;
        return <g key={i}><path d={`M100 ${y + 14}C${100 - w * 0.6} ${y + 6} ${100 - w} ${y - 8} ${100 - w} ${y - 18}`} /><path d={`M100 ${y + 14}C${100 + w * 0.6} ${y + 6} ${100 + w} ${y - 8} ${100 + w} ${y - 18}`} /><circle cx={100 - w} cy={y - 20} r="2.4" fill="currentColor" stroke="none" /><circle cx={100 + w} cy={y - 20} r="2.4" fill="currentColor" stroke="none" /></g>;
      })}
      <path d="M70 268V232c0-16 14-26 30-26s30 10 30 26v36" strokeWidth="1.4" />
      <path d="M80 268V236c0-10 9-18 20-18s20 8 20 18v32" strokeOpacity=".6" />
      <path d="M58 268h84M62 276h76" />
      <path d={sparkle(100, 46, 6)} fill="currentColor" stroke="none" />
    </svg>
  );
}

// ---------- sudut hias (pojok kiri atas) ----------

export function PremiumCorner({ pack, className = "", style }: Svg & { pack: PremiumPack }) {
  const common = { viewBox: "0 0 260 260", "aria-hidden": true as const, className, style, ...base };
  if (pack === "celestial") {
    return (
      <svg {...common}>
        {[118, 168, 214].map((rr, i) => <path key={rr} d={`M${rr} 0A${rr} ${rr} 0 0 1 0 ${rr}`} strokeDasharray={i === 1 ? "1 7" : "2 10"} strokeOpacity={0.7 - i * 0.15} />)}
        <path d={crescent(62, 62, 34)} fill="currentColor" fillOpacity=".22" strokeWidth="1.3" />
        <circle cx="62" cy="62" r="46" strokeOpacity=".25" />
        {[[140, 24, 9], [24, 140, 9], [118, 92, 6], [92, 122, 5], [190, 48, 4], [48, 190, 4], [150, 150, 7]].map(([x, y, s], i) => <path key={i} d={sparkle(x, y, s)} fill="currentColor" stroke="none" />)}
        {[[170, 18], [18, 170], [128, 60], [60, 130], [206, 90], [90, 206]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="currentColor" stroke="none" />)}
        <path d="M150 0V40M176 0V22M40 0V12" strokeOpacity=".55" />
        <path d={sparkle(150, 46, 6)} fill="currentColor" stroke="none" /><path d={sparkle(176, 27, 4)} fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (pack === "bloom") {
    return (
      <svg {...common}>
        <Eucalyptus x1={30} y1={30} x2={236} y2={70} n={9} s={11} />
        <Eucalyptus x1={30} y1={30} x2={70} y2={236} n={9} s={11} />
        <Peony x={52} y={52} s={50} rot={-10} />
        <Peony x={140} y={30} s={26} rot={30} />
        <Peony x={30} y={140} s={26} rot={-40} />
        <Rosebud x={104} y={92} s={22} rot={135} />
        <Rosebud x={190} y={56} s={14} rot={100} />
        <Rosebud x={56} y={190} s={14} rot={170} />
      </svg>
    );
  }
  if (pack === "javanese") {
    return (
      <svg {...common}>
        <path d="M4 4H232M4 4V232" strokeWidth="2" />
        <path d="M14 14H206M14 14V206" strokeOpacity=".55" />
        {Array.from({ length: 8 }, (_, i) => { const x = 26 + i * 24; return <path key={`t${i}`} d={`M${x} 14L${x + 12} 36L${x + 24} 14`} strokeOpacity=".75" />; })}
        {Array.from({ length: 8 }, (_, i) => { const y = 26 + i * 24; return <path key={`l${i}`} d={`M14 ${y}L36 ${y + 12}L14 ${y + 24}`} strokeOpacity=".75" />; })}
        <Kawung x={70} y={70} s={34} />
        <Kawung x={112} y={60} s={18} /><Kawung x={60} y={112} s={18} />
        <Melati x={100} y={100} s={14} rot={12} />
        <Melati x={150} y={54} s={9} /><Melati x={54} y={150} s={9} rot={30} />
        <path d="M48 48l44 44" strokeOpacity=".3" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      {[0, 12, 24].map((o, i) => <path key={o} d={`M${6 + o} ${226 - o}V${6 + o}H${226 - o}`} strokeWidth={i === 0 ? 1.8 : 1} strokeOpacity={1 - i * 0.25} />)}
      <path d="M42 42h40v16H58v24H42z" fill="currentColor" fillOpacity=".12" />
      {[48, 72, 96, 120].map((rr, i) => <path key={rr} d={`M42 ${42 + rr}A${rr} ${rr} 0 0 0 ${42 + rr} 42`} strokeOpacity={0.9 - i * 0.18} />)}
      {Array.from({ length: 7 }, (_, i) => { const a = rad(i * 15); return <path key={i} d={`M42 42L${r(42 + Math.cos(a) * 120)} ${r(42 + Math.sin(a) * 120)}`} strokeOpacity=".35" />; })}
      <path d="M180 6v14l10 10-10 10v14M6 180h14l10 10 10-10h14" strokeWidth="1.3" />
      <path d="M200 6v6M6 200h6" />
      <path d="M128 18l6 6-6 6-6-6zM18 128l6 6-6 6-6-6z" fill="currentColor" stroke="none" />
    </svg>
  );
}

// ---------- hiasan samping (bagian mempelai dan kisah) ----------

export function PremiumSide({ pack, className = "", style, parallax }: Svg & { pack: PremiumPack; parallax?: string }) {
  if (pack === "javanese") return <Gunungan className={className} style={style} parallax={parallax} />;
  const common = { viewBox: "0 0 120 320", "aria-hidden": true as const, className, style, "data-parallax": parallax, ...base };
  if (pack === "celestial") {
    // Bintang dan bulan tergantung pada benang dari atas.
    const items = [[22, 120, "star"], [52, 200, "moon"], [84, 90, "star"], [104, 240, "star"], [38, 280, "dot"]] as const;
    return (
      <svg {...common}>
        {items.map(([x, y, kind], i) => (
          <g key={i}>
            <path d={`M${x} 0V${y - (kind === "moon" ? 16 : 10)}`} strokeOpacity=".45" strokeDasharray={i % 2 ? "2 5" : undefined} />
            {kind === "moon" ? <path d={crescent(x, y, 15)} fill="currentColor" fillOpacity=".25" /> : kind === "star" ? <path d={sparkle(x, y, 10)} fill="currentColor" stroke="none" /> : <circle cx={x} cy={y} r="3" fill="currentColor" stroke="none" />}
          </g>
        ))}
      </svg>
    );
  }
  if (pack === "bloom") {
    return (
      <svg {...common}>
        <path d="M60 318C52 240 70 160 58 70" />
        <Eucalyptus x1={58} y1={250} x2={14} y2={150} n={6} s={9} />
        <Eucalyptus x1={60} y1={200} x2={108} y2={120} n={6} s={9} />
        <Peony x={58} y={64} s={44} rot={8} />
        <Rosebud x={28} y={150} s={16} rot={-30} />
        <Rosebud x={96} y={112} s={14} rot={30} />
      </svg>
    );
  }
  // artdeco: pilar bertingkat dengan chevron
  return (
    <svg {...common}>
      <path d="M40 318V60L60 30 80 60V318" strokeWidth="1.3" />
      <path d="M48 318V66L60 46 72 66V318" strokeOpacity=".5" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M44 ${100 + i * 24}L60 ${88 + i * 24}L76 ${100 + i * 24}`} strokeOpacity=".75" />)}
      <path d="M30 318h60M34 308h52" />
      <path d="M60 4l8 10-8 10-8-10z" fill="currentColor" stroke="none" />
    </svg>
  );
}

// ---------- karya utama di sampul dan penutup ----------

export function PremiumHero({ pack, className = "" }: { pack: PremiumPack; className?: string }) {
  const tone = "text-[color:var(--inv-accent)]";
  if (pack === "celestial") {
    // Busur fase bulan di atas, rasi di sekitarnya.
    return (
      <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
        <svg viewBox="0 0 400 120" className={`absolute inset-x-0 top-6 mx-auto w-[92%] max-w-xl ${tone}`} {...base}>
          <path d="M20 100Q200 -20 380 100" strokeDasharray="1 6" strokeOpacity=".6" />
          {Array.from({ length: 7 }, (_, i) => {
            const t = i / 6;
            const x = 20 + t * 360;
            const y = 100 - Math.sin(t * Math.PI) * 60;
            const phase = Math.abs(3 - i) / 3; // 1 = sabit tipis, 0 = purnama
            return (
              <g key={i}>
                <circle cx={r(x)} cy={r(y)} r="11" strokeOpacity=".7" />
                {i === 3 ? <circle cx={r(x)} cy={r(y)} r="11" fill="currentColor" fillOpacity=".55" stroke="none" />
                  : <path d={`M${r(x)} ${r(y - 11)}A11 11 0 0 ${i < 3 ? 0 : 1} ${r(x)} ${r(y + 11)}A${r(11 * phase)} 11 0 0 ${i < 3 ? 1 : 0} ${r(x)} ${r(y - 11)}Z`} fill="currentColor" fillOpacity=".55" stroke="none" />}
              </g>
            );
          })}
        </svg>
        <span className="inv-twinkle absolute left-[12%] top-[34%] h-2 w-2" /><span className="inv-twinkle absolute right-[14%] top-[28%] h-2.5 w-2.5" style={{ animationDelay: "1.2s" }} />
        <span className="inv-twinkle absolute left-[22%] bottom-[22%] h-1.5 w-1.5" style={{ animationDelay: "2.1s" }} /><span className="inv-twinkle absolute right-[24%] bottom-[30%] h-2 w-2" style={{ animationDelay: ".6s" }} />
      </div>
    );
  }
  if (pack === "bloom") {
    // Gapura bunga: dua rangkaian peony di sudut atas disambung sulur.
    return (
      <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 ${className}`}>
        <svg viewBox="0 0 400 170" className={`mx-auto w-full max-w-2xl ${tone}`} {...base}>
          <path d="M40 60C120 4 280 4 360 60" strokeOpacity=".55" />
          <Eucalyptus x1={70} y1={44} x2={190} y2={14} n={7} s={8} />
          <Eucalyptus x1={330} y1={44} x2={210} y2={14} n={7} s={8} />
          <Peony x={46} y={62} s={44} rot={-12} /><Peony x={92} y={98} s={24} rot={20} /><Rosebud x={18} y={112} s={16} rot={-150} />
          <Peony x={354} y={62} s={44} rot={12} /><Peony x={308} y={98} s={24} rot={-20} /><Rosebud x={382} y={112} s={16} rot={150} />
          <Peony x={200} y={14} s={18} />
        </svg>
      </div>
    );
  }
  if (pack === "javanese") {
    return (
      <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
        <Gunungan className={`inv-gunungan absolute left-1/2 top-1/2 h-[78%] max-h-[44rem] w-auto -translate-x-1/2 -translate-y-1/2 opacity-[0.13] ${tone}`} />
        <ParangBand className={`absolute inset-x-0 top-0 h-6 w-full opacity-50 ${tone}`} />
        <ParangBand className={`absolute inset-x-0 bottom-0 h-6 w-full rotate-180 opacity-50 ${tone}`} />
      </div>
    );
  }
  // artdeco: kipas sinar di atas, bingkai oktagon bertingkat
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      <svg viewBox="0 0 400 200" className={`absolute inset-x-0 top-0 mx-auto w-full max-w-2xl ${tone}`} {...base}>
        {Array.from({ length: 25 }, (_, i) => { const a = rad(180 + i * 7.5); return <path key={i} className="inv-ray" d={`M200 0L${r(200 + Math.cos(a) * -190)} ${r(Math.sin(a) * -190)}`} strokeOpacity={i % 2 ? 0.25 : 0.6} />; })}
        {[40, 70, 100, 130].map((rr) => <path key={rr} d={`M${200 - rr} 0A${rr} ${rr} 0 0 0 ${200 + rr} 0`} strokeOpacity=".7" />)}
      </svg>
      <svg viewBox="0 0 300 420" preserveAspectRatio="none" className={`absolute inset-4 h-[calc(100%-2rem)] w-[calc(100%-2rem)] sm:inset-8 sm:h-[calc(100%-4rem)] sm:w-[calc(100%-4rem)] ${tone}`} {...base} strokeWidth={0.8} vectorEffect="non-scaling-stroke">
        <path d="M30 0H270L300 30V390L270 420H30L0 390V30Z" vectorEffect="non-scaling-stroke" />
        <path d="M38 8H262L292 38V382L262 412H38L8 382V38Z" strokeOpacity=".5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

/** Pita parang: garis miring berulang khas batik parang. */
export function ParangBand({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 24" preserveAspectRatio="xMidYMid slice" aria-hidden className={className} {...base}>
      <defs>
        <pattern id="parang-tile" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M-2 26L26 -2" strokeWidth="2.2" /><path d="M10 26L26 10M-2 14L14 -2" strokeOpacity=".55" />
          <circle cx="6" cy="6" r="1.4" fill="currentColor" stroke="none" />
        </pattern>
      </defs>
      <rect width="240" height="24" fill="url(#parang-tile)" stroke="none" />
      <path d="M0 1H240M0 23H240" />
    </svg>
  );
}

// ---------- pemisah judul ----------

export function PremiumDivider({ pack, className = "" }: { pack: PremiumPack; className?: string }) {
  const common = { viewBox: "0 0 240 28", "aria-hidden": true as const, className, ...base };
  if (pack === "celestial") {
    return (
      <svg {...common}>
        <path d="M0 14H92M148 14H240" strokeOpacity=".55" strokeDasharray="1 5" />
        <path d={crescent(116, 14, 10)} fill="currentColor" fillOpacity=".35" />
        <path d={sparkle(132, 9, 4.5)} fill="currentColor" stroke="none" />
        <path d={sparkle(100, 20, 3)} fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (pack === "bloom") {
    return (
      <svg {...common}>
        <path d="M0 14H88M152 14H240" strokeOpacity=".5" />
        <Eucalyptus x1={86} y1={16} x2={108} y2={12} n={3} s={5} />
        <Eucalyptus x1={154} y1={16} x2={132} y2={12} n={3} s={5} />
        <Peony x={120} y={14} s={14} />
      </svg>
    );
  }
  if (pack === "javanese") {
    return (
      <svg {...common}>
        <path d="M0 14H70M170 14H240" strokeOpacity=".55" />
        {[84, 102, 138, 156].map((x) => <Kawung key={x} x={x} y={14} s={9} />)}
        <Melati x={120} y={14} s={10} />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M0 14H84M156 14H240" strokeOpacity=".6" />
      <path d="M0 18H76M164 18H240" strokeOpacity=".3" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${96 + i * 6} 22A${16 - i * 4} ${16 - i * 4} 0 0 1 ${144 - i * 6} 22`} />)}
      <path d="M120 2l5 6-5 6-5-6z" fill="currentColor" stroke="none" />
      <path d="M88 10l4 4-4 4M152 10l-4 4 4 4" />
    </svg>
  );
}

// ---------- latar berpola (data URI) ----------

export function premiumPattern(pack: PremiumPack, color: string): string {
  const c = color;
  const svg: Record<PremiumPack, string> = {
    celestial: `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120' fill='${c}'><path d='M20 10q1.5 7 8 8-6.5 1-8 8-1.5-7-8-8 6.5-1 8-8z'/><circle cx='70' cy='30' r='1.2'/><circle cx='100' cy='80' r='1.6'/><circle cx='40' cy='90' r='1'/><path d='M90 40q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5z'/><circle cx='12' cy='60' r='.9'/></svg>`,
    bloom: `<svg xmlns='http://www.w3.org/2000/svg' width='110' height='110' viewBox='0 0 110 110' fill='${c}' fill-opacity='.7'><ellipse cx='30' cy='26' rx='5' ry='8' transform='rotate(-30 30 26)'/><ellipse cx='38' cy='22' rx='4' ry='7' transform='rotate(20 38 22)'/><circle cx='80' cy='70' r='3'/><circle cx='86' cy='64' r='2.2'/><circle cx='74' cy='64' r='2.2'/><ellipse cx='60' cy='96' rx='3' ry='6' transform='rotate(50 60 96)'/></svg>`,
    javanese: `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48' fill='none' stroke='${c}' stroke-width='1'><ellipse cx='12' cy='12' rx='6' ry='10' transform='rotate(-45 12 12)'/><ellipse cx='36' cy='12' rx='6' ry='10' transform='rotate(45 36 12)'/><ellipse cx='12' cy='36' rx='6' ry='10' transform='rotate(45 12 36)'/><ellipse cx='36' cy='36' rx='6' ry='10' transform='rotate(-45 36 36)'/><circle cx='24' cy='24' r='2' fill='${c}'/></svg>`,
    artdeco: `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='28' viewBox='0 0 48 28' fill='none' stroke='${c}' stroke-width='1'><path d='M0 28a24 24 0 0 1 48 0M8 28a16 16 0 0 1 32 0M16 28a8 8 0 0 1 16 0'/><path d='M-24 14a24 24 0 0 1 48 0M24 14a24 24 0 0 1 48 0' stroke-opacity='.6'/></svg>`,
  };
  return `url("data:image/svg+xml,${encodeURIComponent(svg[pack])}")`;
}

// ---------- lapisan partikel ----------

export type ParticleKind = "dust" | "petals" | "stars" | "melati" | "shimmer";

export function particleKindFor(pack: string): ParticleKind {
  if (pack === "celestial") return "stars";
  if (pack === "bloom" || pack === "garden" || pack === "sunda" || pack === "bali") return "petals";
  if (pack === "javanese" || pack === "jawa") return "melati";
  if (pack === "artdeco" || pack === "betawi" || pack === "bugis") return "shimmer";
  return "dust";
}
