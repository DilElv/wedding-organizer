// Setelah rilis baru, tab yang masih memuat versi lama bisa gagal memuat chunk JS
// atau memanggil server action yang sudah berganti ID. Muat ulang sekali agar tab
// otomatis memakai versi terbaru; penanda di sessionStorage mencegah loop reload.
const STALE = /ChunkLoadError|Loading chunk|Loading CSS chunk|Failed to fetch dynamically imported module|Failed to find Server Action|was not found on the server|deployment/i;

export function reloadIfStale(error: Error): boolean {
  if (typeof window === "undefined" || !STALE.test(`${error.name} ${error.message}`)) return false;
  const key = "stale-build-reload";
  const last = Number(sessionStorage.getItem(key) || 0);
  if (Date.now() - last < 30_000) return false;
  sessionStorage.setItem(key, String(Date.now()));
  window.location.reload();
  return true;
}
