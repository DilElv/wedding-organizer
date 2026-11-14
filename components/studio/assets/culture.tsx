// Aset budaya Nusantara dan islami. c1 = warna utama (biasanya emas), c2 = warna pendamping.

import { type AssetDef, foil, shade } from "./kit";

const gunungan: AssetDef = {
  id: "gunungan", name: "Gunungan Wayang", cat: "budaya", tags: "gunungan kayon wayang jawa pembuka", w: 200, h: 280, c1: "#b08a4a", c2: "#6b2c2c",
  draw: (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      {/* Siluet kayon: runcing di puncak, melebar di bawah. */}
      <path d="M100 6 C 128 40 168 92 186 150 C 196 186 192 214 178 236 L 22 236 C 8 214 4 186 14 150 C 32 92 72 40 100 6 Z" fill={`url(#${u}f)`} stroke={shade(c1, -0.4)} strokeWidth={1.2} />
      <path d="M100 26 C 122 56 154 100 168 150 C 176 180 172 204 162 222 L 38 222 C 28 204 24 180 32 150 C 46 100 78 56 100 26 Z" fill={c2} />
      {/* Pohon hayat */}
      <path d="M100 214 L 100 60" stroke={`url(#${u}f)`} strokeWidth={4} strokeLinecap="round" />
      {[80, 108, 136, 164].map((y, i) => (
        <g key={y} fill="none" stroke={`url(#${u}f)`} strokeWidth={2.2} strokeLinecap="round">
          <path d={`M100 ${y} C ${84 - i * 6} ${y - 4} ${70 - i * 8} ${y + 10} ${74 - i * 6} ${y + 22}`} />
          <path d={`M100 ${y} C ${116 + i * 6} ${y - 4} ${130 + i * 8} ${y + 10} ${126 + i * 6} ${y + 22}`} />
          <circle cx={74 - i * 6} cy={y + 24} r={3} fill={`url(#${u}f)`} />
          <circle cx={126 + i * 6} cy={y + 24} r={3} fill={`url(#${u}f)`} />
        </g>
      ))}
      {/* Gerbang di kaki gunungan */}
      <path d="M76 222 L 76 196 Q 100 180 124 196 L 124 222 Z" fill={`url(#${u}f)`} />
      <path d="M86 222 L 86 202 Q 100 194 114 202 L 114 222 Z" fill={shade(c2, -0.2)} />
      <rect x="18" y="236" width="164" height="14" rx="3" fill={`url(#${u}f)`} />
      <rect x="40" y="250" width="120" height="22" rx="4" fill={shade(c1, -0.2)} />
    </g>
  ),
};

const kawung: AssetDef = {
  id: "kawung", name: "Motif Kawung", cat: "budaya", tags: "kawung batik jawa motif empat kelopak", w: 200, h: 200, c1: "#b08a4a", c2: "#f6efe3",
  draw: (c1, c2) => {
    const cells = [0, 1, 2, 3];
    return (
      <g>
        <rect width="200" height="200" fill={c2} />
        {cells.flatMap((r) => cells.map((c) => (
          <g key={`${r}${c}`} transform={`translate(${c * 50 + 25} ${r * 50 + 25})`}>
            {[0, 90, 180, 270].map((a) => (
              <ellipse key={a} cx={0} cy={-12} rx={8} ry={12.5} fill={c1} transform={`rotate(${a + 45})`} />
            ))}
            {[0, 90, 180, 270].map((a) => (
              <ellipse key={`i${a}`} cx={0} cy={-12} rx={3} ry={6} fill={c2} transform={`rotate(${a + 45})`} />
            ))}
            <circle r={2.4} fill={c1} />
          </g>
        )))}
      </g>
    );
  },
};

