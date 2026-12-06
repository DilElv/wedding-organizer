# Pemetaan referensi visual delapan tema

## Status dan metode

- Selesai: 8 video MP4, 4 frame per video, total **32 gambar PNG**.
- Timestamp setiap video: **00:02, 00:10, 00:20, dan 00:35**.
- Resolusi asli dipertahankan: **720 × 1280 piksel**, orientasi potret 9:16.
- Seluruh 32 PNG dibaca secara visual, bukan hanya thumbnail atau satu frame per tema.
- Identitas tema dicocokkan dengan judul yang terlihat di setiap video.
- Nama PNG mengikuti nama video sumber dengan akhiran `__02s.png`, `__10s.png`, `__20s.png`, atau `__35s.png`.
- Ekstraksi dijalankan melalui Git Bash menggunakan FFmpeg portabel versi 6.0 dari cache lokal, tanpa instalasi global.

Perintah inti ekstraksi yang digunakan untuk setiap timestamp:

```bash
"$ffmpeg_bin" -hide_banner -loglevel error -nostdin -n \
  -ss "$timestamp" -i "$video" -map 0:v:0 -frames:v 1 -update 1 "$output"
```

Frame di sini berarti gambar pada waktu yang diminta, bukan pembatasan ke I-frame terkompresi terdekat. Beberapa timestamp menangkap transisi dengan teks belum terlihat; ruang kosong pada frame tersebut tidak otomatis berarti desain akhirnya kosong. Empat cuplikan juga tidak menjamin seluruh bagian halaman terekam.

## Indeks video → tema

Awalan UUID berikut mengidentifikasi berkas sumber dan keempat PNG-nya secara unik.

| Tema | Awalan nama berkas | Durasi sumber |
| --- | --- | --- |
| Blush Blossom | `D5184CF7-AF43-44FE-8E61-85B57E63D21B` | 60,07 detik |
| Romantic 01 | `D0FE3DF2-1792-46C6-8128-A9D1FA1D8C4A` | 44,80 detik |
| Sunflower Grace | `3FB020E8-34E0-4E3E-9752-818FDFD7922D` | 51,67 detik |
| Islamic Nabawi | `776FCD01-A9E4-4335-A1EA-B499E91F2479` | 47,10 detik |
| Islamic Beauty | `F09EBEF6-7F02-4A09-9904-D6249D295D3C` | 48,57 detik |
| Crimson Garden | `37D8B8F5-CA29-44C7-8F5E-A486EF6F282E` | 45,05 detik |
| Timeless Java | `36E4020D-8C5E-4CE6-BADB-D4D32D9D5E8F` | 53,85 detik |
| Pavilion Garden | `0804487E-CC80-4016-8F81-0E3D32BD21C6` | 50,27 detik |

## Pemisahan kemasan promosi dan desain undangan

Semua referensi adalah rekaman presentasi tema, bukan tangkapan halaman undangan penuh tanpa bingkai.

- **Kemasan promosi:** latar luar berwarna senada, logo M, label “WEBSITE INVITATION”, judul tema, label varian “DENGAN FOTO / TANPA FOTO” pada sebagian besar tema, tulisan vertikal merek, bingkai telepon putih, dan bilah navigasi Android pada sebagian besar rekaman. Blush Blossom juga memiliki watermark Instagram yang berpindah posisi.
- **Desain undangan:** konten di dalam layar telepon: pembuka, ornamen, nama pasangan, biodata, kutipan/doa, streaming, cerita, galeri, dan formulir yang kebetulan terlihat pada timestamp yang diambil.
- **Pola umum:** halaman panjang satu kolom; konten utama umumnya rata tengah; nama/judul sering memakai kaligrafi Latin; foto menggunakan bingkai oval atau kapsul; ornamen mengisi sisi/atas/bawah dan menyisakan area baca terang di tengah.
- Tombol musik bulat hitam terlihat di kanan bawah layar pada tujuh tema dekoratif. Romantic 01 menampilkan kontrol/penanda bulat kecil bermerek, sehingga fungsinya tidak dapat dipastikan dari gambar diam saja.

Palet HEX di bawah adalah **perkiraan visual**, bukan nilai warna CSS asli atau hasil sampling terkalibrasi. Nama font spesifik dan perilaku animasi tidak dapat dipastikan hanya dari PNG.

## 1. Blush Blossom

