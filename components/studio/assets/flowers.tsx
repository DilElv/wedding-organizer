// Aset bunga, daun, dan rangkaian. Semua digambar dengan kode; c1 = warna kelopak, c2 = warna daun.

import { type AssetDef, leafPath, petalGrad, petalPath, ring, roundPetal, shade, sprig } from "./kit";

// ---------- Bunga tunggal ----------

const rose: AssetDef = {
  id: "mawar", name: "Mawar", cat: "bunga", tags: "rose mawar merah romantis", w: 200, h: 200, c1: "#c9737c", c2: "#7d8f6a",
  draw: (c1, _c2, u) => (
    <g transform="translate(100 104)">
      <defs>{petalGrad(`${u}a`, c1, 0.4, -0.25)}{petalGrad(`${u}b`, shade(c1, -0.1), 0.3, -0.35)}</defs>
      {ring(5, roundPetal(86, 46), `url(#${u}a)`, { offset: 18, stroke: shade(c1, -0.3), sw: 0.5 })}
      {ring(5, roundPetal(64, 36), `url(#${u}a)`, { offset: 54, stroke: shade(c1, -0.3), sw: 0.5 })}
      {ring(4, roundPetal(44, 28), `url(#${u}b)`, { offset: 10, stroke: shade(c1, -0.35), sw: 0.5 })}
      <path d="M-14 -4 C -18 -22 6 -30 14 -14 C 20 -2 4 10 -6 4 C -14 -2 -6 -14 2 -10" fill="none" stroke={shade(c1, -0.4)} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M-4 -6 C -2 -14 8 -12 6 -6" fill="none" stroke={shade(c1, -0.45)} strokeWidth={1.8} strokeLinecap="round" />
    </g>
  ),
};

const peony: AssetDef = {
  id: "peony", name: "Peony", cat: "bunga", tags: "peony lembut pink mewah", w: 220, h: 200, c1: "#e7aab0", c2: "#7d8f6a",
  draw: (c1, _c2, u) => (
    <g transform="translate(110 112)">
      <defs>{petalGrad(`${u}a`, c1, 0.55, -0.2)}{petalGrad(`${u}b`, c1, 0.35, -0.3)}</defs>
      {ring(7, roundPetal(92, 44), `url(#${u}a)`, { offset: 0, stroke: shade(c1, -0.25), sw: 0.5 })}
      {ring(7, roundPetal(74, 38), `url(#${u}a)`, { offset: 26, stroke: shade(c1, -0.25), sw: 0.5 })}
      {ring(6, roundPetal(54, 30), `url(#${u}b)`, { offset: 12, stroke: shade(c1, -0.3), sw: 0.5 })}
      {ring(5, roundPetal(34, 20), `url(#${u}b)`, { offset: 40, stroke: shade(c1, -0.35), sw: 0.5 })}
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={Math.cos(i * 0.7) * 6} cy={Math.sin(i * 0.7) * 6 - 2} r={1.6} fill={shade("#e9c46a", -0.1)} />)}
    </g>
  ),
};

const jasmine: AssetDef = {
  id: "melati", name: "Melati", cat: "bunga", tags: "melati jasmine putih jawa suci", w: 160, h: 160, c1: "#fdfbf4", c2: "#7d8f6a",
  draw: (c1, c2, u) => (
    <g transform="translate(80 80)">
      <defs>{petalGrad(`${u}a`, c1, 0.2, -0.08)}</defs>
      {ring(8, petalPath(66, 17, 0.05), `url(#${u}a)`, { offset: 22, stroke: shade(c1, -0.22), sw: 0.7 })}
      {ring(6, petalPath(42, 14, 0.05), c1, { offset: 0, stroke: shade(c1, -0.2), sw: 0.6 })}
      <circle r={7} fill={shade(c2, 0.55)} />
      <circle r={3} fill={shade("#e9c46a", 0)} />
    </g>
  ),
};

