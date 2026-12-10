# Deploy ke VPS

Aplikasi berjalan sebagai service systemd `wedding-organizer` (Next.js, port 3400) di belakang nginx.
Setiap rilis menempati folder sendiri, jadi rilis lama tetap ada untuk rollback.

```
/opt/wedding-organizer/
  releases/<stempel>/     kode + node_modules + .next
  current -> releases/... rilis yang sedang aktif
  shared/.env             DATABASE_URL, AUTH_SECRET, NEXT_PUBLIC_APP_URL, MEDIA_DIR (hanya terbaca root)
  shared/media/           foto, musik, dan video unggahan (tidak ikut rilis)
  backups/                dump database sebelum setiap rilis
```

## Rilis baru

1. Kemas kode tanpa `node_modules`, `.next`, `.git`, `.claude`, `public/media`, lalu ekstrak ke `releases/<stempel>`.
2. Jalankan sebagai root: `deploy/release.sh /opt/wedding-organizer/releases/<stempel>`

Skrip itu membuat backup database, `npm ci`, `prisma migrate deploy`, build, mengganti symlink `current`,
me-restart service, lalu mengecek `/login`. Bila pengecekan gagal, rilis sebelumnya dipulihkan otomatis.

Untuk rilis khusus tampilan tanpa perubahan schema, gunakan
`deploy/release.sh /opt/wedding-organizer/releases/<stempel> --skip-migrations`.
Backup dan seluruh pemeriksaan build tetap berjalan; tidak ada migrasi atau pembersihan data.
Kemas dengan `git archive` dari commit yang telah dipush, simpan hash dalam `REVISION` di folder rilis,
dan jalankan proses rilis melalui unit `systemd-run` dengan log persisten agar tahan koneksi SSH terputus.

## Rollback manual

```
ln -sfn /opt/wedding-organizer/releases/<rilis-lama> /opt/wedding-organizer/current
systemctl restart wedding-organizer
```

Migrasi hanya menambah kolom dan tabel, sehingga kode lama tetap berjalan di atas skema baru.
Untuk memulihkan data: `gunzip -c backups/<berkas>.sql.gz | psql "$DATABASE_URL"`.

## Pertama kali dipakai

- Buat akun admin pertama dengan `scripts/create-admin.ts` (kata sandi acak dicetak sekali).
- `deploy/cleanup-demo.sql` menghapus data uji dan akun bawaan seed. Jangan jalankan `prisma/seed.ts` di produksi:
  seed membuat akun dengan kata sandi default yang diketahui publik.
- Batas unggahan: `serverActions.bodySizeLimit` di `next.config.ts` dan `client_max_body_size` di nginx harus sama-sama 70 MB.
