/** Id aset Studio untuk aset template Everlasting. Wajib huruf kecil + tanda hubung (lihat sanitizeEl). */
export const evAssetId = (key: string) => `ev-${key.replace(/([a-z])([A-Z0-9])/g, "$1-$2").replace(/([0-9])([A-Za-z])/g, "$1-$2").toLowerCase()}`;