const parang: AssetDef = {
  id: "parang", name: "Motif Parang", cat: "budaya", tags: "parang batik jawa diagonal ombak keris", w: 200, h: 200, c1: "#6b4a2b", c2: "#f3e8d6",
  draw: (c1, c2, u) => (
    <g>
      <defs>
        <clipPath id={`${u}c`}><rect width="200" height="200" /></clipPath>
      </defs>
      <rect width="200" height="200" fill={c2} />
      <g clipPath={`url(#${u}c)`}>
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i} transform={`translate(${i * 46 - 160} 0) rotate(45 100 100)`}>
            <rect x="96" y="-60" width="10" height="320" fill={c1} />
            {Array.from({ length: 9 }, (_, k) => (
              <path key={k} d="M0 0 C 14 -8 26 -2 30 10 C 22 6 12 6 0 0 Z" fill={c1} transform={`translate(106 ${-50 + k * 36}) `} />
            ))}
            {Array.from({ length: 9 }, (_, k) => (
              <path key={`b${k}`} d="M0 0 C -14 8 -26 2 -30 -10 C -22 -6 -12 -6 0 0 Z" fill={c1} transform={`translate(96 ${-32 + k * 36})`} />
            ))}
            {Array.from({ length: 9 }, (_, k) => <circle key={`d${k}`} cx={124} cy={-38 + k * 36} r={2.6} fill={c1} />)}
          </g>
        ))}
      </g>
    </g>
  ),
};

const megaMendung: AssetDef = {
  id: "mega-mendung", name: "Mega Mendung", cat: "budaya", tags: "mega mendung cirebon awan batik biru", w: 280, h: 140, c1: "#2f5d8c", c2: "#f3efe6",
  draw: (c1, c2) => {
    const tones = [shade(c1, 0.75), shade(c1, 0.5), shade(c1, 0.25), c1, shade(c1, -0.3)];
    const cloud = (s: number) =>
      `M ${-120 * s} 0 C ${-120 * s} ${-36 * s} ${-80 * s} ${-44 * s} ${-64 * s} ${-28 * s} C ${-62 * s} ${-64 * s} ${-14 * s} ${-74 * s} 0 ${-46 * s} C ${14 * s} ${-74 * s} ${62 * s} ${-64 * s} ${64 * s} ${-28 * s} C ${80 * s} ${-44 * s} ${120 * s} ${-36 * s} ${120 * s} 0 Z`;
    return (
      <g transform="translate(140 122)">
        {tones.map((t, i) => <path key={i} d={cloud(1 - i * 0.17)} fill={t} stroke={c2} strokeWidth={1.4} transform={`translate(0 ${-i * 4})`} />)}
        <path d={cloud(0.18)} fill={c2} transform="translate(0 -22)" />
      </g>
    );
  },
};

const gadang: AssetDef = {
  id: "rumah-gadang", name: "Atap Rumah Gadang", cat: "budaya", tags: "rumah gadang minang padang gonjong atap", w: 300, h: 180, c1: "#6b2c2c", c2: "#c9a24a",
  draw: (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c2)}</defs>
      {/* Gonjong: atap melengkung tajam bertingkat. */}
      <path d="M8 98 C 40 92 52 40 40 6 C 70 36 82 78 104 86 C 118 60 128 30 150 10 C 172 30 182 60 196 86 C 218 78 230 36 260 6 C 248 40 260 92 292 98 L 292 112 L 8 112 Z" fill={c1} />
      <path d="M8 98 C 40 92 52 40 40 6 M260 6 C 248 40 260 92 292 98 M104 86 C 118 60 128 30 150 10 C 172 30 182 60 196 86" fill="none" stroke={`url(#${u}f)`} strokeWidth={2} />
      <rect x="30" y="112" width="240" height="44" fill={shade(c1, 0.12)} />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`translate(${38 + i * 19.5} 116)`}>
          <path d="M0 0 L 8 0 L 4 10 Z M0 36 L 8 36 L 4 26 Z" fill={`url(#${u}f)`} />
          <path d="M4 12 L 8 18 L 4 24 L 0 18 Z" fill={`url(#${u}f)`} />
        </g>
      ))}
      <rect x="22" y="156" width="256" height="10" fill={`url(#${u}f)`} />
      {[60, 110, 190, 240].map((x) => <rect key={x} x={x} y={166} width={6} height={14} fill={shade(c1, -0.2)} />)}
    </g>
  ),
};

