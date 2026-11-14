# Koleksi undangan Nusantara

Enam template baru memakai renderer, RSVP, musik, data acara, dan media proyek yang sama. Template lama tetap tersedia.

## Lokasi implementasi
- `components/invitation/cultural.tsx`: SVG inline, viewBox, dan pola data URI.
- `components/invitation/openings.tsx`: enam sampul dan transisi pembuka.
- `components/invitation/presets.ts`: palet, font, serta komposisi bagian.
- `components/invitation/resolve.ts`: sanitasi, pemulihan draft, penggantian template tanpa kehilangan konten.
- `components/admin/invite/`: galeri template, preview renderer yang sama, pengaturan desain dan gerak.

## Interpretasi dekorasi
Gonjong/Rumah Gadang, joglo/gebyok, siger, gigi balang/rumah kebaya, candi bentar/kamboja, dan rumah panggung menjadi referensi bentuk. Semua gambar merupakan interpretasi dekoratif sederhana, bukan replika pakem adat. Bingkai berlian, pita gelombang, kisi, dan bunga generik adalah geometri netral; jangan dipasarkan sebagai reproduksi motif tenun/batik tertentu.

## Draft dan publikasi
Tema dan bagian disimpan otomatis ke `Event.invitationDraft`. Publikasi desain menyalin template, desain, dan bagian dalam transaksi, kemudian menghapus draft. Status aktif/nonaktif undangan tetap dikontrol proyek. **Data acara** (nama, tanggal, media, rekening, cerita) masih memakai penyimpanan langsung yang sudah ada, dan diberi keterangan di editor.

Pergantian template mempertahankan isi, ID, visibilitas, dan bagian tambahan. Reset desain mengembalikan token tema, tanpa menghapus data acara.

## Verifikasi
`npx tsx scripts/cultural-templates-test.mts` memeriksa retensi konten/visibilitas dan round-trip draft untuk enam template. Lanjutkan dengan typecheck, build, dan QA browser pada ukuran ponsel/tablet/desktop sebelum release. Route `app/qa-preview` hanya fixture lokal sementara dan harus dihapus sebelum commit.

## Deployment
Backup database aplikasi sebelum migrasi enum dan kolom JSON draft. Build release staging, lalu alihkan symlink secara atomik dan restart hanya `wedding-organizer.service`. Simpan release sebelumnya untuk rollback; kolom tambahan dan enum bersifat additive sehingga release lama tetap dapat digunakan.
