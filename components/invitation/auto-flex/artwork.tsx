import { useId } from "react";
import type { AutoFlexTheme } from "./themes";
import { BlushThemeThumb } from "./themes/blush/thumbnail";

/** Original layered vector artwork, not screenshots containing reference branding or people. */
function Flower({ x, y, scale = 1, sunflower = false }: { x: number; y: number; scale?: number; sunflower?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {[0, 1, 2].map(layer => <g key={layer} transform={`rotate(${layer * 19}) scale(${1 - layer * .24})`}>
      {Array.from({ length: sunflower ? 14 : 7 }, (_, index) => <ellipse key={index} cy={sunflower ? -17 : -11} rx={sunflower ? 5 : 10} ry={sunflower ? 17 : 15} transform={`rotate(${index * 360 / (sunflower ? 14 : 7)})`} fill={sunflower ? ["#eebc32", "#f8d566", "#ffe9a0"][layer] : ["#dca8b7", "#efc4cd", "#fff2ec"][layer]} stroke={sunflower ? "#c59829" : "#c38d9e"} strokeWidth=".6" />)}
    </g>)}
    <circle r={sunflower ? 11 : 3} fill={sunflower ? "#5b422b" : "#c9a05b"} />
    {sunflower && Array.from({ length: 17 }, (_, i) => <circle key={i} cx={Math.sin(i * 2.4) * Math.sqrt(i) * 2} cy={Math.cos(i * 2.4) * Math.sqrt(i) * 2} r=".8" fill="#b98b42" />)}
  </g>;
}

function Branch({ flip = false, pink = false }: { flip?: boolean; pink?: boolean }) {
  return <g transform={flip ? "translate(600 0) scale(-1 1)" : undefined} opacity=".9">
    <path d="M-25 450Q80 268 26 11M23 90Q86 124 163 74M37 186Q108 195 164 139M35 258Q98 279 135 240" fill="none" stroke={pink ? "#ad8590" : "#86967b"} strokeWidth="7" />
    {Array.from({ length: 29 }, (_, i) => { const x = 18 + (i * 37 % 139), y = 14 + i * 10; return <g key={i} transform={`translate(${x} ${y}) rotate(${i * 43})`}><path d="M0 0Q-27-30-9-44Q20-30 0 0Z" fill={pink ? (i % 2 ? "#e7b7c9" : "#f0d1da") : (i % 2 ? "#8ea18d" : "#b3bf9b")} stroke={pink ? "#d6a3b7" : "#7c927d"} strokeWidth=".6" />{pink && i % 3 === 0 && <Flower x={0} y={-20} scale={.45} />}</g>; })}
  </g>;
}

function Mosque() {
  return <g>
    <g fill="#f0e6cf" stroke="#baa986" strokeWidth="1.3"><path d="M133 435V220H155V435ZM445 435V220H467V435Z" /><path d="M128 220H160L144 196ZM440 220H472L456 196Z" fill="#80a58a" />{[144, 456].map(x => <g key={x}><path d={`M${x - 18} 298H${x + 18}V307H${x - 18}ZM${x - 14} 249H${x + 14}V256H${x - 14}Z`} />{[0, 1, 2].map(i => <path key={i} d={`M${x - 7 + i * 6} 265V284`} stroke="#9a997b" />)}</g>)}<path d="M166 448V372H434V448Z" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${180 + i * 21} 430V397Q${187 + i * 21} 383 ${194 + i * 21} 397V430Z`} fill="#c1c5a3" />)}
      <path d="M239 373V329H361V373Z" /><path d="M232 329C224 294 242 277 270 263Q293 252 298 231Q308 252 331 263C359 277 376 294 368 329Z" fill="#4f8a5c" stroke="#49744c" strokeWidth="2" />
      {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M${244 + i * 26} 326Q${242 + i * 22} 278 299 244`} fill="none" stroke="#87a06a" opacity=".7" />)}<path d="M299 232V216M293 215Q300 226 308 213" fill="none" stroke="#a98c44" strokeWidth="2" />
    </g>
    {[false, true].map(flip => <g key={String(flip)} transform={flip ? "translate(600 0) scale(-1 1)" : undefined}><path d="M62 449Q88 355 70 298" fill="none" stroke="#b7a17c" strokeWidth="9" />{[-55, -25, 5, 35, 65].map(angle => <path key={angle} transform={`rotate(${angle} 70 297)`} d="M70 297Q4 255-18 300Q28 280 70 297Q14 302 0 331Q32 306 70 297Z" fill="#7b9560" stroke="#a5b383" strokeWidth="1" />)}</g>)}
  </g>;
}

function Swans() {
  return <g>{[false, true].map(flip => <g key={String(flip)} transform={flip ? "translate(600 0) scale(-1 1)" : undefined}>
    <path d="M211 450C178 457 151 453 147 428Q180 445 202 425C230 400 228 384 250 383C276 382 272 410 249 418Q236 422 236 438C251 444 240 450 211 450Z" fill="#fffdf6" stroke="#b6b7af" strokeWidth="1.5" />
    <path d="M153 431Q185 430 210 445M169 439Q188 438 204 447" fill="none" stroke="#ddd9cf" /><path d="M261 389L279 397L263 400" fill="#cda65f" /><circle cx="259" cy="389" r="1.8" fill="#3d4641" />
  </g>)}<path d="M105 465Q300 451 495 465M159 475Q300 466 441 475" fill="none" stroke="#bdc8bc" strokeWidth="2" /></g>;
}

