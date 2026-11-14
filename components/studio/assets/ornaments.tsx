// Bingkai, pemisah, dan hiasan kecil. Garis tipis berkilau emas: elegan tanpa berlebihan.

import { type AssetDef, corners, foil, leafPath, petalGrad, petalPath, ring, roundPetal, shade } from "./kit";

// ---------- Bingkai ----------

const frameDouble: AssetDef = {
  id: "bingkai-ganda", name: "Bingkai Garis Ganda", cat: "bingkai", tags: "bingkai frame garis ganda klasik", w: 300, h: 420, c1: "#b08a4a",
  draw: (c1, _c2, u) => (
    <g fill="none" stroke={`url(#${u}f)`}>
      <defs>{foil(`${u}f`, c1)}</defs>
      <rect x="6" y="6" width="288" height="408" strokeWidth={2.4} />
      <rect x="16" y="16" width="268" height="388" strokeWidth={0.9} />
      {corners(300, 420, () => <path d="M16 40 L 16 16 L 40 16 M24 24 l 10 10" strokeWidth={1.6} />)}
    </g>
  ),
};

const frameArch: AssetDef = {
  id: "bingkai-lengkung", name: "Bingkai Lengkung", cat: "bingkai", tags: "bingkai arch lengkung foto pintu", w: 260, h: 380, c1: "#b08a4a",
  draw: (c1, _c2, u) => (
    <g fill="none" stroke={`url(#${u}f)`}>
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M8 376 L 8 130 A 122 122 0 0 1 252 130 L 252 376 Z" strokeWidth={2.4} />
      <path d="M20 376 L 20 132 A 110 110 0 0 1 240 132 L 240 376" strokeWidth={0.9} />
      <circle cx="130" cy="8" r="3.5" fill={`url(#${u}f)`} />
    </g>
  ),
};

const frameOrnate: AssetDef = {
  id: "bingkai-ukir", name: "Bingkai Ukir", cat: "bingkai", tags: "bingkai ukir ornamen sudut mewah", w: 300, h: 420, c1: "#b08a4a",
  draw: (c1, _c2, u) => (
    <g fill="none" stroke={`url(#${u}f)`} strokeLinecap="round">
      <defs>{foil(`${u}f`, c1)}</defs>
      <rect x="22" y="22" width="256" height="376" strokeWidth={1.2} />
      {corners(300, 420, () => (
        <g>
          <path d="M8 70 C 8 30 30 8 70 8" strokeWidth={2.2} />
          <path d="M22 60 C 26 38 38 26 60 22" strokeWidth={1} />
          <path d="M14 14 C 30 20 34 34 28 44 C 22 52 12 46 16 38 C 20 32 28 36 26 42" strokeWidth={1.4} />
          <path d="M70 8 C 86 8 96 16 100 24 M8 70 C 8 86 16 96 24 100" strokeWidth={1.2} />
          <circle cx="100" cy="24" r="2.2" fill={`url(#${u}f)`} />
          <circle cx="24" cy="100" r="2.2" fill={`url(#${u}f)`} />
        </g>
      ))}
      <path d="M130 22 c 6 -10 14 -10 20 0 c 6 -10 14 -10 20 0" strokeWidth={1.2} />
      <path d="M130 398 c 6 10 14 10 20 0 c 6 10 14 10 20 0" strokeWidth={1.2} />
    </g>
  ),
};

const frameCircle: AssetDef = {
  id: "bingkai-bulat", name: "Bingkai Bulat", cat: "bingkai", tags: "bingkai bulat lingkaran monogram foto", w: 240, h: 240, c1: "#b08a4a",
  draw: (c1, _c2, u) => (
    <g fill="none" stroke={`url(#${u}f)`} transform="translate(120 120)">
      <defs>{foil(`${u}f`, c1)}</defs>
      <circle r="112" strokeWidth={2.4} />
      <circle r="102" strokeWidth={0.8} strokeDasharray="1 5" strokeLinecap="round" />
      <circle r="94" strokeWidth={1} />
      {[0, 90, 180, 270].map((a) => <path key={a} d="M-6 -112 L 0 -122 L 6 -112 Z" fill={`url(#${u}f)`} transform={`rotate(${a})`} />)}
    </g>
  ),
};