const frangipani: AssetDef = {
  id: "kamboja", name: "Kamboja Bali", cat: "bunga", tags: "kamboja frangipani bali plumeria", w: 180, h: 180, c1: "#fff7ea", c2: "#f2c14e",
  draw: (c1, c2, u) => (
    <g transform="translate(90 92)">
      <defs>
        <radialGradient id={`${u}a`} cx="50%" cy="100%" r="100%"><stop offset="0" stopColor={c2} /><stop offset="0.42" stopColor={shade(c2, 0.5)} /><stop offset="0.7" stopColor={c1} /></radialGradient>
      </defs>
      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} transform={`rotate(${i * 72 + 8})`} d="M0 0 C -30 -14 -46 -50 -30 -76 C -14 -96 26 -86 30 -58 C 33 -36 18 -14 0 0 Z" fill={`url(#${u}a)`} stroke={shade(c1, -0.18)} strokeWidth={0.6} />
      ))}
      <circle r={5} fill={shade(c2, -0.1)} />
    </g>
  ),
};

const orchid: AssetDef = {
  id: "anggrek", name: "Anggrek Bulan", cat: "bunga", tags: "anggrek orchid bulan puspa pesona", w: 200, h: 200, c1: "#f4eef7", c2: "#b04b7a",
  draw: (c1, c2, u) => (
    <g transform="translate(100 100)">
      <defs>{petalGrad(`${u}a`, c1, 0.3, -0.12)}{petalGrad(`${u}b`, c2, 0.3, -0.25)}</defs>
      {[-90, 30, 150].map((a) => <path key={a} d={petalPath(80, 26)} fill={`url(#${u}a)`} stroke={shade(c1, -0.2)} strokeWidth={0.6} transform={`rotate(${a + 90})`} />)}
      {[-28, 208].map((a) => <path key={a} d={roundPetal(78, 44)} fill={`url(#${u}a)`} stroke={shade(c1, -0.2)} strokeWidth={0.6} transform={`rotate(${a + 90})`} />)}
      <path d="M0 6 C -22 14 -24 40 0 52 C 24 40 22 14 0 6 Z" fill={`url(#${u}b)`} />
      <path d="M-10 8 C -16 -2 -8 -10 0 -6 C 8 -10 16 -2 10 8 Z" fill={shade(c2, -0.1)} />
      <circle cy={-2} r={5} fill={shade("#f2c14e", 0.1)} />
    </g>
  ),
};

const lotus: AssetDef = {
  id: "teratai", name: "Teratai", cat: "bunga", tags: "teratai lotus padma bali suci", w: 220, h: 160, c1: "#f2b8c6", c2: "#7d8f6a",
  draw: (c1, c2, u) => (
    <g transform="translate(110 134)">
      <defs>{petalGrad(`${u}a`, c1, 0.55, -0.25)}</defs>
      <path d="M-100 8 C -60 -4 60 -4 100 8 C 60 20 -60 20 -100 8 Z" fill={shade(c2, -0.05)} opacity={0.9} />
      {[-72, -48, 48, 72].map((a) => <path key={a} d={petalPath(84, 24)} fill={`url(#${u}a)`} stroke={shade(c1, -0.25)} strokeWidth={0.6} transform={`rotate(${a})`} />)}
      {[-26, 26].map((a) => <path key={a} d={petalPath(104, 28)} fill={`url(#${u}a)`} stroke={shade(c1, -0.25)} strokeWidth={0.6} transform={`rotate(${a})`} />)}
      <path d={petalPath(116, 30)} fill={`url(#${u}a)`} stroke={shade(c1, -0.25)} strokeWidth={0.6} />
    </g>
  ),
};

