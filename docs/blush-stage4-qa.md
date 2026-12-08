# Blush Blossom — checkpoint desain & QA (8 Desember 2026)

## Implementasi tersimpan

- Pigmen bunga dibangun ulang dari plate public-domain yang sudah dipakai: kurva warna selektif memperdalam lipatan rose, mempertahankan highlight ivory, memperjelas sage dan memperhalus mask potongan. Tidak memakai piksel video sebagai aset aplikasi.
- Empat kelompok bunga utama dipisahkan dari empat kelompok ujung bunga/daun; taman sekarang mempunyai 12 lapisan. Pivot, amplitudo, arah, periode dan fase tiap kelompok berbeda. Ambient intro lebih lambat/lembut.
- Cover membuka dengan teks bergerak naik, sapuan satin dari bawah menuju atas, gerak foreground, pohon dan horizon yang dibedakan. Durasi mengikuti shell asli; reduced motion/durasi nol tetap ditangani shell, tanpa mengganti penyimpanan/API.
- Intro menggunakan taman berlapis yang sama, bukan lagi ilustrasi SVG taman berbeda. Script Pinyon lokal menyambungkan karakter tipografi. Rose lebih berisi dilanjutkan ke latar section; permukaan baca tetap ivory.
- Mawar vektor pada buket/divider memiliki gradasi kelopak dan highlight, bukan warna datar saja.
- Cover yang dibuka mematikan animasinya; taman intro memakai IntersectionObserver dan visibilitychange untuk jeda saat tidak terlihat/tab tersembunyi.

## Pengamatan referensi

`docs/ref-images/frames/blush-stage4/reference-opening.png`: 0–15,5 detik, 2 fps.
`reference-detail.png`: detail opening 1–8,75 detik, 4 fps.

Urutan yang terlihat: cover/nama naik; satin muncul dari bawah dan menyapu ke atas; taman/pohon terungkap pada kedalaman berbeda; gapura dan bunga atas muncul kembali; teks intro menyusul. Ini pengamatan gerak video, **bukan** verifikasi teknik pembuatan aslinya.

Implementasi baru mengejar urutan dan pemisahan gerak tersebut, tetapi lebih singkat mengikuti durasi konfigurasi undangan. Bunga memakai engraving botani, bukan bunga referensi. Sapuan satin, bentuk kanopi dan perspektif tidak identik; belum ada klaim pixel-perfect atau persetujuan visual akhir.

## Bukti yang benar-benar tersedia

- `before-review.html`: bundle offline baseline sebelum perubahan desain sesi ini, disimpan sebelum source/aset diubah. Dapat dipakai untuk mengambil ulang baseline tanpa merekonstruksi source lama.
- `before-390.png`: capture awal 390 × 844 sebelum perubahan; entrance **belum settle**, sehingga bukan baseline final yang layak untuk menilai semua lapisan.
- Render baru sempat diperiksa di browser desktop pada container 390 px; 12 aset termuat. Warna/komposisi baru terlihat, tetapi **ini bukan PASS viewport mobile**.
- `after-desktop-container390.png`: screenshot render baru yang berhasil disimpan (desktop dengan container undangan 390 px). Bukan pasangan viewport yang setara dengan `before-390.png`, dan bukan bukti gerak. `desktop-checkpoint.json` menyimpan pengukuran browser terbatas yang benar-benar diperoleh.
- Pemeriksaan tambahan browser offline top-level 800 × 620, lebar undangan 390: seluruh sepuluh section ditelusuri secara natural; opacity semuanya 1, pending reveal 0, semua gambar termuat, adapter RSVP preview terkonfirmasi. Tombol 44 px, cover yang sudah dibuka opacity 1 dan animasi cover 0. Ini pemeriksaan desktop/container, **bukan** matriks viewport 390/430 atau bukti keyboard/fokus opening.
- `after-source.html`: bundle client shell aktual hasil perubahan, offline, top-level. Offline QA memakai Georgia untuk display/body dan script lokal Pinyon; tidak memverifikasi font Google yang biasa dimuat online.
- `scripts/blush-stage4-capture.mjs`: mengambil ulang baseline/hasil pada viewport top-level 390/430, rangkaian frame real-time dan MP4 beserta timestamp. **Belum selesai dieksekusi.**
- `scripts/blush-stage4-audit.mjs`: matriks top-level 390/430, nama biasa/panjang, penerima panjang, foto/tanpa foto, motion none, durasi nol, reduced motion, keyboard, fokus, seluruh section, natural reveal, galeri, kunjungan kembali. Hasil ditulis per kasus dengan fingerprint source/aset; hanya hasil PASS dengan fingerprint sama boleh digunakan kembali. **Belum ada kasus PASS.**

## Validasi source

- Test Auto-Flex menghasilkan PASS untuk empat tema pada log sesi ini (`sh_25161a7730013oha9Snr6ZH5Bp.out`). Proses kemudian dibatalkan restart; bukan exit-0 tersertifikasi pada source final, apalagi bukti interaksi.
- ESLint tertarget cover/layout/scene dan runner saat itu: exit 0 pada pemeriksaan yang selesai. Ada edit CSS dan runner sesudahnya; pemeriksaan final masih diperlukan.
- `git diff --check`: exit 0 pada checkpoint; hanya peringatan normalisasi CRLF `tsconfig.json`.
- `npm run typecheck`: berulang kali dibatalkan restart/timeout. **Belum PASS baru.**

## Gate yang masih terbuka — jangan ditandai PASS

Semua matriks browser top-level 390/430, nama/penerima panjang, foto/tanpa foto, benturan ornamen sepanjang gerakan, tombol/teks tidak terpotong, normal/zero/reduced motion, keyboard/fokus, seluruh section, galeri, cover revisited, serta bukti sebelum/sesudah dan gerak final. SSR/hydration Next juga belum diverifikasi; offline client bukan pengganti itu. Musik tidak diuji (fixture tidak memiliki musicUrl). Tidak mengirim RSVP/ucapan.

Beberapa startup browser berhasil, tetapi proses CDP/Next/tes berkali-kali terputus restart server; audit sempat menerima `net::ERR_ABORTED` saat navigasi. Runner kini menginspeksi dokumen yang sudah committed sebelum melanjutkan, tanpa mengulang interaksi yang hasilnya tidak pasti. Ini perbaikan ketahanan runner, bukan bukti UI lulus.

## Scope

Semua perubahan hanya source Blush, aset Blush berlisensi public-domain/OFL, preview/QA lokal dan dokumentasi. Perubahan awal pengguna tetap dipertahankan. Tidak deploy, migrasi, database pelanggan, pengiriman formulir, atau perubahan tema lain. Helper Chrome hanya ditambah parameter argumen opsional bagi QA ini; default runner lain tidak diubah.
