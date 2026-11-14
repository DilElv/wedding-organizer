import { useId } from "react";
import type { LuxeVariant } from "./catalog";

// Original vector illustrations; no artwork or couple imagery is extracted from the reference.
export function Bouquet({ leaves = false, className = "" }: { leaves?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  return <svg aria-hidden viewBox="0 0 360 480" className={className} fill="none">
    <defs>
      <linearGradient id={`${id}-leaf`}><stop stopColor="#263d2d"/><stop offset=".5" stopColor="#83926b"/><stop offset="1" stopColor="#bac19b"/></linearGradient>
      <radialGradient id={`${id}-rose`} cx="35%" cy="28%"><stop stopColor="#efb7b0"/><stop offset=".45" stopColor="#a54f65"/><stop offset="1" stopColor="#55192f"/></radialGradient>
      <radialGradient id={`${id}-cream`}><stop stopColor="#fff9e4"/><stop offset="1" stopColor="#cdbb94"/></radialGradient>
    </defs>
    {[0,1,2,3,4].map((branch) => <g key={branch} transform={`translate(${40 + branch * 48} 470) rotate(${branch * 13 - 30})`}>
      <path d="M0 0 Q-20 -170 22 -390" stroke="#7c845b" strokeWidth="2"/>
      {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`translate(${i * 1.6} ${-30-i*29}) rotate(${i%2 ? 42 : -65})`}>
        <path d="M0 0 C-30 -16 -34 -51 -6 -70 C18 -50 24 -20 0 0Z" fill={`url(#${id}-leaf)`}/>
        <path d="M0 0L-6 -63" stroke="#dce0bd" strokeWidth=".6" opacity=".6"/>
      </g>)}
    </g>)}
    {!leaves && [[80,320,1.1],[210,410,1],[290,275,.8],[160,220,.7],[48,410,.65],[265,155,.6]].map(([x,y,s], n) => <g key={n} transform={`translate(${x} ${y}) scale(${s})`}>
      {[0,1,2,3].map(layer => <g key={layer} transform={`rotate(${layer * 23}) scale(${1-layer*.2})`}>
        {Array.from({ length: 7 }, (_, p) => <path key={p} transform={`rotate(${p*360/7})`} d="M0 12 C-62 4 -56 -48 -24 -54 C3 -74 35 -44 27 -16 C22 8 9 18 0 12Z" fill={`url(#${id}-${n%3===2 ? "cream" : "rose"})`} stroke={n%3===2 ? "#fff4dd" : "#d98a9a"} strokeWidth=".7"/>)}
      </g>)}
      <circle r="5" fill="#794d38"/>
    </g>)}
  </svg>;
}

export function Architecture({ islamic = false, doors = false, className = "" }: { islamic?: boolean; doors?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  return <svg aria-hidden viewBox="0 0 500 680" preserveAspectRatio="none" className={className} fill="none">
    <defs><linearGradient id={id}><stop stopColor={islamic ? "#163f34" : "#382017"}/><stop offset=".5" stopColor={islamic ? "#356554" : "#89603b"}/><stop offset="1" stopColor={islamic ? "#12382c" : "#342018"}/></linearGradient></defs>
    {islamic ? <>
      <path d="M0 680V0H500V680H468V250Q468 126 250 28Q32 126 32 250V680Z" fill={`url(#${id})`}/>
      {[0,1,2].map(i=><path key={i} d={`M${40+i*9} 680V258Q${40+i*9} 132 250 ${40+i*15}Q${460-i*9} 132 ${460-i*9} 258V680`} stroke="var(--inv-accent)" strokeWidth={i===1?3:1}/>)}
      {[0,1,2,3,4,5,6,7].map(i=><g key={i} transform={`translate(${i%2 ? 480 : 20} ${80+i*72})`} stroke="#c9ad70"><path d="M0 -17L5 -5L17 0L5 5L0 17L-5 5L-17 0L-5 -5Z"/><rect x="-10" y="-10" width="20" height="20" transform="rotate(45)"/></g>)}
    </> : <>
      <path d="M4 680V74H22V35H70V15H430V35H478V74H496V680H449V146Q370 142 335 91Q250 55 165 91Q130 142 51 146V680Z" fill={`url(#${id})`} stroke="#ae864a" strokeWidth="3"/>
      <path d="M18 666V84H40V50H460V84H482V666M61 135Q138 125 169 82Q250 46 331 82Q362 125 439 135" stroke="#d4b775" strokeWidth="2"/>
      {Array.from({length:14},(_,i)=><g key={i} transform={`translate(${i%2 ? 475 : 25} ${135+Math.floor(i/2)*76})`} stroke="#d1ac69"><path d="M0 -27C-25 -18 -22 0 0 22C22 0 25 -18 0 -27ZM0 -18V17M-9 -9L9 9M9 -9L-9 9"/><circle cy="31" r="3" fill="#bc9459"/></g>)}
      {Array.from({length:9},(_,i)=><path key={i} d="M-13 0Q0 -26 13 0Q0 18 -13 0ZM0 -13V11" transform={`translate(${90+i*40} 45)`} stroke="#ccaa65"/>)}
    </>}
    {doors && <g fill={`url(#${id})`} stroke="#b28c52"><rect x="51" y="147" width="198" height="533"/><rect x="251" y="147" width="198" height="533"/>{[76,276].map(x=><g key={x}><rect x={x} y="174" width="148" height="470" rx="65" fill="none"/><path d={`M${x+74} 200q-90 110 0 185q90 90 0 232q-90 -142 0 -232q90 -75 0 -185Z`} fill="none"/></g>)}</g>}
  </svg>;
}

export function LuxeArtwork({ variant, className = "" }: { variant: LuxeVariant; className?: string }) {
  if (variant === "luxe-java" || variant === "luxe-islamic") return <Architecture islamic={variant === "luxe-islamic"} className={className}/>;
  if (variant === "luxe-floral" || variant === "luxe-garden") return <Bouquet leaves={variant === "luxe-garden"} className={className}/>;
  return <svg viewBox="0 0 360 480" fill="none" aria-hidden className={className}><path d="M24 0V480M336 0V480M0 24H360M0 456H360" stroke="currentColor" opacity=".45"/><circle cx="180" cy="240" r="130" stroke="currentColor" opacity=".25"/></svg>;
}