const hibiscus: AssetDef = {
  id: "kembang-sepatu", name: "Kembang Sepatu", cat: "bunga", tags: "hibiscus kembang sepatu tropis merah", w: 200, h: 200, c1: "#d9534f", c2: "#f2c14e",
  draw: (c1, c2, u) => (
    <g transform="translate(100 100)">
      <defs>{petalGrad(`${u}a`, c1, 0.3, -0.35)}</defs>
      {ring(5, "M0 0 C -46 -18 -56 -74 -22 -88 C -6 -94 6 -94 22 -88 C 56 -74 46 -18 0 0 Z", `url(#${u}a)`, { offset: 0, stroke: shade(c1, -0.35), sw: 0.6 })}
      {ring(5, "M0 0 L 0 -46", "none", { stroke: shade(c1, -0.4), sw: 0.8 })}
      <path d="M0 0 C 10 -30 30 -60 52 -70" fill="none" stroke={shade(c2, -0.1)} strokeWidth={2.4} strokeLinecap="round" />
      {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={40 + Math.cos(i) * 10} cy={-64 + Math.sin(i) * 8} r={2.4} fill={c2} />)}
    </g>
  ),
};

const daisy: AssetDef = {
  id: "aster", name: "Aster", cat: "bunga", tags: "daisy aster putih sederhana", w: 160, h: 160, c1: "#ffffff", c2: "#e9b949",
  draw: (c1, c2) => (
    <g transform="translate(80 80)">
      {ring(16, petalPath(64, 9, 0), c1, { offset: 0, stroke: shade(c1, -0.18), sw: 0.6 })}
      {ring(16, petalPath(52, 8, 0), shade(c1, -0.04), { offset: 11, stroke: shade(c1, -0.18), sw: 0.5 })}
      <circle r={16} fill={c2} />
      {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={Math.cos(i * 2.4) * (i / 2)} cy={Math.sin(i * 2.4) * (i / 2)} r={1.4} fill={shade(c2, -0.3)} />)}
    </g>
  ),
};

const tulip: AssetDef = {
  id: "tulip", name: "Tulip", cat: "bunga", tags: "tulip tangkai elegan", w: 120, h: 240, c1: "#e58fa0", c2: "#7d8f6a",
  draw: (c1, c2, u) => (
    <g transform="translate(60 236)">
      <defs>{petalGrad(`${u}a`, c1, 0.45, -0.3)}</defs>
      <path d="M0 0 C -4 -60 4 -110 0 -150" fill="none" stroke={c2} strokeWidth={3} strokeLinecap="round" />
      <path d={leafPath(110, 22)} fill={c2} transform="translate(0 -10) rotate(-18)" />
      <path d={leafPath(80, 16)} fill={shade(c2, 0.15)} transform="translate(0 -30) rotate(22)" />
      <g transform="translate(0 -146)">
        <path d="M0 0 C -34 -6 -36 -56 -22 -76 L -10 -50 L 0 -82 L 10 -50 L 22 -76 C 36 -56 34 -6 0 0 Z" fill={`url(#${u}a)`} stroke={shade(c1, -0.3)} strokeWidth={0.6} />
        <path d="M0 0 C -12 -20 -10 -54 0 -82 C 10 -54 12 -20 0 0 Z" fill={shade(c1, 0.15)} opacity={0.75} />
      </g>
    </g>
  ),
};

const magnolia: AssetDef = {
  id: "cempaka", name: "Cempaka", cat: "bunga", tags: "cempaka magnolia putih harum", w: 200, h: 180, c1: "#fbf3e6", c2: "#8a6f4d",
  draw: (c1, c2, u) => (
    <g transform="translate(100 160)">
      <defs>{petalGrad(`${u}a`, c1, 0.15, -0.15)}</defs>
      <path d="M0 4 L 0 18" stroke={c2} strokeWidth={4} strokeLinecap="round" />
      {[-58, 58].map((a) => <path key={a} d={petalPath(108, 34)} fill={`url(#${u}a)`} stroke={shade(c1, -0.25)} strokeWidth={0.7} transform={`rotate(${a})`} />)}
      {[-30, 30].map((a) => <path key={a} d={petalPath(128, 38)} fill={`url(#${u}a)`} stroke={shade(c1, -0.25)} strokeWidth={0.7} transform={`rotate(${a})`} />)}
      <path d={petalPath(138, 40)} fill={`url(#${u}a)`} stroke={shade(c1, -0.25)} strokeWidth={0.7} />
    </g>
  ),
};

