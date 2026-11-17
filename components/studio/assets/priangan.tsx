// Elemen Priangan Senja: material foto asli di dalam bentuk SVG, bukan ikon datar.
import { shade, type AssetDef } from "./kit";

const photo = (id: string, name: string, cat: AssetDef["cat"], tags: string, file: string, w: number, h: number): AssetDef =>
  ({ id, name, cat, tags, w, h, draw: () => <image href={`/studio/priangan/${file}.webp`} width={w} height={h} preserveAspectRatio="xMidYMid slice" /> });

const wovenGate: AssetDef = {
  id: "priangan-gerbang-anyam", name: "Gerbang Anyaman Priangan", cat: "budaya",
  tags: "sunda priangan gapura gerbang anyaman bambu tekstur kayu wedding", w: 340, h: 450, c1: "#b99160", c2: "#29483b",
  draw: (wood, green, uid) => (
    <g>
      <defs>
        <pattern id={`${uid}weave`} patternUnits="userSpaceOnUse" width="48" height="48">
          <image href="/studio/priangan/anyaman.webp" width="48" height="48" />
        </pattern>
        <pattern id={`${uid}wood`} patternUnits="userSpaceOnUse" width="180" height="120">
          <image href="/studio/priangan/kayu.webp" width="180" height="120" />
        </pattern>
        <linearGradient id={`${uid}edge`} x2="1" y2=".15">
          <stop stopColor={shade(wood, -.42)} /><stop offset=".42" stopColor={wood} /><stop offset="1" stopColor={shade(wood, -.28)} />
        </linearGradient>
        <filter id={`${uid}shadow`} x="-30%" y="-20%" width="160%" height="150%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <path d="M40 430 V144 Q40 34 170 18 Q300 34 300 144 V430" fill="none" stroke="#13271c" strokeWidth="29" opacity=".32" filter={`url(#${uid}shadow)`} />
      <path d="M38 432 V146 Q38 30 170 14 Q302 30 302 146 V432" fill="none" stroke={`url(#${uid}wood)`} strokeWidth="28" />
      <path d="M38 432 V146 Q38 30 170 14 Q302 30 302 146 V432" fill="none" stroke={`url(#${uid}edge)`} strokeWidth="9" />
      <path d="M62 429 V146 Q62 58 170 40 Q278 58 278 146 V429" fill="none" stroke={shade(green, -.1)} strokeOpacity=".8" strokeWidth="3" />
      <path d="M18 434 H88 M252 434 H322" stroke={`url(#${uid}wood)`} strokeWidth="20" strokeLinecap="round" />
      <path d="M92 82 Q170 26 248 82 L236 111 Q170 67 104 111Z" fill={`url(#${uid}weave)`} stroke={shade(wood, -.4)} strokeWidth="3" />
      <path d="M112 88 Q170 57 228 88" fill="none" stroke={shade(wood, .35)} strokeWidth="3" />
      {[132, 150, 170, 190, 208].map((x) => <path key={x} d={`M${x} 85 l${(x - 170) * .15} 26`} stroke={shade(wood, -.35)} strokeWidth="1.2" />)}
    </g>
  ),
};

const wovenPanel: AssetDef = {
  id: "priangan-panel-anyam", name: "Panel Anyaman Bambu", cat: "budaya",
  tags: "sunda priangan anyaman bambu panel tekstur nyata background", w: 300, h: 400, c1: "#b99160", c2: "#29483b",
  draw: (wood, green, uid) => (
    <g>
      <defs><clipPath id={`${uid}clip`}><rect x="15" y="15" width="270" height="370" rx="8" /></clipPath>
        <linearGradient id={`${uid}rim`} x2="1" y2="1"><stop stopColor={shade(wood, .36)} /><stop offset=".5" stopColor={wood} /><stop offset="1" stopColor={shade(wood, -.46)} /></linearGradient></defs>
      <rect x="9" y="10" width="282" height="382" rx="12" fill="#172c22" opacity=".32" />
      <image href="/studio/priangan/anyaman.webp" x="15" y="15" width="270" height="370" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${uid}clip)`} />
      <rect x="15" y="15" width="270" height="370" rx="8" fill="none" stroke={`url(#${uid}rim)`} strokeWidth="18" />
      <rect x="26" y="26" width="248" height="348" rx="3" fill="none" stroke={green} strokeOpacity=".65" strokeWidth="2" />
      {[24, 276].flatMap((x) => [24, 376].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill={shade(wood, -.5)} />))}
    </g>
  ),
};

