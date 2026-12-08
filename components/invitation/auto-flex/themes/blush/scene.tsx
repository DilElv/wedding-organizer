import { useEffect, useId, useRef, type CSSProperties } from "react";
import curtainStyles from "./cover.module.css";

/** Original vector drawings. No reference pixels, fonts, logos or external images. */
function Rose({ x = 0, y = 0, scale = 1, white = false }: { x?: number; y?: number; scale?: number; white?: boolean }) {
  const id = `rose-${useId().replaceAll(":", "")}`;
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={white ? "#c6aaa0" : "#a64e70"} strokeWidth=".65">
    <defs><radialGradient id={id} cx="30%" cy="20%" r="85%"><stop stopColor={white ? "#fffef7" : "#fff0ee"}/><stop offset=".44" stopColor={white ? "#f9ecdc" : "#e8a5ba"}/><stop offset="1" stopColor={white ? "#d7b8a5" : "#b7557c"}/></radialGradient></defs>
    <path d="M-13 10Q-40 17-39-9Q-14-13-8 1M10 10Q36 12 39-13Q13-14 7 1" fill="#92a07d" stroke="#6f845e"/>
    {Array.from({ length: 7 }, (_, i) => <g key={i} transform={`rotate(${i * 51.43})`}><path d="M0 2C-28 9-31-22-8-25C12-28 23-11 9 5Z" fill={`url(#${id})`}/><path d="M-20-13Q-14-25 0-20" fill="none" stroke={white ? "#fffdf6" : "#ffe7e7"} strokeWidth="1.1"/></g>)}
    <path d="M-12 0C-15-20 12-23 17-5C23 14-7 22-14 8C-21-6 4-16 10-3C17 10-3 13-5 4C-8-4 7-6 5 2" fill={`url(#${id})`}/>
  </g>;
}

function RoseSpray({ mirrored = false }: { mirrored?: boolean }) {
  return <g transform={mirrored ? "translate(600 0) scale(-1 1)" : undefined}><g fill="none" stroke="#a6ad91" strokeWidth="2"><path d="M18 230Q82 147 108 34M14 211Q62 143 48 83M46 154Q104 111 151 101"/></g>{[[41, 179, -30], [72, 122, 30], [91, 67, -15], [30, 128, -50], [125, 103, 70]].map(([x, y, angle], i) => <ellipse key={i} cx={x} cy={y} rx="8" ry="22" fill={i % 2 ? "#bcc5ad" : "#9eac8f"} transform={`rotate(${angle} ${x} ${y})`}/>)}<Rose x={30} y={194} scale={.8}/><Rose x={72} y={148} scale={.9} white/><Rose x={72} y={94} scale={.7}/><Rose x={116} y={47} scale={.6} white/><Rose x={18} y={247} scale={1.15} white/>{[0, 1, 2].map(i => <g key={i} transform={`translate(${107 + i * 10} ${189 + i * 17})`} fill="#fff9ee"><path d="M0-8C10-12 13 4 3 4C8 17-10 18-7 6C-21 5-15-12-4-7Z"/><circle r="3" fill="#d9b56d"/></g>)}</g>;
}

function PinkTree({ mirrored = false }: { mirrored?: boolean }) {
  return <g transform={mirrored ? "translate(600 0) scale(-1 1)" : undefined}><path d="M12 620Q60 489 27 315M39 473Q93 426 102 355M32 414Q-2 377 3 352" fill="none" stroke="#bb9d9c" strokeWidth="7"/>{Array.from({ length: 13 }, (_, i) => <g key={i} transform={`translate(${12 + (i * 43) % 114} ${285 + (i * 37) % 186})`} fill={i % 3 ? "#e6b0c5" : "#efc9d7"} opacity=".78"><path d="M-25 0Q-36-26-14-32Q-6-55 13-36Q40-39 37-15Q58 8 25 18Q4 38-10 15Q-42 21-25 0Z"/>{[0, 1, 2, 3].map(j => <path key={j} d="M-15 0q10-12 19-3M3 12q13-9 23-7" transform={`rotate(${j * 70}) scale(.6)`} stroke="#c98da9" strokeWidth="1" fill="none"/>)}</g>)}</g>;
}

