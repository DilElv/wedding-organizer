import { useId } from "react";

/** Original vector drawings. No reference pixels, photographs, logos or external assets. */
function Sunflower({ x = 0, y = 0, scale = 1, rotate = 0, muted = false }: { x?: number; y?: number; scale?: number; rotate?: number; muted?: boolean }) {
  return <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
    {Array.from({ length: 12 }, (_, index) => <ellipse key={index} cx="0" cy="-18" rx="5.4" ry="12" fill={muted ? (index % 2 ? "#d8c98a" : "#e9dc9f") : (index % 2 ? "#e5b92f" : "#f3d15c")} transform={`rotate(${index * 30})`}/>)}
    <circle r="9.5" fill={muted ? "#8a7b45" : "#6b4a2c"}/><circle r="6" fill={muted ? "#6f6236" : "#4d331d"}/>
    {[[-3, -2], [2, -4], [4, 2], [-2, 4], [0, 0], [-4, 1]].map(([cx, cy], index) => <circle key={index} cx={cx} cy={cy} r=".9" fill="#c59a55" opacity=".75"/>)}
  </g>;
}

function Leaf({ x = 0, y = 0, scale = 1, rotate = 0 }: { x?: number; y?: number; scale?: number; rotate?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}><path d="M0 0Q22-15 40 2Q20 20 0 0Z" fill="#8fa05a"/><path d="M2 1Q20-4 36 2" fill="none" stroke="#6d7f3f" strokeWidth="1"/></g>;
}

function Cypress({ x = 0, y = 0, scale = 1, flip = false }: { x?: number; y?: number; scale?: number; flip?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}><path d="M0 0Q-16-58 0-132Q16-58 0 0Z" fill="#5d743f"/><path d="M0-12Q-11-58 0-118Q11-58 0-12Z" fill="#789055" opacity=".7"/><path d="M-6 4V20M6 4V20" stroke="#6b5537" strokeWidth="3"/></g>;
}

export function SunflowerGarden({ className }: { className?: string }) {
  const id = useId().replaceAll(":", "");
  return <svg className={className} viewBox="0 0 600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-af-art="sunflower-garden">
    <defs>
      <linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor="#fdfbef"/><stop offset=".5" stopColor="#f3f2d6"/><stop offset="1" stopColor="#dfe7bf"/></linearGradient>
      <linearGradient id={`${id}-stone`} x2="0" y2="1"><stop stopColor="#e2c79d"/><stop offset=".55" stopColor="#c7a374"/><stop offset="1" stopColor="#a98255"/></linearGradient>
      <radialGradient id={`${id}-glow`}><stop stopColor="#fffdf4" stopOpacity=".95"/><stop offset="1" stopColor="#fffdf4" stopOpacity="0"/></radialGradient>
      <linearGradient id={`${id}-path`} x2="0" y2="1"><stop stopColor="#f5f1db" stopOpacity=".4"/><stop offset="1" stopColor="#f7f2da" stopOpacity=".95"/></linearGradient>
    </defs>
    <rect width="600" height="1000" fill={`url(#${id}-sky)`}/>
    <circle cx="300" cy="330" r="255" fill={`url(#${id}-glow)`}/>
    <g opacity=".8">
      <path d="M0 470L92 352L168 436L248 318L344 446L438 342L512 430L600 356V620H0Z" fill="#d5dfb7"/>
      <path d="M0 512L86 438L154 500L238 392L330 512L420 418L512 502L600 432V650H0Z" fill="#c3d2a3"/>
      <path d="M0 560L96 500L180 552L280 458L368 556L456 486L544 552L600 506V680H0Z" fill="#aebf8d"/>
      <g fill="none" stroke="#8fa274" strokeWidth="1.3"><path d="M0 566L96 506L180 558L280 464L368 562L456 492L544 558L600 512"/><path d="M0 604L84 566L172 602L268 534L360 604L448 558L540 604L600 574"/></g>
    </g>
    <g fill="none" stroke="#ffffff" strokeOpacity=".55" strokeWidth="16"><path d="M-20 610Q160 574 320 606T620 590"/><path d="M-20 650Q180 622 340 648T620 636"/></g>
    <g>
      <path d="M56 1000V432A244 244 0 0 1 544 432V1000" fill="none" stroke={`url(#${id}-stone)`} strokeWidth="30"/>
      <path d="M76 1000V436A224 224 0 0 1 524 436V1000" fill="none" stroke="#f3dfbb" strokeOpacity=".55" strokeWidth="4"/>
      <path d="M102 1000V440A198 198 0 0 1 498 440V1000" fill="none" stroke="#9d774e" strokeOpacity=".45" strokeWidth="2"/>
      <path d="M56 470H102M498 470H544M56 560H76M524 560H544M56 650H76M524 650H544" stroke="#b28b5e" strokeWidth="6"/>
      <path d="M276 196h48l10 34h-68Z" fill="#d5b183" stroke="#a98255" strokeWidth="2"/>
      <path d="M284 204h32M280 216h40M276 228h48" stroke="#a98255" strokeWidth="2"/>
      <path d="M120 1000V568A180 180 0 0 1 480 568V1000Z" fill={`url(#${id}-path)`}/>
      <g fill="none" stroke="#c7d3a3" strokeWidth="1.4" opacity=".7"><path d="M170 1000V640A130 130 0 0 1 430 640V1000"/><path d="M148 880Q300 830 452 880M132 940Q300 892 468 940"/></g>
    </g>
    <g>
      <Cypress x={122} y={930} scale={1.05}/><Cypress x={104} y={966} scale={.85}/>
      <Cypress x={478} y={930} scale={1.05} flip/><Cypress x={496} y={966} scale={.85} flip/>
      <Cypress x={164} y={906} scale={.72}/><Cypress x={436} y={906} scale={.72} flip/>
    </g>
    <g opacity=".9">
      <path d="M0 930Q90 900 180 928T360 922T540 930T600 920V1000H0Z" fill="#8fa05a"/>
      <path d="M0 956Q110 926 220 954T430 948T600 950V1000H0Z" fill="#748b48"/>
      <g fill="#9fb16b">{Array.from({ length: 16 }, (_, index) => <circle key={index} cx={20 + (index * 61) % 560} cy={930 + (index * 17) % 54} r={9 + index % 4 * 3}/>)}</g>
    </g>
    <path d="M226 1000Q232 902 300 884Q368 902 374 1000Z" fill="#b78b5d"/>
    <path d="M238 944Q300 918 362 944M240 972Q300 948 360 972" fill="none" stroke="#8d633b" strokeWidth="3"/>
    <g>
      <Sunflower x={110} y={842} scale={1.05} rotate={-12}/><Sunflower x={72} y={902} scale={.9} rotate={18}/>
      <Sunflower x={174} y={910} scale={.78} rotate={-22}/><Sunflower x={490} y={842} scale={1.05} rotate={12}/>
      <Sunflower x={528} y={902} scale={.9} rotate={-18}/><Sunflower x={426} y={910} scale={.78} rotate={22}/>
      <Sunflower x={254} y={958} scale={.8} rotate={-8}/><Sunflower x={346} y={958} scale={.8} rotate={8}/>
      <Sunflower x={44} y={968} scale={.95} rotate={-25}/><Sunflower x={556} y={968} scale={.95} rotate={25}/>
    </g>
    <g fill="none" stroke="#6d7f3f" strokeWidth="2.4"><path d="M110 870Q84 900 74 934M490 870Q516 900 526 934M254 982v22M346 982v22"/></g>
    <g><Leaf x={70} y={870} rotate={-20} scale={.8}/><Leaf x={520} y={870} rotate={200} scale={.8}/></g>
  </svg>;
}