const timberBeam: AssetDef = {
  id: "priangan-balok-kayu", name: "Balok Kayu Bertekstur", cat: "budaya",
  tags: "sunda kayu ukir balok tekstur bingkai rumah", w: 390, h: 82, c1: "#a96f4e", c2: "#29483b",
  draw: (wood, green, uid) => (
    <g>
      <defs><clipPath id={`${uid}clip`}><path d="M4 14 Q195 2 386 14 V67 Q195 79 4 67Z" /></clipPath></defs>
      <path d="M4 14 Q195 2 386 14 V67 Q195 79 4 67Z" fill={wood} />
      <image href="/studio/priangan/kayu.webp" width="390" height="82" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${uid}clip)`} opacity=".84" />
      <path d="M5 17 Q195 5 385 17 M5 63 Q195 75 385 63" stroke={shade(wood, -.45)} strokeWidth="5" fill="none" />
      <path d="M14 26 Q195 17 376 26 M14 56 Q195 65 376 56" stroke={green} strokeOpacity=".55" fill="none" strokeWidth="1.3" />
      {[32, 358].map((x) => <g key={x}><circle cx={x} cy="41" r="7" fill={shade(wood, -.36)} /><circle cx={x} cy="41" r="3" fill={shade(wood, .25)} /></g>)}
    </g>
  ),
};

const teaBranch: AssetDef = {
  id: "priangan-ranting-teh", name: "Ranting Daun Teh", cat: "daun",
  tags: "sunda priangan daun teh tanaman ranting botani detail", w: 170, h: 260, c1: "#557b54", c2: "#95a876",
  draw: (green, light, uid) => (
    <g>
      <defs><linearGradient id={`${uid}leaf`} x1=".1" y1=".1" x2=".85" y2="1"><stop stopColor={shade(light, .25)} /><stop offset=".48" stopColor={green} /><stop offset="1" stopColor={shade(green, -.42)} /></linearGradient></defs>
      <path d="M86 257 C74 212 103 177 75 126 Q58 95 86 18" stroke="#564735" strokeWidth="4" fill="none" strokeLinecap="round" />
      {Array.from({ length: 8 }, (_, i) => {
        const y = 214 - i * 24, left = i % 2 === 0, x = 76 + (i % 3) * 4;
        return <g key={i} transform={`translate(${x} ${y}) rotate(${left ? -52 : 51})`}>
          <path d="M0 0 Q-14 -13 -15 -40 Q-12 -57 0 -72 Q13 -57 15 -40 Q14 -13 0 0Z" fill={`url(#${uid}leaf)`} stroke={shade(green, -.4)} strokeWidth="1.3" />
          <path d="M0 0 V-65 M0 -25 l-10 -15 M0 -38 l10 -15" stroke={shade(light, .2)} strokeOpacity=".7" strokeWidth="1" fill="none" />
        </g>;
      })}
      <path d="M86 26 Q70 13 86 1 Q102 14 86 26" fill={`url(#${uid}leaf)`} />
    </g>
  ),
};

