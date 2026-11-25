export type BenefitGroup = { category: string; items: string[] };
export type PackageBundle = { name: string; priceAmount: number; discountPercent: number; items: string[] };

const cleanLines = (value: unknown) => Array.isArray(value)
  ? value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean)
  : [];

// Data lama berbentuk array teks; tampilkan sebagai satu kelompok sambil mempertahankannya saat diedit.
export function packageBenefitGroups(value: unknown): BenefitGroup[] {
  if (!Array.isArray(value)) return [];
  if (value.every((item) => typeof item === "string")) {
    const items = cleanLines(value);
    return items.length ? [{ category: "Manfaat paket", items }] : [];
  }
  return value.flatMap((item): BenefitGroup[] => {
    if (!item || typeof item !== "object") return [];
    const group = item as { category?: unknown; items?: unknown };
    const category = typeof group.category === "string" ? group.category.trim() : "";
    const items = cleanLines(group.items);
    return category && items.length ? [{ category, items }] : [];
  });
}

export function packageBenefits(value: unknown) {
  return packageBenefitGroups(value).flatMap(({ category, items }) => items.map((item) => `${category}: ${item}`));
}

export function packageBundles(value: unknown): PackageBundle[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): PackageBundle[] => {
    if (!item || typeof item !== "object") return [];
    const bundle = item as { name?: unknown; priceAmount?: unknown; discountPercent?: unknown; items?: unknown };
    const name = typeof bundle.name === "string" ? bundle.name.trim() : "";
    const priceAmount = Number(bundle.priceAmount);
    const discountPercent = Number(bundle.discountPercent) || 0;
    const items = cleanLines(bundle.items);
    return name && Number.isSafeInteger(priceAmount) && priceAmount > 0
      ? [{ name, priceAmount, discountPercent: Math.max(0, Math.min(100, Math.round(discountPercent))), items }]
      : [];
  });
}
