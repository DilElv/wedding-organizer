// Aset pernikahan tambahan: simbol perayaan (kue, cincin, merpati, lampu untai), hiasan budaya untuk tema
// Nusantara (canang sari, sunting, kembar mayang, awan wadasan), dan bingkai foto yang bisa diisi foto.

import type { ReactNode } from "react";
import { foil, leafPath, petalGrad, petalPath, ring, roundPetal, shade, type AssetCategory, type AssetDef } from "./kit";
import { FLOWER_ASSETS } from "./flowers";

const FLOWERS = new Map(FLOWER_ASSETS.map((a) => [a.id, a]));
const def = (id: string, name: string, cat: AssetCategory, tags: string, w: number, h: number, draw: AssetDef["draw"], c1?: string, c2?: string): AssetDef => ({ id, name, cat, tags, w, h, draw, c1, c2 });

/** Menaruh bunga dasar di titik tengah (cx, cy) selebar size. */
function bloom(id: string, cx: number, cy: number, size: number, rot: number, c1: string, c2: string, uid: string): ReactNode {
  const a = FLOWERS.get(id);
  if (!a) return null;
  const h = (size * a.h) / a.w;
  return (
    <g key={uid} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      <svg x={-size / 2} y={-h / 2} width={size} height={h} viewBox={`0 0 ${a.w} ${a.h}`} overflow="visible">{a.draw(c1, c2, uid)}</svg>
    </g>
  );
}
const leaf = (x: number, y: number, len: number, rot: number, fill: string, key: string) => <path key={key} d={leafPath(len, len * 0.36)} fill={fill} transform={`translate(${x} ${y}) rotate(${rot})`} />;
const heart = (s = 1) => `M0 ${8 * s} C${-14 * s} ${-2 * s} ${-12 * s} ${-14 * s} ${-5 * s} ${-14 * s} C${-2 * s} ${-14 * s} 0 ${-12 * s} 0 ${-9 * s} C0 ${-12 * s} ${2 * s} ${-14 * s} ${5 * s} ${-14 * s} C${12 * s} ${-14 * s} ${14 * s} ${-2 * s} 0 ${8 * s}Z`;
const sparkle = (x: number, y: number, r: number, fill: string, key: string) => <path key={key} d={`M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z`} fill={fill} />;
/** Angka acak yang tetap sama setiap render, supaya taburan tidak berubah-ubah. */
const seeded = (seed: number) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

// ---------- Simbol pernikahan ----------