const bud: AssetDef = {
  id: "kuncup", name: "Kuncup Mawar", cat: "bunga", tags: "kuncup bud mawar kecil tangkai", w: 100, h: 200, c1: "#c9737c", c2: "#7d8f6a",
  draw: (c1, c2, u) => (
    <g transform="translate(50 196)">
      <defs>{petalGrad(`${u}a`, c1, 0.35, -0.3)}</defs>
      <path d="M0 0 C 6 -50 -6 -100 0 -130" fill="none" stroke={c2} strokeWidth={2.4} strokeLinecap="round" />
      <path d={leafPath(46, 14)} fill={c2} transform="translate(1 -60) rotate(-50)" />
      <path d={leafPath(40, 12)} fill={shade(c2, 0.12)} transform="translate(-1 -90) rotate(46)" />
      <g transform="translate(0 -128)">
        <path d="M0 0 C -22 -6 -20 -44 0 -58 C 20 -44 22 -6 0 0 Z" fill={`url(#${u}a)`} stroke={shade(c1, -0.3)} strokeWidth={0.6} />
        <path d="M-12 -4 C -20 -18 -10 -36 -2 -44" fill="none" stroke={shade(c1, -0.35)} strokeWidth={1.2} />
        <path d="M0 2 C -16 -2 -18 -14 -14 -20 L 0 -8 L 14 -20 C 18 -14 16 -2 0 2 Z" fill={c2} />
      </g>
    </g>
  ),
};

// ---------- Daun ----------

const eucalyptus: AssetDef = {
  id: "eukaliptus", name: "Eukaliptus", cat: "daun", tags: "eucalyptus daun bulat sage", w: 120, h: 240, c1: "#b08a4a", c2: "#8fa58c",
  draw: (_c1, c2) => (
    <g transform="translate(60 236)">
      <path d="M0 0 C 10 -70 -8 -150 4 -226" fill="none" stroke={shade(c2, -0.3)} strokeWidth={1.6} strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => {
        const y = -24 - i * 23, side = i % 2 ? 1 : -1, r = 17 - i * 1.1;
        return <ellipse key={i} cx={side * (r * 0.9) + Math.sin(i) * 3} cy={y} rx={r} ry={r * 0.86} fill={i % 3 === 0 ? shade(c2, 0.12) : c2} stroke={shade(c2, -0.2)} strokeWidth={0.6} />;
      })}
    </g>
  ),
};

const fern: AssetDef = {
  id: "pakis", name: "Pakis", cat: "daun", tags: "pakis fern hijau tropis", w: 120, h: 260, c1: "#b08a4a", c2: "#5f7d55",
  draw: (_c1, c2) => (
    <g transform="translate(60 256)">
      <path d="M0 0 C 6 -90 -4 -170 0 -246" fill="none" stroke={shade(c2, -0.2)} strokeWidth={1.6} strokeLinecap="round" />
      {Array.from({ length: 16 }, (_, i) => {
        const y = -16 - i * 14.5, l = 48 * (1 - i / 19);
        return (
          <g key={i}>
            <path d={leafPath(l, 6)} fill={c2} transform={`translate(0 ${y}) rotate(-62)`} />
            <path d={leafPath(l, 6)} fill={shade(c2, 0.1)} transform={`translate(0 ${y - 4}) rotate(62)`} />
          </g>
        );
      })}
    </g>
  ),
};

