import {
  DEFAULT_SEED_DEV_PASSWORD,
  DEFAULT_SUPER_ADMIN_EMAIL,
  createDbClient,
  seedDomain1Organization,
  seedDomain2Students,
  seedDomain3Curriculum,
  type SakuraDb,
} from '@sakura/db';
import type { SeedMode } from '../core/args.js';
import { resolveSeedOrder, type DomainId } from '../core/domains.js';
import { emitJson } from '../core/output.js';
import { extractDatabaseName, resolveSeedIsProduction } from '../core/safety.js';

export interface SeedExecutionResult {
  readonly domain: DomainId;
  readonly details: unknown;
}

export async function runDomainSeeds(
  db: SakuraDb,
  options: {
    target: DomainId | 'all';
    isProduction: boolean;
    superAdminEmail: string;
    devPassword: string;
  },
): Promise<SeedExecutionResult[]> {
  const order = resolveSeedOrder(options.target);
  const results: SeedExecutionResult[] = [];

  for (const domain of order) {
    if (domain === 1) {
      const details = await seedDomain1Organization(db, {
        superAdminEmail: options.superAdminEmail,
        devPassword: options.devPassword,
        isProduction: options.isProduction,
      });
      results.push({ domain: 1, details });
    } else if (domain === 3) {
      const details = await seedDomain3Curriculum(db);
      results.push({ domain: 3, details });
    } else {
      const details = await seedDomain2Students(db, {
        isProduction: options.isProduction,
      });
      results.push({ domain: 2, details });
    }
  }

  return results;
}

export async function runDbSeedCommand(options: {
  connectionString: string;
  target: DomainId | 'all';
  seedMode: SeedMode;
  superAdminEmail: string | undefined;
  dryRun: boolean;
  json: boolean;
}): Promise<number> {
  const dbName = extractDatabaseName(options.connectionString);
  const isProduction = resolveSeedIsProduction(options.seedMode, process.env.NODE_ENV);
  const superAdminEmail = (
    options.superAdminEmail ??
    process.env.BOOTSTRAP_SUPER_ADMIN_EMAIL ??
    DEFAULT_SUPER_ADMIN_EMAIL
  )
    .trim()
    .toLowerCase();
  const devPassword = process.env.SEED_DEV_PASSWORD ?? DEFAULT_SEED_DEV_PASSWORD;
  const order = resolveSeedOrder(options.target);

  if (options.dryRun) {
    const payload = {
      ok: true,
      dryRun: true,
      database: dbName,
      target: options.target,
      order,
      seedProfile: isProduction ? 'production' : 'development',
      superAdminEmail,
    };
    if (options.json) emitJson(payload);
    else {
      console.log(
        `[DRY-RUN] Would seed domain(s) [${order.join(' -> ')}] in "${dbName}" using profile="${payload.seedProfile}".`,
      );
    }
    return 0;
  }

  const { db, pool } = createDbClient(options.connectionString);
  try {
    const results = await runDomainSeeds(db, {
      target: options.target,
      isProduction,
      superAdminEmail,
      devPassword,
    });

    if (options.json) {
      emitJson({
        ok: true,
        database: dbName,
        target: options.target,
        seedProfile: isProduction ? 'production' : 'development',
        results,
      });
    } else {
      console.log(
        `[sakura-cli] Seed completed in "${dbName}" (profile: ${isProduction ? 'production' : 'development'}).`,
      );
      for (const entry of results) {
        console.log(`  - Domain ${entry.domain}: ${JSON.stringify(entry.details)}`);
      }
    }
    return 0;
  } finally {
    await pool.end();
  }
}
