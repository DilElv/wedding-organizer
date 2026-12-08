# Blush Blossom — Tahap 3 (belum lolos gate akhir)

## Perbaikan source

- Tombol cover minimal 44 px; teks rose gelap menggantikan putih di latar pink untuk meningkatkan kontras normal/hover. Focus ring eksplisit.
- Teks cover tetap terbaca saat motion diaktifkan setelah hydration; animasi masuk tidak lagi menyembunyikan teks yang sudah tampil.
- Lapisan dan teks entrance ikut dijeda ketika cover tidak aktif.
- State `opened` mematikan animasi cover dengan specificity yang mengalahkan aturan ambient. Menghapus animasi exit tidak lagi memutar ulang entrance pada tombol/nama.
- Blush memindahkan fokus keyboard ke intro dan mengatur posisi scroll sebelum paint ketika baru dibuka. Tidak mengubah shell tiga tema lainnya.
- Hook parallax dipindahkan ke komponen intro Blush yang baru dipasang setelah pembukaan; sebelumnya hook berjalan ketika elemen belum ada sehingga observer tidak terpasang.
- Route review development menerima `motion=none`, `duration=0`, `speed=.5/2`, dan `opened=1`. Semua hanya data sintetis.
- Runner cover tidak lagi menunggu requestAnimationFrame pada tab tersembunyi (yang dapat macet); menunggu state pause dengan deadline. Menunggu commit state opening sebelum mengukur animasi.

## Status validasi

- Syntax transpilation TypeScript cover, layout dan route review lulus sebelum penambahan parameter review terakhir; ini **bukan** full typecheck.
- Test Auto-Flex termasuk regression guard touch target, kontras normal/hover ≥4.5:1, state opened, mount parallax dan fokus: **lulus** setelah perubahan Tahap 3. Guard source tidak menggantikan validasi interaksi browser.
- ESLint tertarget cover, layout, route review, runner motion dan test Auto-Flex: **lulus** pada source Tahap 3. Syntax runner dan `git diff --check` juga lulus.
- Typecheck penuh dan audit browser berulang kali terputus restart server/timeout. Belum dinyatakan PASS.
- Matriks 320/390/430 px × nama biasa/panjang, dengan/tanpa foto dan pratinjau seluruh section **belum terverifikasi** di browser. Artwork dasar telah dilihat, bukan hasil render UI.
- Hero/profil/acara/galeri/penutup belum dirombak secara visual tanpa bukti render. Review keselarasan visual masih terbuka.

## Langkah gate berikutnya di lingkungan stabil

1. `npm run typecheck`, lint tertarget, dan `npm run test:auto-flex`.
2. Jalankan `node scripts/serve-blush-cover-review.mjs`, lalu `node scripts/blush-cover-motion-audit.mjs` di terminal lain.
3. Jalankan Next dev dan buka `/dev/blush-cover-review?width=320&stress=1&guest=1`, ulangi 390/430 px serta `photos=with`.
4. Periksa pembukaan normal, motion none/reduced motion awal dan live, durasi nol, keyboard focus, scroll ke intro dan kembali ke cover. Screenshot seluruh section sebelum memutuskan polishing visual lanjutan.

Tidak mengubah tiga tema lain, penyimpanan, database, API, atau produksi. Tidak deploy.

### Runner tahan gangguan startup

Runner sekarang dapat menyalakan pratinjau otomatis di port kosong dan menutupnya setelah audit, sehingga tidak bergantung pada dua proses background yang mulai bersamaan:

```powershell
$env:BLUSH_REVIEW_AUTO_START='1'
node scripts/blush-cover-motion-audit.mjs
```

Opsional: `$env:BLUSH_QA_WIDTH='320'` untuk matriks ukuran tertentu. Hasil per kombinasi ukuran/nama disimpan segera; pemeriksaan settle dibatasi 15 detik dengan diagnostik visibility. Syntax kedua runner dan diff check lulus. Eksekusi browser terbaru masih terputus restart; direktori bukti belum berisi hasil. Perubahan runner **bukan** tanda audit lulus.

### Sesudah Tahap 3

- Persetujuan visual akhir oleh pemilik: review cover dan semua section, kemudian koreksi bila diperlukan. Tidak perlu menambah animasi atau fitur baru.
- Rilis produksi hanya sebagai pekerjaan terpisah setelah semua gate lulus dan ada izin eksplisit. Bukan bagian dari scope QA ini.