const carvedLintel: AssetDef = {
  id: "priangan-ukiran-serambi", name: "Ukiran Serambi Sunda", cat: "budaya",
  tags: "sunda priangan ukiran kayu serambi lisplang tekstur rumah adat", w: 390, h: 110, c1: "#b99160", c2: "#29483b",
  draw: (wood, green, uid) => (
    <g>
      <defs>
        <pattern id={`${uid}grain`} width="160" height="100" patternUnits="userSpaceOnUse"><image href="/studio/priangan/kayu.webp" width="160" height="100" /></pattern>
        <linearGradient id={`${uid}shade`} x2="0" y2="1"><stop stopColor="#f7d7a3" stopOpacity=".55" /><stop offset=".5" stopColor={wood} stopOpacity=".12" /><stop offset="1" stopColor="#221b13" stopOpacity=".6" /></linearGradient>
      </defs>
      <path d="M0 0H390V68Q340 95 292 73Q244 49 195 92Q146 49 98 73Q50 95 0 68Z" fill={`url(#${uid}grain)`} stroke={shade(wood, -.48)} strokeWidth="4" />
      <path d="M0 0H390V68Q340 95 292 73Q244 49 195 92Q146 49 98 73Q50 95 0 68Z" fill={`url(#${uid}shade)`} />
      <path d="M7 15H383M7 24H383" fill="none" stroke={shade(wood, -.5)} strokeWidth="2" />
      {Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(${30 + i * 55} 46)`}>
        <path d="M-23 0Q-7 -23 0 0Q7 23 23 0M-14 6Q0 -10 14 6" fill="none" stroke={shade(wood, -.55)} strokeWidth="2.5" />
        <path d="M-20 -3Q-6 -22 0 -2Q6 18 20 -3" fill="none" stroke="#fff1d2" strokeOpacity=".45" strokeWidth="1" />
        <circle r="3" fill={green} />
      </g>)}
      <path d="M85 78Q110 60 140 71M250 71Q280 60 305 78" fill="none" stroke={shade(wood, -.5)} strokeWidth="2" />
    </g>
  ),
};

const wovenBorder: AssetDef = {
  id: "priangan-pita-anyam", name: "Pita Anyaman Berbingkai Kayu", cat: "budaya",
  tags: "sunda priangan pita anyaman bambu pinggir tekstur tenun", w: 390, h: 58, c1: "#b99160", c2: "#29483b",
  draw: (wood, green, uid) => (
    <g>
      <defs><clipPath id={`${uid}clip`}><rect x="0" y="7" width="390" height="44" /></clipPath></defs>
      <rect x="0" y="7" width="390" height="44" fill={wood} />
      <image href="/studio/priangan/anyaman.webp" width="390" height="82" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${uid}clip)`} />
      <path d="M0 7H390M0 51H390" stroke={shade(wood, -.5)} strokeWidth="6" />
      <path d="M0 13H390M0 45H390" stroke="#f6dcab" strokeOpacity=".65" strokeWidth="2" />
      <path d="M0 29H390" stroke={green} strokeOpacity=".55" strokeWidth="2" />
    </g>
  ),
};

export const PRIANGAN_ASSETS: AssetDef[] = [
  wovenGate, wovenPanel, timberBeam, teaBranch, carvedLintel, wovenBorder,
  photo("priangan-kebun-teh", "Kebun Teh Pangalengan", "latar", "sunda priangan pangalengan kebun teh foto asli", "teh-pangalengan", 390, 220),
  photo("priangan-rumah-adat", "Rumah Adat Kampung Naga", "budaya", "sunda rumah adat kampung naga foto asli", "rumah-sunda", 390, 260),
  photo("priangan-rumpun-bambu", "Hutan Bambu", "latar", "sunda bambu hutan foto asli", "bambu", 390, 220),
  photo("priangan-tekstur-anyaman", "Tekstur Anyaman Bambu", "latar", "sunda anyaman bambu tekstur foto", "anyaman", 300, 300),
  photo("priangan-tekstur-kayu", "Tekstur Kayu", "latar", "sunda kayu material tekstur foto", "kayu", 300, 300),
];
