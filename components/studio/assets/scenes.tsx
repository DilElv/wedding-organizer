// Elemen lanskap ilustratif berlapis. SVG tetap tajam saat diubah ukurannya dan bisa diwarnai ulang.
import { leafPath, shade, type AssetDef } from "./kit";

const house: AssetDef = {
  id: "rumah-taman", name: "Rumah Taman", cat: "latar", tags: "rumah vila gazebo cottage taman bangunan realistis lanskap",
  w: 360, h: 300, c1: "#b88764", c2: "#587c60",
  draw: (wall, green, uid) => (
    <g>
      <defs>
        <linearGradient id={`${uid}wall`} x2=".85" y2="1"><stop stopColor={shade(wall, .45)} /><stop offset=".55" stopColor={wall} /><stop offset="1" stopColor={shade(wall, -.3)} /></linearGradient>
        <linearGradient id={`${uid}roof`} x2="0" y2="1"><stop stopColor="#735548" /><stop offset="1" stopColor="#312c2b" /></linearGradient>
        <linearGradient id={`${uid}glass`} x2=".8" y2="1"><stop stopColor="#a8c6bd" /><stop offset=".5" stopColor="#546f71" /><stop offset="1" stopColor="#243e43" /></linearGradient>
      </defs>
      <ellipse cx="180" cy="281" rx="167" ry="15" fill="#263e32" opacity=".22" />
      <path d="M24 264 Q180 240 336 264 L352 278 Q170 292 8 279Z" fill={shade(green, -.28)} />
      <path d="M46 120 L180 35 L314 120 L314 263 H46Z" fill={`url(#${uid}wall)`} stroke={shade(wall, -.38)} strokeWidth="3" />
      <path d="M26 126 L180 18 L334 126 L317 131 L180 48 L43 131Z" fill={`url(#${uid}roof)`} stroke="#342b2a" strokeWidth="3" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${62 + i * 33} ${105 - Math.abs(3.5 - i) * 16} l-10 14`} stroke="#aa8270" strokeWidth="2" opacity=".6" />)}
      <path d="M73 132 H287 M73 136 H287 M73 180 H287 M73 184 H287" stroke={shade(wall, -.35)} opacity=".45" />
      {[83, 235].map((x) => <g key={x}>
        <path d={`M${x} 144 h42 v73 h-42Z`} fill="#eee0c1" stroke="#524635" strokeWidth="5" />
        <path d={`M${x + 5} 149 h32 v62 h-32Z`} fill={`url(#${uid}glass)`} />
        <path d={`M${x + 21} 149 v62 M${x + 5} 180 h32`} stroke="#e6cf9f" strokeWidth="3" />
        <path d={`M${x - 5} 216 h52 l6 8 h-64Z`} fill="#71634f" />
      </g>)}
      <path d="M148 263 v-75 a32 32 0 0 1 64 0 v75Z" fill="#574638" stroke="#cfb890" strokeWidth="5" />
      <path d="M155 263 v-75 a25 25 0 0 1 50 0 v75Z" fill={`url(#${uid}glass)`} />
      <path d="M180 164 v99 M155 218 h50" stroke="#d9c59e" strokeWidth="3" />
      <circle cx="197" cy="224" r="3" fill="#dcb961" />
      {[43, 312].map((x) => <g key={x}><path d={`M${x} 245 q-12 -25 0 -42 q13 16 0 42`} fill={green} /><path d={`M${x - 10} 242 q-14 -16 -5 -28 q13 9 15 28 M${x + 10} 242 q14 -16 5 -28 q-13 9 -15 28`} fill={shade(green, .18)} /><path d={`M${x - 15} 244 h30 l-5 24 h-20Z`} fill="#8f634c" /></g>)}
      <path d="M126 268 q54 -11 108 0" fill="none" stroke="#d0bc99" strokeWidth="5" />
    </g>
  ),
};