const olive: AssetDef = {
  id: "zaitun", name: "Ranting Zaitun", cat: "daun", tags: "olive zaitun ranting ramping", w: 240, h: 120, c1: "#b08a4a", c2: "#8a9a6b",
  draw: (c1, c2) => (
    <g transform="translate(10 70) rotate(-8)">
      <path d="M0 0 C 70 -16 150 -6 224 -24" fill="none" stroke={shade(c2, -0.25)} strokeWidth={1.4} strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 18 + i * 23, y = -((x / 224) * 18) - 4;
        return (
          <g key={i}>
            <path d={leafPath(34, 6)} fill={c2} transform={`translate(${x} ${y}) rotate(${-120 + (i % 2) * 10})`} />
            <path d={leafPath(30, 5.5)} fill={shade(c2, 0.14)} transform={`translate(${x + 8} ${y - 2}) rotate(${-50 - (i % 2) * 10})`} />
          </g>
        );
      })}
      {[60, 128, 186].map((x) => <ellipse key={x} cx={x} cy={-((x / 224) * 18) + 10} rx={5} ry={7} fill={shade(c1, -0.45)} />)}
    </g>
  ),
};

const monstera: AssetDef = {
  id: "monstera", name: "Monstera", cat: "daun", tags: "monstera daun tropis besar", w: 200, h: 210, c1: "#b08a4a", c2: "#4f7a4e",
  draw: (_c1, c2, u) => (
    <g transform="translate(100 204)">
      <defs>
        {petalGrad(`${u}a`, c2, 0.2, -0.2)}
        {/* Celah khas monstera dibuat dengan mask agar tembus ke latar apa pun. */}
        <mask id={`${u}m`} maskUnits="userSpaceOnUse" x="-110" y="-210" width="220" height="220">
          <rect x="-110" y="-210" width="220" height="220" fill="#fff" />
          {[-164, -134, -104, -74].map((y, i) => (
            <g key={y} fill="#000">
              <path d={`M-104 ${y - 4} L -${30 + i * 2} ${y + 10} L -104 ${y + 10} Z`} />
              <path d={`M104 ${y - 4} L ${30 + i * 2} ${y + 10} L 104 ${y + 10} Z`} />
              <ellipse cx={-22 - i * 3} cy={y + 2} rx={6} ry={3.4} />
              <ellipse cx={22 + i * 3} cy={y + 2} rx={6} ry={3.4} />
            </g>
          ))}
        </mask>
      </defs>
      <path d="M0 0 L 0 -40" stroke={shade(c2, -0.2)} strokeWidth={4} strokeLinecap="round" />
      <g mask={`url(#${u}m)`}>
        <path d="M0 -36 C -90 -40 -100 -150 -40 -190 C -10 -206 10 -206 40 -190 C 100 -150 90 -40 0 -36 Z" fill={`url(#${u}a)`} />
        <path d="M0 -40 C 2 -100 -2 -150 0 -196" fill="none" stroke={shade(c2, -0.3)} strokeWidth={2.2} />
      </g>
    </g>
  ),
};

const palmLeaf: AssetDef = {
  id: "daun-palem", name: "Daun Palem", cat: "daun", tags: "palem palm kelapa tropis", w: 240, h: 200, c1: "#b08a4a", c2: "#6b8a5a",
  draw: (_c1, c2) => (
    <g transform="translate(20 190)">
      <path d="M0 0 C 60 -60 140 -120 216 -150" fill="none" stroke={shade(c2, -0.25)} strokeWidth={2} strokeLinecap="round" />
      {Array.from({ length: 18 }, (_, i) => {
        const t = (i + 1) / 19, x = 216 * t, y = -150 * t + Math.sin(t * Math.PI) * -26;
        const l = 74 * Math.sin(t * Math.PI * 0.9 + 0.2);
        return (
          <g key={i}>
            <path d={leafPath(l, 5)} fill={c2} transform={`translate(${x} ${y}) rotate(${-96 + t * 10})`} />
            <path d={leafPath(l * 0.9, 5)} fill={shade(c2, 0.12)} transform={`translate(${x} ${y}) rotate(${12 + t * 20})`} />
          </g>
        );
      })}
    </g>
  ),
};