- **Struktur visual:** taman romantis bernuansa pink, gerbang bunga, tirai satin pembuka, kemudian panel ivory terang dengan tekstur bunga sangat tipis.
- **Palet perkiraan:** blush `#E5C0CC`, dusty rose `#BC8D9D`, pink aksen `#DCA0B6`, ivory `#FFF9F3`, dedaunan sage `#AEB59D`; teks hitam.
- **Ornamen:** mawar pink dan putih, bunga kecil berpusat kuning, ranting/dedaunan, pepohonan bergaya ilustrasi/ukiran, lengkung gerbang, kain berumbai.
- **Tata letak:** komposisi simetris; foto profil oval di tengah dengan buket kecil di sisi kiri atas; nama kaligrafi besar, nama lengkap serif tebal, dan detail keluarga tersusun vertikal. Kartu streaming putih bersudut bulat dengan garis/glow pink dan bayangan lembut.
- **Tipografi:** script untuk nama/judul; serif untuk paragraf dan biodata; ikon kamera berupa garis hitam.
- **02s:** tombol “BUKA UNDANGAN”, bunga di atas, dan tirai satin pink memenuhi bagian bawah.
- **10s:** gerbang bunga dan pepohonan pink dengan area tengah terang; teks tidak terlihat pada frame ini.
- **20s:** salam pembuka, foto pengantin perempuan oval, nama dan biodata di atas dasar ivory bermotif halus.
- **35s:** kartu “Live Streaming” dengan ikon kamera; potongan bagian peach/pink sebelumnya terlihat di atas.

## 2. Romantic 01

- **Struktur visual:** paling minimal dan berorientasi fotografi; foto pasangan besar sebagai pembuka, disusul blok putih dan dusty blue bergantian.
- **Palet perkiraan:** dusty blue `#9CBAC2`, biru tua/petrol `#123F55`, off-white `#FBFAF7`, abu-abu teks `#626B6C`, abu-abu lavender sangat muda `#ECECF1` untuk area formulir.
- **Ornamen:** garis horizontal tipis, ampersand, ikon berlian kecil, ikon Instagram bulat, ikon kamera streaming dan hadiah; tidak terlihat bingkai taman/buket dekoratif dominan.
- **Tata letak:** hero foto memenuhi layar dengan tint biru dan judul putih di bagian bawah. Biodata pasangan menggunakan susunan berlawanan: foto kapsul di satu sisi dan teks di sisi lain. Section streaming/doa berupa bidang biru lebar; formulir berupa kontrol bertumpuk.
- **Tipografi:** serif tebal untuk judul/nama, serif untuk isi, script sebagai label “The Groom” atau aksen judul.
- **02s:** foto pasangan pada cermin berdiri, judul pernikahan, nama, dan tanggal rata tengah.
- **10s:** bagian biodata, ampersand dengan garis pemisah, foto pengantin laki-laki kapsul di kanan dan teks di kiri.
- **20s:** akhir kutipan QS. Ar-Rum: 21, section “Live Streaming” biru, lalu awal “Love Story”.
- **35s:** potongan formulir nama/ucapan/kehadiran dan tombol “Kirim”, section “Doa Pengantin”, serta awal bagian hadiah.

## 3. Sunflower Grace

- **Struktur visual:** taman cerah dengan gerbang batu klasik dan panorama pegunungan berkabut; area isi krem pucat dengan motif botani kecil.
- **Palet perkiraan:** butter cream `#FCF8E3`, hijau muda `#ADBD77`, hijau daun `#617C42`, kuning bunga matahari `#E8BE38`, batu hangat `#BE9672`; teks hitam.
- **Ornamen:** deretan bunga matahari, dedaunan hijau, semak/pohon, pegunungan bergaris ilustratif, gerbang batu setengah lingkaran, divider bunga matahari mini.
- **Tata letak:** pembuka dengan kedalaman perspektif ke pusat taman; biodata satu kolom dengan foto kapsul besar dan buket di kanan atas; galeri grid dua kolom dengan celah sempit dan sudut foto sedikit membulat.
- **Tipografi:** script untuk nama, serif untuk nama lengkap dan keluarga; tombol sosial hijau muda.
- **02s:** deretan bunga matahari di atas gerbang, pepohonan di depan panorama terang.
- **10s:** gerbang batu di atas, bunga matahari di sisi, dan panorama pegunungan/taman yang terbuka di tengah.
- **20s:** akhir biodata perempuan, divider bunga matahari, dan foto pengantin laki-laki di bawahnya.
- **35s:** galeri foto dua kolom; beberapa baris terlihat dalam layar.

