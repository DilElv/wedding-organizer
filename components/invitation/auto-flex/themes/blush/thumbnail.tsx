import bounds from "@/public/auto-flex/blush/cover/layer-bounds.json";
import { BLUSH_GARDEN_VERSION } from "./garden-assets";

const trees = ["tree-left-base", "tree-left-bough", "tree-left-crown", "tree-left-tips", "tree-right-base", "tree-right-bough", "tree-right-crown", "tree-right-tips"] as const;
const flowers = ["flowers-upper-left", "flowers-upper-right", "flowers-lower-left", "flowers-lower-right"] as const;

/** Landscape art direction, not an anisotropically squashed portrait cover.
 * The same versioned WebP pigment is shared by picker, sidebar and invitation. */
export function BlushThemeThumb({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 600 400" width="100%" height="100%" className={className} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" data-blush-thumbnail="living-garden-4" style={{ aspectRatio: "6 / 4", display: "block" }}>
    <rect width="600" height="400" fill="#fff7f3"/>
    <path d="M0 400Q300 220 600 400" fill="#dcc0cf"/>
    {trees.map(name => {
      const b = bounds[name];
      const right = name.includes("right");
      return <image key={name} href={`/auto-flex/blush/cover/${name}.webp?v=living-2`} x={b.left * .6 + (right ? 101 : 0)} y={(b.top - 341) * .6 + 110} width={b.width * .6} height={b.height * .6}/>;
    })}
    <image href={`/auto-flex/blush/garden/floral-arch.webp?v=${BLUSH_GARDEN_VERSION}`} x="125" y="-18" width="350" height="397"/>
    <image href={`/auto-flex/blush/garden/garden-gazebo.webp?v=${BLUSH_GARDEN_VERSION}`} x="411" y="200" width="200" height="150"/>
    <image href={`/auto-flex/blush/garden/pond-garden.webp?v=${BLUSH_GARDEN_VERSION}`} x="160" y="233" width="280" height="175"/>
    {flowers.map(name => {
      const b = bounds[name];
      const lower = name.includes("lower");
      const right = name.includes("right");
      const scale = lower ? .42 : .46;
      const width = b.width * scale;
      const height = b.height * scale;
      return <image key={name} href={`/auto-flex/blush/cover/${name}.webp?v=living-2`} x={right ? 600 - width : 0} y={lower ? 400 - height : 0} width={width} height={height}/>;
    })}
    <text x="300" y="164" textAnchor="middle" fill="#85435e" fontFamily="Georgia, serif" fontSize="51" fontStyle="italic">Blush</text>
    <text x="300" y="200" textAnchor="middle" fill="#85435e" fontFamily="Georgia, serif" fontSize="13" letterSpacing="7">BLOSSOM</text>
    <text x="300" y="227" textAnchor="middle" fill="#754052" fontFamily="Georgia, serif" fontSize="11" letterSpacing="2">LIVING GARDEN</text>
    <image href={`/auto-flex/blush/garden/silk-ribbon.webp?v=${BLUSH_GARDEN_VERSION}`} x="205" y="238" width="190" height="70"/>
  </svg>;
}
