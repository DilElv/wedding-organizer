import type { CSSProperties } from "react";
import styles from "./theme.module.css";
import { BLUSH_GARDEN_ASSETS } from "./garden-assets";

/** Transparent local watercolor layers; ornaments never receive pointer/focus. */
export function GardenArt({ name, className = "", ambient = false, style }: {
  name: typeof BLUSH_GARDEN_ASSETS[number]["key"]; className?: string; ambient?: boolean; style?: CSSProperties;
}) {
  const { width, height } = BLUSH_GARDEN_ASSETS.find(asset => asset.key === name)!;
  return <span aria-hidden="true" className={`${styles.art} ${ambient ? styles.ambient : ""} ${className}`} style={style} data-garden-art={name}>
    <img src={`/auto-flex/blush/garden/${name}.webp?v=garden-3`} width={width} height={height} alt="" loading="lazy" decoding="async" draggable={false}/>
  </span>;
}