const frameFloral: AssetDef = {
  id: "bingkai-bunga", name: "Bingkai Bunga", cat: "bingkai", tags: "bingkai bunga sudut floral mawar", w: 300, h: 420, c1: "#d99aa3", c2: "#7d8f6a",
  draw: (c1, c2, u) => (
    <g>
      <defs>{petalGrad(`${u}a`, c1, 0.45, -0.25)}{foil(`${u}f`, "#b08a4a")}</defs>
      <rect x="18" y="18" width="264" height="384" fill="none" stroke={`url(#${u}f)`} strokeWidth={1.2} />
      {[[0, 0, 1, 1], [300, 420, -1, -1]].map(([x, y, sx, sy], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
          {[10, 50, 80].map((a, k) => (
            <g key={a} transform={`translate(24 24) rotate(${a + 90})`}>
              {Array.from({ length: 6 }, (_, j) => (
                <path key={j} d={leafPath(22 - j * 2, 6)} fill={k % 2 ? c2 : shade(c2, 0.12)} transform={`translate(0 ${-14 - j * 16}) rotate(${j % 2 ? 50 : -50})`} />
              ))}
            </g>
          ))}
          <g transform="translate(34 34) scale(0.36)">
            {ring(5, roundPetal(86, 46), `url(#${u}a)`, { offset: 18, stroke: shade(c1, -0.3), sw: 1 })}
            {ring(5, roundPetal(62, 36), `url(#${u}a)`, { offset: 54, stroke: shade(c1, -0.3), sw: 1 })}
            {ring(4, roundPetal(40, 26), `url(#${u}a)`, { offset: 10, stroke: shade(c1, -0.35), sw: 1 })}
          </g>
          <g transform="translate(78 20) scale(0.2)">{ring(6, roundPetal(86, 44), `url(#${u}a)`, { offset: 0, stroke: shade(c1, -0.25), sw: 2 })}</g>
          <g transform="translate(20 80) scale(0.18)">{ring(6, roundPetal(86, 44), `url(#${u}a)`, { offset: 20, stroke: shade(c1, -0.25), sw: 2 })}</g>
        </g>
      ))}
    </g>
  ),
};

const frameScallop: AssetDef = {
  id: "bingkai-renda", name: "Bingkai Renda", cat: "bingkai", tags: "bingkai renda lace scallop lembut", w: 300, h: 420, c1: "#b08a4a",
  draw: (c1) => {
    const top = Array.from({ length: 14 }, (_, i) => `a 10 10 0 0 1 20 0`).join(" ");
    const side = Array.from({ length: 19 }, () => `a 10 10 0 0 1 0 20`).join(" ");
    return (
      <g fill="none" stroke={c1} strokeWidth={1.2}>
        <path d={`M10 20 ${top}`} />
        <path d={`M10 400 ${top.replace(/0 1 20 0/g, "0 0 20 0")}`} />
        <path d={`M10 20 ${side.replace(/0 1 0 20/g, "0 0 0 20")}`} />
        <path d={`M290 20 ${side}`} />
        <rect x="22" y="32" width="256" height="356" strokeDasharray="2 4" />
      </g>
    );
  },
};

const monogram: AssetDef = {
  id: "monogram", name: "Lingkar Monogram", cat: "bingkai", tags: "monogram inisial lingkar daun nama", w: 220, h: 220, c1: "#b08a4a", c2: "#7d8f6a",
  draw: (c1, c2, u) => (
    <g transform="translate(110 110)">
      <defs>{foil(`${u}f`, c1)}</defs>
      <circle r="84" fill="none" stroke={`url(#${u}f)`} strokeWidth={1.4} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          {Array.from({ length: 11 }, (_, i) => {
            const a = 200 + i * 13;
            return <path key={i} d={leafPath(20, 6)} fill={i % 2 ? c2 : shade(c2, 0.15)} transform={`rotate(${a}) translate(0 -96) rotate(${100})`} />;
          })}
        </g>
      ))}
      <path d="M-10 -96 L 0 -104 L 10 -96 L 0 -88 Z" fill={`url(#${u}f)`} />
    </g>
  ),
};

