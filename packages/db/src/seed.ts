import './load-env.js';
import { createDbClient } from './client.js';
import {
  DEFAULT_SEED_DEV_PASSWORD,
  DEFAULT_SUPER_ADMIN_EMAIL,
  seedAllDomains,
} from './seeds/domains.js';

const DEFAULT_MIGRATION_URL = 'postgresql://postgres:postgres@localhost:5432/sakura_dev';

async function main() {
  const connectionString =
    process.env.DATABASE_MIGRATION_URL ?? process.env.DATABASE_URL ?? DEFAULT_MIGRATION_URL;
  const superAdminEmail = (
    process.env.BOOTSTRAP_SUPER_ADMIN_EMAIL ?? DEFAULT_SUPER_ADMIN_EMAIL
  )
    .trim()
    .toLowerCase();
  const isProduction = process.env.NODE_ENV === 'production';
  const devPassword = process.env.SEED_DEV_PASSWORD ?? DEFAULT_SEED_DEV_PASSWORD;

  const { db, pool } = createDbClient(connectionString);

  try {
    console.log('[sakura-db] Seeding Domain 1, Domain 3 & Domain 2 bootstrap data...');
    const result = await seedAllDomains(db, {
      superAdminEmail,
      devPassword,
      isProduction,
    });

    console.log(
      `[sakura-db] Seeded canonical curriculum catalog (${result.domain3.booksAttempted} books, ${result.domain3.topicsAttempted} topics).`,
    );
    if (!isProduction) {
      console.log(
        `[sakura-db] Seeded dev password credentials for ${result.domain1.devCredentialsAttempted} staff accounts (env SEED_DEV_PASSWORD).`,
      );
    }
    console.log(
      `[sakura-db] Seed completed (SUPER_ADMIN: ${result.domain1.superAdminEmail}, TKI: 5 rooms, KBP: 0 rooms, ${result.domain1.staffAttempted} staff, ${result.domain2.sampleParentsAttempted} sample parents).`,
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('[sakura-db] Seed failed:', err);
  process.exit(1);
});