const ivy: AssetDef = {
  id: "sulur-daun", name: "Sulur Daun", cat: "daun", tags: "sulur vine menjalar daun hati", w: 260, h: 100, c1: "#b08a4a", c2: "#6f8f63",
  draw: (_c1, c2) => (
    <g transform="translate(6 54)">
      <path d="M0 0 C 40 -30 80 30 124 0 C 168 -30 208 30 248 0" fill="none" stroke={shade(c2, -0.25)} strokeWidth={1.4} strokeLinecap="round" />
      {Array.from({ length: 10 }, (_, i) => {
        const x = 12 + i * 24, y = Math.sin((x / 124) * Math.PI) * -15;
        return <path key={i} d="M0 0 C -12 -6 -14 -20 -4 -24 C 0 -26 2 -22 0 -18 C 2 -22 6 -26 10 -22 C 16 -16 10 -4 0 0 Z" fill={i % 2 ? c2 : shade(c2, 0.15)} transform={`translate(${x} ${y}) rotate(${i % 2 ? 160 : 20})`} />;
      })}
    </g>
  ),
};

// ---------- Rangkaian ----------

const bouquetCorner: AssetDef = {
  id: "buket-sudut", name: "Buket Sudut", cat: "rangkaian", tags: "buket sudut corner mawar daun rangkaian", w: 260, h: 260, c1: "#d99aa3", c2: "#7d8f6a",
  draw: (c1, c2, u) => (
    <g>
      <defs>{petalGrad(`${u}a`, c1, 0.45, -0.25)}{petalGrad(`${u}b`, shade(c1, 0.25), 0.4, -0.2)}</defs>
      {/* Tangkai memancar dari sudut kiri atas ke arah kanan dan bawah. */}
      <g transform="translate(10 10) rotate(100)">{sprig(230, 7, 32, 10, shade(c2, -0.25), c2, 0.1)}</g>
      <g transform="translate(10 10) rotate(170)">{sprig(230, 7, 32, 10, shade(c2, -0.25), shade(c2, 0.12), -0.1)}</g>
      <g transform="translate(10 10) rotate(135)">{sprig(190, 5, 30, 9, shade(c2, -0.2), shade(c2, -0.06), 0.08)}</g>
      <g transform="translate(70 70) scale(0.6)">
        {ring(5, roundPetal(86, 46), `url(#${u}a)`, { offset: 18, stroke: shade(c1, -0.3), sw: 0.8 })}
        {ring(5, roundPetal(62, 36), `url(#${u}a)`, { offset: 54, stroke: shade(c1, -0.3), sw: 0.8 })}
        {ring(4, roundPetal(40, 26), `url(#${u}a)`, { offset: 10, stroke: shade(c1, -0.35), sw: 0.8 })}
      </g>
      <g transform="translate(140 46) scale(0.36)">
        {ring(6, roundPetal(86, 44), `url(#${u}b)`, { offset: 0, stroke: shade(c1, -0.2), sw: 1 })}
        {ring(5, roundPetal(56, 32), `url(#${u}b)`, { offset: 20, stroke: shade(c1, -0.25), sw: 1 })}
      </g>
      <g transform="translate(46 142) scale(0.34)">
        {ring(6, roundPetal(86, 44), `url(#${u}b)`, { offset: 10, stroke: shade(c1, -0.2), sw: 1 })}
        {ring(5, roundPetal(56, 32), `url(#${u}b)`, { offset: 30, stroke: shade(c1, -0.25), sw: 1 })}
      </g>
      {[[176, 96], [96, 168], [214, 34], [34, 214]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(0.16)`}>{ring(8, petalPath(66, 17, 0.05), "#fffaf0", { offset: 22, stroke: shade(c1, -0.1), sw: 2 })}<circle r={8} fill={shade(c2, 0.4)} /></g>
      ))}
    </g>
  ),
};

const wreath: AssetDef = {
  id: "karangan-bulat", name: "Karangan Bulat", cat: "rangkaian", tags: "wreath karangan bulat lingkaran daun monogram", w: 240, h: 240, c1: "#d99aa3", c2: "#7d8f6a",
  draw: (c1, c2, u) => (
    <g transform="translate(120 120)">
      <defs>{petalGrad(`${u}a`, c1, 0.45, -0.25)}</defs>
      <circle r={92} fill="none" stroke={shade(c2, -0.2)} strokeWidth={1.2} />
      {Array.from({ length: 30 }, (_, i) => {
        const a = (i / 30) * 360;
        return <path key={i} d={leafPath(26, 7)} fill={i % 3 ? c2 : shade(c2, 0.18)} transform={`rotate(${a}) translate(0 -92) rotate(${i % 2 ? 62 : 118})`} />;
      })}
      {[200, 230, 330].map((a, i) => (
        <g key={a} transform={`rotate(${a}) translate(0 -92) scale(${i === 1 ? 0.3 : 0.22})`}>
          {ring(5, roundPetal(86, 46), `url(#${u}a)`, { offset: 18, stroke: shade(c1, -0.3), sw: 1.2 })}
          {ring(4, roundPetal(54, 32), `url(#${u}a)`, { offset: 50, stroke: shade(c1, -0.35), sw: 1.2 })}
        </g>
      ))}
    </g>
  ),
};

