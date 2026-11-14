import type { CSSProperties } from "react";
import { PremiumCorner, PremiumHero, PremiumSide, isPremium, premiumPattern, type PremiumPack } from "./art-premium";
import { culturalBand, culturalCorner, culturalPattern, CulturalEmblem, type Culture } from "./cultural";

// Pustaka ilustrasi garis untuk undangan. Semua berbasis path yang dihitung, memakai currentColor,
// sehingga warna mengikuti token tema dan tidak ada aset gambar yang perlu diunduh.

export type ArtPack = "songket" | "botanical" | "deco" | "editorial" | "royal" | "garden" | "minang" | "jawa" | "sunda" | "betawi" | "bali" | "bugis" | PremiumPack;
export const ART_PACKS: ArtPack[] = ["songket", "botanical", "deco", "editorial", "royal", "garden", "minang", "jawa", "sunda", "betawi", "bali", "bugis", "celestial", "bloom", "javanese", "artdeco"];

export const CULTURAL_ART: ArtPack[] = ["minang", "jawa", "sunda", "betawi", "bali", "bugis"];
export const isCulturalArt = (pack: ArtPack): pack is "minang" | "jawa" | "sunda" | "betawi" | "bali" | "bugis" => CULTURAL_ART.includes(pack);

const r = (n: number) => Math.round(n * 10) / 10;
const rad = (deg: number) => (deg * Math.PI) / 180;

function leaf(len: number, wid: number) {
  return `M0 0C${r(wid)} ${r(-len * 0.28)} ${r(wid)} ${r(-len * 0.74)} 0 ${r(-len)}C${r(-wid)} ${r(-len * 0.74)} ${r(-wid)} ${r(-len * 0.28)} 0 0Z`;
}
function petal(len: number, wid: number) {
  return `M0 0C${r(-wid)} ${r(-len * 0.32)} ${r(-wid * 1.15)} ${r(-len * 0.86)} 0 ${r(-len)}C${r(wid * 1.15)} ${r(-len * 0.86)} ${r(wid)} ${r(-len * 0.32)} 0 0Z`;
}

type P = { x: number; y: number };
const quad = (a: P, c: P, b: P, t: number): P => ({ x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t ** 2 * b.x, y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t ** 2 * b.y });
const tangentDeg = (a: P, c: P, b: P, t: number) => (Math.atan2(2 * (1 - t) * (c.y - a.y) + 2 * t * (b.y - c.y), 2 * (1 - t) * (c.x - a.x) + 2 * t * (b.x - c.x)) * 180) / Math.PI;

// Ranting melengkung dengan daun berselang-seling di sepanjang batangnya.
function Branch({ a, c, b, leaves, size, berries = false, vein = true }: { a: P; c: P; b: P; leaves: number; size: number; berries?: boolean; vein?: boolean }) {
  const items = Array.from({ length: leaves }, (_, i) => {
    const t = 0.14 + (i / Math.max(1, leaves - 1)) * 0.8;
    const p = quad(a, c, b, t);
    const base = tangentDeg(a, c, b, t) + 90;
    const side = i % 2 ? 1 : -1;
    const s = size * (1 - t * 0.35);
    return { p, angle: base + side * 48, s, t, side };
  });
  return (
    <g>
      <path d={`M${a.x} ${a.y}Q${c.x} ${c.y} ${b.x} ${b.y}`} />
      {items.map((it, i) => (
        <g key={i} transform={`translate(${r(it.p.x)} ${r(it.p.y)}) rotate(${r(it.angle)})`}>
          <path d={leaf(it.s, it.s * 0.32)} />
          {vein && <path d={`M0 0L0 ${r(-it.s * 0.9)}`} strokeOpacity=".5" />}
        </g>
      ))}
      {berries && items.filter((_, i) => i % 3 === 1).map((it, i) => <circle key={`b${i}`} cx={r(it.p.x + it.side * 7)} cy={r(it.p.y - 5)} r="2.6" />)}
    </g>
  );
}

