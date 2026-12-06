import { useId } from "react";

/** Original vector drawings. No reference pixels, photographs, logos or external assets. */
export function RomanticMirrorScene({ className }: { className?: string }) {
  const id = useId().replaceAll(":", "");
  return <svg className={className} viewBox="0 0 600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-af-art="romantic-mirror">
    <defs>
      <linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor="#f8fcfc"/><stop offset=".52" stopColor="#dcebee"/><stop offset="1" stopColor="#b4d0d8"/></linearGradient>
      <linearGradient id={`${id}-glass`} x2="0" y2="1"><stop stopColor="#fbfdfd"/><stop offset=".48" stopColor="#e3eff1"/><stop offset="1" stopColor="#c5dce2"/></linearGradient>
      <linearGradient id={`${id}-frame`} x2="0" y2="1"><stop stopColor="#b3cbd1"/><stop offset="1" stopColor="#6d8e98"/></linearGradient>
      <radialGradient id={`${id}-glow`}><stop stopColor="#fffdf5" stopOpacity=".9"/><stop offset="1" stopColor="#fffdf5" stopOpacity="0"/></radialGradient>
    </defs>
    <rect width="600" height="1000" fill={`url(#${id}-sky)`}/>
    <circle cx="300" cy="330" r="250" fill={`url(#${id}-glow)`}/>
    <g fill="none" stroke="#8fabb2" strokeWidth="1.2" opacity=".6">
      <path d="M-10 742Q120 700 246 738T610 722"/>
      <path d="M-10 782Q142 742 268 776T610 758"/>
      <path d="M-10 826Q160 792 306 818T610 802"/>
      <path d="M-10 872Q170 842 320 864T610 848"/>
    </g>
    <g>
      <path d="M150 908V455A150 150 0 0 1 450 455V908Z" fill={`url(#${id}-glass)`} stroke={`url(#${id}-frame)`} strokeWidth="13"/>
      <path d="M166 894V458A134 134 0 0 1 434 458V894Z" fill="none" stroke="#ffffff" strokeOpacity=".8" strokeWidth="2"/>
      <path d="M176 884V462A124 124 0 0 1 424 462V884Z" fill="none" stroke="#6f8f99" strokeOpacity=".42" strokeWidth="1"/>
      <g fill="none" stroke="#8aa8b0" strokeWidth="1.4" opacity=".65">
        <path d="M258 770V568A42 42 0 0 1 342 568V770"/>
        <path d="M300 526V770M238 770H362"/>
        <path d="M202 770Q202 716 246 706M398 770Q398 716 354 706"/>
      </g>
      <g fill="#a5c0c7" opacity=".72">
        <path d="M198 736q18-48 48-12-28 4-34 32-8-16-14-20Z"/>
        <path d="M402 736q-18-48-48-12 28 4 34 32 8-16 14-20Z"/>
        <path d="M266 694q12-30 34-8-20 2-24 22-6-10-10-14Z"/>
        <path d="M334 694q-12-30-34-8 20 2 24 22 6-10 10-14Z"/>
      </g>
      <path d="M300 356l7 14 15 2-11 11 3 15-14-7-14 7 3-15-11-11 15-2Z" fill="#8caab2" opacity=".85"/>
      <path d="M300 386v34" stroke="#8caab2" strokeWidth="1" opacity=".7"/>
    </g>
    <g fill="none" stroke="#7e9ca3" strokeWidth="2">
      <path d="M54 990Q84 864 58 754M76 888q46-20 56-62M60 820q-36-18-42-50M48 938q42-6 56-34"/>
      <path d="M546 990Q516 864 542 754M524 888q-46-20-56-62M540 820q36-18 42-50M552 938q-42-6-56-34"/>
    </g>
    <g fill="#9fb9c0" opacity=".66">
      {[[70, 862, -28], [98, 836, 24], [112, 810, -12], [40, 796, 18], [34, 898, -8], [88, 916, 30], [520, 862, 28], [492, 836, -24], [478, 810, 12], [560, 796, -18], [566, 898, 8], [512, 916, -30]].map(([cx, cy, angle], index) => <ellipse key={index} cx={cx} cy={cy} rx="7" ry="20" transform={`rotate(${angle} ${cx} ${cy})`}/>)}
    </g>
    <g fill="none" stroke="#6f8f99" strokeOpacity=".46" strokeWidth="1.2"><path d="M102 948H498M142 972H458"/></g>
    <path d="M0 934Q150 904 300 924T600 912V1000H0Z" fill="#c8dde2" opacity=".85"/>
  </svg>;
}

