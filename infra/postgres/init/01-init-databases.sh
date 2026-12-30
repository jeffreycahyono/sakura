#!/usr/bin/env bash
set -euo pipefail

APP_USER="${POSTGRES_APP_USER:-sakura_app}"
APP_PASSWORD="${POSTGRES_APP_PASSWORD:-sakura_app_password}"
TEST_DB="${POSTGRES_TEST_DB:-sakura_test}"

echo "[sakura-init] Ensuring application role '${APP_USER}' and test database '${TEST_DB}'..."

psql -v ON_ERROR_STOP=1 --username "${POSTGRES_USER}" --dbname "${POSTGRES_DB}" <<EOSQL
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '${APP_USER}') THEN
    CREATE ROLE ${APP_USER} WITH LOGIN PASSWORD '${APP_PASSWORD}'
      NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
  END IF;
END
\$\$;

SELECT 'CREATE DATABASE ${TEST_DB} OWNER ${POSTGRES_USER}'
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = '${TEST_DB}')\gexec
EOSQL

for DB_NAME in "${POSTGRES_DB}" "${TEST_DB}"; do
  echo "[sakura-init] Configuring extensions and privileges on '${DB_NAME}'..."
  psql -v ON_ERROR_STOP=1 --username "${POSTGRES_USER}" --dbname "${DB_NAME}" <<EOSQL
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
done

echo "[sakura-init] Initialization complete."