function Bloom({ x, y, size, rot = 0, layers = 4 }: { x: number; y: number; size: number; rot?: number; layers?: number }) {
  const rings = [{ n: 6, k: 1, w: 0.46, a: 0 }, { n: 7, k: 0.78, w: 0.42, a: 24 }, { n: 7, k: 0.56, w: 0.38, a: 9 }, { n: 6, k: 0.34, w: 0.34, a: 33 }].slice(0, layers);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {rings.map((ring, ri) => Array.from({ length: ring.n }, (_, i) => (
        <path key={`${ri}-${i}`} d={petal(size * ring.k, size * ring.k * ring.w)} transform={`rotate(${r((i * 360) / ring.n + ring.a)})`} />
      )))}
      <circle r={r(size * 0.07)} />
      {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={r(Math.cos(rad(i * 45)) * size * 0.16)} cy={r(Math.sin(rad(i * 45)) * size * 0.16)} r="0.9" />)}
    </g>
  );
}

const svgBase = { fill: "none", stroke: "currentColor", strokeWidth: 1.1, strokeLinecap: "round", strokeLinejoin: "round" } as const;

// ---------- sudut hias (digambar untuk pojok kiri atas, diputar oleh pemakai) ----------

export function CornerArt({ pack, className = "", style }: { pack: ArtPack; className?: string; style?: CSSProperties }) {
  if (isPremium(pack)) return <PremiumCorner pack={pack} className={className} style={style} />;
  const common = { viewBox: "0 0 260 260", "aria-hidden": true as const, className, style, ...svgBase };
  if (pack === "botanical") {
    return (
      <svg {...common}>
        <Branch a={{ x: 6, y: 6 }} c={{ x: 120, y: 18 }} b={{ x: 220, y: 92 }} leaves={9} size={28} berries />
        <Branch a={{ x: 6, y: 6 }} c={{ x: 18, y: 120 }} b={{ x: 92, y: 220 }} leaves={9} size={28} berries />
        <Branch a={{ x: 14, y: 14 }} c={{ x: 80, y: 40 }} b={{ x: 122, y: 118 }} leaves={5} size={20} />
        <circle cx="12" cy="12" r="4" />
      </svg>
    );
  }
  if (pack === "garden") {
    return (
      <svg {...common}>
        <Branch a={{ x: 20, y: 20 }} c={{ x: 130, y: 10 }} b={{ x: 232, y: 74 }} leaves={8} size={26} vein={false} />
        <Branch a={{ x: 20, y: 20 }} c={{ x: 10, y: 130 }} b={{ x: 74, y: 232 }} leaves={8} size={26} vein={false} />
        <Bloom x={58} y={58} size={46} rot={-14} />
        <Bloom x={132} y={34} size={20} rot={20} layers={3} />
        <Bloom x={34} y={134} size={20} rot={-30} layers={3} />
        <Bloom x={104} y={96} size={14} rot={8} layers={2} />
      </svg>
    );
  }
  if (pack === "royal") {
    const curl = (cx: number, cy: number, s: number, flip = 1) => `M${cx} ${cy}c${14 * s * flip} ${-2 * s} ${22 * s * flip} ${8 * s} ${14 * s * flip} ${18 * s}c${-6 * s * flip} ${7 * s} ${-18 * s * flip} ${3 * s} ${-15 * s * flip} ${-6 * s}c${2 * s * flip} ${-6 * s} ${10 * s * flip} ${-6 * s} ${10 * s * flip} ${-1 * s}`;
    return (
      <svg {...common}>
        <path d="M8 8H150M8 8V150" strokeWidth="1.6" />
        <path d="M18 18H132M18 18V132" strokeOpacity=".6" />
        <path d={curl(26, 26, 1.5)} /><path d={curl(26, 26, 1.5, 1).replace(/M(\S+) (\S+)/, "M$1 $2")} transform="rotate(90 40 40) scale(1 -1) translate(0 -80)" />
        <path d="M150 8c14 0 22 8 22 18s-9 16-18 12-6-14 2-14M8 150c0 14 8 22 18 22s16-9 12-18-14-6-14 2" />
        <path d="M52 52l8 8-8 8-8-8z" fill="currentColor" stroke="none" />
        <path d="M110 18l4 4-4 4-4-4zM18 110l4 4-4 4-4-4z" fill="currentColor" stroke="none" />
        <path d="M38 8c0 22 8 30 30 30M8 38c22 0 30 8 30 30" strokeOpacity=".7" />
      </svg>
    );
  }
  if (pack === "deco") {
    return (
      <svg {...common}>
        {[40, 62, 84, 106, 128].map((rr, i) => <path key={rr} d={`M${rr} 0A${rr} ${rr} 0 0 0 0 ${rr}`} strokeOpacity={1 - i * 0.14} />)}
        {Array.from({ length: 9 }, (_, i) => { const a = rad(i * 11.25); return <path key={i} d={`M${r(Math.cos(a) * 40)} ${r(Math.sin(a) * 40)}L${r(Math.cos(a) * 128)} ${r(Math.sin(a) * 128)}`} strokeOpacity=".55" />; })}
        <path d="M150 0V16H166V32M0 150H16V166H32" strokeWidth="1.4" />
        <path d="M176 0V12M0 176H12" strokeOpacity=".6" />
      </svg>
    );
  }
  if (pack === "songket") {
    return (
      <svg {...common}>
        <path d="M6 6V150M6 6H150" strokeWidth="2.2" />
        <path d="M16 16V120M16 16H120" strokeOpacity=".6" />
        <path d="M6 150l8 10-8 10M150 6l10 8-10 8" />
        {[30, 52, 74, 96].map((n) => (
          <g key={n}><path d={`M${n} 28l8 8-8 8-8-8z`} /><path d={`M28 ${n}l8 8-8 8-8-8z`} /></g>
        ))}
        <path d="M30 30l22 22M30 30l-0 0" strokeOpacity=".5" />
        <circle cx="30" cy="30" r="5" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (isCulturalArt(pack)) return culturalCorner(pack as Culture, { className, style });
  return (
    <svg {...common}>
      <path d="M0 40H40V0" strokeWidth="1.4" /><path d="M0 52H52V0" strokeOpacity=".4" />
    </svg>
  );
}

// ---------- karangan melingkar untuk monogram atau foto ----------

export function Wreath({ pack = "botanical", className = "", style }: { pack?: ArtPack; className?: string; style?: CSSProperties }) {
  const n = pack === "royal" ? 16 : 22;
  const rr = 86;
  return (
    <svg viewBox="0 0 220 220" aria-hidden className={className} style={style} {...svgBase}>
      {[0, 1].map((side) => Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n;
        const ang = (side ? 1 : -1) * (24 + t * 138) - 90 + (side ? 0 : 0);
        const a = rad(ang);
        const x = 110 + Math.cos(a) * rr;
        const y = 110 + Math.sin(a) * rr;
        const dir = ang + (side ? 90 : -90);
        const s = 22 - t * 6;
        return (
          <g key={`${side}-${i}`} transform={`translate(${r(x)} ${r(y)}) rotate(${r(dir + (i % 2 ? 24 : -24))})`}>
            <path d={leaf(s, s * 0.34)} /><path d={`M0 0L0 ${r(-s * 0.8)}`} strokeOpacity=".5" />
          </g>
        );
      }))}
      <circle cx="110" cy="110" r="74" strokeOpacity=".55" />
      {pack === "garden" && <><Bloom x={110} y={22} size={16} layers={3} /><Bloom x={110} y={198} size={12} layers={2} /></>}
      {pack === "royal" && <path d="M110 14l6 8-6 8-6-8z" fill="currentColor" stroke="none" />}
    </svg>
  );
}

