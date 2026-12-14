import { TEMPLATE_ART_ASSETS } from "./template-art";
import { ThemeScene } from "@/components/invitation/auto-flex/artwork";
import { SUPPORTED_AUTO_FLEX_KEYS } from "@/components/invitation/auto-flex/catalog";
import { AUTO_FLEX_THEMES } from "@/components/invitation/auto-flex/themes";
import type { AssetDef } from "./kit";
import { BLUSH_GARDEN_ASSETS, BLUSH_GARDEN_VERSION } from "@/components/invitation/auto-flex/themes/blush/garden-assets";

export const AUTO_FLEX_ASSETS: AssetDef[] = [...SUPPORTED_AUTO_FLEX_KEYS.map(key => ({
  id: `autoflex-${key.toLowerCase()}`, name: `${AUTO_FLEX_THEMES[key].label} · panorama`, cat: "latar", tags: `autoflex ${AUTO_FLEX_THEMES[key].tags.join(" ")}`, w: 600, h: 500,
  draw: () => <ThemeScene scene={AUTO_FLEX_THEMES[key].scene}/>,
} satisfies AssetDef)), ...BLUSH_GARDEN_ASSETS.map(asset => ({
  id: `blush-${asset.key}`, name: `Blush · ${asset.label}`, cat: asset.category, template: "BLUSH_BLOSSOM", src: `/auto-flex/blush/garden/${asset.key}.webp?v=${BLUSH_GARDEN_VERSION}`,
  tags: "blush blossom living garden watercolor taman mawar ivory mauve", w: asset.width, h: asset.height,
  draw: () => <image href={`/auto-flex/blush/garden/${asset.key}.webp?v=${BLUSH_GARDEN_VERSION}`} x={0} y={0} width={asset.width} height={asset.height} preserveAspectRatio="xMidYMid meet"/>,
})), ...TEMPLATE_ART_ASSETS];
