import manifest from '@/public/auto-flex/blush/reference/asset-manifest.json';

/** The active reference renderer, not the retired gazebo/pond illustration.
 * Keep the portrait artwork proportional inside the landscape picker. */
export function BlushThemeThumb({ className = '' }: { className?: string }) {
  const art = manifest.assets.find(asset => asset.id === 'opening-master');
  return <svg viewBox="0 0 600 400" width="100%" height="100%" className={className} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" data-blush-thumbnail="reference-preview-8" style={{ aspectRatio: '6 / 4', display: 'block' }}>
    <rect width="600" height="400" fill="#fef4f7"/>
    {art?.src && <image href={art.src} x="197" y="0" width="206" height="400" preserveAspectRatio="xMidYMid meet"/>}
    <text x="300" y="164" textAnchor="middle" fill="#0c090c" fontFamily="Georgia, serif" fontSize="26" fontStyle="italic">Blush</text>
    <text x="300" y="195" textAnchor="middle" fill="#0c090c" fontFamily="Georgia, serif" fontSize="13" letterSpacing="3">BLOSSOM</text>
    <text x="300" y="240" textAnchor="middle" fill="#625154" fontFamily="Arial, sans-serif" fontSize="10">Ilustrasi pengganti · pratinjau</text>
  </svg>;
}