// ---------- sprig vertikal ----------

export function Sprig({ pack = "botanical", className = "", style, ...rest }: { pack?: ArtPack; className?: string; style?: CSSProperties; "data-parallax"?: string }) {
  if (isPremium(pack)) return <PremiumSide pack={pack} className={className} style={style} parallax={rest["data-parallax"]} />;
  return (
    <svg viewBox="0 0 120 320" aria-hidden className={className} style={style} {...svgBase} {...rest}>
      <Branch a={{ x: 60, y: 316 }} c={{ x: 40, y: 170 }} b={{ x: 64, y: 8 }} leaves={pack === "garden" ? 8 : 12} size={pack === "garden" ? 34 : 30} berries={pack !== "garden"} />
      {pack === "garden" && <Bloom x={64} y={22} size={20} layers={3} />}
    </svg>
  );
}

export function Gonjong({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 90" aria-hidden className={className} {...svgBase}>
      <path d="M8 86C34 80 48 60 56 34c4-12 8-22 14-30 4 10 6 20 6 32 14-10 28-14 44-12 16-2 30 2 44 12 0-12 2-22 6-32 6 8 10 18 14 30 8 26 22 46 48 52" />
      <path d="M40 86c14-6 22-20 28-36 8-20 22-30 52-30s44 10 52 30c6 16 14 30 28 36" strokeOpacity=".7" />
      <path d="M76 86c6-8 10-18 14-28 6-12 16-18 30-18s24 6 30 18c4 10 8 20 14 28" strokeOpacity=".5" />
      <path d="M120 40v46M104 86h32" strokeOpacity=".55" />
    </svg>
  );
}

