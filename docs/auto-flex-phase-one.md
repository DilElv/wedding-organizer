# Auto-Flex / Form-to-Live — tahap 1

## Cakupan

Empat tema pertama sudah terdaftar: **Blush Blossom**, **Romantic 01**, **Sunflower Grace**, dan **Islamic Nabawi**. Tema 5–8 belum diklaim siap. Template lama dan canvas tersimpan tidak dimigrasikan atau ditimpa.

- `/events/new`: pilih tema → isi form data bersama → pratinjau → buat dan terbitkan.
- `/events/{id}/undangan`: form pengelolaan Auto-Flex untuk event empat tema baru.
- `/events/{id}/undangan?mode=canvas`: opsi **Edit di Canvas Editor**. Jika belum ada canvas, editor menerima salinan awal 10 halaman dari tema/data saat ini. Publik tetap memakai Auto-Flex sampai canvas diterbitkan secara eksplisit. Draf atau canvas lama tidak ditimpa.
- `/events/new?catalog=legacy`: galeri/alur lama tetap tersedia untuk template lama; empat tema Auto-Flex tidak dicampur ke katalog enam-bagian tersebut. Form create lama tetap dapat membuat tema Auto-Flex sebagai jalur cadangan (field dipetakan ke mesin yang sama).
- `/invite/{slug}?to=Nama%20Tamu`: personalisasi nama pada kartu tamu; link bertoken tetap menggunakan guestbook/RSVP yang sudah ada.

## Core engine

`components/invitation/auto-flex/` memisahkan katalog, tema, model data, ilustrasi SVG orisinal, renderer dan CSS module.

Urutan tetap 10 section:

1. Sampul dengan kartu tamu berkontras tinggi dan tombol buka.
2. Hero setelah transisi tirai/gerbang/fade; mengikuti preferensi reduced motion.
3. Inisial dan QS. Ar-Rum: 21.
4. Salam serta profil dua mempelai, nama panggilan/nama lengkap, orang tua, Instagram.
5. Save The Date, countdown hari/jam/menit/detik dan kalender.
6. Dua kartu acara dengan tempat/alamat masing-masing, tautan Maps masing-masing, kemudian peta tempat utama.
7. Live streaming dan doa HR. Abu Dawud no. 2130.
8. Grid galeri dengan lightbox dan Love Story.
9. Rekening dalam toggle, salin nomor rekening, alamat kirim kado dan salin alamat.
10. RSVP, ucapan dan penutup “Kami Yang Berbahagia”.

Section memakai Flexbox/Grid dan tinggi intrinsik. Teks tidak diposisikan absolut. Elemen dekoratif berada di layer belakang, tidak menerima pointer, dan isi memiliki padding safe zone. Profil tanpa foto memakai monogram; galeri tidak menerbitkan foto saat mode Tanpa Foto. Gambar sampul tersimpan juga tidak dipakai sebagai Open Graph image pada mode ini.

Opsi khusus (`photoMode`, nickname, Instagram individu, alamat kado) tersimpan dalam `Event.design.autoFlex` yang dinormalisasi melalui `resolveDesign`. Foto, tanggal, tempat, rekening dan cerita tetap menggunakan model data event yang sudah ada. Tidak ada skema event duplikat.

## Form & penyimpanan

- Validasi Zod: panjang maksimal, nama/tempat wajib, URL HTTP(S), rekening/momen wajib lengkap jika ditambahkan.
- Helper panjang ideal untuk input teks; nama panjang tetap disimpan dan dibungkus, bukan dipotong mengikuti ukuran desain.
- Zona WIB/WITA/WIT dipakai konsisten di server dan preview.
- Upload opsional memakai pipeline media yang sudah ada; 15 MB per file, 16 foto galeri, total 200 MB. Galeri baru menggantikan galeri sebelumnya sesuai penjelasan di form.
- Mode Tanpa Foto tidak menghapus file lama.
- Pembaruan event, rekening, momen dan section dilakukan dalam transaksi database. File media diproses sebelum transaksi; jika transaksi gagal, file yang sudah terunggah dapat tersisa tanpa referensi (perilaku pipeline media saat ini).
- Menyimpan form tidak mengubah status publikasi atau menghapus canvas kustom event yang sudah ada.
- Audio hanya dimulai setelah interaksi buka/toggle; kegagalan playback ditangani dan bisa dicoba ulang.
- Preview tidak mengirim RSVP/ucapan ke database.

## Advanced Canvas

Kontrol empat arah lapisan, latar teks transparan, toggle background, outline (warna/ketebalan), drop shadow dan glow sudah terdapat pada engine canvas sebelumnya; pengujian regresi dipertahankan. Fork Auto-Flex menggunakan aset panorama yang sama, widget native dan `pageOrder: "manual"` agar urutan sepuluh bagian tidak disortir ulang secara heuristik. Canvas tetap merupakan editor lanjutan bebas, bukan renderer Auto-Flex berbasis DOM yang identik piksel demi piksel.

## Database

Migrasi additive `20261206000000_autoflex_reference_themes` menambahkan empat nilai enum tema tanpa mengubah event lama. Migrasi sudah diterapkan pada database lokal. Lingkungan deployment lain tetap perlu menjalankan:

```sh
npx prisma migrate deploy
npm run db:generate
```

## Pemeriksaan

```sh
npm run typecheck
npm run lint
npm run test:auto-flex
npm run test:invitation-layout
npm run test:canvas-effects
```

Audit lokal tanpa data pengguna (hanya aktif pada development):

```text
/dev/invitation-audit?template=BLUSH_BLOSSOM&width=320&stress=1&photos=without
/dev/invitation-audit?template=ROMANTIC_01&width=390&stress=1&photos=with
/dev/invitation-audit?template=SUNFLOWER_GRACE&width=430&opening=1
/dev/invitation-audit?template=ISLAMIC_NABAWI&width=390&photos=without
/dev/invitation-audit?template=BLUSH_BLOSSOM&form=1
```

`opening=1` menguji interaksi pembuka asli; tanpa parameter itu semua section Auto-Flex ditampilkan untuk audit. Data fixtures hanya sintetis. Jangan mengirim form create pada audit kecuali sengaja membuat event lokal.
