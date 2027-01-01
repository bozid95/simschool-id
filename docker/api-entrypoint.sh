#!/bin/sh
set -eu

# Ensure persistent storage volume (including legacy volumes created as root)
# is writable by the non-root `node` user before dropping privileges.
if [ "$(id -u)" = "0" ]; then
  mkdir -p /app/apps/api/storage
  chown -R node:node /app/apps/api/storage
  exec gosu node "$0" "$@"
fi

exec "$@"