## Checkpoint lanjutan — 7 Desember 2026

### Sudah dikonfirmasi pada sesi ini

- `npm run typecheck`: **PASS**, exit 0. Tidak perlu diulang hanya karena restart server bila source TypeScript tidak berubah.
- `npm run test:auto-flex`: **PASS** untuk keempat tema, termasuk nama panjang, photo mode, kontras, pemetaan sepuluh section, dan regression guard source Blush. Ini bukan hasil uji interaksi browser.
- ESLint tertarget cover, layout, route review, serta runner QA baru: **PASS** pada pemeriksaan yang selesai. Syntax runner full-shell juga diperiksa.
- File ornamen diperiksa langsung: alpha transparan pada bunga/arch terbaca, bukan latar hitam buram. Bunga mempunyai tepi potongan yang perlu ditinjau dalam render, bukan diasumsikan sebagai cacat transparansi dari viewer aset.
- Render awal cover nama panjang dengan frame undangan 390 px sempat dilihat. Ini hanya pengamatan terbatas, bukan kelulusan matriks viewport.

### Belum lolos / terhalang lingkungan

- Next dev lokal terpisah di port 4321 sempat menghasilkan HTTP 200, tetapi kompilasi pertama memerlukan beberapa menit dan browser melaporkan `ChunkLoadError` untuk chunk HMR development. Server lalu berulang kali direstart.
- Runner cover dan full-shell terhenti sebelum menyimpan laporan kasus PASS. **Tidak ada klaim PASS** untuk matriks 390/430 px, pembukaan keyboard, reduced motion, galeri, natural reveals, maupun transisi seluruh isi.
- Tidak ada perbaikan visual ornamen atau redesign section yang diterapkan tanpa bukti render lengkap.
- Musik tidak diuji: fixture sintetis memang tidak mempunyai `musicUrl`. RSVP publik dan pengiriman ucapan tidak diuji/dikirim; pratinjau memakai adapter preview asli.

### Fallback tanpa proses server yang harus tetap hidup

`scripts/serve-blush-invitation-review.mjs` membundel **komponen shell, cover, layout, hooks, dan CSS aplikasi yang asli** menjadi preview lokal. Public form imports diberi guard yang gagal bila dipanggil; preview adapter aslinya tetap digunakan. Mode offline hanya merelokasi URL artwork/foto sintetis menjadi data URL, bukan mengganti logika animasi/scroll.

```powershell
$env:BLUSH_REVIEW_STATIC='1'
node scripts/serve-blush-invitation-review.mjs
# Buka docs/ref-images/frames/blush-stage3/offline-review.html

node scripts/blush-offline-audit.mjs
```

- HTML offline telah berhasil dibuat; memuat pilihan nama biasa/panjang, 390/430 px, dan dengan/tanpa foto. Aset cover dan font lokal sempat terkonfirmasi termuat dalam iframe. Scrollbar iframe harus disembunyikan oleh runner agar lebar konten benar-benar sama dengan viewport uji, bukan berkurang 15 px.
- Runner offline menyimpan hasil setiap kasus; hanya laporan dengan `pass: true` yang dilewati pada resume. Screenshot per section adalah viewport, bukan klaim screenshot seluruh tinggi section. Pengujian geometry/reveal menelusuri tinggi section secara bertahap tanpa memaksa state reveal menjadi visible.
- Runner offline **belum selesai dieksekusi** karena restart juga memutus startup browser. Syntax/lint bukan pengganti audit browser. SSR, hydration Next, dan integrasi produksi tidak tercakup oleh fallback ini.
- `git diff --check` terakhir selesai tanpa error whitespace. Pemeriksaan ESLint ulang setelah guard pergantian dokumen iframe ditambahkan terkena timeout 120 detik; tidak dianggap PASS baru. Hasil lint terdahulu tetap dicatat hanya untuk versi yang benar-benar diperiksa.
- Next otomatis menulis referensi output QA pada `next-env.d.ts` dan membuat `.next-blush-qa/`. `tsconfig.json` dikembalikan ke isi yang terbaca sebelum menjalankan Next pada sesi ini; perubahan pengguna yang sudah ada sebelumnya tidak dibuang. Output development tersebut bukan hasil build/rilis produksi.

Semua pekerjaan terbatas pada QA lokal, data sintetis, dokumentasi, dan output development. Tidak deploy, tidak build/rilis produksi, tidak migrasi database, dan tidak mengirim data tamu.
