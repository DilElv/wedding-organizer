import { useId } from "react";

/** Original vector drawings. No reference pixels, photographs, logos or external assets. */
function Palm({ x = 0, y = 0, scale = 1, flip = false }: { x?: number; y?: number; scale?: number; flip?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
    <path d="M0 0Q-12-84 6-168" fill="none" stroke="#9a7b4e" strokeWidth="7"/>
    <path d="M0 0Q-12-84 6-168" fill="none" stroke="#b79763" strokeWidth="2" opacity=".7"/>
    {[[-4, -166, -152], [6, -170, -100], [8, -168, -52], [2, -164, -8], [-2, -160, 38], [8, -168, 88], [4, -164, 138]].map(([fx, fy, angle], index) => <path key={index} d="M0 0Q38-24 76-10Q38 4 0 0Z" fill={index % 2 ? "#7f9d64" : "#95ac73"} transform={`translate(${fx} ${fy}) rotate(${angle})`}/>)}
    <path d="M-4 0Q-16-70 4-150" fill="none" stroke="#7d6240" strokeWidth="1.4" opacity=".5"/>
  </g>;
}

function Rose({ x = 0, y = 0, scale = 1, tone = "pink" }: { x?: number; y?: number; scale?: number; tone?: "pink" | "cream" }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>{Array.from({ length: 6 }, (_, index) => <ellipse key={index} cx={Math.cos(index * 1.05) * 8} cy={Math.sin(index * 1.05) * 8} rx="10" ry="7" fill={tone === "pink" ? (index % 2 ? "#e7b3b8" : "#f0c9cb") : (index % 2 ? "#f4e3cf" : "#fbf1e2")} transform={`rotate(${index * 60})`}/>)}<circle r="5" fill={tone === "pink" ? "#d99aa5" : "#e6cdae"}/><circle r="2.2" fill="#c98796"/></g>;
}

export function NabawiGarden({ className }: { className?: string }) {
  const id = useId().replaceAll(":", "");
  return <svg className={className} viewBox="0 0 600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-af-art="nabawi-garden">
    <defs>
      <linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor="#eaf4f6"/><stop offset=".48" stopColor="#f4f4e8"/><stop offset="1" stopColor="#e8e8d2"/></linearGradient>
      <linearGradient id={`${id}-stone`} x2="0" y2="1"><stop stopColor="#f2e5cc"/><stop offset=".6" stopColor="#ddc9a6"/><stop offset="1" stopColor="#c6ad87"/></linearGradient>
      <radialGradient id={`${id}-glow`}><stop stopColor="#fffdf1" stopOpacity=".95"/><stop offset="1" stopColor="#fffdf1" stopOpacity="0"/></radialGradient>
      <linearGradient id={`${id}-dome`} x2="0" y2="1"><stop stopColor="#9cc290"/><stop offset=".55" stopColor="#74a56f"/><stop offset="1" stopColor="#5c8c62"/></linearGradient>
    </defs>
    <rect width="600" height="1000" fill={`url(#${id}-sky)`}/>
    <circle cx="330" cy="280" r="240" fill={`url(#${id}-glow)`}/>
    <g opacity=".6">
      <path d="M-20 250Q60 120 180 156Q240 88 330 120Q410 60 500 132Q560 152 620 120V520H-20Z" fill="#cfd9b6"/>
      <path d="M-20 330Q80 238 200 274Q280 216 380 244Q470 208 620 286V560H-20Z" fill="#bccb9f"/>
      <path d="M-20 420Q90 342 220 372Q320 326 440 356Q540 330 620 380V600H-20Z" fill="#a9bc8d"/>
    </g>
    <g>
      <path d="M96 620V286L120 252L144 286V620Z" fill={`url(#${id}-stone)`} stroke="#b89b70" strokeWidth="1.5"/>
      <path d="M108 620V300M132 620V300M96 354H144M100 410H140M100 470H140" stroke="#c3a97e" strokeWidth="1.4" opacity=".8"/>
      <path d="M106 300Q120 268 134 300" fill="none" stroke="#b89b70" strokeWidth="2"/>
      <path d="M118 266V244M113 254H123" stroke="#b8a56e" strokeWidth="2"/>
      <path d="M104 330H136" stroke="#9f865f" strokeWidth="3"/>
    </g>
    <g>
      <path d="M180 900V610Q180 552 240 530H388Q448 552 448 610V900Z" fill="#efe1c8" stroke="#d1b991" strokeWidth="1.4"/>
      <path d="M230 900V660H398V900" fill="#e8d8bb" opacity=".5"/>
      <ellipse cx="314" cy="570" rx="118" ry="82" fill={`url(#${id}-dome)`} stroke="#5f8b60" strokeWidth="2"/>
      <path d="M196 592Q314 650 432 592" fill="none" stroke="#5c8c62" strokeWidth="2"/>
      <path d="M232 584Q314 630 396 584" fill="none" stroke="#b7d0a8" strokeWidth="1.4" opacity=".8"/>
      <path d="M272 532V592M314 512V600M356 532V592" stroke="#5f8b60" strokeWidth="1.2" opacity=".65"/>
      <path d="M314 486V506" stroke="#b8a56e" strokeWidth="2"/>
      <path d="M314 474a12 12 0 1 1-9-20 14 14 0 0 0 18 18 12 12 0 0 1-9 2Z" fill="#b8a56e"/>
      <g fill="none" stroke="#c2a77d" strokeWidth="1.6">
        <path d="M242 900V764Q242 724 282 724Q322 724 322 764V900M306 900V764Q306 724 346 724Q386 724 386 764V900"/>
        <path d="M272 676h84M282 700h64" strokeLinecap="round"/>
      </g>
      <g fill="#d7c5a5"><rect x="196" y="622" width="16" height="58" rx="8"/><rect x="418" y="622" width="16" height="58" rx="8"/></g>
    </g>
    <g>
      <Palm x={82} y={900} scale={1.15} flip/><Palm x={520} y={900} scale={1.15}/>
      <Palm x={150} y={930} scale={.8} flip/><Palm x={462} y={930} scale={.8}/>
    </g>
    <g opacity=".9">
      <path d="M0 884Q80 844 168 876T340 868T500 878T600 862V1000H0Z" fill="#9aae7d"/>
      <path d="M0 926Q110 890 220 920T430 914T600 918V1000H0Z" fill="#859c6d"/>
      <g fill="#a9bc8d">{Array.from({ length: 18 }, (_, index) => <circle key={index} cx={18 + (index * 67) % 570} cy={900 + (index * 19) % 80} r={10 + index % 4 * 4}/>)}</g>
    </g>
    <g>
      {([[50, 932, .9, "pink"], [104, 964, .8, "cream"], [160, 924, .7, "pink"], [460, 930, .9, "pink"], [516, 966, .8, "cream"], [424, 918, .7, "pink"], [250, 978, .8, "cream"], [350, 978, .8, "pink"]] as const).map(([x, y, scale, tone], index) => <Rose key={index} x={x} y={y} scale={scale} tone={tone}/>)}
      <g fill="none" stroke="#6d8459" strokeWidth="2"><path d="M50 946V982M104 978V1004M460 944V982M516 980V1004M250 990V1012M350 990V1012M160 940V974M424 936V972"/></g>
    </g>
    <path d="M210 1000Q230 936 300 916Q370 936 390 1000Z" fill="#d9c9aa" opacity=".75"/>
    <path d="M224 966Q300 930 376 966" fill="none" stroke="#c1ad8d" strokeWidth="2" opacity=".7"/>
  </svg>;
}

export function NabawiMeadow({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" data-af-art="nabawi-meadow"><rect width="600" height="300" fill="#eaead7"/><g opacity=".5"><path d="M0 150Q70 80 160 108Q230 62 310 86Q390 46 470 92Q540 70 600 100V300H0Z" fill="#c7d3ae"/></g><g><path d="M214 300V214Q214 184 250 172H350Q386 184 386 214V300Z" fill="#efe1c8"/><ellipse cx="300" cy="194" rx="76" ry="54" fill="#74a56f"/><path d="M300 132v14" stroke="#b8a56e" strokeWidth="2"/><path d="M300 124a9 9 0 1 1-7-15 11 11 0 0 0 14 14 9 9 0 0 1-7 1Z" fill="#b8a56e"/><path d="M268 300V242Q268 220 300 220Q332 220 332 242V300" fill="none" stroke="#c2a77d" strokeWidth="1.6"/></g><Palm x={128} y={300} scale={.72} flip/><Palm x={472} y={300} scale={.72}/><g fill="#a9bc8d">{Array.from({ length: 10 }, (_, index) => <circle key={index} cx={20 + (index * 73) % 560} cy={274 + (index * 13) % 24} r={9 + index % 3 * 4}/>)}</g>{([[56, 280, .7, "pink"], [112, 292, .6, "cream"], [488, 282, .7, "pink"], [544, 292, .6, "cream"]] as const).map(([x, y, scale, tone], index) => <Rose key={index} x={x} y={y} scale={scale} tone={tone}/>)}</svg>;
}

export function NabawiFrame({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M3 16H18V8H34V0H66V8H82V16H97V100H3Z" fill="none" stroke="#b8a56e" strokeWidth="1.4" vectorEffect="non-scaling-stroke"/><path d="M5.5 18H20V10H36V2H64V10H80V18H94.5V98H5.5Z" fill="none" stroke="#b8a56e" strokeWidth=".7" strokeOpacity=".6" vectorEffect="non-scaling-stroke"/></svg>;
}

export function NabawiDivider({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 320 40" aria-hidden="true"><path d="M6 20H108M212 20H314" stroke="#b8a56e" strokeWidth="1"/><path d="M160 8C150 14 142 16 132 16C148 18 156 26 160 34C164 26 172 18 188 16C178 16 170 14 160 8Z" fill="none" stroke="#b8a56e" strokeWidth="1.2"/><path d="M160 14V28M152 20H168" stroke="#b8a56e" strokeWidth=".9"/><circle cx="120" cy="20" r="1.8" fill="#b8a56e"/><circle cx="200" cy="20" r="1.8" fill="#b8a56e"/></svg>;
}

export function NabawiBouquet({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 220 170" aria-hidden="true" data-af-art="nabawi-bouquet"><g fill="none" stroke="#7e9568" strokeWidth="2"><path d="M110 160Q94 104 58 70M110 160Q126 92 166 60M110 160V52"/></g>{[[94, 120, -35], [136, 108, 35], [72, 94, -55], [154, 88, 55]].map(([x, y, rotate], index) => <path key={index} d="M0 0Q22-11 38 2Q20 16 0 0Z" fill="#91a878" transform={`translate(${x} ${y}) rotate(${rotate})`}/>)}<Rose x={58} y={68} scale={.9}/><Rose x={166} y={58} scale={.8} tone="cream"/><Rose x={110} y={44} scale={.72}/><Rose x={110} y={104} scale={.6} tone="cream"/><Rose x={144} y={136} scale={.55}/></svg>;
}