const siger: AssetDef = {
  id: "siger", name: "Siger Lampung", cat: "budaya", tags: "siger lampung mahkota pengantin", w: 260, h: 150, c1: "#c9a24a", c2: "#8a2b2b",
  draw: (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M10 140 C 40 132 220 132 250 140 L 246 120 C 216 112 44 112 14 120 Z" fill={`url(#${u}f)`} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 26 + i * 26, h = 92 - Math.abs(i - 4) * 14;
        return (
          <g key={i}>
            <path d={`M${x - 11} 120 C ${x - 12} ${120 - h * 0.5} ${x - 4} ${120 - h * 0.8} ${x} ${120 - h} C ${x + 4} ${120 - h * 0.8} ${x + 12} ${120 - h * 0.5} ${x + 11} 120 Z`} fill={`url(#${u}f)`} stroke={shade(c1, -0.35)} strokeWidth={0.7} />
            <circle cx={x} cy={120 - h * 0.45} r={3.2} fill={c2} />
            <circle cx={x} cy={120 - h - 4} r={3} fill={`url(#${u}f)`} />
          </g>
        );
      })}
    </g>
  ),
};

const keris: AssetDef = {
  id: "keris", name: "Keris", cat: "budaya", tags: "keris pusaka jawa luk", w: 80, h: 300, c1: "#9a9a9a", c2: "#b08a4a",
  draw: (c1, c2, u) => (
    <g transform="translate(40 0)">
      <defs>{foil(`${u}f`, c2)}{foil(`${u}b`, c1)}</defs>
      {/* Bilah ber-luk */}
      <path d="M-8 96 C 6 112 -14 128 0 144 C 14 160 -10 176 2 192 C 14 208 -8 224 2 240 C 8 256 4 276 0 296 C -4 278 -10 258 -8 242 C -20 226 2 210 -10 194 C -22 178 2 162 -12 146 C -24 130 0 114 -8 96 Z" fill={`url(#${u}b)`} stroke={shade(c1, -0.4)} strokeWidth={0.8} />
      <path d="M-20 92 C -10 80 14 80 22 92 C 12 100 -12 100 -20 92 Z" fill={`url(#${u}f)`} />
      {/* Hulu */}
      <path d="M-6 84 C -18 60 -6 30 6 20 C 12 38 22 52 12 70 C 8 78 4 84 -6 84 Z" fill={shade(c2, -0.35)} />
      <circle cx={0} cy={86} r={6} fill={`url(#${u}f)`} />
    </g>
  ),
};

const penjor: AssetDef = {
  id: "penjor", name: "Penjor Bali", cat: "budaya", tags: "penjor bali janur bambu melengkung", w: 180, h: 320, c1: "#e8c66a", c2: "#7d8f6a",
  draw: (c1, c2) => (
    <g>
      <path d="M40 316 C 40 200 60 80 160 20" fill="none" stroke={shade(c1, -0.35)} strokeWidth={5} strokeLinecap="round" />
      {Array.from({ length: 14 }, (_, i) => {
        const t = 0.3 + (i / 13) * 0.68, x = 40 + (1 - (1 - t) ** 2) * 120, y = 316 - t * 296;
        return <path key={i} d="M0 0 C -8 10 -6 26 0 34 C 6 26 8 10 0 0 Z" fill={i % 2 ? c1 : shade(c1, 0.3)} transform={`translate(${x} ${y}) rotate(${150 - i * 4})`} />;
      })}
      <g transform="translate(160 20)">
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d="M0 0 C -6 20 -4 50 0 70 C 4 50 6 20 0 0 Z" fill={i % 2 ? c1 : shade(c1, -0.1)} transform={`rotate(${-30 + i * 10})`} />
        ))}
        <circle r={7} fill={c2} />
      </g>
      <rect x="22" y="250" width="36" height="22" rx="3" fill={shade(c1, -0.2)} />
      <path d="M26 250 L 40 236 L 54 250 Z" fill={c1} />
    </g>
  ),
};