// ---------- Pemisah ----------

const dividerSimple: AssetDef = {
  id: "pemisah-hati", name: "Pemisah Hati", cat: "pemisah", tags: "pemisah garis hati divider", w: 300, h: 40, c1: "#b08a4a",
  draw: (c1, _c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M10 20 L 126 20 M174 20 L 290 20" stroke={`url(#${u}f)`} strokeWidth={1.2} />
      <path d="M150 30 C 130 18 136 4 150 12 C 164 4 170 18 150 30 Z" fill={`url(#${u}f)`} />
      <circle cx="10" cy="20" r="2" fill={`url(#${u}f)`} /><circle cx="290" cy="20" r="2" fill={`url(#${u}f)`} />
    </g>
  ),
};

const dividerFlourish: AssetDef = {
  id: "pemisah-sulur", name: "Pemisah Sulur", cat: "pemisah", tags: "pemisah sulur flourish kaligrafi garis", w: 320, h: 60, c1: "#b08a4a",
  draw: (c1, _c2, u) => (
    <g fill="none" stroke={`url(#${u}f)`} strokeLinecap="round">
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M160 30 C 140 8 110 10 104 28 C 100 42 118 46 122 34 C 124 26 114 24 112 30" strokeWidth={1.6} />
      <path d="M160 30 C 180 8 210 10 216 28 C 220 42 202 46 198 34 C 196 26 206 24 208 30" strokeWidth={1.6} />
      <path d="M104 28 C 80 36 50 34 14 30 M216 28 C 240 36 270 34 306 30" strokeWidth={1.1} />
      <path d="M160 30 L 152 40 L 160 50 L 168 40 Z" fill={`url(#${u}f)`} strokeWidth={0.5} />
    </g>
  ),
};

const dividerDots: AssetDef = {
  id: "pemisah-titik", name: "Pemisah Titik", cat: "pemisah", tags: "pemisah titik wajik minimal", w: 260, h: 24, c1: "#b08a4a",
  draw: (c1) => (
    <g fill={c1}>
      <path d="M130 4 L 138 12 L 130 20 L 122 12 Z" />
      {[1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={130 - i * 16} cy={12} r={2.4 - i * 0.3} />)}
      {[1, 2, 3, 4, 5, 6].map((i) => <circle key={`r${i}`} cx={130 + i * 16} cy={12} r={2.4 - i * 0.3} />)}
    </g>
  ),
};