## 4. Islamic Nabawi

- **Struktur visual:** taman watercolor dengan visual Masjid Nabawi berupa kubah hijau dan menara; panel ivory transparan/terang di atas latar arsitektur.
- **Palet perkiraan:** ivory `#FCF8E8`, olive `#70733D`, emas pucat `#B8A56E`, hijau kubah lembut `#BDD6AE`, rose `#E9B5BE`, biru langit `#DDEDF1`.
- **Ornamen:** kubah hijau, menara, pohon kurma, mawar pink/putih, bunga kecil, dedaunan watercolor, garis dekoratif emas, dan bentuk panel berundak/berpuncak lembut.
- **Tata letak:** nama pasangan, tanggal, penerima, dan tombol buka berada di tengah; bunga membingkai sisi/bawah. Biodata memakai ilustrasi pengantin tanpa detail wajah dalam kapsul dengan bunga asimetris. Cerita tampil sebagai satu bidang panjang, judul rata kiri dan paragraf rata kiri-kanan.
- **Tipografi:** script untuk nama; serif untuk isi dan judul cerita; tombol sosial olive/emas.
- **02s:** cover nama pasangan, tanggal, sapaan penerima, tombol “OPEN INVITATION”; ornamen lentera/gerbang tampak di bawah.
- **10s:** panel terang berundak di depan kubah hijau, menara, pepohonan, dan kurma.
- **20s:** ilustrasi pengantin perempuan, nama script, biodata dan tombol Instagram.
- **35s:** cerita “AWAL BERTEMU”, “LAMARAN”, dan awal “MENIKAH” dalam panel panjang dengan bingkai taman di tepi.

## 5. Islamic Beauty

- **Struktur visual:** taman sage/mint dengan masjid putih berkubah hijau pucat dan dua menara sebagai titik fokus; panel isi krem di tengah.
- **Palet perkiraan:** sage `#A5B6A6`, mint pucat `#E8F1E4`, ivory `#FFFCED`, rose `#EABAB9`, peach `#DEC7AA`, charcoal `#262824`.
- **Ornamen:** pohon bergaya ukiran, mawar pink dan putih, gerbang/lengkung, masjid, bulan sabit, kubah, menara, ikon cincin, ilustrasi pengantin tanpa detail wajah, dan bingkai garis hitam tipis.
- **Tata letak:** pembuka arsitektural simetris; salam dan ilustrasi profil di tengah. Cerita dipisah menjadi kartu krem bersudut bulat dengan border gelap tipis; teks isi rata tengah. Ini berbeda dari cerita Islamic Nabawi yang mengalir dalam satu panel.
- **Tipografi:** script untuk heading seperti “We Are Getting Married!” dan “Love Story”; judul kartu serif kapital; paragraf isi sans-serif.
- **02s:** taman berpohon dan buket di sudut, area tengah mint terang di bawah gerbang.
- **10s:** masjid putih berkubah mint, dua menara, pepohonan dan buket di bawah.
- **20s:** ikon cincin, heading “We Are Getting Married!”, pengantar, serta bagian atas ilustrasi pengantin perempuan.
- **35s:** kartu “AWAL BERTEMU”, “LAMARAN”, dan awal “MENIKAH” bertumpuk.
- **Catatan kemasan:** label varian merah pada bagian luar telepon adalah elemen promosi; tidak cukup bukti untuk menjadikannya warna tombol undangan.

## 6. Crimson Garden

