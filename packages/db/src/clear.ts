import './load-env.js';
import { createDbClient } from './client.js';

const DEFAULT_MIGRATION_URL = 'postgresql://postgres:postgres@localhost:5432/sakura_dev';
const EXCLUDED_TABLES = new Set(['__drizzle_migrations']);

function assertNotProduction() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      '[sakura-db] Refusing to clear database while NODE_ENV=production.',
    );
  }
}

function quoteIdent(identifier: string): string {
  return `"${identifier.replaceAll('"', '""')}"`;
}

async function main() {
  assertNotProduction();

  const connectionString =
    process.env.DATABASE_MIGRATION_URL ?? process.env.DATABASE_URL ?? DEFAULT_MIGRATION_URL;
  const { pool } = createDbClient(connectionString);

  try {
    const dbUrl = new URL(connectionString);
    const dbName = dbUrl.pathname.replace(/^\//, '') || '(unknown)';

    const result = await pool.query<{ tablename: string }>(
      `SELECT tablename
       FROM pg_tables
       WHERE schemaname = 'public'
       ORDER BY tablename ASC`,
    );

    const tables = result.rows
      .map((row) => row.tablename)
      .filter((name) => !EXCLUDED_TABLES.has(name));

    if (tables.length === 0) {
      console.log(`[sakura-db] No tables found to clear in '${dbName}'.`);
      return;
    }

    const qualifiedList = tables.map((name) => `"public".${quoteIdent(name)}`).join(', ');
    console.log(`[sakura-db] Clearing ${tables.length} table(s) in '${dbName}': ${tables.join(', ')}...`);

    await pool.query(`TRUNCATE TABLE ${qualifiedList} RESTART IDENTITY CASCADE`);

    console.log(`[sakura-db] Cleared all data in '${dbName}' (migrations preserved).`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('[sakura-db] Clear failed:', err);
  process.exit(1);
});