const dividerLeaf: AssetDef = {
  id: "pemisah-daun", name: "Pemisah Daun", cat: "pemisah", tags: "pemisah daun ranting hijau", w: 300, h: 50, c1: "#b08a4a", c2: "#7d8f6a",
  draw: (c1, c2) => (
    <g>
      <path d="M20 25 L 280 25" stroke={c1} strokeWidth={0.9} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(150 25) scale(${s} 1)`}>
          {Array.from({ length: 5 }, (_, i) => (
            <g key={i}>
              <path d={leafPath(16, 5)} fill={c2} transform={`translate(${14 + i * 14} 0) rotate(${-60})`} />
              <path d={leafPath(16, 5)} fill={shade(c2, 0.15)} transform={`translate(${14 + i * 14} 0) rotate(${-120})`} />
            </g>
          ))}
        </g>
      ))}
      <circle cx="150" cy="25" r="4.5" fill={c1} />
    </g>
  ),
};

const dividerJavanese: AssetDef = {
  id: "pemisah-jawa", name: "Pemisah Jawa", cat: "pemisah", tags: "pemisah jawa ukiran klasik keraton", w: 320, h: 50, c1: "#b08a4a",
  draw: (c1, _c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M10 25 L 118 25 M202 25 L 310 25" stroke={`url(#${u}f)`} strokeWidth={1} />
      <path d="M118 25 C 130 10 146 10 160 25 C 174 10 190 10 202 25 C 190 40 174 40 160 25 C 146 40 130 40 118 25 Z" fill="none" stroke={`url(#${u}f)`} strokeWidth={1.6} />
      <path d="M160 14 L 166 25 L 160 36 L 154 25 Z" fill={`url(#${u}f)`} />
      {[-1, 1].map((s) => <path key={s} d="M0 0 c 6 -8 14 -8 16 0 c -4 -4 -10 -4 -16 0" fill={`url(#${u}f)`} transform={`translate(${160 + s * 70} 25) scale(${s} 1)`} />)}
    </g>
  ),
};

// ---------- Hiasan ----------

const rings2: AssetDef = {
  id: "cincin", name: "Sepasang Cincin", cat: "hiasan", tags: "cincin rings nikah pasangan", w: 200, h: 140, c1: "#c9a24a",
  draw: (c1, _c2, u) => (
    <g fill="none">
      <defs>{foil(`${u}f`, c1)}</defs>
      <circle cx="78" cy="80" r="46" stroke={`url(#${u}f)`} strokeWidth={9} />
      <circle cx="122" cy="80" r="46" stroke={`url(#${u}f)`} strokeWidth={9} />
      <path d="M100 14 L 110 26 L 100 38 L 90 26 Z" fill="#eaf6ff" stroke={shade(c1, -0.2)} strokeWidth={1} />
    </g>
  ),
};

const heart: AssetDef = {
  id: "hati", name: "Hati", cat: "hiasan", tags: "hati heart cinta", w: 120, h: 110, c1: "#c9737c",
  draw: (c1, _c2, u) => (
    <g>
      <defs>{petalGrad(`${u}a`, c1, 0.35, -0.2)}</defs>
      <path d="M60 104 C 0 64 0 10 34 8 C 48 7 56 18 60 26 C 64 18 72 7 86 8 C 120 10 120 64 60 104 Z" fill={`url(#${u}a)`} />
    </g>
  ),
};

const sparkle: AssetDef = {
  id: "kilau", name: "Kilau", cat: "hiasan", tags: "kilau sparkle bintang kecil glitter", w: 160, h: 160, c1: "#c9a24a",
  draw: (c1, _c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      {[[80, 80, 1], [30, 34, 0.4], [130, 40, 0.32], [128, 126, 0.42], [36, 128, 0.28]].map(([x, y, s], i) => (
        <path key={i} d="M0 -60 C 6 -10 10 -6 60 0 C 10 6 6 10 0 60 C -6 10 -10 6 -60 0 C -10 -6 -6 -10 0 -60 Z" fill={`url(#${u}f)`} transform={`translate(${x} ${y}) scale(${s})`} />
      ))}
    </g>
  ),
};

const ribbon: AssetDef = {
  id: "pita", name: "Pita Nama", cat: "hiasan", tags: "pita banner ribbon label judul", w: 320, h: 90, c1: "#b08a4a", c2: "#8a5a3c",
  draw: (c1, c2) => (
    <g>
      <path d="M8 34 L 48 34 L 48 80 L 8 80 L 24 57 Z" fill={shade(c2, -0.1)} />
      <path d="M312 34 L 272 34 L 272 80 L 312 80 L 296 57 Z" fill={shade(c2, -0.1)} />
      <path d="M48 80 L 64 70 L 48 70 Z M272 80 L 256 70 L 272 70 Z" fill={shade(c2, -0.4)} />
      <path d="M48 20 C 120 8 200 8 272 20 L 272 70 C 200 58 120 58 48 70 Z" fill={c1} />
      <path d="M58 28 C 124 18 196 18 262 28 M58 62 C 124 52 196 52 262 62" stroke={shade(c1, 0.4)} strokeWidth={1} fill="none" />
    </g>
  ),
};

const waxSeal: AssetDef = {
  id: "segel-lilin", name: "Segel Lilin", cat: "hiasan", tags: "segel lilin wax seal amplop", w: 140, h: 140, c1: "#8a2b2b", c2: "#c9a24a",
  draw: (c1, c2, u) => (
    <g transform="translate(70 70)">
      <defs>{petalGrad(`${u}a`, c1, 0.25, -0.35)}</defs>
      <path d="M0 -62 C 18 -64 30 -56 40 -48 C 56 -42 62 -26 62 -8 C 66 10 58 28 46 40 C 36 56 18 64 0 62 C -20 66 -36 56 -46 44 C -62 32 -66 12 -62 -6 C -64 -24 -54 -42 -40 -50 C -28 -60 -14 -62 0 -62 Z" fill={`url(#${u}a)`} />
      <circle r="42" fill="none" stroke={shade(c1, -0.35)} strokeWidth={2} />
      <circle r="36" fill="none" stroke={shade(c1, 0.25)} strokeWidth={1} />
      <path d="M0 22 C -26 4 -24 -18 -10 -20 C -4 -21 -1 -16 0 -12 C 1 -16 4 -21 10 -20 C 24 -18 26 4 0 22 Z" fill={c2} />
    </g>
  ),
};

const butterfly: AssetDef = {
  id: "kupu-kupu", name: "Kupu-kupu", cat: "hiasan", tags: "kupu kupu butterfly taman", w: 160, h: 130, c1: "#c9a24a", c2: "#e7aab0",
  draw: (c1, c2, u) => (
    <g transform="translate(80 66)">
      <defs>{petalGrad(`${u}a`, c2, 0.4, -0.3)}</defs>
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <path d="M2 -4 C 20 -56 70 -64 72 -30 C 74 -8 40 4 2 0 Z" fill={`url(#${u}a)`} stroke={c1} strokeWidth={1.2} />
          <path d="M2 4 C 30 8 58 22 50 46 C 42 64 12 46 2 10 Z" fill={`url(#${u}a)`} stroke={c1} strokeWidth={1.2} />
          <circle cx={46} cy={-30} r={5} fill={c1} opacity={0.7} />
        </g>
      ))}
      <path d="M0 -14 L 0 40" stroke={shade(c1, -0.4)} strokeWidth={4} strokeLinecap="round" />
      <path d="M0 -14 C -6 -30 -14 -38 -20 -40 M0 -14 C 6 -30 14 -38 20 -40" stroke={shade(c1, -0.4)} strokeWidth={1.2} fill="none" />
    </g>
  ),
};