const halfWreath: AssetDef = {
  id: "karangan-setengah", name: "Karangan Setengah", cat: "rangkaian", tags: "setengah lingkaran wreath bawah nama", w: 280, h: 150, c1: "#d99aa3", c2: "#7d8f6a",
  draw: (c1, c2, u) => (
    <g transform="translate(140 10)">
      <defs>{petalGrad(`${u}a`, c1, 0.45, -0.25)}</defs>
      <path d="M-124 0 A 124 124 0 0 0 124 0" fill="none" stroke={shade(c2, -0.25)} strokeWidth={1.3} />
      {Array.from({ length: 24 }, (_, i) => {
        return <path key={i} d={leafPath(28, 8)} fill={i % 3 ? c2 : shade(c2, 0.16)} transform={`rotate(${-90 + (i / 23) * 180 + 180}) translate(0 -124) rotate(${i % 2 ? 60 : 120})`} />;
      })}
      <g transform="translate(0 124) scale(0.32)">
        {ring(5, roundPetal(86, 46), `url(#${u}a)`, { offset: 18, stroke: shade(c1, -0.3), sw: 1.2 })}
        {ring(5, roundPetal(62, 36), `url(#${u}a)`, { offset: 54, stroke: shade(c1, -0.3), sw: 1.2 })}
        {ring(4, roundPetal(40, 26), `url(#${u}a)`, { offset: 10, stroke: shade(c1, -0.35), sw: 1.2 })}
      </g>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 44} 116) scale(0.2)`}>
          {ring(6, roundPetal(86, 44), `url(#${u}a)`, { offset: 0, stroke: shade(c1, -0.25), sw: 1.4 })}
        </g>
      ))}
    </g>
  ),
};

