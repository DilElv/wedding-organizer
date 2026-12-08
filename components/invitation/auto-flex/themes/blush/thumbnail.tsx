import bounds from "@/public/auto-flex/blush/cover/layer-bounds.json";

const trees = ["tree-left-base", "tree-left-bough", "tree-left-crown", "tree-left-tips", "tree-right-base", "tree-right-bough", "tree-right-crown", "tree-right-tips"] as const;
const flowers = ["flowers-upper-left", "flowers-upper-right", "flowers-lower-left", "flowers-lower-right"] as const;

/** Landscape art direction, not an anisotropically squashed portrait cover.
 * The same versioned WebP pigment is shared by picker, sidebar and invitation. */
export function BlushThemeThumb({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 600 400" width="100%" height="100%" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" data-blush-thumbnail="living-garden-2" style={{ aspectRatio: "6 / 4", display: "block" }}>
    <rect width="600" height="400" fill="#fff7f3"/>
    <path d="M0 400Q300 280 600 400" fill="#f2d5dd"/>
    {trees.map(name => {
      const b = bounds[name];
      const right = name.includes("right");
      return <image key={name} href={`/auto-flex/blush/cover/${name}.webp?v=living-2`} x={b.left * .6 + (right ? 101 : 0)} y={(b.top - 341) * .6 + 110} width={b.width * .6} height={b.height * .6}/>;
    })}
    <g fill="none"><path d="M30 400V165C30-29 570-29 570 165V400" stroke="#b98e99" strokeWidth="9"/><path d="M31 400V165C31-27 569-27 569 165V400" stroke="#eed8cf" strokeWidth="4"/><path d="M47 400V168C47-4 553-4 553 168V400" stroke="#c7a5a5" strokeWidth="2"/></g>
    {flowers.map(name => {
      const b = bounds[name];
      const lower = name.includes("lower");
      const right = name.includes("right");
      const scale = lower ? .42 : .46;
      const width = b.width * scale;
      const height = b.height * scale;
      return <image key={name} href={`/auto-flex/blush/cover/${name}.webp?v=living-2`} x={right ? 600 - width : 0} y={lower ? 400 - height : 0} width={width} height={height}/>;
    })}
    <text x="300" y="182" textAnchor="middle" fill="#85435e" fontFamily="Georgia, serif" fontSize="52" fontStyle="italic">Blush</text>
    <text x="300" y="216" textAnchor="middle" fill="#85435e" fontFamily="Georgia, serif" fontSize="13" letterSpacing="7">BLOSSOM</text>
    <path d="M260 241H287M313 241H340" stroke="#be8d9c"/><path d="M300 233L305 241L300 249L295 241Z" fill="#bd879a"/>
  </svg>;
}