const janur: AssetDef = {
  id: "janur", name: "Janur Kuning", cat: "budaya", tags: "janur kuning pernikahan jawa melengkung", w: 200, h: 300, c1: "#e9cf6b", c2: "#7d8f6a",
  draw: (c1, c2) => (
    <g>
      <path d="M100 296 L 100 120" stroke={shade(c1, -0.4)} strokeWidth={5} strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => {
        const a = -80 + i * 20;
        return <path key={i} d="M0 0 C 18 -40 40 -80 44 -128 C 30 -86 10 -42 0 0 Z" fill={i % 2 ? c1 : shade(c1, 0.3)} transform={`translate(100 124) rotate(${a})`} />;
      })}
      {/* Anyaman ketupat di batang */}
      {[180, 214, 248].map((y) => (
        <g key={y} transform={`translate(100 ${y})`}>
          <path d="M0 -14 L 14 0 L 0 14 L -14 0 Z" fill={shade(c1, -0.05)} stroke={shade(c1, -0.4)} strokeWidth={0.8} />
          <path d="M-7 -7 L 7 7 M7 -7 L -7 7" stroke={shade(c1, -0.4)} strokeWidth={0.8} />
          <path d="M0 14 C -4 22 -10 26 -14 30 M0 14 C 4 22 10 26 14 30" fill="none" stroke={c1} strokeWidth={2} />
        </g>
      ))}
      <path d="M88 296 L 112 296" stroke={c2} strokeWidth={4} />
    </g>
  ),
};

const payung: AssetDef = {
  id: "payung", name: "Payung Adat", cat: "budaya", tags: "payung tedung bali jawa kerajaan", w: 200, h: 300, c1: "#c9a24a", c2: "#8a2b2b",
  draw: (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M100 30 C 40 34 12 74 8 96 L 192 96 C 188 74 160 34 100 30 Z" fill={c2} />
      <path d="M8 96 L 192 96 L 186 112 L 14 112 Z" fill={`url(#${u}f)`} />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${18 + i * 15} 112 L ${25.5 + i * 15} 128 L ${33 + i * 15} 112 Z`} fill={`url(#${u}f)`} />
      ))}
      {[40, 70, 100, 130, 160].map((x) => <path key={x} d={`M100 34 Q ${x} 60 ${x} 96`} fill="none" stroke={`url(#${u}f)`} strokeWidth={1.2} />)}
      <path d="M100 30 L 100 296" stroke={`url(#${u}f)`} strokeWidth={4} strokeLinecap="round" />
      <circle cx={100} cy={22} r={8} fill={`url(#${u}f)`} />
      <path d="M96 10 L 100 0 L 104 10 Z" fill={`url(#${u}f)`} />
    </g>
  ),
};

const candiBentar: AssetDef = {
  id: "candi-bentar", name: "Candi Bentar", cat: "budaya", tags: "candi bentar gapura bali gerbang terbelah", w: 300, h: 260, c1: "#b5835a", c2: "#5c3b26",
  draw: (c1, c2) => {
    const half = (
      <g>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const w = 110 - i * 13, y = 240 - i * 30;
          return (
            <g key={i}>
              <rect x={0} y={y - 26} width={w} height={26} fill={i % 2 ? c1 : shade(c1, -0.08)} stroke={c2} strokeWidth={1} />
              <path d={`M0 ${y - 26} L ${w} ${y - 26}`} stroke={c2} strokeWidth={2} />
              <path d={`M${w - 8} ${y - 30} l 6 -8 l 6 8 Z`} fill={c2} />
            </g>
          );
        })}
        <path d="M0 30 L 18 0 L 30 30 Z" fill={c2} />
      </g>
    );
    return (
      <g>
        <g transform="translate(10 6)">{half}</g>
        <g transform="translate(290 6) scale(-1 1)">{half}</g>
        <rect x="0" y="246" width="300" height="12" fill={c2} />
      </g>
    );
  },
};