const CELEBRATION: AssetDef[] = [
  def("kue-pengantin", "Kue Pengantin", "pernikahan", "kue cake tingkat pengantin wedding", 200, 260, (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      <ellipse cx="100" cy="248" rx="88" ry="8" fill={c1} opacity=".25" />
      {[[20, 180, 160, 64], [38, 122, 124, 58], [58, 72, 84, 50]].map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} rx="6" fill="#fffaf2" stroke={`url(#${u}f)`} strokeWidth="2" />
          <path d={`M${x} ${y + 12} q ${w / 8} 14 ${w / 4} 0 t ${w / 4} 0 t ${w / 4} 0 t ${w / 4} 0`} fill="none" stroke={c2} strokeWidth="2.4" />
          {Array.from({ length: Math.round(w / 16) }, (_, k) => <circle key={k} cx={x + 8 + k * 16} cy={y + h - 8} r="2.6" fill={`url(#${u}f)`} />)}
        </g>
      ))}
      {bloom("mawar", 72, 74, 34, -10, c2, "#7d8f6a", `${u}r1`)}
      {bloom("mawar", 128, 124, 30, 20, c2, "#7d8f6a", `${u}r2`)}
      {bloom("melati", 46, 184, 24, 0, "#fbf7ee", "#7d8f6a", `${u}m`)}
      <path d="M100 72 V40" stroke={`url(#${u}f)`} strokeWidth="2" />
      <path d={heart(1.5)} transform="translate(100 34)" fill={c2} />
    </g>
  ), "#c9a24a", "#d98a96"),
  def("sepasang-cincin", "Sepasang Cincin", "pernikahan", "cincin kawin pasangan rings tunangan", 220, 150, (c1, c2, u) => (
    <g fill="none">
      <defs>{foil(`${u}f`, c1)}</defs>
      <ellipse cx="86" cy="86" rx="52" ry="50" stroke={`url(#${u}f)`} strokeWidth="10" />
      <ellipse cx="136" cy="86" rx="52" ry="50" stroke={`url(#${u}f)`} strokeWidth="10" />
      <path d="M118 40 a52 50 0 0 1 0 0" />
      <path d="M86 36 L74 20 L86 8 L98 20Z" fill={c2} stroke="#fff" strokeWidth="1.2" />
      <path d="M78 20 H94 M86 8 V36" stroke="#ffffffaa" strokeWidth=".8" />
      {sparkle(112, 16, 7, c1, `${u}s1`)}{sparkle(186, 34, 5, c1, `${u}s2`)}
    </g>
  ), "#c9a24a", "#e8f0f8"),
  def("cincin-berlian", "Cincin Berlian", "pernikahan", "cincin berlian diamond lamaran", 160, 170, (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      <ellipse cx="80" cy="108" rx="54" ry="52" fill="none" stroke={`url(#${u}f)`} strokeWidth="9" />
      <path d="M52 50 L64 34 H96 L108 50 L80 80Z" fill={c2} stroke={shade(c2, -0.35)} strokeWidth="1.4" />
      <path d="M52 50 H108 M64 34 L72 50 L80 80 L88 50 L96 34" fill="none" stroke={shade(c2, -0.35)} strokeWidth="1" />
      {sparkle(122, 30, 9, c1, `${u}s1`)}{sparkle(34, 40, 6, c1, `${u}s2`)}
    </g>
  ), "#c9a24a", "#dceaf6"),
  def("buket-pengantin", "Buket Pengantin", "pernikahan", "buket bunga pengantin bouquet tangan", 200, 260, (c1, c2, u) => (
    <g>
      <path d="M88 150 L80 252 M100 150 V256 M112 150 L120 252" stroke={shade(c2, -0.2)} strokeWidth="5" strokeLinecap="round" />
      <path d="M76 196 Q100 214 124 196 L120 216 Q100 228 80 216Z" fill="#fffaf2" stroke={c1} strokeWidth="1" />
      <path d="M100 206 l-22 30 M100 206 l20 32" stroke="#fffaf2" strokeWidth="5" strokeLinecap="round" />
      {[-70, -40, 40, 70, -100, 100].map((r, i) => leaf(100, 120, 70, r, shade(c2, (i % 3) * 0.12), `${u}l${i}`))}
      {bloom("peony", 100, 92, 74, 0, c1, c2, `${u}p`)}
      {bloom("mawar", 56, 118, 56, -20, shade(c1, -0.08), c2, `${u}r1`)}
      {bloom("mawar", 146, 116, 56, 20, shade(c1, -0.08), c2, `${u}r2`)}
      {bloom("melati", 72, 66, 30, 0, "#fbf7ee", c2, `${u}m1`)}
      {bloom("melati", 132, 62, 30, 30, "#fbf7ee", c2, `${u}m2`)}
      {bloom("melati", 100, 146, 30, 10, "#fbf7ee", c2, `${u}m3`)}
    </g>
  ), "#e9a8b4", "#7d8f6a"),
  def("merpati-sepasang", "Sepasang Merpati", "pernikahan", "merpati burung dove pasangan cinta", 260, 170, (c1, c2) => {
    const dove = (flip: boolean) => (
      <g transform={flip ? "translate(260 0) scale(-1 1)" : undefined}>
        <path d="M30 110 C40 80 70 70 96 78 C104 60 118 52 128 58 C120 64 118 72 120 80 C126 92 120 108 104 116 C80 128 52 124 30 110Z" fill={c1} />
        <path d="M70 84 C56 50 66 24 92 12 C88 34 96 54 104 70Z" fill={shade(c1, -0.08)} />
        <path d="M30 110 L8 104 L18 118 L4 126 L34 120Z" fill={shade(c1, -0.12)} />
        <circle cx="122" cy="64" r="2.2" fill="#3a2a22" />
        <path d="M128 60 L138 63 L128 66Z" fill={c2} />
      </g>
    );
    return <g>{dove(false)}{dove(true)}<path d={heart(2)} transform="translate(130 40)" fill={c2} /></g>;
  }, "#fbf7f1", "#d98a96"),
  def("burung-cinta", "Burung Cinta", "pernikahan", "burung love bird pasangan hati dahan", 220, 170, (c1, c2, u) => (
    <g>
      <path d="M6 150 Q110 120 214 150" stroke={shade(c2, -0.3)} strokeWidth="4" fill="none" strokeLinecap="round" />
      {[30, 70, 160, 196].map((x, i) => leaf(x, 146 - (i % 2) * 6, 22, i % 2 ? 50 : -50, c2, `${u}l${i}`))}
      {[[78, 1], [142, -1]].map(([x, s]) => (
        <g key={x} transform={`translate(${x} 92) scale(${s} 1)`}>
          <ellipse cx="0" cy="18" rx="26" ry="30" fill={c1} />
          <circle cx="10" cy="-12" r="16" fill={c1} />
          <path d="M-6 6 C-26 16 -30 40 -14 48 C-6 34 -2 22 -6 6Z" fill={shade(c1, -0.15)} />
          <circle cx="15" cy="-14" r="2.4" fill="#3a2a22" />
          <path d="M24 -10 L34 -6 L24 -2Z" fill="#e6a94a" />
        </g>
      ))}
      <path d={heart(2.2)} transform="translate(110 40)" fill={c2 === "#7d8f6a" ? "#d98a96" : c2} />
    </g>
  ), "#e9a8b4", "#7d8f6a"),
  def("lilin-pasangan", "Lilin Pasangan", "pernikahan", "lilin candle cahaya romantis", 170, 230, (c1, c2, u) => (
    <g>
      <defs><radialGradient id={`${u}g`}><stop offset="0" stopColor="#ffe9a8" stopOpacity=".9" /><stop offset="1" stopColor="#ffe9a8" stopOpacity="0" /></radialGradient>{foil(`${u}f`, c1)}</defs>
      {[[54, 80, 130], [116, 110, 100]].map(([x, y, h], i) => (
        <g key={i}>
          <circle cx={x} cy={y - 22} r="30" fill={`url(#${u}g)`} />
          <path d={`M${x} ${y - 36} C${x + 9} ${y - 22} ${x + 6} ${y - 8} ${x} ${y - 6} C${x - 6} ${y - 8} ${x - 9} ${y - 22} ${x} ${y - 36}Z`} fill="#f6b84a" />
          <rect x={x - 16} y={y} width="32" height={h} rx="4" fill={c2} />
          <path d={`M${x - 16} ${y + 8} q8 10 14 0 q6 -8 18 4`} fill={shade(c2, 0.4)} />
          <rect x={x - 24} y={y + h} width="48" height="8" rx="3" fill={`url(#${u}f)`} />
        </g>
      ))}
    </g>
  ), "#c9a24a", "#fbf3e6"),
  def("lampu-untai", "Lampu Untai", "pernikahan", "lampu untai fairy lights string gantung kerlip", 390, 120, (c1, c2, u) => {
    const pts = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return { x: 6 + t * 378, y: 14 + Math.sin(t * Math.PI) * 60 + Math.sin(t * Math.PI * 4) * 6 }; });
    return (
      <g>
        <defs><radialGradient id={`${u}g`}><stop offset="0" stopColor={c2} stopOpacity=".85" /><stop offset="1" stopColor={c2} stopOpacity="0" /></radialGradient></defs>
        <path d={`M${pts.map((p) => `${p.x} ${p.y}`).join(" L")}`} fill="none" stroke={c1} strokeWidth="1.4" />
        {pts.map((p, i) => (
          <g key={i} transform={`translate(${p.x} ${p.y + 4})`}>
            <circle r="13" fill={`url(#${u}g)`} />
            <rect x="-2.5" y="-4" width="5" height="4" fill={c1} />
            <ellipse cy="5" rx="4.5" ry="6.5" fill={c2} />
          </g>
        ))}
      </g>
    );
  }, "#5b4a3a", "#ffd98a"),
  def("bendera-segitiga", "Bendera Segitiga", "pernikahan", "bunting bendera segitiga pesta garland", 390, 110, (c1, c2) => {
    const n = 11;
    return (
      <g>
        <path d="M0 10 Q195 60 390 10" fill="none" stroke={shade(c1, -0.3)} strokeWidth="1.4" />
        {Array.from({ length: n }, (_, i) => {
          const t = (i + 0.5) / n, x = t * 390, y = 10 + 4 * 50 * t * (1 - t);
          return <path key={i} d={`M${x - 15} ${y} L${x + 15} ${y + 1} L${x} ${y + 40}Z`} fill={i % 2 ? c2 : c1} />;
        })}
      </g>
    );
  }, "#e9a8b4", "#f3e3c3"),
  def("balon-hati", "Balon Hati", "pernikahan", "balon hati love balloon", 170, 260, (c1, c2, u) => (
    <g>
      <defs>{petalGrad(`${u}a`, c1, 0.5, -0.2)}{petalGrad(`${u}b`, c2, 0.5, -0.2)}</defs>
      <path d="M60 120 C50 170 90 200 80 256 M118 104 C126 160 96 200 84 256" fill="none" stroke="#8a7a6a" strokeWidth="1" />
      <path d={heart(4.4)} transform="translate(60 76)" fill={`url(#${u}a)`} />
      <path d={heart(3.6)} transform="translate(118 64)" fill={`url(#${u}b)`} />
      <ellipse cx="44" cy="30" rx="7" ry="11" fill="#fff" opacity=".45" transform="rotate(-30 44 30)" />
    </g>
  ), "#d98a96", "#f0c0c8"),
  def("gembok-cinta", "Gembok Cinta", "pernikahan", "gembok kunci cinta love lock", 150, 190, (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M40 80 V54 a35 35 0 0 1 70 0 V80" fill="none" stroke={`url(#${u}f)`} strokeWidth="11" />
      <path d={heart(6.4)} transform="translate(75 128)" fill={`url(#${u}f)`} />
      <circle cx="75" cy="118" r="7" fill={c2} /><path d="M72 120 L70 138 H80 L78 120Z" fill={c2} />
    </g>
  ), "#c9a24a", "#5b3a2a"),
  def("amplop-cinta", "Amplop Cinta", "pernikahan", "amplop surat undangan envelope segel", 230, 170, (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c2)}</defs>
      <rect x="10" y="20" width="210" height="140" rx="8" fill={c1} />
      <path d="M10 28 L115 104 L220 28" fill={shade(c1, -0.06)} stroke={shade(c1, -0.2)} strokeWidth="1.4" />
      <path d="M10 160 L92 92 M220 160 L138 92" stroke={shade(c1, -0.2)} strokeWidth="1.2" />
      <circle cx="115" cy="104" r="22" fill={`url(#${u}f)`} />
      <path d={heart(1.4)} transform="translate(115 106)" fill="#fff" opacity=".85" />
    </g>
  ), "#fbf3e6", "#b03a48"),
  def("taburan-kelopak", "Taburan Kelopak", "pernikahan", "kelopak mawar jatuh petals tabur", 300, 300, (c1, c2) => {
    const r = seeded(7);
    return <g>{Array.from({ length: 18 }, (_, i) => <path key={i} d={roundPetal(18 + r() * 12, 9 + r() * 5)} fill={i % 3 ? c1 : c2} opacity={0.65 + r() * 0.35} transform={`translate(${20 + r() * 260} ${20 + r() * 260}) rotate(${r() * 360})`} />)}</g>;
  }, "#e9a8b4", "#f6d4da"),
  def("konfeti", "Konfeti", "pernikahan", "konfeti confetti pesta perayaan", 300, 300, (c1, c2) => {
    const r = seeded(21);
    return (
      <g>
        {Array.from({ length: 34 }, (_, i) => {
          const x = r() * 300, y = r() * 300, rot = r() * 180, c = i % 3 === 0 ? c2 : i % 3 === 1 ? c1 : shade(c1, 0.4);
          return i % 4 === 0 ? <circle key={i} cx={x} cy={y} r={2 + r() * 3} fill={c} /> : <rect key={i} x={x} y={y} width={4 + r() * 4} height={9 + r() * 6} rx="1.5" fill={c} transform={`rotate(${rot} ${x} ${y})`} />;
        })}
      </g>
    );
  }, "#c9a24a", "#e9a8b4"),
  def("kilau-gugus", "Gugus Kilau", "pernikahan", "kilau sparkle bintang kerlip glitter", 200, 200, (c1, c2, u) => (
    <g>{[[100, 96, 34, c1], [40, 50, 16, c2], [160, 40, 12, c1], [150, 156, 20, c2], [44, 160, 10, c1], [176, 104, 8, c1], [86, 20, 7, c2]].map(([x, y, s, c], i) => sparkle(x as number, y as number, s as number, c as string, `${u}${i}`))}</g>
  ), "#e2c27a", "#fff3cf"),
  def("gaun-pengantin", "Gaun Pengantin", "pernikahan", "gaun pengantin wanita dress bride", 170, 260, (c1, c2) => (
    <g>
      <path d="M85 10 V26" stroke={c2} strokeWidth="2" />
      <path d="M68 30 C72 24 98 24 102 30 L98 70 Q85 78 72 70Z" fill={c1} stroke={c2} strokeWidth="1.2" />
      <path d="M72 70 Q85 78 98 70 C120 130 150 200 164 250 Q85 266 6 250 C20 200 50 130 72 70Z" fill={c1} stroke={c2} strokeWidth="1.2" />
      <path d="M72 70 C60 140 40 200 34 252 M98 70 C110 140 130 200 136 252 M85 76 V256" fill="none" stroke={c2} strokeWidth=".8" opacity=".6" />
      {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={74 + i * 3.6} cy={70 + Math.sin(i / 2) * 2} r="1.8" fill={c2} />)}
    </g>
  ), "#fffaf2", "#c9a24a"),
  def("jas-pengantin", "Jas Pengantin", "pernikahan", "jas pengantin pria tuxedo groom", 170, 230, (c1, c2) => (
    <g>
      <path d="M20 60 L60 34 L85 70 L110 34 L150 60 L160 220 H10Z" fill={c1} />
      <path d="M60 34 L85 120 L110 34" fill="#fff" />
      <path d="M60 34 L74 110 L85 70Z M110 34 L96 110 L85 70Z" fill={shade(c1, 0.15)} />
      <path d="M72 46 L85 56 L98 46 L98 60 L85 54 L72 60Z" fill={c2} />
      <circle cx="85" cy="96" r="2.2" fill={c1} /><circle cx="85" cy="110" r="2.2" fill={c1} />
      <path d="M128 76 l8 -10 l6 8z" fill={c2} />
    </g>
  ), "#2d2a33", "#c9a24a"),
  def("pita-nama", "Pita Nama", "pernikahan", "pita banner ribbon nama label", 390, 110, (c1, c2) => (
    <g>
      <path d="M8 40 H60 V96 H8 L30 68Z" fill={shade(c1, -0.2)} />
      <path d="M382 40 H330 V96 H382 L360 68Z" fill={shade(c1, -0.2)} />
      <path d="M48 26 Q195 6 342 26 V82 Q195 62 48 82Z" fill={c1} />
      <path d="M48 32 Q195 12 342 32 M48 76 Q195 56 342 76" fill="none" stroke={c2} strokeWidth="1.2" strokeDasharray="4 4" />
    </g>
  ), "#c27b86", "#fbf3e6"),
  def("cap-tanggal", "Cap Simpan Tanggal", "pernikahan", "save the date cap stempel tanggal", 220, 220, (c1, c2, u) => (
    <g transform="translate(110 110)">
      <defs><path id={`${u}p`} d="M-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0" /></defs>
      <circle r="102" fill="none" stroke={c1} strokeWidth="3" />
      <circle r="94" fill="none" stroke={c1} strokeWidth="1" strokeDasharray="2 4" />
      <circle r="60" fill={c1} opacity=".12" />
      <text fill={c1} fontSize="17" letterSpacing="5" fontFamily="serif"><textPath href={`#${u}p`}>SAVE THE DATE · SIMPAN TANGGALNYA ·</textPath></text>
      <path d={heart(2.6)} transform="translate(0 6)" fill={c2} />
    </g>
  ), "#b08a4a", "#d98a96"),
  def("gerbang-bunga", "Gerbang Bunga", "pernikahan", "gerbang lengkung bunga arch pelaminan dekor", 390, 430, (c1, c2, u) => {
    const pts = Array.from({ length: 15 }, (_, i) => { const a = Math.PI + (i / 14) * Math.PI; return { x: 195 + Math.cos(a) * 160, y: 200 + Math.sin(a) * 170 }; });
    return (
      <g>
        <path d="M35 430 V200 A160 170 0 0 1 355 200 V430" fill="none" stroke={shade(c2, -0.2)} strokeWidth="3" />
        {pts.map((p, i) => leaf(p.x, p.y, 34, (i / 14) * 180 - 90 + (i % 2 ? 50 : -50), shade(c2, (i % 3) * 0.12), `${u}l${i}`))}
        {pts.map((p, i) => bloom(i % 3 === 0 ? "peony" : i % 3 === 1 ? "mawar" : "melati", p.x, p.y, i % 3 === 2 ? 30 : 46, i * 33, i % 3 === 2 ? "#fbf7ee" : i % 2 ? c1 : shade(c1, 0.2), c2, `${u}b${i}`))}
        {[35, 355].map((x, s) => <g key={x}>{[260, 330, 400].map((y, k) => <g key={y}>{leaf(x, y, 30, s ? 130 : -130, c2, `${u}s${s}${k}`)}{bloom(k % 2 ? "mawar" : "melati", x, y - 10, k % 2 ? 40 : 28, k * 40, k % 2 ? c1 : "#fbf7ee", c2, `${u}sb${s}${k}`)}</g>)}</g>)}
      </g>
    );
  }, "#e9a8b4", "#7d8f6a"),
  def("tirai-bunga", "Tirai Bunga", "pernikahan", "tirai bunga gantung hanging strands dekor atas", 390, 230, (c1, c2, u) => {
    const r = seeded(3);
    return (
      <g>
        <path d="M0 8 Q195 40 390 8" fill="none" stroke={shade(c2, -0.2)} strokeWidth="2" />
        {Array.from({ length: 12 }, (_, i) => {
          const x = 16 + i * 32.5, top = 8 + 4 * 32 * (x / 390) * (1 - x / 390), len = 70 + r() * 140;
          const n = Math.floor(len / 26);
          return (
            <g key={i}>
              <path d={`M${x} ${top} V${top + len}`} stroke={shade(c2, -0.1)} strokeWidth=".8" />
              {Array.from({ length: n }, (_, k) => bloom(k % 2 ? "melati" : "kuncup", x, top + 18 + k * 26, k % 2 ? 16 : 14, k * 50, k % 2 ? "#fbf7ee" : c1, c2, `${u}${i}-${k}`))}
              {bloom(i % 2 ? "mawar" : "peony", x, top + len + 6, 24, i * 30, c1, c2, `${u}e${i}`)}
            </g>
          );
        })}
      </g>
    );
  }, "#e9a8b4", "#7d8f6a"),
  def("untaian-mutiara", "Untaian Mutiara", "pernikahan", "mutiara pearl untaian kalung swag", 390, 120, (c1, c2, u) => (
    <g>
      <defs><radialGradient id={`${u}p`} cx="35%" cy="35%"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor={c1} /></radialGradient></defs>
      {[[0, 60, 7], [0, 96, 5]].map(([, depth, r], j) => Array.from({ length: 33 }, (_, i) => {
        const t = i / 32;
        return <circle key={`${j}-${i}`} cx={6 + t * 378} cy={10 + 4 * depth * t * (1 - t)} r={r} fill={`url(#${u}p)`} />;
      }))}
      {[6, 384].map((x) => <path key={x} d={heart(1.6)} transform={`translate(${x} 18)`} fill={c2} />)}
    </g>
  ), "#efe6d8", "#c9a24a"),
  def("hati-melayang", "Hati Melayang", "pernikahan", "hati love melayang floating hearts", 200, 260, (c1, c2) => {
    const r = seeded(11);
    return <g>{Array.from({ length: 9 }, (_, i) => <path key={i} d={heart(0.9 + r() * 1.4)} fill={i % 2 ? c1 : c2} opacity={0.5 + r() * 0.5} transform={`translate(${20 + r() * 160} ${20 + r() * 220}) rotate(${r() * 40 - 20})`} />)}</g>;
  }, "#d98a96", "#f0c0c8"),
];

