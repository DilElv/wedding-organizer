#!/usr/bin/env bash
# Menjalankan satu rilis di VPS. Dipanggil sebagai root dengan satu argumen: folder rilis yang sudah diekstrak.
# Urutan: backup database, install, migrasi, build, (opsional) bersihkan data uji, ganti rilis, cek kesehatan.
# Bila cek kesehatan gagal, rilis sebelumnya dipulihkan otomatis.
#
# Pemakaian: deploy/release.sh /opt/wedding-organizer/releases/<stempel> [--skip-migrations|--cleanup-demo]
set -euo pipefail

APP=/opt/wedding-organizer
REL="${1:?folder rilis wajib diisi}"
CLEANUP="${2:-}"
case "$CLEANUP" in ""|--skip-migrations|--cleanup-demo) ;; *) echo "Opsi rilis tidak dikenal"; exit 1 ;; esac
SERVICE=wedding-organizer
PORT=3400
APP_USER=weddingapp

log() { printf '\n== %s\n' "$*"; }

[ -f "$APP/shared/.env" ] || { echo "Tidak ada $APP/shared/.env"; exit 1; }
cd "$REL"
set -a; . "$APP/shared/.env"; set +a
DB_URL="${DATABASE_URL%%\?*}"
STAMP=$(date +%Y%m%d-%H%M%S)
PREVIOUS=$(readlink -f "$APP/current" || true)

log "1/6 Backup database"
mkdir -p "$APP/backups"
pg_dump "$DB_URL" | gzip > "$APP/backups/bikinsaas-pre-$STAMP.sql.gz"
ls -lh "$APP/backups/bikinsaas-pre-$STAMP.sql.gz"

log "2/6 Install dependensi"
chown -R "$APP_USER:$APP_USER" "$REL"
# .env hanya terbaca root, jadi variabelnya diteruskan lewat lingkungan proses. NODE_ENV dilepas agar devDependencies ikut terpasang untuk build.
APP_HOME=$(getent passwd "$APP_USER" | cut -d: -f6)
run_app() { runuser -u "$APP_USER" -- env -u NODE_ENV HOME="$APP_HOME" bash -c "cd '$REL' && $1"; }
run_app "npm ci --no-audit --no-fund"
run_app "npx prisma generate"

log "3/6 Migrasi database"
if [ "$CLEANUP" = "--skip-migrations" ]; then
  log "Rilis desain: migrasi database dilewati secara eksplisit"
else
  run_app "npx prisma migrate deploy"
fi

log "4/6 Build"
run_app "NODE_OPTIONS=--max-old-space-size=1280 nice -n 10 ionice -c3 npm run build"

if [ "$CLEANUP" = "--cleanup-demo" ]; then
  log "5/6 Bersihkan data uji"
  psql "$DB_URL" -v ON_ERROR_STOP=1 -f "$REL/deploy/cleanup-demo.sql"
  rm -rf "$MEDIA_DIR/qa-test"
else
  log "5/6 Lewati pembersihan data uji"
fi

log "6/6 Ganti rilis dan cek kesehatan"
ln -sfn "$REL" "$APP/current"
systemctl restart "$SERVICE"
healthy=0
for i in $(seq 1 30); do
  sleep 2
  if curl -fsS -o /dev/null "http://127.0.0.1:$PORT/login"; then healthy=1; break; fi
done
if [ "$healthy" -ne 1 ]; then
  echo "Cek kesehatan gagal. Memulihkan rilis sebelumnya: $PREVIOUS"
  [ -n "$PREVIOUS" ] && ln -sfn "$PREVIOUS" "$APP/current" && systemctl restart "$SERVICE"
  journalctl -u "$SERVICE" -n 30 --no-pager || true
  exit 1
fi
echo "Rilis $STAMP aktif. Rilis sebelumnya: $PREVIOUS"
