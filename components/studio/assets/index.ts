// Pustaka aset Javiera Studio: gabungan semua kategori, dicari lewat id.
import type { AssetDef } from "./kit";
import { FLOWER_ASSETS } from "./flowers";
import { CULTURE_ASSETS } from "./culture";
import { ORNAMENT_ASSETS } from "./ornaments";
import { EXTRA_ASSETS } from "./extras";
import { WEDDING_ASSETS } from "./wedding";
import { SCENE_ASSETS } from "./scenes";
import { PRIANGAN_ASSETS } from "./priangan";
import { REFERENCE_ASSETS } from "./reference-collection";
import { AUTO_FLEX_ASSETS } from "./auto-flex";

export const ASSETS: AssetDef[] = [...FLOWER_ASSETS, ...CULTURE_ASSETS, ...ORNAMENT_ASSETS, ...EXTRA_ASSETS, ...WEDDING_ASSETS, ...SCENE_ASSETS, ...PRIANGAN_ASSETS, ...REFERENCE_ASSETS, ...AUTO_FLEX_ASSETS];
export const ASSET_MAP = new Map(ASSETS.map((a) => [a.id, a]));
export { CATEGORY_LABEL, type AssetDef, type AssetCategory } from "./kit";