const dove: AssetDef = {
  id: "merpati", name: "Merpati", cat: "hiasan", tags: "merpati burung dove damai", w: 200, h: 150, c1: "#ffffff", c2: "#c9a24a",
  draw: (c1, c2) => (
    <g stroke={shade(c1, -0.25)} strokeWidth={1}>
      <path d="M40 92 C 60 70 96 66 120 76 C 136 64 156 60 172 66 C 160 70 150 78 146 88 C 140 112 112 126 80 120 C 62 116 48 104 40 92 Z" fill={c1} />
      <path d="M96 78 C 90 40 70 14 40 6 C 60 30 64 56 70 78 Z" fill={shade(c1, -0.04)} />
      <path d="M110 76 C 116 44 140 22 168 18 C 152 40 146 60 132 80 Z" fill={shade(c1, -0.08)} />
      <path d="M40 92 L 12 84 L 26 98 L 8 108 L 46 104 Z" fill={c1} />
      <path d="M172 66 L 186 66 L 174 72 Z" fill={c2} stroke="none" />
      <circle cx="160" cy="68" r="1.8" fill="#333" stroke="none" />
      <path d="M186 66 C 192 56 198 52 198 46" stroke={c2} strokeWidth={1.4} fill="none" />
    </g>
  ),
};