export function ThemeScene({ scene, className = "", compact = false }: { scene: AutoFlexTheme["scene"]; className?: string; compact?: boolean }) {
  // The Everlasting memakai komposisi aset terkurasi (lihat scripts/process-everlasting-assets.mjs).
  const id = `af-${useId().replace(/[^a-z0-9]/gi, "")}`;
  if (scene === "royal-malay") return <svg viewBox="0 0 600 450" width="100%" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <image href="/auto-flex/royal-malay-heritage/sky.webp" width="600" height="450" preserveAspectRatio="xMidYMid slice"/>
    <image href="/auto-flex/royal-malay-heritage/coconut-palms.png" x="90" y="-30" width="408" height="390"/>
    <image href="/auto-flex/royal-malay-heritage/shade-tree.png" x="-185" y="62" width="490" height="307"/>
    <image href="/auto-flex/royal-malay-heritage/grass.webp" y="325" width="600" height="125" preserveAspectRatio="xMidYMid slice"/>
    <image href="/auto-flex/royal-malay-heritage/malay-house.png" x="155" y="68" width="492" height="310"/>
    <image href="/auto-flex/royal-malay-heritage/welcome-drape.png" x="2" y="201" width="185" height="145"/>
    <image href="/auto-flex/royal-malay-heritage/rose-bed.png" x="-62" y="287" width="402" height="174"/>
    <image href="/auto-flex/royal-malay-heritage/rose-bed.png" x="441" y="311" width="327" height="142"/>
  </svg>;
  if (scene === "everlasting") return <img src="/auto-flex/everlasting/thumbnail.webp" alt="" aria-hidden="true" width={800} height={600} loading="lazy" decoding="async" className={`${className} object-cover`}/>;
  const pink = scene === "blush", sunflower = scene === "sunflower", nabawi = scene === "nabawi";
  if (pink) return <BlushThemeThumb className={className}/>;
  return <svg aria-hidden="true" focusable="false" className={className} viewBox="0 0 600 500" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" fill="none">
    <defs><linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor={pink ? "#faedf2" : scene === "romantic" ? "#c4d8dd" : "#eef4e4"} /><stop offset="1" stopColor={pink ? "#ebcbd6" : "#d5e0c7"} /></linearGradient><linearGradient id={`${id}-arch`}><stop stopColor={pink ? "#ba94a4" : "#ac8c68"}/><stop offset=".45" stopColor={pink ? "#f4dbe3" : "#e3d0ad"}/><stop offset="1" stopColor={pink ? "#b994a4" : "#aa8a65"}/></linearGradient><radialGradient id={`${id}-mist`}><stop stopColor="#fffdf4" stopOpacity=".95"/><stop offset="1" stopColor="#fffdf4" stopOpacity="0"/></radialGradient></defs>
    <path d="M0 0H600V500H0Z" fill={`url(#${id}-sky)`}/>
    <path d="M0 338L126 203L196 278L298 162L397 259L463 214L600 347V500H0Z" fill={pink ? "#d9b5c9" : "#a4b999"} opacity=".25" />
    <path d="M226 500L290 346H313L388 500" fill="#ede6d2" opacity=".8" />
    <Branch pink={pink}/><Branch pink={pink} flip/>
    {scene !== "romantic" && !nabawi && <g stroke={`url(#${id}-arch)`} strokeWidth="13"><path d="M86 443V205C86 72 514 72 514 205V443"/><path d="M105 443V208C105 97 495 97 495 208V443" strokeWidth="2"/></g>}
    {nabawi && <Mosque/>}
    {scene === "romantic" && <g stroke="#6d94a4" opacity=".65"><rect x="164" y="71" width="272" height="364" rx="136" strokeWidth="3"/><rect x="175" y="82" width="250" height="342" rx="125"/><path d="M126 464H474M300 436V464"/></g>}
    <ellipse cx="300" cy="272" rx="190" ry="147" fill={`url(#${id}-mist)`}/>
    {!compact && pink && <Swans/>}
    {scene !== "romantic" && <g>{Array.from({ length: 13 }, (_, i) => <g key={i}>
      <path d={`M${i * 49} 500Q${i * 49 - 13} 460 ${i * 49 + 5} 422`} stroke="#82956e" strokeWidth="2" />
      <Flower x={i * 49 + 5} y={483 - i % 3 * 19} scale={.6 + i % 3 * .12} sunflower={sunflower}/>
      {(i < 3 || i > 9) && <Flower x={i * 49 + 9} y={160 + i % 3 * 39} scale={.6} sunflower={sunflower}/>}
    </g>)}</g>}
  </svg>;
}

export function CornerFlowers({ scene, className = "" }: { scene: AutoFlexTheme["scene"]; className?: string }) {
  return <svg aria-hidden="true" focusable="false" className={className} viewBox="0 0 160 180" fill="none"><path d="M0 180Q45 91 138 12M28 128L18 54M68 77L124 87" stroke="#91a184" strokeWidth="2" />{Array.from({ length: 9 }, (_, i) => <path key={i} transform={`translate(${11 + i * 14} ${165 - i * 17}) rotate(${i % 2 ? 27 : -48})`} d="M0 0Q-24-28-6-40Q19-21 0 0Z" fill={i % 2 ? "#b4bea0" : "#889b80"} opacity=".85" />)}{[0, 1, 2].map(i => <Flower key={i} x={22 + i * 42} y={144 - i * 47} scale={.75 - i * .1} sunflower={scene === "sunflower"}/>)}</svg>;
}