const tree: AssetDef = {
  id: "pohon-taman", name: "Pohon Taman Berlapis", cat: "latar", tags: "pohon rindang kanopi batang daun bayangan alam taman realistis",
  w: 280, h: 410, c1: "#527b59", c2: "#9bad76",
  draw: (foliage, light, uid) => (
    <g>
      <defs>
        <linearGradient id={`${uid}bark`} x2="1" y2=".2"><stop stopColor="#392c27" /><stop offset=".42" stopColor="#876848" /><stop offset="1" stopColor="#3d3029" /></linearGradient>
        <radialGradient id={`${uid}leaf`} cx=".3" cy=".25" r=".75"><stop stopColor={shade(foliage, .43)} /><stop offset=".52" stopColor={foliage} /><stop offset="1" stopColor={shade(foliage, -.42)} /></radialGradient>
      </defs>
      <ellipse cx="144" cy="397" rx="76" ry="10" fill="#253a2c" opacity=".2" />
      <path d="M119 390 Q133 344 130 258 L116 186 L132 194 L144 281 Q154 206 183 155 L197 162 Q157 237 152 313 L169 390Z" fill={`url(#${uid}bark)`} stroke="#44362b" strokeWidth="2" />
      <path d="M136 382 Q120 392 103 394 M154 380 Q172 393 187 394 M133 262 Q105 231 77 218 M154 253 Q185 220 209 210" stroke="#624b36" strokeWidth="6" fill="none" />
      {[[87, 188, 57], [153, 137, 76], [212, 186, 56], [78, 250, 46], [208, 250, 48], [142, 213, 76], [115, 98, 48], [185, 105, 50]].map(([x, y, r], i) => <g key={i}>
        <circle cx={x} cy={y} r={r} fill={`url(#${uid}leaf)`} opacity={i % 3 === 0 ? .87 : 1} />
        {Array.from({ length: 7 }, (_, j) => <path key={j} d={leafPath(22, 9)} transform={`translate(${x + Math.cos(j * 2.4) * r * .58} ${y + Math.sin(j * 2.4) * r * .58}) rotate(${j * 53})`} fill={j % 2 ? light : shade(foliage, -.2)} opacity=".55" />)}
      </g>)}
      {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={58 + ((i * 53) % 171)} cy={92 + ((i * 71) % 184)} r={i % 3 ? 2 : 3} fill={light} opacity=".7" />)}
    </g>
  ),
};

const clouds: AssetDef = {
  id: "awan-berlapis", name: "Awan Senja Berlapis", cat: "latar", tags: "awan langit senja kabut atmosfer realistis",
  w: 390, h: 170, c1: "#f5dfce", c2: "#c59caa",
  draw: (bright, shadow, uid) => (
    <g>
      <defs><radialGradient id={`${uid}cloud`} cx=".48" cy=".18" r=".8"><stop stopColor="#fffaf1" /><stop offset=".55" stopColor={bright} /><stop offset="1" stopColor={shadow} /></radialGradient>
        <linearGradient id={`${uid}mist`} x2="0" y2="1"><stop stopColor={bright} stopOpacity=".7" /><stop offset="1" stopColor={shadow} stopOpacity="0" /></linearGradient></defs>
      <ellipse cx="198" cy="127" rx="183" ry="30" fill={shadow} opacity=".17" />
      {[[39, 106, 41], [85, 94, 49], [130, 70, 52], [183, 79, 61], [236, 60, 56], [285, 86, 52], [341, 105, 39]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={`url(#${uid}cloud)`} opacity={i % 2 ? .88 : .96} />)}
      <path d="M16 112 Q70 86 115 107 Q167 43 221 92 Q286 53 370 112 Q326 153 198 151 Q80 152 16 112Z" fill={`url(#${uid}mist)`} opacity=".78" />
      <path d="M40 127 Q160 144 348 126" stroke="#fffaf0" strokeOpacity=".55" strokeWidth="3" fill="none" />
    </g>
  ),
};

