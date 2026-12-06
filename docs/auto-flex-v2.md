# Auto-Flex v2 — ledger implementasi dan gate

## Batas perubahan

- Empat tema fase satu saja; tema 5–8 hanya menjadi bahan analisis referensi.
- `catalog.ts`, `engine.ts`, model event, Prisma, server action, format `Event.design.autoFlex`, legacy/canvas, analytics, guestbook, serta komponen publik RSVP/wishes tidak diubah.
- Shell mengelola pembukaan, audio, font, dan preferensi motion. Kit berisi primitif kecil, bukan renderer/komposisi sepuluh section. Masing-masing tema memiliki layout, ilustrasi SVG orisinal, dan CSS module sendiri.
- Selama migrasi pilot, `compatibility-layout.tsx` mempertahankan renderer tiga tema lama. Hapus setelah keempat layout v2 lolos pemeriksaan.

## Referensi

Selesai: 116 frame dari delapan MP4, durasi diperiksa dengan ffprobe portabel sebelum ekstraksi. Analisis visual semua contact sheet dan catatan frame akhir Crimson terdapat pada `ref-images/README.md`. Berkas frame/QA lokal diabaikan Git, bukan aset aplikasi.

## Pilot Blush

Implementasi: cover taman + satin berumbai terbelah, hero gerbang/angsa/kelopak, quote bertekstur ivory dengan monogram, profil oval bertumpuk dan buket, countdown ivory, dua kartu event lalu Maps, streaming putih/glow rose, galeri dua kolom/lightbox, timeline sulur, gift/copy dan finale.

Efek memakai flag desain tersimpan: parallax, particles, motionIntensity, motionSpeed, serta openingDuration. Reduced motion menonaktifkan efek; partikel maksimal 18 untuk Blush, tidak memakai rAF loop permanen, dan berhenti saat tab disembunyikan. Foto galeri lazy, ukuran/aspect ratio disediakan sebelum memuat.

### Bukti gate (aktual, 6 Desember 2026)

- Typecheck, lint, `test:auto-flex`, `test:invitation-layout`, dan `test:canvas-effects`: lulus pada source final setelah guard route audit dikembalikan.
- Build produksi: `next build` lulus penuh — kompilasi 2,9 menit, lint/typecheck, 10 halaman statis, pengumpulan trace, dan tabel route tercetak. Percobaan terisolasi sebelumnya gagal karena `ECONNRESET` saat mengambil font; build pada `.next` dengan cache yang sudah hangat berhasil.
- Browser gate Blush: **6/6 PASS** pada 320/390/430 px × dengan/tanpa foto, selalu `stress=1&opening=1`.
  - Sepuluh section dengan urutan tetap; Maps berada setelah kedua kartu event di dalam section event.
  - `scrollWidth` sama dengan viewport, nol elemen teks keluar viewport, nol teks berposisi absolute.
  - Partikel 0 < jumlah ≤ 18, berhenti saat tab benar-benar tersembunyi; reduced motion menonaktifkan partikel, parallax, dan animasi pembuka tanpa animasi yang masih berjalan.
  - Mode tanpa foto: **0 elemen `<img>`**; galeri memakai ilustrasi angsa dan monogram inisial.
  - Galeri memakai `loading="lazy"`, lightbox native terbuka dan tertutup dengan Escape.
  - Screenshot cover/intro/couple/gallery dan komparasi berdampingan dengan frame sumber diperiksa manual; nama panjang tidak lagi pecah di tengah kata pada 320 px.
- Catatan operasional: gate browser dijalankan terhadap build produksi lokal dengan flag `AUTO_FLEX_AUDIT=1` sementara agar server tidak perlu kompilasi dev berulang. Guard route audit sudah dikembalikan ke `NODE_ENV === "development"` sebelum commit; prosedur di bawah tetap memakai dev server.
- Romantic, Sunflower, Nabawi: **belum dimigrasi** sampai gate pilot selesai.

## Reproduksi QA

```powershell
node scripts/serve-auto-flex-audit.mjs
# Terminal terpisah:
$env:AUDIT_THEMES='BLUSH_BLOSSOM'
$env:AUDIT_OUTPUT='docs/ref-images/frames/qa-blush-pilot'
node scripts/auto-flex-browser-audit.mjs
```

Audit memakai Chrome terpasang dan transport dev-tool yang sudah tersedia dalam Next, bukan dependency aplikasi tambahan. Matriks 320/390/430 px × with/without selalu memakai `stress=1&opening=1`. Memeriksa urutan section, overflow, teks non-absolut, Maps setelah dua kartu, nol img pada mode tanpa foto, lazy gallery, lightbox native, reduced motion, serta screenshot cover/hero/couple/gallery dan pembandingan berdampingan dengan frame sumber.

`NEXT_BUILD_DIR` opsional mengisolasi artefak QA/build pada Windows. Tanpa variabel ini produksi tetap memakai `.next`. Artefak `.next-auto-flex-audit/` dan `.next-auto-flex-build/` diabaikan Git/ESLint.

## Rilis

Belum dilakukan. Hanya commit berkas task ini; video dan 32 PNG awal yang sudah untracked sebelum pekerjaan tidak ikut di-stage. Setelah semua gate, push main, gunakan `deploy/release.sh` sebagai root pada rilis terpisah, verifikasi login/service dan event uji sementara, lalu hapus event uji secara terarah. Kredensial tidak masuk repo.