export function BlushGarden({ className, archOnly = false }: { className?: string; archOnly?: boolean }) {
  const id = useId().replaceAll(":", "");
  return <svg className={className} viewBox="0 0 600 840" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-af-art="blush-garden"><defs><linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor="#fff8f4"/><stop offset=".7" stopColor="#f6e2e6"/><stop offset="1" stopColor="#ebcbd1"/></linearGradient><radialGradient id={`${id}-light`}><stop stopColor="#fffaf4" stopOpacity=".97"/><stop offset="1" stopColor="#fffaf4" stopOpacity="0"/></radialGradient></defs><rect width="600" height="840" fill={`url(#${id}-sky)`}/>{!archOnly && <><path d="M180 840L270 540H330L420 840" fill="#fff9f1"/><ellipse cx="300" cy="440" rx="240" ry="340" fill={`url(#${id}-light)`}/><g opacity=".92"><PinkTree/><PinkTree mirrored/></g><path d="M0 755Q150 690 210 750Q310 795 390 752Q500 700 600 760V840H0Z" fill="#cbd0b5" opacity=".4"/></>}<g fill="none" stroke="#d3b1ad"><path d="M36 734V280A264 264 0 0 1 564 280V734" strokeWidth="15"/><path d="M52 734V284A248 248 0 0 1 548 284V734" strokeWidth="3"/><path d="M25 244H78M522 244H575M25 731H78M522 731H575" strokeWidth="12"/></g><RoseSpray/><RoseSpray mirrored/><g transform="translate(0 840) scale(1 -1)"><RoseSpray/><RoseSpray mirrored/></g></svg>;
}

export function BlushBouquet({ className }: { className?: string }) {
  return <svg viewBox="0 0 180 160" className={className} aria-hidden="true" data-af-art="rose-bouquet"><g fill="none" stroke="#9daa8d" strokeWidth="2"><path d="M90 152Q80 65 27 21M90 152Q115 52 153 20M91 145V30"/></g>{[0, 1, 2, 3].map(i => <g key={i} transform={`translate(${40 + i * 28} ${34 + (i % 2) * 31}) rotate(${i * 47})`} fill="#a8b59b"><ellipse rx="8" ry="23"/><ellipse cx="13" cy="18" rx="6" ry="18"/></g>)}<Rose x={58} y={81} scale={.8}/><Rose x={111} y={89} scale={.8} white/><Rose x={91} y={48} scale={.7}/><path d="M76 129Q91 136 106 127L102 144Q89 149 79 144Z" fill="#d9a7b8"/></svg>;
}

export function BlushSwans({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 300 135" aria-hidden="true" data-af-art="swans"><g fill="none" stroke="#d9bdbb" strokeWidth="1"><path d="M10 114Q150 93 290 114M34 124Q150 109 266 124"/></g>{[false, true].map(mirror => <g key={String(mirror)} data-swan={mirror ? "right" : "left"} transform={mirror ? "translate(300 0) scale(-1 1)" : undefined}>
    {/* One head-to-neck contour. The bill overlaps its socket, without a second
        diagonal head outline cutting through the mouth (also when mirrored). */}
    <path d="M36 89Q5 61 28 61Q53 90 102 67Q121 62 111 45C98 30 101 19 115 16C128 12 137 18 139 27L138 33C129 32 128 22 120 26C112 30 117 40 126 51Q145 84 108 100Q64 116 36 89Z" fill="#fffcf3" stroke="#cfbcb9" strokeWidth="1.2" strokeLinejoin="round"/>
    <path d="M42 83Q66 99 105 82M44 78Q73 88 101 77" fill="none" stroke="#e2d5cd"/>
    <path d="M136 26.5Q140 27 145 30L149 32Q144 35 137 34L135.5 31Z" fill="#c28a58" stroke="#a77655" strokeWidth=".65" strokeLinejoin="round"/>
    <path d="M136 26.5Q138 27.5 137.5 33.8L135.5 32Q136.5 29.5 135.5 28Z" fill="#665052"/>
    <path d="M139 31.7L147 32" fill="none" stroke="#855946" strokeWidth=".55" strokeLinecap="round"/>
    <circle cx="130.5" cy="24.5" r="1.35" fill="#59464a"/>
  </g>)}</svg>;
}

