#!/usr/bin/env bash
set -euo pipefail

# Reset otomatis database & upload storage untuk instance demo (mis. demo.simschool.web.id).
# Contoh cron tiap 4 jam:
#   0 */4 * * * /opt/simschool-demo/deploy/reset-demo.sh >> /var/log/simschool-demo-reset.log 2>&1

APP_DIR="${SIMSCHOOL_DIR:-$(cd "$(dirname "$0")/.." && pwd)}"
cd "$APP_DIR"

if [ ! -f .env ]; then
  echo "File .env tidak ditemukan di $APP_DIR" >&2
  exit 1
fi

set -a
# shellcheck disable=SC1091
. ./.env
set +a

if [ "${DEMO_MODE:-false}" != "true" ]; then
  echo "DIBATALKAN: reset-demo.sh hanya boleh dijalankan jika DEMO_MODE=true di .env" >&2
  exit 1
fi

DB_NAME="${POSTGRES_DB:-school_erp_demo}"
DB_USER="${POSTGRES_USER:-school_erp}"
if ! printf '%s' "$DB_NAME" | grep -iq 'demo'; then
  echo "DIBATALKAN: nama database ($DB_NAME) harus mengandung kata 'demo'." >&2
  exit 1
fi

echo "[$(date -Iseconds)] Memulai reset instance demo ($DB_NAME)..."

docker compose exec -T db psql -U "$DB_USER" -d "$DB_NAME" \
  -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

docker compose exec -T api sh -lc '
  rm -rf /app/apps/api/storage/* &&
  node_modules/.bin/prisma migrate deploy --config apps/api/prisma.config.ts &&
  node_modules/.bin/tsx apps/api/prisma/seed.ts &&
  node_modules/.bin/tsx apps/api/prisma/seed-demo.ts
'

echo "[$(date -Iseconds)] Reset instance demo selesai."

