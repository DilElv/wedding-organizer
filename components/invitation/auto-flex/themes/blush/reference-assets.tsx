import type { CSSProperties } from 'react';
import manifest from '@/public/auto-flex/blush/reference/asset-manifest.json';
import styles from './reference.module.css';

export const blushAssets = manifest;

/** Full untrimmed delivery canvas; the alpha itself supplies the mask. No color keying. */
export function ReferenceAsset({ id, className = '' }: { id: string; className?: string }) {
  const asset = manifest.assets.find(asset => asset.id === id);
  if (!asset) throw new Error(`Unknown Blush asset contract: ${id}`);
  const src = asset.src as string | null;
  // Captured-state windows are registration crops, not independently trimmed files.
  // SVG viewport preserves the native aspect without stretching the 848×1648 source.
  const windows: Record<string, number[]> = manifest.cropWindowsReference;
  const window = windows[id];
  const viewBox = window ? window.map((v, index) => v * asset.canvas[index % 2] / (index % 2 ? 812 : 418)).join(' ') : `0 0 ${asset.canvas.join(' ')}`;
  return <span aria-hidden="true" data-asset-slot={id} data-asset-status={asset.status}
    className={`${styles.asset} ${className}`} style={{ zIndex: asset.z, transformOrigin: `${asset.pivot[0] / asset.canvas[0] * 100}% ${asset.pivot[1] / asset.canvas[1] * 100}%` } as CSSProperties}>
    {src && <svg viewBox={viewBox} preserveAspectRatio="xMidYMin slice" width="100%" height="100%" focusable="false"><image href={src} width={asset.canvas[0]} height={asset.canvas[1]}/></svg>}
  </span>;
}

export function ReferenceGarden({ scene }: { scene: 'S01' | 'S03' | 'S04' }) {
  const composite = { S01: 'opening-master', S03: 'garden-passage-composite', S04: 'hero-composite' }[scene];
  const layersAccepted = manifest.sceneLayers[scene].every(id => manifest.assets.find(asset => asset.id === id)?.status === 'accepted');
  const compositeAsset = manifest.assets.find(asset => asset.id === composite);
  const layersAvailable = manifest.sceneLayers[scene].every(id => !!manifest.assets.find(asset => asset.id === id)?.src);
  // A future accepted composite must supersede temporary layers automatically.
  const ready = !layersAccepted && (compositeAsset?.status === 'accepted' || (!layersAvailable && !!compositeAsset?.src));
  // A reviewed flattened ART composite is an alternative to layers, never an overlay.
  return <div className={styles.garden} data-garden-scene={scene} aria-hidden="true">
    {(ready ? [composite] : manifest.sceneLayers[scene]).map(id => <ReferenceAsset key={id} id={id}/>)}
  </div>;
}
