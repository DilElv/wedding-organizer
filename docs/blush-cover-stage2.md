# Blush cover — Tahap 2

## Perubahan

- Melanjutkan artwork berlapis Tahap 1, tanpa mengganti aset atau komposisi statis.
- Delapan lapisan muncul bertahap; judul, nama, tanggal, penerima, dan tombol menyusul.
- Bunga bagian atas/bawah bergerak halus dengan transform CSS. Tidak memakai loop requestAnimationFrame.
- Saat tombol dibuka, lapisan taman bergerak ke luar dan teks memudar. Shell bersama tetap mengelola timer, audio, dan perpindahan ke intro.
- Menggunakan `useMotion` dan durasi pembuka yang sudah tersimpan. Motion none/reduced motion menonaktifkan animasi; gerak ambient dijeda ketika tab tersembunyi, cover keluar viewport, atau undangan sudah dibuka.
- Tidak mengubah tiga tema lain, penyimpanan, API, database, atau deployment produksi.

## Pratinjau lokal

```powershell
node scripts/serve-blush-cover-review.mjs
# http://localhost:4320/?width=416&height=810
# Tambahkan stress=1&guest=1 untuk nama panjang.
# motion=none, duration=0, speed=2 tersedia untuk pemeriksaan.
```

Pratinjau ringan memakai komponen cover aktual, tetapi mensimulasikan state pembukaan saja. Untuk memeriksa shell, audio dan perpindahan ke isi undangan, gunakan `/dev/blush-cover-review?width=390&guest=1` pada Next dev. Route ini tetap hanya tersedia dalam development dan memakai data sintetis.

## Validasi sesi ini

- `test:auto-flex`: lulus, termasuk empat tema, serialisasi dan urutan section.
- `test:invitation-layout`: lulus (9 desain Studio, 90 halaman).
- ESLint tertarget pada cover, route pratinjau, test Auto-Flex dan server pratinjau: lulus.
- Typecheck dan pemeriksaan browser: **belum terkonfirmasi**. Proses terputus oleh restart server berulang/timeout; tidak ada klaim hasil visual atau browser PASS.
- Runner browser tersedia di `scripts/blush-cover-motion-audit.mjs`; jalankan dengan server pratinjau ringan aktif. Targetnya 320/390/430 px, nama biasa/panjang, pembukaan, tab tersembunyi, motion none, durasi nol, kecepatan, dan reduced motion awal/live. Bukti lokal ditulis ke `docs/ref-images/frames/blush-cover-stage2/`.

Belum deploy dan belum menjalankan build produksi. Persetujuan visual Tahap 2 masih diperlukan sebelum rilis.
