// Aset gambar dari template Auto-Flex (Everlasting, Royal Malay Heritage) untuk pustaka elemen Studio.
// Aset raster tidak bisa diwarnai ulang; warna c1/c2 diabaikan.
import type { AssetCategory, AssetDef } from "./kit";
import { EV } from "@/components/invitation/auto-flex/themes/everlasting/assets";
import { evAssetId } from "@/lib/canvas/asset-ids";
import royalMalay from "@/public/auto-flex/royal-malay-heritage/asset-manifest.json";

const image = (src: string, w: number, h: number) => function TemplateImage() { return <image href={src} x={0} y={0} width={w} height={h} preserveAspectRatio="xMidYMid meet" />; };
const words = (key: string) => key.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/-/g, " ").toLowerCase();

function evCategory(key: string): AssetCategory {
  if (key.startsWith("bg") || key === "palace" || key === "gazebo" || key === "vignetteBalcony") return "latar";
  if (/^(frame|card|laceRect|nameBanner|envelope)/.test(key)) return "bingkai";
  if (/^(divider|flourish)/.test(key)) return "pemisah";
  if (/^(floral|bouquet|boutonniere)/.test(key)) return "bunga";
  if (/^(garland|vine|spray|corner)/.test(key)) return "rangkaian";
  if (/^(ring|icon)/.test(key)) return "pernikahan";
  return "hiasan";
}

const EVERLASTING: AssetDef[] = Object.entries(EV).map(([key, a]) => ({
  id: evAssetId(key), name: `Everlasting · ${words(key)}`, cat: evCategory(key), template: "EVERLASTING_ROYAL_GARDEN", src: a.src,
  tags: `everlasting victorian royal garden burgundy emas ${words(key)}`, w: a.w, h: a.h, draw: image(a.src, a.w, a.h),
}));

const MALAY_CATEGORY: Record<string, AssetCategory> = { "gate-left": "bingkai", "gate-right": "bingkai", "rose-bed": "bunga", "welcome-drape": "hiasan", "banquet-table": "hiasan", "wooden-staircase": "budaya", "malay-house": "budaya" };
const ROYAL_MALAY: AssetDef[] = royalMalay.assets.map((a) => {
  const src = `/auto-flex/royal-malay-heritage/${a.file}`;
  return { id: `rmh-${a.id}`, name: `Royal Malay · ${words(a.id)}`, cat: MALAY_CATEGORY[a.id] ?? "latar", template: "ROYAL_MALAY_HERITAGE", src,
    tags: `royal malay heritage melayu rumah panggung taman ${words(a.id)}`, w: a.width, h: a.height, draw: image(src, a.width, a.height) };
});

export const TEMPLATE_ART_ASSETS: AssetDef[] = [...EVERLASTING, ...ROYAL_MALAY];
