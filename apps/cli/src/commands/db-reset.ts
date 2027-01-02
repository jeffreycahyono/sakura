import {
  DEFAULT_SEED_DEV_PASSWORD,
  DEFAULT_SUPER_ADMIN_EMAIL,
  createDbClient,
} from '@sakura/db';
import type { SeedMode } from '../core/args.js';
import { confirmDestructiveOperation } from '../core/confirm.js';
import { emitJson } from '../core/output.js';
import { extractDatabaseName, resolveSeedIsProduction } from '../core/safety.js';
import { performDbBackup, type DbBackupResult } from './db-backup.js';
import { runDomainSeeds } from './db-seed.js';
import { executeTruncatePlan, prepareTruncatePlan } from './db-truncate.js';

export async function runDbResetCommand(options: {
  connectionString: string;
  seedMode: SeedMode;
  backupFirst: boolean;
  backupDir: string | undefined;
  dryRun: boolean;
  yes: boolean;
  confirmProduction: string | undefined;
  json: boolean;
}): Promise<number> {
  const dbName = extractDatabaseName(options.connectionString);
  const isProduction = resolveSeedIsProduction(options.seedMode, process.env.NODE_ENV);
  const superAdminEmail = (
    process.env.BOOTSTRAP_SUPER_ADMIN_EMAIL ?? DEFAULT_SUPER_ADMIN_EMAIL
  )
    .trim()
    .toLowerCase();
  const devPassword = process.env.SEED_DEV_PASSWORD ?? DEFAULT_SEED_DEV_PASSWORD;

  const { db, pool } = createDbClient(options.connectionString);
  try {
    const plan = await prepareTruncatePlan(pool, {
      target: 'all',
      booksOnly: false,
      cascade: true,
    });
    if (!plan.ok) {
      if (options.json) emitJson({ ...plan, database: dbName });
      else console.error(`[sakura-cli] ${plan.error}`);
      return 1;
    }

    if (options.dryRun) {
      const payload = {
        ok: true,
        dryRun: true,
        database: dbName,
        seedProfile: isProduction ? 'production' : 'development',
        backupFirst: options.backupFirst,
        tablesToTruncate: plan.tables,
        seedOrder: [1, 3, 2],
      };
      if (options.json) emitJson(payload);
      else {
        console.log(`[DRY-RUN] Would reset database "${dbName}" to original seed (migrations preserved).`);
        console.log(`  Tables (${plan.tables.length}): ${plan.tables.join(', ')}`);
        console.log(`  Seed profile: ${payload.seedProfile} (order: 1 -> 3 -> 2)`);
      }
      return 0;
    }

    const guard = await confirmDestructiveOperation({
      operationLabel: 'RESET ENTIRE DATABASE to original seed (migrations preserved)',
      dbName,
      yes: options.yes,
      confirmProduction: options.confirmProduction,
    });
    if (!guard.allowed) {
      if (options.json) emitJson({ ok: false, error: guard.reason });
      else console.error(`[sakura-cli] ${guard.reason}`);
      return 1;
    }

    let backup: DbBackupResult | null = null;
    if (options.backupFirst) {
      backup = await performDbBackup({
        connectionString: options.connectionString,
        format: 'custom',
        dir: options.backupDir,
        out: undefined,
        schemaOnly: false,
        dataOnly: false,
        retentionDays: undefined,
      });
    }

    await executeTruncatePlan(pool, plan);
    const seedResults = await runDomainSeeds(db, {
      target: 'all',
      isProduction,
      superAdminEmail,
      devPassword,
    });

    if (options.json) {
      emitJson({
        ok: true,
        database: dbName,
        seedProfile: isProduction ? 'production' : 'development',
        backup,
        tablesTruncated: plan.tables,
        seedResults,
      });
    } else {
      if (backup) {
        console.log(`[sakura-cli] Pre-reset backup saved to: ${backup.outputPath}`);
      }
      console.log(
        `[sakura-cli] Reset "${dbName}" (${plan.tables.length} table(s) truncated, migrations preserved) and re-seeded (profile: ${isProduction ? 'production' : 'development'}).`,
      );
      for (const entry of seedResults) {
        console.log(`  - Seed Domain ${entry.domain}: ${JSON.stringify(entry.details)}`);
      }
    }
    return 0;
  } finally {
    await pool.end();
  }
}