const bow: AssetDef = {
  id: "pita-simpul", name: "Pita Simpul", cat: "hiasan", tags: "pita simpul bow kado", w: 160, h: 120, c1: "#d99aa3",
  draw: (c1, _c2, u) => (
    <g transform="translate(80 50)">
      <defs>{petalGrad(`${u}a`, c1, 0.35, -0.25)}</defs>
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <path d="M6 0 C 30 -40 72 -36 70 -8 C 68 18 30 16 6 0 Z" fill={`url(#${u}a)`} stroke={shade(c1, -0.3)} strokeWidth={1} />
          <path d="M6 4 C 18 30 26 52 40 66 L 28 64 L 22 72 C 14 50 6 26 2 6 Z" fill={`url(#${u}a)`} stroke={shade(c1, -0.3)} strokeWidth={1} />
        </g>
      ))}
      <ellipse rx="12" ry="14" fill={shade(c1, -0.12)} stroke={shade(c1, -0.35)} strokeWidth={1} />
    </g>
  ),
};

const quoteMark: AssetDef = {
  id: "petik", name: "Tanda Kutip", cat: "hiasan", tags: "kutip quote ayat kata mutiara", w: 120, h: 90, c1: "#b08a4a",
  draw: (c1) => (
    <g fill={c1}>
      <path d="M8 84 C 8 40 26 12 54 4 L 58 14 C 40 22 32 38 32 52 C 46 52 54 60 54 70 C 54 80 46 86 34 86 C 20 86 8 84 8 84 Z" />
      <path d="M66 84 C 66 40 84 12 112 4 L 116 14 C 98 22 90 38 90 52 C 104 52 112 60 112 70 C 112 80 104 86 92 86 C 78 86 66 84 66 84 Z" />
    </g>
  ),
};

const sunburst: AssetDef = {
  id: "sinar", name: "Pancaran Sinar", cat: "hiasan", tags: "sinar sunburst art deco pancaran", w: 240, h: 130, c1: "#c9a24a",
  draw: (c1, _c2, u) => (
    <g transform="translate(120 126)">
      <defs>{foil(`${u}f`, c1)}</defs>
      {Array.from({ length: 19 }, (_, i) => (
        <path key={i} d={i % 2 ? "M0 -24 L 3 -112 L -3 -112 Z" : "M0 -24 L 2 -88 L -2 -88 Z"} fill={`url(#${u}f)`} transform={`rotate(${-90 + i * 10})`} />
      ))}
      <path d="M-22 0 A 22 22 0 0 1 22 0 Z" fill={`url(#${u}f)`} />
    </g>
  ),
};

const blossomTiny: AssetDef = {
  id: "bunga-mungil", name: "Bunga Mungil", cat: "hiasan", tags: "bunga kecil mungil sakura tabur", w: 120, h: 120, c1: "#f2b8c6", c2: "#c9a24a",
  draw: (c1, c2, u) => (
    <g transform="translate(60 60)">
      <defs>{petalGrad(`${u}a`, c1, 0.45, -0.15)}</defs>
      {ring(5, "M0 0 C -22 -10 -26 -40 -8 -50 L 0 -42 L 8 -50 C 26 -40 22 -10 0 0 Z", `url(#${u}a)`, { stroke: shade(c1, -0.25), sw: 0.6 })}
      {ring(10, petalPath(16, 1.2, 0), c2, { offset: 18 })}
      <circle r={5} fill={c2} />
    </g>
  ),
};

export const ORNAMENT_ASSETS: AssetDef[] = [
  frameDouble, frameArch, frameOrnate, frameCircle, frameFloral, frameScallop, monogram,
  dividerSimple, dividerFlourish, dividerDots, dividerLeaf, dividerJavanese,
  rings2, heart, sparkle, ribbon, waxSeal, butterfly, dove, bow, quoteMark, sunburst, blossomTiny,
];