const lungLungan: AssetDef = {
  id: "sulur-jawa", name: "Sulur Lung-lungan", cat: "budaya", tags: "sulur lung lungan ukiran jepara ornamen", w: 300, h: 120, c1: "#b08a4a", c2: "#7d8f6a",
  draw: (c1, _c2, u) => (
    <g fill="none" stroke={`url(#${u}f)`} strokeLinecap="round">
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M150 60 C 120 20 70 20 60 56 C 52 86 86 96 96 74 C 104 56 84 46 76 58" strokeWidth={3} />
      <path d="M150 60 C 180 20 230 20 240 56 C 248 86 214 96 204 74 C 196 56 216 46 224 58" strokeWidth={3} />
      <path d="M60 56 C 40 70 22 64 10 50 M240 56 C 260 70 278 64 290 50" strokeWidth={2.2} />
      <path d="M118 36 C 112 18 124 8 134 14 M182 36 C 188 18 176 8 166 14" strokeWidth={2} />
      <path d="M150 60 C 140 80 140 96 150 110 C 160 96 160 80 150 60 Z" fill={`url(#${u}f)`} strokeWidth={1} />
      <circle cx={150} cy={52} r={6} fill={`url(#${u}f)`} strokeWidth={0} />
      {[[30, 40], [270, 40], [100, 96], [200, 96]].map(([x, y]) => <path key={`${x}`} d={`M${x} ${y} c -6 -8 6 -14 8 -4 c 2 8 -8 10 -8 4`} strokeWidth={1.6} />)}
    </g>
  ),
};

const kipas: AssetDef = {
  id: "kipas", name: "Kipas Tradisional", cat: "budaya", tags: "kipas fan tradisional cina peranakan jawa", w: 260, h: 160, c1: "#b08a4a", c2: "#8a2b2b",
  draw: (c1, c2, u) => (
    <g transform="translate(130 150)">
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M-124 -20 A 128 128 0 0 1 124 -20 L 30 -6 A 32 32 0 0 0 -30 -6 Z" fill={c2} transform="rotate(0)" />
      {Array.from({ length: 15 }, (_, i) => {
        const a = -78 + i * (156 / 14);
        return <line key={i} x1={0} y1={0} x2={0} y2={-128} stroke={`url(#${u}f)`} strokeWidth={1.4} transform={`rotate(${a})`} />;
      })}
      <path d="M-124 -20 A 128 128 0 0 1 124 -20" fill="none" stroke={`url(#${u}f)`} strokeWidth={6} />
      <path d="M-74 -46 A 80 80 0 0 1 74 -46" fill="none" stroke={`url(#${u}f)`} strokeWidth={1.4} strokeDasharray="2 4" />
      <circle r={8} fill={`url(#${u}f)`} />
    </g>
  ),
};

const tumpal: AssetDef = {
  id: "tumpal", name: "Pinggiran Tumpal", cat: "budaya", tags: "tumpal pinggiran songket segitiga border", w: 360, h: 60, c1: "#b08a4a", c2: "#6b2c2c",
  draw: (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      <rect width="360" height="60" fill={c2} />
      <rect y="4" width="360" height="3" fill={`url(#${u}f)`} />
      <rect y="53" width="360" height="3" fill={`url(#${u}f)`} />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`translate(${i * 30} 10)`}>
          <path d="M2 40 L 15 2 L 28 40 Z" fill={`url(#${u}f)`} />
          <path d="M9 40 L 15 20 L 21 40 Z" fill={c2} />
          <circle cx={15} cy={30} r={1.8} fill={`url(#${u}f)`} />
        </g>
      ))}
    </g>
  ),
};

const songket: AssetDef = {
  id: "songket", name: "Motif Songket", cat: "budaya", tags: "songket palembang minang wajik emas tenun", w: 200, h: 200, c1: "#c9a24a", c2: "#7a1f2b",
  draw: (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      <rect width="200" height="200" fill={c2} />
      {[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => (
        <g key={`${r}${c}`} transform={`translate(${c * 50 + 25} ${r * 50 + 25})`}>
          <path d="M0 -22 L 22 0 L 0 22 L -22 0 Z" fill="none" stroke={`url(#${u}f)`} strokeWidth={1.6} />
          <path d="M0 -12 L 12 0 L 0 12 L -12 0 Z" fill={`url(#${u}f)`} />
          <path d="M0 -5 L 5 0 L 0 5 L -5 0 Z" fill={c2} />
          {[0, 90, 180, 270].map((a) => <circle key={a} cx={0} cy={-25} r={1.6} fill={`url(#${u}f)`} transform={`rotate(${a + 45})`} />)}
        </g>
      )))}
    </g>
  ),
};

