// Elemen terpisah untuk koleksi referensi: renda, taman bertirai, dan doodle.
// SVG orisinal; dua warna mengikuti pengaturan elemen Studio, tanpa teks yang dibakar ke gambar.
import { foil, leafPath, petalGrad, ring, roundPetal, shade, sprig, type AssetDef } from "./kit";

function rose(x: number, y: number, s: number, color: string, uid: string) {
  return <g key={uid} transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>{petalGrad(uid, color)}</defs>
    {ring(9, roundPetal(36, 19), `url(#${uid})`, { offset: 12 })}
    {ring(7, roundPetal(27, 15), `url(#${uid})`, { offset: 34 })}
    {ring(5, roundPetal(17, 11), `url(#${uid})`)}
    <path d="M-8 2C-14-12 10-17 12-4S-9 12-7 0S7-7 6 0" fill="none" stroke={shade(color, -.35)} strokeWidth="2" />
  </g>;
}

export const REFERENCE_ASSETS: AssetDef[] = [
  {
    id: "ref-pasangan-klasik", name: "Pasangan busana klasik", cat: "pernikahan", tags: "pasangan pengantin jas gaun renda klasik", w: 230, h: 290, c1: "#f8f5ec", c2: "#716f47",
    draw: (c1, c2, uid) => <>
      <defs>{petalGrad(`${uid}-gown`, c1)}</defs>
      <path d="M31 105Q69 84 109 107L121 221H19Z" fill={c1} stroke={shade(c1, -.2)} />
      <path d="M38 216L40 290H69L74 238L79 290H108L108 216Z" fill="#353331" />
      <path d="M53 101L73 177L94 102M47 109L44 132L67 155M99 111L106 131L79 156" fill="none" stroke={shade(c1, -.23)} strokeWidth="2" />
      <ellipse cx="74" cy="65" rx="27" ry="33" fill="#e8baa1" />
      <path d="M46 70Q30 25 66 25Q107 17 102 62L87 44Q63 51 48 48Z" fill="#69463a" />
      <path d="M61 105L74 112L87 104V120L74 115L61 121Z" fill="#353331" />
      <path d="M126 125Q161 103 192 126L225 290H109Z" fill={`url(#${uid}-gown)`} stroke={shade(c1, -.15)} />
      <ellipse cx="161" cy="80" rx="24" ry="30" fill="#edc0a7" />
      <path d="M138 81Q124 38 161 42Q197 38 188 89L175 61L144 61Z" fill="#985c48" />
      <circle cx="187" cy="95" r="18" fill="#985c48" />
      <path d="M134 118Q143 140 159 134Q179 145 189 118L192 141Q166 156 127 142Z" fill={c1} />
      <path d="M37 151L51 214L91 226M112 151L99 205L60 226M194 157L184 211L160 206" fill="none" stroke="#e8baa1" strokeWidth="13" strokeLinecap="round" />
      <g transform="translate(158 219)">{sprig(66, 4, 22, 9, c2, c2)}</g>
      {rose(148, 182, .36, c1, `${uid}-a`)}{rose(172, 187, .31, c1, `${uid}-b`)}{rose(159, 200, .29, c1, `${uid}-c`)}
    </>,
  },
  {
    id: "ref-renda-panel", name: "Panel renda bunga", cat: "bingkai", tags: "renda merah lace kertas bunga klasik", w: 340, h: 700, c1: "#faf8ed", c2: "#faf8ed",
    draw: (c1, c2, uid) => <>
      <defs><pattern id={`${uid}-mesh`} width="8" height="8" patternUnits="userSpaceOnUse"><path d="M4 0L8 4L4 8L0 4Z" fill="none" stroke={c1} strokeWidth="1" /></pattern></defs>
      <rect x="18" y="18" width="304" height="664" rx="9" fill={`url(#${uid}-mesh)`} />
      <rect x="42" y="42" width="256" height="616" fill={c2} stroke={c1} strokeWidth="3" />
      {[0, 1].map((side) => <g key={side} transform={side ? "translate(340 700) rotate(180)" : undefined}>
        {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`translate(20 ${28 + i * 58})`}>
          <circle r="21" fill="none" stroke={c1} strokeWidth="5" strokeDasharray="1 7" strokeLinecap="round" />
          {ring(10, "M0-6Q-6-12 0-17Q6-12 0-6", c1)}<circle r="5" fill={c1} />
        </g>)}
        {Array.from({ length: 5 }, (_, i) => <g key={i} transform={`translate(${52 + i * 58} 20)`}>
          <circle r="21" fill="none" stroke={c1} strokeWidth="5" strokeDasharray="1 7" strokeLinecap="round" />
          {ring(10, "M0-6Q-6-12 0-17Q6-12 0-6", c1)}<circle r="5" fill={c1} />
        </g>)}
      </g>)}
    </>,
  },
  {
    id: "ref-hortensia", name: "Hortensia & daun sage", cat: "rangkaian", tags: "floral putih sage hijau hortensia renda", w: 210, h: 290, c1: "#f5f2dc", c2: "#768957",
    draw: (c1, c2, uid) => <>
      <path d="M80 282Q85 180 172 26M80 280Q58 180 34 96" fill="none" stroke={c2} strokeWidth="5" />
      {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${92 + i * 13} ${172 - i * 25}) rotate(${i % 2 ? 36 : -58})`}>
        <path d={leafPath(52, 19)} fill={shade(c2, i % 2 ? .2 : -.12)} /><path d="M0 0V-47" stroke={shade(c2, -.25)} fill="none" />
      </g>)}
      {[0, 1, 2, 3, 4].map((i) => rose(160 + Math.sin(i * 2) * 22, 37 + i * 22, .34, c1, `${uid}-bud${i}`))}
      <ellipse cx="87" cy="216" rx="76" ry="58" fill={shade(c2, .28)} />
      {Array.from({ length: 26 }, (_, i) => {
        const angle = i * 2.399, r = 12 * Math.sqrt(i);
        return <g key={i} transform={`translate(${88 + Math.cos(angle) * r} ${214 + Math.sin(angle) * r * .75}) rotate(${i * 31})`}>
          {ring(4, roundPetal(14, 9), shade(c1, (i % 4) * .07 - .08), { stroke: shade(c2, .3), sw: .5 })}<circle r="2" fill={c2} />
        </g>;
      })}
    </>,
  },
  {
    id: "ref-tirai-putih", name: "Tirai putih taman", cat: "pernikahan", tags: "tirai putih garden tenda entrance", w: 390, h: 660, c1: "#fffef7", c2: "#d5dcd5",
    draw: (c1, c2, uid) => <>
      <defs><linearGradient id={`${uid}-silk`}><stop stopColor={c2} /><stop offset=".25" stopColor={c1} /><stop offset=".5" stopColor={c2} /><stop offset=".8" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs>
      {[false, true].map((flip) => <g key={String(flip)} transform={flip ? "translate(390 0) scale(-1 1)" : undefined}>
        <path d="M0 0H195C175 90 104 140 32 179L65 660H0Z" fill={`url(#${uid}-silk)`} />
        <path d="M40 0Q38 110 12 162M91 0Q80 112 22 172M143 0Q118 111 30 179M20 200L33 660M8 205L12 660" fill="none" stroke={c2} strokeWidth="2" />
        <path d="M0 174L34 165L39 184L0 195" fill={shade(c2, -.12)} />
      </g>)}
    </>,
  },
  {
    id: "ref-ronce-taman", name: "Ronce melati taman", cat: "rangkaian", tags: "melati gantung jasmine tenda garden", w: 390, h: 125, c1: "#fffce3", c2: "#929b48",
    draw: (c1, c2) => <>{Array.from({ length: 9 }, (_, i) => <g key={i} transform={`translate(${12 + i * 46} 0)`}>
      <path d={`M0 0V${60 + i % 3 * 20}`} stroke={c2} strokeWidth="2" />
      {Array.from({ length: 6 }, (_, j) => <g key={j} transform={`translate(${j % 2 ? 3 : -3} ${28 + j * 12 + i % 3 * 8})`}>
        {ring(5, roundPetal(6, 3), c1)}<circle r="1.5" fill={c2} />
      </g>)}
    </g>)}</>,
  },
  {
    id: "ref-taman-lapis", name: "Taman bunga berlapis", cat: "latar", tags: "garden taman jalan bunga lanskap watercolor", w: 390, h: 340, c1: "#7e986e", c2: "#edc1b8",
    draw: (c1, c2, uid) => <>
      <defs><linearGradient id={`${uid}-garden`} x2="0" y2="1"><stop stopColor={shade(c1, .65)} stopOpacity=".2" /><stop offset="1" stopColor={shade(c1, .12)} /></linearGradient></defs>
      <path d="M0 93Q64 43 129 96T270 79T390 91V340H0Z" fill={`url(#${uid}-garden)`} />
      <path d="M175 140Q213 195 87 340H309Q205 221 207 140Z" fill="#d5baa0" />
      {[false, true].map((flip) => <g key={String(flip)} transform={flip ? "translate(390 0) scale(-1 1)" : undefined}>
        {Array.from({ length: 20 }, (_, i) => <ellipse key={i} cx={i % 5 * 25 - 15} cy={170 + Math.floor(i / 5) * 45} rx={31 + i % 3 * 7} ry="31" fill={shade(c1, (i % 4 - 2) * .12)} opacity=".9" />)}
        {Array.from({ length: 17 }, (_, i) => rose(8 + i % 4 * 29, 183 + Math.floor(i / 4) * 31, .17 + i % 3 * .03, c2, `${uid}-${flip}-${i}`))}
        <g transform="translate(118 330)">{sprig(115, 5, 23, 9, shade(c1, -.2), shade(c1, .25))}</g>
      </g>)}
    </>,
  },
  {
    id: "ref-pasangan-hijab", name: "Pasangan taman berhijab", cat: "pernikahan", tags: "pasangan pengantin hijab garden ilustrasi", w: 230, h: 350, c1: "#f5e4df", c2: "#7c5146",
    draw: (c1, c2, uid) => <>
      <defs>{petalGrad(`${uid}-dress`, c1)}</defs>
      <path d="M34 189L30 322H65L73 218L79 322H111L108 184Z" fill={shade(c1, -.04)} />
      <path d="M28 91Q70 74 108 94L125 194H19Z" fill={c1} stroke={shade(c1, -.15)} />
      <path d="M58 90L73 162L90 91M48 96L40 125L68 149M99 96L107 124L78 150" fill="#fffaf5" stroke={shade(c1, -.22)} />
      <ellipse cx="73" cy="53" rx="28" ry="35" fill="#f2c4b0" /><path d="M44 54Q29 4 73 5Q112 5 100 49L88 23Q61 14 44 54" fill={c2} />
      <path d="M62 89L73 98L85 89L85 108L73 101L62 108Z" fill={c2} />
      <path d="M122 140Q157 110 190 140L218 328Q162 350 110 326Z" fill={`url(#${uid}-dress)`} stroke={shade(c1, -.13)} />
      <path d="M126 65Q161 15 192 67L203 164Q157 188 116 159Z" fill="#fffaf5" stroke={shade(c1, -.15)} />
      <ellipse cx="160" cy="83" rx="22" ry="29" fill="#f2c4b0" />
      <path d="M126 86Q128 37 161 43Q194 44 193 91L178 61Q153 53 139 83L144 132Q173 151 192 115Q178 159 139 147Z" fill="#fffdf8" />
      <path d="M137 53L161 35L185 54" fill="none" stroke={c2} strokeWidth="3" strokeDasharray="2 3" />
      <path d="M102 119Q123 149 149 160M143 165L168 198" stroke="#f2c4b0" strokeWidth="13" fill="none" strokeLinecap="round" />
      {rose(164, 172, .35, "#c68482", `${uid}-r1`)}{rose(147, 184, .3, c1, `${uid}-r2`)}{rose(178, 190, .3, c1, `${uid}-r3`)}
      <path d="M146 181L165 221L181 185" fill="none" stroke="#8a9d6e" strokeWidth="3" />
      <path d="M28 322L14 339H64V322M80 322V339H119L109 322" fill={shade(c1, -.2)} />
    </>,
  },
  {
    id: "ref-ukir-portal", name: "Portal ukir floral", cat: "bingkai", tags: "ukiran kayu akad video gold portal", w: 340, h: 540, c1: "#b99b5c", c2: "#715637",
    draw: (c1, c2, uid) => <>
      <defs>{foil(`${uid}-gold`, c1)}</defs>
      <path d="M10 535V151Q10 22 170 12Q330 22 330 151V535H305V151Q305 55 170 43Q35 55 35 151V535Z" fill={c2} stroke={`url(#${uid}-gold)`} strokeWidth="3" />
      <path d="M24 523V155Q24 38 170 29Q316 38 316 155V523" fill="none" stroke={c1} strokeWidth="2" />
      {[false, true].map((flip) => <g key={String(flip)} transform={flip ? "translate(340 0) scale(-1 1)" : undefined} stroke={c1} fill="none" strokeWidth="2">
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M12 ${180 + i * 33}q22-26 20 0q-5 20-16 0q16-12 16 13`} />)}
        <path d="M33 137Q70 82 76 56Q129 75 153 31M47 104Q97 95 108 47M54 91Q37 48 78 65Q106 77 81 86M108 47Q106 20 129 31Q144 45 120 51" />
      </g>)}
      <path d="M148 20L170 2L192 20L170 43Z" fill={`url(#${uid}-gold)`} />
    </>,
  },
  {
    id: "ref-doodle-heart", name: "Doodle pasangan memeluk hati", cat: "pernikahan", tags: "doodle heart hati pasangan merah sketsa save date", w: 320, h: 410, c1: "#ba4e45", c2: "#f6f3ed",
    draw: (c1, c2) => <g stroke={c1} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M80 225L66 367L96 367L110 283L119 367H149L152 227Z" fill={c1} />
      <path d="M68 366L47 382Q57 393 96 382V367M121 367V386Q144 394 160 381L148 367" fill={c1} />
      <path d="M174 221L156 346Q199 372 258 342L215 224Z" fill={c2} />
      <path d="M188 360L180 388L202 383L207 362M230 356L229 384L251 379L246 351" fill={c1} />
      <path d="M161 82C99-15 5 34 23 126Q35 190 159 265Q282 194 297 115C309 30 223-15 161 82Z" fill={c2} />
      <path d="M29 130Q-2 113 13 145L29 157Q-3 144 12 164L34 174M291 121Q320 105 309 136L290 151Q323 133 307 159L286 170" fill={c2} />
      <path d="M180 283L173 329M208 290L215 338M231 291L243 333" fill="none" />
    </g>,
  },
  {
    id: "ref-doodle-swans", name: "Angsa cinta sketsa", cat: "hiasan", tags: "angsa swan doodle love sketsa", w: 180, h: 100, c1: "#292926", c2: "#ba4e45",
    draw: (c1, c2) => <g fill="none" stroke={c1} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {[false, true].map((flip) => <g key={String(flip)} transform={flip ? "translate(180 0) scale(-1 1)" : undefined}>
        <path d="M84 23Q64-9 53 12Q43 28 65 47Q86 72 48 87Q11 93 5 61Q26 70 38 54Q17 56 7 31Q32 54 47 48M63 14L81 26L68 29M10 67L36 70M17 77L41 77M26 84L46 81" /><circle cx="62" cy="13" r="1.5" fill={c1} />
      </g>)}
      <path d="M85 47Q78 34 73 41Q70 48 85 59Q100 48 97 41Q92 34 85 47Z" fill={c2} stroke={c2} />
    </g>,
  },
  {
    id: "ref-paper-folds", name: "Lipatan kertas lembut", cat: "latar", tags: "paper kertas tekstur lipatan doodle", w: 390, h: 844, c1: "#a6a49c", c2: "#ffffff",
    draw: (c1, c2, uid) => <>
      <defs><linearGradient id={`${uid}-fold`}><stop stopColor={c1} stopOpacity="0" /><stop offset=".48" stopColor={c1} stopOpacity=".2" /><stop offset=".51" stopColor={c2} stopOpacity=".8" /><stop offset="1" stopColor={c2} stopOpacity="0" /></linearGradient></defs>
      {[[0, 80, -22], [-80, 320, 33], [10, 610, -32], [-50, 780, 12]].map(([x, y, r], i) => <rect key={i} x={x} y={y} width="520" height="100" fill={`url(#${uid}-fold)`} transform={`rotate(${r} 195 ${y})`} />)}
    </>,
  },
  {
    id: "ref-doodle-spark", name: "Kilau tinta tangan", cat: "hiasan", tags: "doodle kilau spark sketsa", w: 70, h: 90, c1: "#292926", c2: "#ba4e45",
    draw: (c1, c2) => <g fill="none" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M23 8L28 24L36 30L27 37L22 54L17 38L9 31L17 24Z" stroke={c1} /><path d="M49 41L53 55L61 61L53 66L48 82L44 67L37 61L44 55Z" stroke={c2} />
    </g>,
  },
];
