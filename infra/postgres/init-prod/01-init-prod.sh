#!/usr/bin/env bash
set -euo pipefail

APP_USER="${POSTGRES_APP_USER:-sakura_app}"
APP_PASSWORD="${POSTGRES_APP_PASSWORD:-}"
DB_NAME="${POSTGRES_DB:-sakura_prod}"

if [ -z "${APP_PASSWORD}" ]; then
  echo "[sakura-init-prod] ERROR: POSTGRES_APP_PASSWORD must be set." >&2
  exit 1
fi

echo "[sakura-init-prod] Ensuring non-superuser role '${APP_USER}' for database '${DB_NAME}'..."

psql -v ON_ERROR_STOP=1 --username "${POSTGRES_USER}" --dbname "${DB_NAME}" <<EOSQL
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '${APP_USER}') THEN
    CREATE ROLE ${APP_USER} WITH LOGIN PASSWORD '${APP_PASSWORD}'
      NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
  END IF;
END
\$\$;

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

GRANT CONNECT ON DATABASE ${DB_NAME} TO ${APP_USER};
GRANT USAGE ON SCHEMA public TO ${APP_USER};
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ${APP_USER};
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO ${APP_USER};
EOSQL

echo "[sakura-init-prod] Initialization complete."