export function SunflowerWreath({ className }: { className?: string }) {
  const heads = [[150, 26, 0], [214, 62, 30], [238, 128, 70], [216, 192, 110], [156, 226, 160], [92, 196, 200], [62, 132, 245], [86, 64, 290]];
  return <svg className={className} viewBox="0 0 300 260" aria-hidden="true" data-af-art="sunflower-wreath">
    <g fill="none" stroke="#8fa05a" strokeWidth="3"><path d="M84 64Q150 112 216 62M216 62Q248 128 216 192M216 192Q150 236 84 196M84 196Q54 128 84 64M84 64Q72 128 84 196M216 62Q228 128 216 192"/></g>
    {[[100, 88, -42], [200, 88, 42], [110, 170, -132], [190, 170, 132], [150, 44, 0], [150, 214, 180]].map(([x, y, rotate], index) => <Leaf key={index} x={x} y={y} rotate={rotate} scale={.7}/>)}
    {heads.map(([x, y, rotate], index) => <Sunflower key={index} x={x} y={y} scale={.62} rotate={rotate}/>)}
    <path d="M128 242Q150 228 172 242Q162 258 150 250Q138 258 128 242Z" fill="#d8b25c" opacity=".8"/>
  </svg>;
}

export function SunflowerCluster({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 240 200" aria-hidden="true" data-af-art="sunflower-cluster">
    <g fill="none" stroke="#7f9450" strokeWidth="2.2"><path d="M118 198Q100 128 52 92M118 198Q130 118 188 78M118 198Q120 138 120 58"/></g>
    {[[96, 148, -40], [150, 128, 40], [70, 116, -60], [170, 106, 60], [116, 100, 0]].map(([x, y, rotate], index) => <Leaf key={index} x={x} y={y} rotate={rotate} scale={.62}/>)}
    <Sunflower x={52} y={88} scale={.9} rotate={-24}/><Sunflower x={188} y={74} scale={.82} rotate={26}/>
    <Sunflower x={120} y={50} scale={.72} rotate={0}/><Sunflower x={110} y={122} scale={.56} rotate={16}/>
    <Sunflower x={148} y={166} scale={.48} rotate={-15}/>
  </svg>;
}

export function SunflowerDivider({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 360 48" aria-hidden="true"><path d="M4 30Q70 16 130 30M230 30Q290 16 356 30" fill="none" stroke="#9dac6c" strokeWidth="1.4"/>{[150, 180, 210].map((x, index) => <Sunflower key={x} x={x} y={30} scale={.38} rotate={index * 18}/>)}{[132, 228].map((x, index) => <Sunflower key={x} x={x} y={30} scale={.3} rotate={index ? 20 : -20}/>)}</svg>;
}

export function SunflowerMeadow({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 600 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true" data-af-art="sunflower-meadow"><path d="M0 240V154Q90 122 180 150T360 144T540 150T600 138V240Z" fill="#eef0d8"/><path d="M0 240V184Q100 158 200 182T400 178T600 180V240Z" fill="#dce4bc"/><g fill="none" stroke="#7f9450" strokeWidth="2"><path d="M40 240V176M120 240V162M210 240V180M300 240V156M390 240V178M480 240V164M560 240V180"/></g>{[[40, 172, .7], [120, 158, .62], [210, 176, .72], [300, 152, .58], [390, 174, .7], [480, 160, .62], [560, 176, .7]].map(([x, y, scale], index) => <Sunflower key={index} x={x} y={y} scale={scale} rotate={index % 2 ? 14 : -14}/>)}{[[80, 200, -30], [250, 202, 30], [440, 200, -25], [520, 204, 25]].map(([x, y, rotate], index) => <Leaf key={index} x={x} y={y} rotate={rotate} scale={.8}/>)}</svg>;
}