// Pita songket: deretan belah ketupat dan segitiga yang diulang.
export function SongketBand({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 28" preserveAspectRatio="xMidYMid slice" aria-hidden className={className} {...svgBase}>
      <defs>
        <pattern id="songket-tile" width="40" height="28" patternUnits="userSpaceOnUse">
          <path d="M20 3l11 11-11 11-11-11z" /><path d="M20 9l5 5-5 5-5-5z" fill="currentColor" stroke="none" />
          <path d="M0 3l5 5-5 5M40 3l-5 5 5 5M0 15l5 5-5 5M40 15l-5 5 5 5" strokeOpacity=".7" />
        </pattern>
      </defs>
      <path d="M0 1.5H240M0 26.5H240" /><rect width="240" height="28" fill="url(#songket-tile)" stroke="none" />
    </svg>
  );
}

// Latar sinar art-deco: kipas setengah lingkaran dengan sinar dan busur.
export function Sunburst({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 170" aria-hidden className={className} {...svgBase}>
      {Array.from({ length: 19 }, (_, i) => { const a = rad(180 + i * 10); return <path key={i} d={`M160 170L${r(160 + Math.cos(a) * 160)} ${r(170 + Math.sin(a) * 160)}`} strokeOpacity={i % 2 ? 0.4 : 0.8} />; })}
      {[44, 76, 108, 140].map((rr) => <path key={rr} d={`M${160 - rr} 170A${rr} ${rr} 0 0 1 ${160 + rr} 170`} />)}
    </svg>
  );
}

// Bintang dan garis konstelasi yang dihasilkan dari benih tetap, jadi tampil sama di server dan klien.
export function Constellation({ className = "", seed = 7 }: { className?: string; seed?: number }) {
  let s = seed * 9301 + 49297;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const stars = Array.from({ length: 22 }, () => ({ x: rnd() * 300, y: rnd() * 200, k: rnd() }));
  return (
    <svg viewBox="0 0 300 200" aria-hidden className={className} {...svgBase} strokeWidth={0.6}>
      {stars.slice(0, 12).map((a, i) => { const b = stars[(i * 5 + 3) % 12]; return <path key={i} d={`M${r(a.x)} ${r(a.y)}L${r(b.x)} ${r(b.y)}`} strokeOpacity=".28" />; })}
      {stars.map((a, i) => (a.k > 0.72
        ? <path key={i} d={`M${r(a.x)} ${r(a.y - 4)}L${r(a.x + 1)} ${r(a.y - 1)}L${r(a.x + 4)} ${r(a.y)}L${r(a.x + 1)} ${r(a.y + 1)}L${r(a.x)} ${r(a.y + 4)}L${r(a.x - 1)} ${r(a.y + 1)}L${r(a.x - 4)} ${r(a.y)}L${r(a.x - 1)} ${r(a.y - 1)}Z`} fill="currentColor" stroke="none" />
        : <circle key={i} cx={r(a.x)} cy={r(a.y)} r={0.6 + a.k * 1.2} fill="currentColor" stroke="none" />))}
    </svg>
  );
}