const torajaSun: AssetDef = {
  id: "pa-barre-allo", name: "Pa'barre Allo Toraja", cat: "budaya", tags: "toraja matahari ukiran sulawesi", w: 200, h: 200, c1: "#c9a24a", c2: "#2b1d16",
  draw: (c1, c2) => (
    <g transform="translate(100 100)">
      <circle r={96} fill={c2} />
      {Array.from({ length: 16 }, (_, i) => <path key={i} d="M0 -90 L 10 -60 L -10 -60 Z" fill={c1} transform={`rotate(${i * 22.5})`} />)}
      <circle r={56} fill="none" stroke={c1} strokeWidth={4} />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -50 C 14 -40 14 -24 0 -16 C -14 -24 -14 -40 0 -50 Z" fill={shade(c1, -0.2)} transform={`rotate(${i * 45})`} />)}
      <circle r={12} fill={c1} />
    </g>
  ),
};

// ---------- Islami ----------

const rubElHizb: AssetDef = {
  id: "bintang-delapan", name: "Bintang Delapan", cat: "islami", tags: "bintang delapan rub el hizb islami geometri", w: 200, h: 200, c1: "#b08a4a", c2: "#1f4b45",
  draw: (c1, c2, u) => (
    <g transform="translate(100 100)">
      <defs>{foil(`${u}f`, c1)}</defs>
      <rect x="-64" y="-64" width="128" height="128" fill={c2} stroke={`url(#${u}f)`} strokeWidth={4} />
      <rect x="-64" y="-64" width="128" height="128" fill={c2} stroke={`url(#${u}f)`} strokeWidth={4} transform="rotate(45)" />
      <circle r={40} fill="none" stroke={`url(#${u}f)`} strokeWidth={2} />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -36 L 8 -18 L 0 -10 L -8 -18 Z" fill={`url(#${u}f)`} transform={`rotate(${i * 45})`} />)}
      <circle r={7} fill={`url(#${u}f)`} />
    </g>
  ),
};

const crescent: AssetDef = {
  id: "bulan-bintang", name: "Bulan Sabit", cat: "islami", tags: "bulan sabit bintang islami crescent", w: 200, h: 200, c1: "#c9a24a", c2: "#ffffff",
  draw: (c1, _c2, u) => (
    <g>
      <defs>
        {foil(`${u}f`, c1)}
        <mask id={`${u}m`}><rect width="200" height="200" fill="#fff" /><circle cx="122" cy="84" r="70" fill="#000" /></mask>
      </defs>
      <circle cx="96" cy="104" r="78" fill={`url(#${u}f)`} mask={`url(#${u}m)`} />
      <path d="M150 56 L 156 74 L 175 74 L 160 85 L 166 103 L 150 92 L 134 103 L 140 85 L 125 74 L 144 74 Z" fill={`url(#${u}f)`} />
    </g>
  ),
};

const dome: AssetDef = {
  id: "kubah-masjid", name: "Siluet Masjid", cat: "islami", tags: "masjid kubah menara siluet islami", w: 320, h: 200, c1: "#b08a4a", c2: "#1f4b45",
  draw: (c1, c2, u) => (
    <g>
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M110 120 C 110 70 140 52 160 40 C 180 52 210 70 210 120 Z" fill={c2} />
      <path d="M160 40 L 160 20" stroke={`url(#${u}f)`} strokeWidth={2.4} />
      <path d="M154 16 A 7 7 0 1 0 166 10 A 5 5 0 1 1 154 16" fill={`url(#${u}f)`} />
      {[[60, 90], [94, 104], [226, 104], [260, 90]].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x - 14} ${y + 30} C ${x - 14} ${y + 6} ${x - 4} ${y - 4} ${x} ${y - 10} C ${x + 4} ${y - 4} ${x + 14} ${y + 6} ${x + 14} ${y + 30} Z`} fill={c2} />
        </g>
      ))}
      {[30, 290].map((x) => (
        <g key={x}>
          <rect x={x - 7} y={50} width={14} height={140} fill={c2} />
          <path d={`M${x - 10} 52 L ${x} 24 L ${x + 10} 52 Z`} fill={c2} />
          <rect x={x - 10} y={90} width={20} height={5} fill={`url(#${u}f)`} />
        </g>
      ))}
      <rect x="40" y="120" width="240" height="70" fill={c2} />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M${66 + i * 32} 190 L ${66 + i * 32} 158 C ${66 + i * 32} 146 ${80 + i * 32} 146 ${80 + i * 32} 158 L ${80 + i * 32} 190 Z`} fill={`url(#${u}f)`} opacity={0.85} />
      ))}
      <rect x="20" y="188" width="280" height="6" fill={`url(#${u}f)`} />
    </g>
  ),
};

