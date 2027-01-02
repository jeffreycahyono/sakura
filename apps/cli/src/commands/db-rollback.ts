import {
  DEFAULT_SEED_DEV_PASSWORD,
  DEFAULT_SUPER_ADMIN_EMAIL,
  createDbClient,
} from '@sakura/db';
import type { SeedMode } from '../core/args.js';
import { confirmDestructiveOperation } from '../core/confirm.js';
import type { DomainId } from '../core/domains.js';
import { emitJson } from '../core/output.js';
import { extractDatabaseName, resolveSeedIsProduction } from '../core/safety.js';
import { performDbBackup, type DbBackupResult } from './db-backup.js';
import { runDomainSeeds } from './db-seed.js';
import { executeTruncatePlan, prepareTruncatePlan } from './db-truncate.js';

export async function runDbRollbackCommand(options: {
  connectionString: string;
  domain: DomainId;
  booksOnly: boolean;
  cascade: boolean;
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
      target: options.domain,
      booksOnly: options.booksOnly,
      cascade: options.cascade,
    });

    if (!plan.ok) {
      if (options.json) {
        emitJson({ ...plan, database: dbName, domain: options.domain });
      } else {
        console.error(`[sakura-cli] ${plan.error}`);
        console.error(`  Hint: ${plan.suggestion}`);
      }
      return 1;
    }

    const label = `ROLLBACK Domain ${options.domain}${options.booksOnly ? ' (books & book_topics only)' : ''} to canonical seed`;

    if (options.dryRun) {
      const payload = {
        ok: true,
        dryRun: true,
        database: dbName,
        domain: options.domain,
        booksOnly: options.booksOnly,
        seedProfile: isProduction ? 'production' : 'development',
        backupFirst: options.backupFirst,
        tables: plan.tables,
        strategy: plan.strategy,
        detachStatements: plan.detachStatements,
        clearStatements: plan.clearStatements,
        warnings: plan.warnings,
      };
      if (options.json) emitJson(payload);
      else {
        console.log(`[DRY-RUN] ${label} on "${dbName}"`);
        console.log(`  Tables: ${plan.tables.join(', ')}`);
        console.log(`  Seed profile: ${payload.seedProfile}`);
        for (const w of plan.warnings) console.log(`  Warning: ${w}`);
      }
      return 0;
    }

    const guard = await confirmDestructiveOperation({
      operationLabel: label,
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
      target: options.domain,
      isProduction,
      superAdminEmail,
      devPassword,
    });

    if (options.json) {
      emitJson({
        ok: true,
        database: dbName,
        domain: options.domain,
        booksOnly: options.booksOnly,
        seedProfile: isProduction ? 'production' : 'development',
        backup,
        tablesTruncated: plan.tables,
        seedResults,
      });
    } else {
      if (backup) {
        console.log(`[sakura-cli] Pre-rollback backup saved to: ${backup.outputPath}`);
      }
      console.log(
        `[sakura-cli] Rolled back Domain ${options.domain} in "${dbName}" (${plan.tables.join(', ')}) and re-seeded (profile: ${isProduction ? 'production' : 'development'}).`,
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