- **Struktur visual:** taman mewah bernuansa merah anggur; cover blush pucat beralih ke bidang burgundy gelap pada biodata dan cerita.
- **Palet perkiraan:** burgundy `#700D17`, crimson `#930F21`, blush pucat `#E9D8D6`, dusty rose `#BA858D`, champagne gold `#D9C08A`, ivory `#FFF6EC`.
- **Ornamen:** mawar merah anggur, pink dan putih, anggrek, daun dusty pink, pepohonan ukiran, kupu-kupu, siluet gazebo, bingkai klasik putih bertingkat, garis emas, dan tekstur bintik berkilau.
- **Tata letak:** cover berteks tengah dengan CTA merah dan buket padat di bawah; profil pasangan bertumpuk dengan ampersand, foto kapsul berbingkai emas, nama script putih dan teks keluarga terang. Cerita didahului foto pasangan berbingkai emas, lalu heading dan paragraf.
- **Tipografi:** script untuk nama/“Love Story”; serif kapital untuk tahap cerita; isi serif rata kiri-kanan.
- **02s:** akhir cover nama/penerima, tombol “BUKA UNDANGAN”, bingkai putih klasik dan bunga di bawah.
- **10s:** panel blush transparan membulat/oval, kupu-kupu, pepohonan dan gazebo samar di belakangnya.
- **20s:** biodata di bidang burgundy, tombol sosial emas, ampersand, foto pengantin laki-laki dan nama script putih.
- **35s:** foto pasangan, heading “Love Story”, dan “AWAL BERTEMU” pada latar merah bertekstur.

## 7. Timeless Java

- **Struktur visual:** komposisi heritage Jawa dengan rumah joglo kayu, lanskap ukiran sepia, panel parchment/ivory, dan bunga bernuansa hangat.
- **Palet perkiraan:** parchment `#D0C2A4`, ivory `#FAF4E3`, cokelat kayu `#55331E`, taupe `#927956`, emas `#D8BC76`, aksen marun `#79252D` dan terracotta `#B97649`.
- **Ornamen:** rumah joglo, pintu kayu berukir, pepohonan dan pegunungan bergaris, mawar/peony putih, bunga marun-oranye, daun kipas/palem, bingkai klasik berundak dan lengkung.
- **Tata letak:** panel isi terang di tengah dengan border emas tipis; frame pembuka berbentuk plakat klasik dengan garis marun. Foto kapsul berbingkai emas, nama script besar, detail keluarga serif. Kartu streaming bersudut bulat berada di atas ilustrasi joglo dan buket bawah.
- **Tipografi:** script untuk nama/judul; serif untuk isi; tombol cokelat/taupe dengan tulisan terang.
- **02s:** buket hangat di atas dan lanskap sepia bertekstur garis di bawah.
- **10s:** plakat ivory besar dengan garis marun; joglo dan lanskap tampak samar di baliknya.
- **20s:** foto pengantin perempuan dalam bingkai emas, nama script dan biodata pada dasar ivory.
- **35s:** kartu “Live Streaming”, ikon kamera, tombol taupe, joglo kayu dan buket di bawah.

## 8. Pavilion Garden

- **Struktur visual:** taman formal bernuansa sage dengan pavilion/gazebo sebagai pusat; kombinasi pepohonan ukiran, ilustrasi taman, dan rangkaian bunga putih yang padat.
- **Palet perkiraan:** sage `#9AAA81`, hijau daun redup `#7E967C`, ivory `#FAF8EB`, batu krem `#C9BFA1`, hijau atap pucat `#A1B8AC`, charcoal `#272A22`.
- **Ornamen:** gazebo bertiang klasik, atap hijau pucat, tanaman rambat, jembatan lengkung kecil, sepasang merak dekoratif, siluet burung, mawar/bunga putih dan pepohonan bergaris.
- **Tata letak:** pembuka sangat ilustratif dengan pavilion simetris dan bunga mengisi foreground. Setelahnya foto pasangan besar dalam kartu ivory, inisial pasangan di bawah, lalu kutipan. Kartu streaming ivory bersudut bulat dengan border hijau dan tombol sage; galeri dimulai pada bidang hijau.
- **Tipografi:** inisial serif besar; script untuk heading; kutipan serif miring; paragraf streaming sans-serif.
- **02s:** bidang ivory dengan tekstur garis dan siluet/ukiran pepohonan; tidak ada teks isi yang terlihat.
- **10s:** pavilion, jembatan, dua merak, burung dan buket putih mengisi layar.
- **20s:** foto pasangan besar, inisial “W & H”, lalu awal kutipan pernikahan.
- **35s:** kartu “Live Streaming” dengan tombol sosial sage, diikuti awal section hijau “Our Gallery”.

## Ringkasan pembeda utama

