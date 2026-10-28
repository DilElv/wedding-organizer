-- Menghapus data uji dan akun demo dari database produksi. Aman dijalankan ulang.
-- Data klien nyata tidak disentuh. Jalankan hanya setelah backup (release.sh melakukannya otomatis).
BEGIN;

-- Proyek uji tanpa tamu.
DELETE FROM "Event" e
WHERE e.slug = 'tes-be50d6'
  AND NOT EXISTS (SELECT 1 FROM "Guest" g WHERE g."eventId" = e.id);

-- Proyek nyata yang dibuat oleh akun demo dipindah ke akun admin milik pemilik.
UPDATE "Event"
SET "createdById" = (SELECT id FROM "User" WHERE email = 'bikinsaas@gmail.com')
WHERE "createdById" IN (SELECT id FROM "User" WHERE email IN ('admin@bikinsaas.id', 'staff@bikinsaas.id'))
  AND EXISTS (SELECT 1 FROM "User" WHERE email = 'bikinsaas@gmail.com' AND role = 'ADMIN');

-- Akun bawaan seed (kata sandi default publik di repositori) dihapus bila tidak lagi memiliki proyek.
DELETE FROM "User" u
WHERE u.email IN ('admin@bikinsaas.id', 'staff@bikinsaas.id')
  AND NOT EXISTS (SELECT 1 FROM "Event" e WHERE e."createdById" = u.id);

COMMIT;

SELECT 'proyek' AS tabel, count(*) FROM "Event"
UNION ALL SELECT 'tamu', count(*) FROM "Guest"
UNION ALL SELECT 'pengguna', count(*) FROM "User";
SELECT email, role FROM "User" ORDER BY "createdAt";