const garlandJasmine: AssetDef = {
  id: "ronce-melati", name: "Ronce Melati", cat: "rangkaian", tags: "ronce melati untaian jawa sunda pengantin", w: 300, h: 120, c1: "#fdfbf4", c2: "#7d8f6a",
  draw: (c1, c2) => (
    <g>
      <path d="M8 14 Q 150 120 292 14" fill="none" stroke={shade(c2, -0.1)} strokeWidth={1.2} />
      {Array.from({ length: 19 }, (_, i) => {
        const t = i / 18, x = 8 + 284 * t, y = 14 + (1 - (2 * t - 1) ** 2) * 53;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(0.2) rotate(${i * 17})`}>
            {ring(8, petalPath(60, 16, 0.05), c1, { offset: 22, stroke: shade(c1, -0.25), sw: 3 })}
            <circle r={8} fill={shade(c2, 0.5)} />
          </g>
        );
      })}
      {[0, 1].map((s) => (
        <g key={s} transform={`translate(${s ? 292 : 8} 14)`}>
          {[0, 1, 2, 3].map((k) => <ellipse key={k} cx={0} cy={10 + k * 11} rx={4.4} ry={5.6} fill={c1} stroke={shade(c1, -0.25)} strokeWidth={0.6} />)}
        </g>
      ))}
    </g>
  ),
};

const petals: AssetDef = {
  id: "kelopak-jatuh", name: "Kelopak Berguguran", cat: "rangkaian", tags: "kelopak petal jatuh tabur", w: 220, h: 220, c1: "#e7aab0", c2: "#7d8f6a",
  draw: (c1, _c2, u) => (
    <g>
      <defs>{petalGrad(`${u}a`, c1, 0.5, -0.2)}</defs>
      {[[30, 40, 20, 1], [120, 24, 120, 0.8], [190, 70, 200, 1.1], [70, 120, 300, 0.9], [160, 150, 60, 0.7], [40, 190, 160, 0.85], [130, 196, 250, 1], [100, 90, 30, 0.6]].map(([x, y, r, s], i) => (
        <path key={i} d={roundPetal(26, 14)} fill={`url(#${u}a)`} stroke={shade(c1, -0.2)} strokeWidth={0.4} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} />
      ))}
    </g>
  ),
};

const floralBorder: AssetDef = {
  id: "bunga-mendatar", name: "Rangkaian Mendatar", cat: "rangkaian", tags: "rangkaian mendatar border atas bawah bunga", w: 380, h: 110, c1: "#d99aa3", c2: "#7d8f6a",
  draw: (c1, c2, u) => (
    <g>
      <defs>{petalGrad(`${u}a`, c1, 0.45, -0.25)}{petalGrad(`${u}b`, shade(c1, 0.3), 0.4, -0.2)}</defs>
      <g transform="translate(190 60) rotate(-90)">{sprig(170, 6, 30, 9, shade(c2, -0.25), c2, 0.06)}</g>
      <g transform="translate(190 60) rotate(90)">{sprig(170, 6, 30, 9, shade(c2, -0.25), shade(c2, 0.12), 0.06)}</g>
      <g transform="translate(190 56) scale(0.4)">
        {ring(5, roundPetal(86, 46), `url(#${u}a)`, { offset: 18, stroke: shade(c1, -0.3), sw: 1 })}
        {ring(5, roundPetal(62, 36), `url(#${u}a)`, { offset: 54, stroke: shade(c1, -0.3), sw: 1 })}
        {ring(4, roundPetal(40, 26), `url(#${u}a)`, { offset: 10, stroke: shade(c1, -0.35), sw: 1 })}
      </g>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${190 + s * 58} 62) scale(0.26)`}>
          {ring(6, roundPetal(86, 44), `url(#${u}b)`, { offset: s * 10, stroke: shade(c1, -0.2), sw: 1.4 })}
          {ring(5, roundPetal(54, 30), `url(#${u}b)`, { offset: 20, stroke: shade(c1, -0.25), sw: 1.4 })}
        </g>
      ))}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${190 + s * 108} 56) scale(0.14)`}>{ring(8, petalPath(66, 17, 0.05), "#fffaf0", { offset: 22, stroke: shade(c1, -0.1), sw: 2 })}<circle r={8} fill={shade(c2, 0.4)} /></g>
      ))}
    </g>
  ),
};

export const FLOWER_ASSETS: AssetDef[] = [
  rose, peony, jasmine, frangipani, orchid, lotus, hibiscus, daisy, tulip, magnolia, bud,
  eucalyptus, fern, olive, monstera, palmLeaf, ivy,
  bouquetCorner, wreath, halfWreath, garlandJasmine, petals, floralBorder,
];