export function RomanticRings({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 120 90" aria-hidden="true" data-af-art="romantic-rings"><g fill="none" stroke="currentColor" strokeWidth="2"><circle cx="46" cy="52" r="26"/><circle cx="74" cy="52" r="26"/><path d="M32 30L40 16L48 30M72 30L80 16L88 30" strokeLinecap="round"/></g><path d="M60 76c-7-8-16-13-16-21 0-6 9-9 16-2 7-7 16-4 16 2 0 8-9 13-16 21Z" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".7"/></svg>;
}

export function RomanticDivider({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 300 28" aria-hidden="true"><path d="M4 14H116M184 14H296" stroke="currentColor" strokeWidth="1"/><path d="M150 5L158 14L150 23L142 14Z" fill="none" stroke="currentColor" strokeWidth="1.4"/><circle cx="132" cy="14" r="2" fill="currentColor"/><circle cx="168" cy="14" r="2" fill="currentColor"/></svg>;
}

export function RomanticBotanical({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 140 220" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M70 214Q52 132 66 24M66 160q-38-16-42-54M68 116q38-12 46-46M65 78q-28-10-30-36"/></g><g fill="currentColor" opacity=".7">{[[28, 102, -32], [40, 132, -8], [106, 70, 26], [98, 92, 8], [40, 52, -24], [52, 36, 16], [76, 142, 34], [80, 184, -20]].map(([cx, cy, angle], index) => <ellipse key={index} cx={cx} cy={cy} rx="6" ry="19" transform={`rotate(${angle} ${cx} ${cy})`}/>)}</g></svg>;
}

export function RomanticMark({ kind, className }: { kind: "rings" | "arch" | "leaf" | "diamond"; className?: string }) {
  if (kind === "rings") return <svg className={className} viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.4"><circle cx="19" cy="27" r="10"/><circle cx="29" cy="27" r="10"/><path d="M13 15l3-5 3 5M29 15l3-5 3 5" strokeLinecap="round"/></g></svg>;
  if (kind === "arch") return <svg className={className} viewBox="0 0 48 48" aria-hidden="true"><path d="M10 42V22a14 14 0 0 1 28 0v20M16 42V23a8 8 0 0 1 16 0v19M24 14v28" fill="none" stroke="currentColor" strokeWidth="1.4"/></svg>;
  if (kind === "leaf") return <svg className={className} viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M24 44Q22 24 24 8M24 30q-12-4-14-16M24 22q12-2 15-14"/></g><g fill="currentColor" opacity=".65"><ellipse cx="15" cy="18" rx="4" ry="9" transform="rotate(35 15 18)"/><ellipse cx="33" cy="12" rx="4" ry="9" transform="rotate(-32 33 12)"/></g></svg>;
  return <svg className={className} viewBox="0 0 48 48" aria-hidden="true"><path d="M24 8L38 24L24 40L10 24Z" fill="none" stroke="currentColor" strokeWidth="1.4"/><path d="M24 15L31 24L24 33L17 24Z" fill="none" stroke="currentColor" strokeWidth="1"/></svg>;
}

export function RomanticEmpty({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 320 220" aria-hidden="true" data-af-art="romantic-empty"><g fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M98 190V92a62 62 0 0 1 124 0v98Z"/><path d="M108 190V94a52 52 0 0 1 104 0v96"/><path d="M160 40v150M42 190h236M64 204h192"/><path d="M86 190q-18-42-8-78M234 190q18-42 8-78"/></g><g fill="currentColor" opacity=".5"><ellipse cx="72" cy="132" rx="6" ry="17" transform="rotate(28 72 132)"/><ellipse cx="80" cy="158" rx="6" ry="15" transform="rotate(-14 80 158)"/><ellipse cx="248" cy="132" rx="6" ry="17" transform="rotate(-28 248 132)"/><ellipse cx="240" cy="158" rx="6" ry="15" transform="rotate(14 240 158)"/></g><path d="M160 100l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2Z" fill="none" stroke="currentColor" strokeWidth="1.1" opacity=".6"/></svg>;
}