const lantern: AssetDef = {
  id: "lentera", name: "Lentera", cat: "islami", tags: "lentera fanoos lampu gantung ramadan", w: 120, h: 260, c1: "#c9a24a", c2: "#f7d77a",
  draw: (c1, c2, u) => (
    <g transform="translate(60 0)">
      <defs>
        {foil(`${u}f`, c1)}
        <radialGradient id={`${u}g`}><stop offset="0" stopColor="#fffbe8" /><stop offset="1" stopColor={c2} /></radialGradient>
      </defs>
      <path d="M0 0 L 0 50" stroke={`url(#${u}f)`} strokeWidth={1.4} />
      <circle cy={54} r={5} fill="none" stroke={`url(#${u}f)`} strokeWidth={2} />
      <path d="M-14 74 L 0 60 L 14 74 Z" fill={`url(#${u}f)`} />
      <path d="M-34 96 L -14 74 L 14 74 L 34 96 Z" fill={`url(#${u}f)`} />
      <path d="M-34 96 L -30 190 L 30 190 L 34 96 Z" fill={`url(#${u}g)`} stroke={`url(#${u}f)`} strokeWidth={3} />
      {[-12, 12].map((x) => <path key={x} d={`M${x} 96 L ${x * 0.9} 190`} stroke={`url(#${u}f)`} strokeWidth={2} />)}
      <path d="M-20 130 Q 0 112 20 130 L 20 170 L -20 170 Z" fill="none" stroke={shade(c1, -0.2)} strokeWidth={1.4} />
      <path d="M-34 190 L 34 190 L 24 206 L -24 206 Z" fill={`url(#${u}f)`} />
      <path d="M0 206 L 0 232" stroke={`url(#${u}f)`} strokeWidth={2} />
      <path d="M-6 232 L 6 232 L 0 252 Z" fill={`url(#${u}f)`} />
    </g>
  ),
};

const archIslamic: AssetDef = {
  id: "lengkung-islami", name: "Lengkung Islami", cat: "islami", tags: "lengkung arch mihrab islami bingkai", w: 240, h: 320, c1: "#b08a4a", c2: "#ffffff",
  draw: (c1, _c2, u) => (
    <g fill="none" stroke={`url(#${u}f)`}>
      <defs>{foil(`${u}f`, c1)}</defs>
      <path d="M12 316 L 12 120 C 12 70 60 50 90 36 C 108 28 116 16 120 4 C 124 16 132 28 150 36 C 180 50 228 70 228 120 L 228 316" strokeWidth={3} />
      <path d="M26 316 L 26 124 C 26 80 68 62 96 50 C 110 44 116 36 120 26 C 124 36 130 44 144 50 C 172 62 214 80 214 124 L 214 316" strokeWidth={1.2} />
      <circle cx={120} cy={4} r={4} fill={`url(#${u}f)`} />
      {[60, 180].map((x) => <path key={x} d={`M${x} 96 c -8 -10 8 -18 10 -6`} strokeWidth={1.4} />)}
    </g>
  ),
};

export const CULTURE_ASSETS: AssetDef[] = [
  gunungan, kawung, parang, megaMendung, gadang, siger, keris, penjor, janur, payung, candiBentar, lungLungan, kipas, tumpal, songket, torajaSun,
  rubElHizb, crescent, dome, lantern, archIslamic,
];