export function Flourish({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 30" aria-hidden className={`inv-draw ${className}`} {...svgBase}>
      <path d="M0 15H96c10 0 14-8 22-8 6 0 8 4 12 8 4-4 6-8 12-8 8 0 12 8 22 8H260" pathLength="1" />
      <path d="M130 15l5 5-5 5-5-5z" fill="currentColor" stroke="none" />
      <circle cx="108" cy="15" r="1.8" fill="currentColor" stroke="none" /><circle cx="152" cy="15" r="1.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

// ---------- monogram ----------

export function MonogramSeal({ a, b, pack, className = "" }: { a: string; b: string; pack: ArtPack; className?: string }) {
  const frame = pack === "royal" || pack === "botanical" || pack === "garden";
  const cultural = isCulturalArt(pack);
  return (
    <div className={`relative grid aspect-square place-items-center ${className}`} aria-hidden>
      {frame && <Wreath pack={pack} className="absolute inset-0 h-full w-full text-[color:var(--inv-accent)]" />}
      {cultural && <CulturalEmblem culture={pack as Culture} className="absolute inset-0 h-full w-full text-[color:var(--inv-accent)] opacity-80" />}
      <svg viewBox="0 0 120 120" className="absolute inset-[12%] h-[76%] w-[76%] text-[color:var(--inv-accent)]" {...svgBase}>
        <circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="50" strokeOpacity=".5" />
        {pack === "deco" && <path d="M60 4v10M60 106v10M4 60h10M106 60h10" />}
      </svg>
      <span className="relative text-center font-[family-name:var(--inv-display)] leading-none text-[color:var(--inv-ink)]" style={{ fontSize: "clamp(1.6rem, 6.5cqw, 2.6rem)" }}>
        {a}<span className="mx-0.5 text-[0.55em] text-[color:var(--inv-accent)]">&amp;</span>{b}
      </span>
    </div>
  );
}

// ---------- latar berpola (data URI, dipakai sebagai background-image) ----------

export function patternUrl(pack: ArtPack, color: string): string {
  if (isPremium(pack)) return premiumPattern(pack, color);
  if (isCulturalArt(pack)) return culturalPattern(pack as Culture, color);
  const svg: Partial<Record<ArtPack, string>> = {
    songket: `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56' fill='none' stroke='${color}' stroke-width='1'><path d='M28 6l22 22-22 22L6 28z'/><path d='M28 17l11 11-11 11-11-11z'/><path d='M0 0l6 6M56 0l-6 6M0 56l6-6M56 56l-6-6'/></svg>`,
    botanical: `<svg xmlns='http://www.w3.org/2000/svg' width='90' height='90' viewBox='0 0 90 90' fill='none' stroke='${color}' stroke-width='1'><path d='M45 80C45 60 40 40 45 10'/><path d='M45 62c-12-2-18-10-18-18 10 2 16 8 18 18zM45 50c12-2 18-10 18-18-10 2-16 8-18 18zM45 36c-9-2-14-8-14-15 8 2 13 7 14 15z'/></svg>`,
    deco: `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60' fill='none' stroke='${color}' stroke-width='1'><path d='M0 30L30 0l30 30L30 60z'/><path d='M0 30h60M30 0v60' stroke-opacity='.5'/><path d='M15 15l30 30M45 15L15 45' stroke-opacity='.3'/></svg>`,
    editorial: `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48' fill='none' stroke='${color}' stroke-width='1'><path d='M0 .5h48M.5 0v48' stroke-opacity='.5'/></svg>`,
    royal: `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80' fill='none' stroke='${color}' stroke-width='1'><path d='M40 8c6 10 6 20 0 32-6-12-6-22 0-32zM40 72c6-10 6-20 0-32-6 12-6 22 0 32zM8 40c10 6 20 6 32 0-12-6-22-6-32 0zM72 40c-10-6-20-6-32 0 12 6 22 6 32 0z'/><circle cx='40' cy='40' r='2' fill='${color}'/></svg>`,
    garden: `<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100' fill='none' stroke='${color}' stroke-width='1'><path d='M50 50c-6-14-2-26 0-34 2 8 6 20 0 34zM50 50c14-6 26-2 34 0-8 2-20 6-34 0zM50 50c6 14 2 26 0 34-2-8-6-20 0-34zM50 50c-14 6-26 2-34 0 8-2 20-6 34 0z'/><circle cx='50' cy='50' r='2.5'/></svg>`,
  };
  return `url("data:image/svg+xml,${encodeURIComponent(svg[pack] ?? "")}")`;
}

// ---------- lapisan hias per jenis bagian ----------

type Layer = { corners?: boolean; wreathTop?: boolean; band?: "top" | "bottom" | "both"; sunburst?: boolean; stars?: boolean; sprigs?: boolean; pattern?: boolean; crown?: boolean; bigLetter?: boolean };

const SECTION_LAYERS: Partial<Record<string, Layer>> = {
  cover: { corners: true, stars: true, pattern: true },
  greeting: { corners: true },
  couple: { sprigs: true, pattern: true },
  countdown: { pattern: true },
  event: { corners: true },
  location: { pattern: true },
  story: { sprigs: true },
  gallery: { corners: true },
  rsvp: { corners: true, pattern: true },
  wishes: { pattern: true },
  gift: { corners: true, pattern: true },
  contact: { pattern: true },
  closing: { corners: true, wreathTop: true, stars: true, pattern: true },
  quote: { corners: true },
};

const BAND: Partial<Record<ArtPack, boolean>> = { songket: true };

export function SectionArt({ pack, type, dark, density = "balanced" }: { pack: ArtPack; type: string; dark: boolean; density?: "minimal" | "balanced" | "rich" }) {
  const layer = SECTION_LAYERS[type];
  if (!layer) return null;
  if (isPremium(pack)) return <PremiumLayer pack={pack} type={type} dark={dark} layer={layer} />;
  const tone = "text-[color:var(--inv-accent)]";
  const songket = pack === "songket";
  const cultural = isCulturalArt(pack);
  const culture = cultural ? (pack as Culture) : null;
  const edge = type === "cover" || type === "closing";
  const weight = density === "rich" ? 1 : density === "minimal" ? 0.45 : 0.7;
  // Songket dan motif budaya dibuat seperti watermark editorial agar foto dan tipografi tetap menjadi fokus.
  const patternOpacity = cultural ? 0.05 * weight + 0.012 : songket ? 0.035 : 0.07;
  const cornerOpacity = (edge ? 0.6 : 0.42) * (cultural ? weight : 1);
  const corner = (cls: string, opacity = cornerOpacity) => <CornerArt pack={pack} className={`absolute h-28 w-28 sm:h-44 sm:w-44 ${tone} ${cls}`} style={{ opacity }} />;
  const showCorners = layer.corners || (cultural && (type === "couple" || type === "event" || type === "gift"));
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-[5] overflow-hidden">
      {layer.pattern && pack !== "editorial" && <div className="absolute inset-0" style={{ opacity: patternOpacity, backgroundImage: patternUrl(pack, dark ? "#ffffff" : "#000000"), backgroundSize: pack === "garden" ? "120px" : cultural ? (density === "rich" ? "86px" : "104px") : undefined }} />}
      {pack === "editorial" && layer.pattern && type !== "cover" && <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: patternUrl(pack, dark ? "#ffffff" : "#000000") }} />}
      {showCorners && pack !== "editorial" && (
        <>
          {corner("left-0 top-0")}
          {corner("right-0 top-0 -scale-x-100")}
          {(edge || (cultural && density === "rich")) ? <>{corner("bottom-0 left-0 -scale-y-100")}{corner("bottom-0 right-0 scale-[-1]")}</> : null}
        </>
      )}
      {layer.corners && pack === "editorial" && <CornerArt pack="editorial" className={`absolute left-4 top-4 h-10 w-10 ${tone}`} />}
      {layer.stars && (pack === "royal" || pack === "deco") && <Constellation className={`absolute inset-x-0 top-0 h-1/2 w-full opacity-40 ${tone}`} seed={type === "cover" ? 3 : 11} />}
      {layer.sunburst && !cultural && <Sunburst className={`absolute inset-x-0 bottom-0 mx-auto w-[90%] max-w-xl opacity-30 ${tone}`} />}
      {layer.sprigs && !cultural && pack !== "editorial" && pack !== "deco" && pack !== "songket" && (
        <>
          <Sprig pack={pack} className={`absolute -left-4 bottom-0 hidden h-72 w-auto opacity-30 sm:block ${tone}`} />
          <Sprig pack={pack} className={`absolute -right-4 bottom-0 hidden h-72 w-auto -scale-x-100 opacity-30 sm:block ${tone}`} />
        </>
      )}
      {BAND[pack] && edge && (
        <>
          <SongketBand className={`absolute inset-x-0 top-0 h-5 w-full opacity-45 sm:h-6 ${tone}`} />
          <SongketBand className={`absolute inset-x-0 bottom-0 h-5 w-full opacity-45 sm:h-6 ${tone}`} />
        </>
      )}
      {culture && (edge || (density === "rich" && (type === "event" || type === "gift" || type === "couple"))) && (() => {
        const Band = culturalBand(culture, { className: `absolute inset-x-0 h-5 w-full text-[color:var(--inv-accent)] sm:h-6`, style: { opacity: edge ? 0.5 : 0.32 } });
        return Band ? <><div className="absolute inset-x-0 top-0">{Band}</div><div className="absolute inset-x-0 bottom-0 -scale-y-100">{Band}</div></> : null;
      })()}
    </div>
  );
}

