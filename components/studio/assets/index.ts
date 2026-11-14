// Pustaka aset Javiera Studio: gabungan semua kategori, dicari lewat id.
import type { AssetDef } from "./kit";
import { FLOWER_ASSETS } from "./flowers";
import { CULTURE_ASSETS } from "./culture";
import { ORNAMENT_ASSETS } from "./ornaments";

export const ASSETS: AssetDef[] = [...FLOWER_ASSETS, ...CULTURE_ASSETS, ...ORNAMENT_ASSETS];
export const ASSET_MAP = new Map(ASSETS.map((a) => [a.id, a]));
export { CATEGORY_LABEL, type AssetDef, type AssetCategory } from "./kit";