| Tema | Identitas visual utama | Pola isi yang terlihat |
| --- | --- | --- |
| Blush Blossom | Pink pastel, tirai satin, gerbang bunga | Profil oval; kartu streaming beraksen pink |
| Romantic 01 | Fotografi, dusty blue dan petrol, ornamen minimal | Biodata berselang sisi; blok warna; formulir |
| Sunflower Grace | Kuning bunga matahari, gerbang batu, taman pegunungan | Profil kapsul; divider bunga; galeri dua kolom |
| Islamic Nabawi | Kubah hijau Nabawi, kurma, watercolor olive | Ilustrasi profil; cerita dalam satu panel panjang |
| Islamic Beauty | Masjid putih/mint, taman sage, mawar | Pengantar sans-serif; cerita dalam kartu terpisah |
| Crimson Garden | Burgundy, bunga merah muda, bingkai emas | Profil kapsul; foto cerita; bidang merah gelap |
| Timeless Java | Joglo kayu, parchment sepia, bunga hangat | Panel/plakat klasik; profil emas; kartu ivory |
| Pavilion Garden | Gazebo sage, merak, jembatan, bunga putih | Foto pasangan besar; monogram; kartu ivory/hijau |

Pemetaan ini merupakan analisis referensi, bukan perubahan implementasi template aplikasi.

## Ekstraksi tambahan untuk rework v2 — 6 Desember 2026

- **116 frame** pada 0, 2, 5, 8, 10, 13, 16, 20, 24, 28, 32, 35, 40, 45, 50, dan 55 detik; timestamp di luar durasi dilewati.
- `ffprobe` dijalankan dahulu pada setiap sumber. Hasil: Blush 60,066667 s (16), Romantic 44,799 s (13), Sunflower 51,669 s (15), Nabawi 47,103 s (14), Beauty 48,575 s (14), Crimson 45,055 s (14), Java 53,846 s (15), Pavilion 50,270 s (15).
- Lokasi: `frames/<slug>/<detik dua digit>s.png`. `frames/` diabaikan Git; README dan skrip ekstraksi tetap tracked. FFmpeg/ffprobe portabel, tanpa instalasi global dan tanpa dependency aplikasi baru.
- Reproduksi: set `FFMPEG_PATH` dan `FFPROBE_PATH`, jalankan `node scripts/extract-auto-flex-frames.mjs`, lalu `node scripts/auto-flex-contact-sheets.mjs`.
- Crimson 45 s berada setelah PTS video terakhir, meskipun durasi kontainer 45,055 s. Berkas `45s.png` memakai frame video terakhir yang tersedia (seek EOF −0,2 s), bukan frame kosong.
- Seluruh frame dibaca secara visual dalam delapan contact sheet sebelum implementasi. Tema 5–8 hanya dianalisis, **tidak** dikerjakan.

### Temuan komposisi tambahan (bukan aset untuk disalin)

1. **Blush**: tirai satin berumbai tampak bergerak dari bawah (2–5 s); hero taman tinggi dengan jalur tengah terang (8–13 s). Profil oval berurutan (20–24 s), bidang rose untuk event (28–32 s), kartu streaming putih/glow pink (35 s), galeri dua kolom dan bidang cerita ivory (40–45 s), gift serta penutup dibingkai mawar (50–55 s). V2 menginterpretasikan cerita sebagai timeline sulur sesuai brief, bukan menyalin paragraf referensi.
2. **Romantic**: cover bergradien gelap berbeda dari hero foto cermin terang (0–5 s). Profil bergantian sisi pada panel putih (8–10 s). Bidang warna lebar untuk acara/stream (13–20 s), cerita editorial (24 s), galeri ritmis (28 s), form dan hadiah dipisahkan blok warna (32–40 s).
3. **Sunflower**: kedalaman pegunungan, pepohonan, gerbang, dan foreground bunga (5–13 s). Kapsul profil besar dan divider bunga (16–20 s); event berkubah/oval (28 s); galeri rapat (32–35 s), cerita satu bidang panjang terang (40 s), foreground sunflower pada closing (50 s).
4. **Nabawi**: panel ivory berundak tampil di atas arsitektur (0–2, 10–13 s), bukan sekadar bingkai foto. Masjid, dua menara, kurma, bunga asimetris (5–8 s). Ilustrasi pengantin tanpa wajah (20–24 s), kartu doa di atas taman (32 s), satu panel cerita panjang rata kiri (35 s), gift berpanel dan closing landscape (40–45 s).
5. **Beauty, Crimson, Java, Pavilion**: frame tambahan menguatkan identitas panel bertingkat mint, burgundy, joglo sepia, dan gazebo sage. Tidak ada perluasan katalog atau implementasi tema 5–8.
