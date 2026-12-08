import bounds from "@/public/auto-flex/blush/cover/layer-bounds.json";

const assets = ["grove-horizon", "grove-left", "grove-right", "tree-left-base", "tree-left-bough", "tree-left-crown", "tree-left-tips", "tree-right-base", "tree-right-bough", "tree-right-crown", "tree-right-tips", "branch-arch", "flowers-upper-left", "flowers-upper-right", "flowers-lower-left", "flowers-lower-right"] as const;

/** Actual Blush WebP artwork, recomposed into a landscape 6:4 theme sample.
 * SVG images also work when this scene is embedded in the Studio SVG canvas. */
export function BlushThemeThumb({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 600 400" width="100%" height="100%" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style={{ aspectRatio: "6 / 4", display: "block" }}>
    <rect width="600" height="400" fill="#fff7f3"/>
    {assets.map(name => {
      const b = bounds[name];
      return <image key={name} href={`/auto-flex/blush/cover/${name}.webp`} x={b.left / 832 * 600} y={b.top / 1620 * 400} width={b.width / 832 * 600} height={b.height / 1620 * 400} preserveAspectRatio="none"/>;
    })}
  </svg>;
}
