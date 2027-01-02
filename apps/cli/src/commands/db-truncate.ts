import { createDbClient } from '@sakura/db';
import type { Pool } from 'pg';
import { confirmDestructiveOperation } from '../core/confirm.js';
import {
  buildTruncatePlan,
  getExternalRefsForPlan,
  type DomainId,
  type TruncatePlanResult,
} from '../core/domains.js';
import { emitJson } from '../core/output.js';
import { countExternalDependents, listPublicTables } from '../core/pg-inspect.js';
import { extractDatabaseName } from '../core/safety.js';

export async function prepareTruncatePlan(
  pool: Pool,
  options: { target: DomainId | 'all'; booksOnly: boolean; cascade: boolean },
): Promise<TruncatePlanResult> {
  const availablePublicTables = await listPublicTables(pool);
  const refs = getExternalRefsForPlan(options.target, options.booksOnly);
  const dependentCounts = await countExternalDependents(pool, refs, availablePublicTables);

  return buildTruncatePlan({
    target: options.target,
    booksOnly: options.booksOnly,
    cascade: options.cascade,
    availablePublicTables,
    dependentCounts,
  });
}

export async function executeTruncatePlan(
  pool: Pool,
  plan: Extract<TruncatePlanResult, { ok: true }>,
): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const stmt of plan.detachStatements) {
      await client.query(stmt);
    }
    for (const stmt of plan.clearStatements) {
      await client.query(stmt);
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

export async function runDbTruncateCommand(options: {
  connectionString: string;
  target: DomainId | 'all';
  booksOnly: boolean;
  cascade: boolean;
  dryRun: boolean;
  yes: boolean;
  confirmProduction: string | undefined;
  json: boolean;
}): Promise<number> {
  const dbName = extractDatabaseName(options.connectionString);
  const { pool } = createDbClient(options.connectionString);

  try {
    const plan = await prepareTruncatePlan(pool, {
      target: options.target,
      booksOnly: options.booksOnly,
      cascade: options.cascade,
    });

    if (!plan.ok) {
      if (options.json) {
        emitJson({ ...plan, database: dbName, target: options.target });
      } else {
        console.error(`[sakura-cli] ${plan.error}`);
        console.error(`  Hint: ${plan.suggestion}`);
      }
      return 1;
    }

    const label =
      options.target === 'all'
        ? 'TRUNCATE ALL public tables (migrations preserved)'
        : `TRUNCATE Domain ${options.target}${options.booksOnly ? ' (books & book_topics only)' : ''}`;

    if (options.dryRun) {
      const payload = {
        ok: true,
        dryRun: true,
        database: dbName,
        target: options.target,
        booksOnly: options.booksOnly,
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
        console.log(`  Strategy: ${plan.strategy}`);
        for (const w of plan.warnings) console.log(`  Warning: ${w}`);
        for (const stmt of plan.detachStatements) console.log(`  Detach SQL: ${stmt}`);
        for (const stmt of plan.clearStatements) console.log(`  SQL: ${stmt}`);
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

    await executeTruncatePlan(pool, plan);

    if (options.json) {
      emitJson({
        ok: true,
        database: dbName,
        target: options.target,
        booksOnly: options.booksOnly,
        tables: plan.tables,
        detached: plan.detachStatements.length > 0,
        warnings: plan.warnings,
      });
    } else {
      console.log(`[sakura-cli] Truncated ${plan.tables.length} table(s) in "${dbName}": ${plan.tables.join(', ')}`);
      for (const w of plan.warnings) console.log(`  Note: ${w}`);
    }
    return 0;
  } finally {
    await pool.end();
  }
}
