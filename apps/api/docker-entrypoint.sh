#!/bin/sh
set -eu

if [ "${AUTO_MIGRATE:-true}" = "true" ]; then
  echo "[sakura-api] Running database migrations..."
  node /app/node_modules/@sakura/db/dist/migrate.js
fi

if [ "${AUTO_SEED:-false}" = "true" ]; then
  echo "[sakura-api] Running idempotent bootstrap seed..."
  node /app/node_modules/@sakura/db/dist/seed.js
fi

exec "$@"
