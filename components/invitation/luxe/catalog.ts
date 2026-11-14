export const LUXE_KEYS = ["ROYAL_JAVANESE", "FLORAL_ROMANCE", "MINIMALIST_LUXE", "EDITORIAL_CINEMATIC", "GARDEN_ROMANCE", "ISLAMIC_NUSANTARA"] as const;
export type LuxeKey = typeof LUXE_KEYS[number];
export const LUXE_VARIANTS = ["luxe-java", "luxe-floral", "luxe-minimal", "luxe-editorial", "luxe-garden", "luxe-islamic"] as const;
export type LuxeVariant = typeof LUXE_VARIANTS[number];
export const isLuxeVariant = (value: string): value is LuxeVariant => LUXE_VARIANTS.includes(value as LuxeVariant);
export const isLuxeKey = (value: string): value is LuxeKey => LUXE_KEYS.includes(value as LuxeKey);