const couple: AssetDef = {
  id: "siluet-pasangan", name: "Pasangan di Taman", cat: "latar", tags: "orang pasangan pengantin pria wanita siluet wedding romantis",
  w: 250, h: 310, c1: "#333c36", c2: "#eadcc8",
  draw: (suit, dress, uid) => (
    <g>
      <defs><linearGradient id={`${uid}dress`} x2="1" y2=".1"><stop stopColor="#fffaf1" /><stop offset=".55" stopColor={dress} /><stop offset="1" stopColor={shade(dress, -.25)} /></linearGradient>
      <linearGradient id={`${uid}suit`} x2="1" y2="1"><stop stopColor={shade(suit, .3)} /><stop offset=".7" stopColor={suit} /><stop offset="1" stopColor={shade(suit, -.32)} /></linearGradient></defs>
      <ellipse cx="126" cy="296" rx="108" ry="11" fill="#192a24" opacity=".17" />
      <path d="M77 116 Q61 135 66 204 L59 290 H90 L98 210 L104 290 H132 L119 137 Q103 120 77 116Z" fill={`url(#${uid}suit)`} />
      <path d="M80 116 L96 160 L110 115 L99 137Z" fill="#f7f0e7" />
      <path d="M95 136 l5 7 -5 38 -6 -38Z" fill="#987054" />
      <path d="M73 153 Q54 181 93 204 L102 194 Q81 174 89 159" fill={`url(#${uid}suit)`} stroke={shade(suit, -.25)} strokeWidth="2" />
      <path d="M114 148 Q131 170 143 188 L151 183 Q143 160 124 133" fill={`url(#${uid}suit)`} />
      <path d="M80 73 q-8 17 1 34 q15 13 29 -3 q8 -17 1 -34Z" fill="#ba8b6d" />
      <path d="M75 82 Q68 48 99 46 Q121 47 116 76 Q107 66 99 64 Q86 75 75 82" fill="#282824" />
      <path d="M153 110 Q178 115 187 143 L203 286 Q158 304 100 286 L123 160Z" fill={`url(#${uid}dress)`} stroke={shade(dress, -.3)} strokeWidth="2" />
      <path d="M154 113 L146 154 Q161 174 179 155 L174 113" fill="#f2e5d6" />
      <path d="M145 164 Q118 209 91 286 Q164 309 219 286 Q196 213 181 161Z" fill={`url(#${uid}dress)`} opacity=".94" />
      <path d="M140 90 q-6 19 6 29 q21 9 33 -8 l-3 -25Z" fill="#d7a481" />
      <path d="M136 94 Q125 55 159 51 Q186 58 181 96 Q171 83 157 76 Q147 89 136 94" fill="#322926" />
      <path d="M145 75 Q106 97 118 170 Q134 153 140 120" fill="#4a3430" opacity=".85" />
      <path d="M140 101 Q174 112 199 158 L210 261 Q194 182 171 137Z" fill="#fffaf3" opacity=".52" />
      <path d="M145 136 Q132 160 144 185 L151 183 Q146 165 159 150" fill="#d9ab8c" />
      <path d="M103 195 Q126 194 148 185" stroke="#b48b71" strokeWidth="7" strokeLinecap="round" />
      <path d="M119 195 q-19 -10 -14 -25 q14 4 18 16 q3 -19 16 -16 q0 19 -15 26" fill="#8c9e72" />
      <circle cx="117" cy="175" r="7" fill="#d58d93" /><circle cx="128" cy="177" r="6" fill="#f0c3b3" />
      <path d="M153 200 Q163 229 142 286 M173 195 Q188 245 190 287" stroke="#fffaf1" strokeWidth="2" opacity=".65" fill="none" />
    </g>
  ),
};

const photos: { id: string; name: string; tags: string; w: number; h: number }[] = [
  { id: "jalan-taman", name: "Jalan Taman Bunga", tags: "jalan taman gerbang kebun bunga foto nyata", w: 300, h: 400 },
  { id: "rumah-kaca", name: "Rumah Kaca Botani", tags: "rumah kaca greenhouse tanaman foto nyata", w: 300, h: 400 },
  { id: "mawar", name: "Taman Mawar", tags: "taman mawar bunga foto nyata", w: 390, h: 260 },
  { id: "bunga", name: "Hamparan Bunga", tags: "kebun bunga lanskap foto nyata", w: 390, h: 260 },
  { id: "pegunungan", name: "Danau Pegunungan", tags: "pegunungan danau alam foto nyata", w: 390, h: 260 },
  { id: "dekorasi", name: "Meja Resepsi Floral", tags: "meja resepsi bunga dekorasi pernikahan foto nyata", w: 390, h: 260 },
  { id: "hutan-senja", name: "Jalan Hutan Senja", tags: "jalan hutan pohon cahaya foto nyata", w: 390, h: 260 },
  { id: "bunga-mawar", name: "Bunga Merah Muda", tags: "bunga tulip pink foto nyata", w: 300, h: 400 },
  { id: "jalan-hutan", name: "Tepi Danau Hutan", tags: "danau hutan pohon lanskap foto nyata", w: 390, h: 270 },
  { id: "pasangan-modern", name: "Foto Stok Pasangan", tags: "orang pasangan pengantin foto stok nyata", w: 390, h: 260 },
  { id: "pasangan-taman", name: "Dekorasi Akad Taman", tags: "pelaminan taman bunga kain pernikahan foto nyata", w: 390, h: 260 },
  { id: "pohon-musim", name: "Pohon Hutan Berkabut", tags: "pohon kabut hutan suasana foto nyata", w: 390, h: 260 },
  { id: "resepsi", name: "Lorong Resepsi", tags: "lorong resepsi kursi bunga foto nyata", w: 390, h: 260 },
  { id: "senja-hangat", name: "Langit Senja Emas", tags: "awan langit senja matahari foto nyata", w: 390, h: 260 },
  { id: "awan-cerah", name: "Awan Dramatis", tags: "awan langit mendung dramatis foto nyata", w: 300, h: 400 },
];

export const SCENE_ASSETS: AssetDef[] = [
  house, tree, clouds, couple,
  ...photos.map(({ id, name, tags, w, h }): AssetDef => ({
    id: `foto-latar-${id}`, name, cat: "latar", tags, w, h,
    draw: () => <image href={`/studio/scenes/${id}.webp`} width={w} height={h} preserveAspectRatio="xMidYMid slice" />,
  })),
];