// ---------- Hiasan budaya untuk tema Nusantara ----------

const CULTURE: AssetDef[] = [
  def("canang-sari", "Canang Sari", "budaya", "canang sari bali sesajen bunga janur", 230, 170, (c1, c2, u) => (
    <g>
      <path d="M20 112 L40 160 H190 L210 112Z" fill={c2} />
      <path d="M20 112 H210 M30 136 H200" stroke={shade(c2, -0.25)} strokeWidth="1.4" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${26 + i * 15} 112 l7 -12 l7 12`} fill={shade(c2, 0.2)} stroke={shade(c2, -0.2)} strokeWidth=".8" />)}
      {bloom("kamboja", 80, 84, 52, -10, "#fbf3e2", "#e2b04a", `${u}a`)}
      {bloom("kamboja", 150, 84, 52, 20, "#fbf3e2", "#e2b04a", `${u}b`)}
      {bloom("kembang-sepatu", 115, 70, 46, 0, c1, "#7d8f6a", `${u}c`)}
      {bloom("cempaka", 50, 100, 30, -40, "#f0d8a0", "#7d8f6a", `${u}d`)}
      {bloom("aster", 182, 100, 30, 40, "#c7a3d9", "#7d8f6a", `${u}e`)}
    </g>
  ), "#d9534f", "#b9d27a"),
  def("sunting-minang", "Sunting Minang", "budaya", "sunting minang mahkota pengantin crown sumatera", 320, 170, (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M20 150 Q160 120 300 150 L292 166 Q160 136 28 166Z" fill={`url(#${u}f)`} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 40 + i * 30, h = 50 + Math.sin((i / 8) * Math.PI) * 80, y = 150 - Math.sin((i / 8) * Math.PI) * 26;
        return (
          <g key={i}>
            <path d={`M${x} ${y} V${y - h}`} stroke={`url(#${u}f)`} strokeWidth="2" />
            <g transform={`translate(${x} ${y - h})`}>{ring(6, petalPath(13, 6), `url(#${u}f)`)}<circle r="4" fill={c2} /></g>
            <g transform={`translate(${x} ${y - h * 0.5})`}>{ring(5, petalPath(8, 4), `url(#${u}f)`)}</g>
          </g>
        );
      })}
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={30 + i * 20} cy={158 - Math.sin((i / 13) * Math.PI) * 18} r="3" fill={c2} />)}
    </g>
  ), "#d4af5a", "#b03a48"),
  def("kembar-mayang", "Kembar Mayang", "budaya", "kembar mayang jawa janur dekor pengantin", 170, 320, (c1, c2, u) => (
    <g>
      <path d="M60 300 H110 L100 270 H70Z" fill={shade(c2, -0.3)} />
      <path d="M85 270 V40" stroke={shade(c1, -0.2)} strokeWidth="3" />
      {Array.from({ length: 7 }, (_, i) => {
        const y = 250 - i * 30, len = 70 - i * 6;
        return <g key={i}>{[-1, 1].map((s) => <path key={s} d={`M85 ${y} q${s * len * 0.6} -12 ${s * len} ${-30 + i * 2}`} fill="none" stroke={c1} strokeWidth="6" strokeLinecap="round" />)}</g>;
      })}
      {Array.from({ length: 6 }, (_, i) => bloom("melati", 85 + (i % 2 ? 26 : -26), 230 - i * 32, 18, i * 30, "#fbf7ee", c2, `${u}m${i}`))}
      {bloom("kuncup", 85, 34, 28, 0, c1, c2, `${u}k`)}
    </g>
  ), "#d6c06a", "#7d8f6a"),
  def("awan-wadasan", "Awan Wadasan", "budaya", "wadasan cirebon awan batu batik", 260, 150, (c1, c2) => (
    <g fill="none" strokeLinecap="round">
      <path d="M10 140 C10 90 50 80 70 100 C70 50 130 40 140 80 C150 40 210 40 214 90 C240 84 256 110 250 140Z" fill={c2} stroke={c1} strokeWidth="3" />
      {[0.75, 0.5].map((s, i) => <path key={i} d="M10 140 C10 90 50 80 70 100 C70 50 130 40 140 80 C150 40 210 40 214 90 C240 84 256 110 250 140" transform={`translate(${130 * (1 - s)} ${140 * (1 - s)}) scale(${s})`} stroke={i ? c1 : shade(c1, 0.3)} strokeWidth={3 / s} />)}
    </g>
  ), "#1f4f86", "#cfe0f2"),
  def("sudut-arabesk", "Sudut Arabesk", "islami", "arabesk sudut islami ornamen corner", 220, 220, (c1, c2, u) => (
    <g fill="none">
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M6 214 V60 Q6 6 60 6 H214" stroke={`url(#${u}f)`} strokeWidth="3" />
      <path d="M20 214 V70 Q20 20 70 20 H214" stroke={c1} strokeWidth="1" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${40 + i * 40} 40 c 20 0 30 20 14 32 c -12 9 -26 -4 -18 -14`} stroke={`url(#${u}f)`} strokeWidth="2" transform={`rotate(${i * 30 - 30} 40 40)`} />)}
      <g transform="translate(46 46)">{ring(8, petalPath(22, 8), c2, { stroke: c1, sw: 1 })}<circle r="5" fill={`url(#${u}f)`} /></g>
      {[[120, 20], [20, 120], [170, 20], [20, 170]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>{ring(4, petalPath(10, 5), `url(#${u}f)`)}</g>)}
    </g>
  ), "#d6b25e", "#1d5a4c"),
  def("tumpal-sudut", "Sudut Songket", "budaya", "songket tumpal sudut corner minang", 220, 220, (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${i * 36} 0 L${i * 36 + 18} 34 L${i * 36 + 36} 0Z`} fill={i % 2 ? c2 : `url(#${u}f)`} />)}
      {Array.from({ length: 6 }, (_, i) => <path key={`v${i}`} d={`M0 ${i * 36} L34 ${i * 36 + 18} L0 ${i * 36 + 36}Z`} fill={i % 2 ? c2 : `url(#${u}f)`} />)}
      <g transform="translate(60 60)">{ring(8, petalPath(26, 10), `url(#${u}f)`)}<circle r="7" fill={c2} /></g>
    </g>
  ), "#d4af5a", "#8a2b2b"),
];

// ---------- Bingkai foto (dipakai juga sebagai bingkai yang bisa diisi foto) ----------

const FRAMES: AssetDef[] = [
  def("bingkai-polaroid", "Bingkai Polaroid", "bingkai", "polaroid foto bingkai frame", 300, 360, (c1, c2) => (
    <g>
      <path d="M0 0 H300 V360 H0Z M18 18 V286 H282 V18Z" fill={c1} fillRule="evenodd" />
      <rect x="0.5" y="0.5" width="299" height="359" fill="none" stroke={shade(c1, -0.12)} />
      <path d={heart(1.6)} transform="translate(150 324)" fill={c2} />
      <rect x="110" y="-10" width="80" height="24" fill={c2} opacity=".45" transform="rotate(-4 150 2)" />
    </g>
  ), "#fffdf8", "#d98a96"),
  def("bingkai-mawar", "Bingkai Mawar", "bingkai", "bingkai mawar foto floral frame sudut", 300, 380, (c1, c2, u) => (
    <g>
      <rect x="8" y="8" width="284" height="364" fill="none" stroke={c1} strokeWidth="3" />
      <rect x="18" y="18" width="264" height="344" fill="none" stroke={c1} strokeWidth="1" />
      {[[16, 16, 0], [284, 16, 90], [16, 364, -90], [284, 364, 180]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          {leaf(10, 10, 46, 110, c2, `${u}a${i}`)}{leaf(10, 10, 46, 160, shade(c2, 0.15), `${u}b${i}`)}
          {bloom("mawar", 12, 12, 54, 0, c1, c2, `${u}r${i}`)}
          {bloom("kuncup", 52, 0, 22, 90, c1, c2, `${u}k${i}`)}
        </g>
      ))}
    </g>
  ), "#d98a96", "#7d8f6a"),
  def("bingkai-hati", "Bingkai Hati", "bingkai", "bingkai hati love heart foto frame", 300, 280, (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M150 272 C40 200 4 140 4 84 C4 36 40 4 84 4 C116 4 140 24 150 50 C160 24 184 4 216 4 C260 4 296 36 296 84 C296 140 260 200 150 272Z" fill="none" stroke={`url(#${u}f)`} strokeWidth="7" />
      <path d="M150 260 C48 192 14 136 14 86 C14 42 46 14 84 14 C114 14 138 34 150 62 C162 34 186 14 216 14 C254 14 286 42 286 86 C286 136 252 192 150 260Z" fill="none" stroke={c1} strokeWidth="1.2" strokeDasharray="2 5" strokeLinecap="round" />
      {bloom("mawar", 150, 50, 40, 0, c2, "#7d8f6a", `${u}r`)}
    </g>
  ), "#c9a24a", "#d98a96"),
  def("bingkai-oval-emas", "Bingkai Oval Emas", "bingkai", "bingkai oval emas mutiara foto cameo", 280, 360, (c1, _c2, u) => (
    <g fill="none">
      <defs>{foil(`${u}f`, c1)}<radialGradient id={`${u}p`} cx="35%" cy="35%"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#e6dccb" /></radialGradient></defs>
      <ellipse cx="140" cy="180" rx="134" ry="174" stroke={`url(#${u}f)`} strokeWidth="9" />
      <ellipse cx="140" cy="180" rx="122" ry="162" stroke={c1} strokeWidth="1.2" />
      {Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2; return <circle key={i} cx={140 + Math.cos(a) * 134} cy={180 + Math.sin(a) * 174} r="3.2" fill={`url(#${u}p)`} />; })}
      <g transform="translate(140 8)">{ring(6, petalPath(16, 7), `url(#${u}f)`)}</g>
      <g transform="translate(140 352)">{ring(6, petalPath(16, 7), `url(#${u}f)`)}</g>
    </g>
  ), "#c9a24a"),
  def("bingkai-deco", "Bingkai Art Deco", "bingkai", "bingkai art deco geometris gatsby foto", 300, 380, (c1, _c2, u) => (
    <g fill="none" stroke={`url(#${u}f)`}>
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M30 4 H270 L296 30 V350 L270 376 H30 L4 350 V30Z" strokeWidth="5" />
      <path d="M38 16 H262 L284 38 V342 L262 364 H38 L16 342 V38Z" strokeWidth="1.2" />
      {[[150, 4, 0], [150, 376, 180]].map(([x, y, r]) => <g key={y} transform={`translate(${x} ${y}) rotate(${r})`}><path d="M-40 0 L0 -0 L0 24 M-26 0 L0 16 L26 0 M-12 0 L0 8 L12 0" strokeWidth="2" />{[-50, -60, 50, 60].map((d) => <path key={d} d={`M${d} 0 V${Math.abs(d) === 50 ? 14 : 8}`} strokeWidth="1.5" />)}</g>)}
      {[[4, 190], [296, 190]].map(([x]) => <path key={x} d={`M${x} 160 L${x === 4 ? 20 : 280} 190 L${x} 220`} strokeWidth="2" />)}
    </g>
  ), "#c9a24a"),
  def("bingkai-daun", "Bingkai Daun Bulat", "bingkai", "bingkai daun bulat wreath lingkaran foto", 320, 320, (c1, c2, u) => (
    <g>
      <circle cx="160" cy="160" r="146" fill="none" stroke={shade(c2, -0.2)} strokeWidth="2" />
      {Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; return leaf(160 + Math.cos(a) * 146, 160 + Math.sin(a) * 146, 30, (a * 180) / Math.PI + (i % 2 ? 30 : 150), shade(c2, (i % 3) * 0.12), `${u}l${i}`); })}
      {[200, 230, 250, 290, 320].map((deg, i) => { const a = (deg * Math.PI) / 180; return bloom(i % 2 ? "melati" : "mawar", 160 + Math.cos(a) * 146, 160 + Math.sin(a) * 146, i % 2 ? 30 : 46, i * 40, i % 2 ? "#fbf7ee" : c1, c2, `${u}b${i}`); })}
      {[60, 90, 120].map((deg, i) => { const a = (deg * Math.PI) / 180; return bloom(i === 1 ? "peony" : "melati", 160 + Math.cos(a) * 146, 160 + Math.sin(a) * 146, i === 1 ? 50 : 28, i * 40, i === 1 ? c1 : "#fbf7ee", c2, `${u}c${i}`); })}
    </g>
  ), "#e9a8b4", "#7d8f6a"),
  def("bingkai-film", "Bingkai Film", "bingkai", "bingkai film negatif foto vintage", 300, 380, (c1, c2) => (
    <g>
      <path d="M0 0 H300 V380 H0Z M34 20 V360 H266 V20Z" fill={c1} fillRule="evenodd" />
      {Array.from({ length: 12 }, (_, i) => <g key={i}><rect x="9" y={14 + i * 30} width="16" height="18" rx="3" fill={c2} /><rect x="275" y={14 + i * 30} width="16" height="18" rx="3" fill={c2} /></g>)}
    </g>
  ), "#2b2522", "#fbf3e6"),
];

export const WEDDING_ASSETS: AssetDef[] = [...CELEBRATION, ...CULTURE, ...FRAMES];
