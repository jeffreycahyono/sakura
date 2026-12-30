import './load-env.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDbClient } from './client.js';
import { runSakuraMigrations } from './migrations.js';

const DEFAULT_MIGRATION_URL = 'postgresql://postgres:postgres@localhost:5432/sakura_dev';

async function main() {
  const connectionString =
    process.env.DATABASE_MIGRATION_URL ?? process.env.DATABASE_URL ?? DEFAULT_MIGRATION_URL;
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const migrationsFolder = path.resolve(currentDir, '../drizzle');

  const { pool } = createDbClient(connectionString);
  try {
    console.log(`[sakura-db] Running migrations from ${migrationsFolder}...`);
    await runSakuraMigrations(pool, migrationsFolder);
    console.log('[sakura-db] Migrations applied successfully.');
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('[sakura-db] Migration failed:', err);
  process.exit(1);
});