// Lapisan hias paket premium: pola halus, sudut khas, hiasan samping, dan karya utama di sampul/penutup.
function PremiumLayer({ pack, type, dark, layer }: { pack: PremiumPack; type: string; dark: boolean; layer: Layer }) {
  const tone = "text-[color:var(--inv-accent)]";
  const hero = type === "cover" || type === "closing";
  const corner = (cls: string) => <PremiumCorner pack={pack} className={`absolute h-28 w-28 sm:h-48 sm:w-48 ${tone} ${cls}`} />;
  const patternSize = pack === "javanese" ? "44px" : pack === "artdeco" ? "40px" : undefined;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-[5] overflow-hidden">
      {layer.pattern && <div className={`absolute inset-0 ${pack === "javanese" ? "opacity-[0.06]" : "opacity-[0.09]"}`} style={{ backgroundImage: premiumPattern(pack, dark ? "#ffffff" : "#000000"), backgroundSize: patternSize }} />}
      {hero && <PremiumHero pack={pack} />}
      {layer.corners && !(hero && pack === "artdeco") && (
        <>
          {corner("left-0 top-0 opacity-75")}
          {corner("right-0 top-0 -scale-x-100 opacity-75")}
          {hero && <>{corner("bottom-0 left-0 -scale-y-100 opacity-75")}{corner("bottom-0 right-0 scale-[-1] opacity-75")}</>}
        </>
      )}
      {layer.sprigs && (
        <>
          <PremiumSide pack={pack} className={`absolute -left-2 bottom-0 hidden h-72 w-auto opacity-40 sm:block ${tone}`} />
          <PremiumSide pack={pack} className={`absolute -right-2 bottom-0 hidden h-72 w-auto -scale-x-100 opacity-40 sm:block ${tone}`} />
        </>
      )}
    </div>
  );
}
