import { ThemeScene } from "@/components/invitation/auto-flex/artwork";
import { AUTO_FLEX_KEYS } from "@/components/invitation/auto-flex/catalog";
import { AUTO_FLEX_THEMES } from "@/components/invitation/auto-flex/themes";
import type { AssetDef } from "./kit";

export const AUTO_FLEX_ASSETS: AssetDef[] = AUTO_FLEX_KEYS.map(key => ({
  id: `autoflex-${key.toLowerCase()}`, name: `${AUTO_FLEX_THEMES[key].label} · panorama`, cat: "latar", tags: `autoflex ${AUTO_FLEX_THEMES[key].tags.join(" ")}`, w: 600, h: 500,
  draw: () => <ThemeScene scene={AUTO_FLEX_THEMES[key].scene}/>,
}));