export function BlushDivider({ className }: { className?: string }) {
  return <svg viewBox="0 0 300 65" className={className} aria-hidden="true"><path d="M15 38Q84 5 149 36Q216 5 285 38M25 47Q89 23 149 43Q210 23 275 47" fill="none" stroke="#a9b599" strokeWidth="1.5"/><g transform="translate(150 32)"><Rose scale={.6}/><Rose x={-45} y={7} scale={.35} white/><Rose x={45} y={7} scale={.35} white/></g></svg>;
}

export type CurtainState = "opening" | "closing" | "closed" | "fade";

const FOLDS = 4;
const BURST = Array.from({ length: 8 }, (_, index) => {
  const angle = (index / 8) * Math.PI * 2 - Math.PI / 2;
  const distance = 42 + (index % 3) * 18;
  return {
    x: Math.round(Math.cos(angle) * distance),
    y: Math.round(Math.sin(angle) * distance * .72),
    rotate: Math.round((index % 2 ? 1 : -1) * (160 + index * 24)),
    delay: (index % 4) * 22,
  };
});

/** Two satin panels with four moving folds each. Opening and closing share one
 *  choreography so the cover never flashes white between the two states. */
export function SatinCurtain({ state = "opening", motion = true }: { state?: CurtainState; motion?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // A 250ms opacity-only exception to the shell's motion-off CSS. No fold,
    // panel movement or petals run when reduced motion is requested.
    if (motion || !ref.current || state === "closed") return;
    const animation = ref.current.animate([{ opacity: state === "closing" ? 0 : 1 }, { opacity: state === "closing" ? 1 : 0 }], { duration: 250, easing: "ease-out", fill: "both" });
    return () => animation.cancel();
  }, [motion, state]);
  return <div ref={ref} className={curtainStyles.curtain} aria-hidden="true" data-af-art="satin-curtain" data-curtain-state={state} data-curtain-motion={motion}>
    {(["left", "right"] as const).map(side => <div key={side} className={curtainStyles.panel} data-side={side}>
      {Array.from({ length: FOLDS }, (_, index) => <span key={index} className={curtainStyles.fold} style={{ "--fold": index } as CSSProperties}/>)}
      <span className={curtainStyles.panelEdge} aria-hidden="true"/>
    </div>)}
    <span className={curtainStyles.centerLight} aria-hidden="true"/>
    {state === "opening" && motion && <span className={curtainStyles.petalBurst} aria-hidden="true">{BURST.map((petal, index) => <i key={index} style={{ "--bx": `${petal.x}px`, "--by": `${petal.y}px`, "--br": `${petal.rotate}deg`, "--bd": `${petal.delay}ms` } as CSSProperties}/>)}</span>}
  </div>;
}

/** A small original vine used to frame each Blush section. */
export function BlushCornerVine({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 130 190" aria-hidden="true" data-af-art="blush-corner-vine">
    <path d="M10 184C22 129 31 82 82 20M28 145Q58 139 74 116M35 108Q10 96 3 72M52 73Q78 68 91 47M65 42Q88 38 100 20" fill="none" stroke="#a9b599" strokeWidth="1.6" strokeLinecap="round"/>
    {[[30, 140, -38], [52, 120, 28], [18, 100, 64], [63, 78, -24], [82, 55, 32], [41, 58, -54], [92, 28, -16]].map(([x, y, angle], index) => <path key={index} d="M0 0Q-17-19-4-27Q14-15 0 0Z" fill={index % 2 ? "#b6c0a4" : "#93a486"} transform={`translate(${x} ${y}) rotate(${angle})`} opacity=".9"/>)}
    <g transform="translate(74 116)"><circle r="8" fill="#e8b6c6"/><circle r="5" fill="#f7d7df"/><circle r="2" fill="#c98da9"/></g>
    <g transform="translate(91 47)"><circle r="6" fill="#f3d2dc"/><circle r="2.4" fill="#c98da9"/></g>
  </svg>;
}
