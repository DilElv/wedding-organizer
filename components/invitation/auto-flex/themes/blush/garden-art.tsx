"use client";

import { useState, type CSSProperties } from "react";
import { useMotion } from "../../kit/motion";
import styles from "./theme.module.css";
import { BLUSH_GARDEN_ASSETS, BLUSH_GARDEN_MOTION_ASSETS, BLUSH_GARDEN_VERSION } from "./garden-assets";

const layers = ["base", "leaves", "blooms", "tips"] as const;

/** Transparent local watercolor layers; ornaments never receive pointer/focus. */
export function GardenArt({ name, className = "", ambient = false, style }: {
  name: typeof BLUSH_GARDEN_ASSETS[number]["key"]; className?: string; ambient?: boolean; style?: CSSProperties;
}) {
  const { enabled } = useMotion();
  const [loaded, setLoaded] = useState<string[]>([]);
  const articulated = ambient && enabled && BLUSH_GARDEN_MOTION_ASSETS.has(name);
  const ready = articulated && layers.every(layer => loaded.includes(`${name}-${layer}`));
  const { width, height } = BLUSH_GARDEN_ASSETS.find(asset => asset.key === name)!;
  return <span aria-hidden="true" className={`${styles.art} ${ambient ? styles.ambient : ""} ${className}`} style={style} data-garden-art={name} data-articulated={ready}>
    <img className={styles.artStill} src={`/auto-flex/blush/garden/${name}.webp?v=${BLUSH_GARDEN_VERSION}`} width={width} height={height} alt="" loading="lazy" decoding="async" draggable={false}/>
    {articulated && <span className={styles.artLayers}>{layers.map(layer => <img key={`${name}-${layer}`} data-art-layer={layer} src={`/auto-flex/blush/garden/${name}-${layer}.webp?v=${BLUSH_GARDEN_VERSION}`} width={width} height={height} alt="" loading="lazy" decoding="async" draggable={false} onLoad={() => setLoaded(current => current.includes(`${name}-${layer}`) ? current : [...current, `${name}-${layer}`])}/>)}</span>}
  </span>;
}
