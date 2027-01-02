import { createDbClient } from '@sakura/db';
import { DOMAIN_LIST } from '../core/domains.js';
import { emitJson, formatWibTimestamp } from '../core/output.js';
import {
  checkBinaryAvailable,
  getAppliedMigrationCount,
  getTableRowCounts,
  listPublicTables,
} from '../core/pg-inspect.js';
import {
  evaluatePgVersionCompatibility,
  extractDatabaseName,
  redactDatabaseUrl,
} from '../core/safety.js';

export async function runDbStatusCommand(options: {
  connectionString: string;
  json: boolean;
}): Promise<number> {
  const dbName = extractDatabaseName(options.connectionString);
  const redactedUrl = redactDatabaseUrl(options.connectionString);
  const [pgDump, pgRestore, psql] = await Promise.all([
    checkBinaryAvailable('pg_dump'),
    checkBinaryAvailable('pg_restore'),
    checkBinaryAvailable('psql'),
  ]);

  const { pool } = createDbClient(options.connectionString);
  try {
    const versionRes = await pool.query<{ version: string; now: Date }>(
      'SELECT version() AS version, NOW() AS now',
    );
    const tables = await listPublicTables(pool);
    const counts = await getTableRowCounts(pool, tables);
    const migrations = await getAppliedMigrationCount(pool);

    const domainSummaries = DOMAIN_LIST.map((domain) => ({
      id: domain.id,
      slug: domain.slug,
      label: domain.label,
      tables: domain.tables
        .filter((name) => name in counts)
        .map((name) => ({ table: name, rows: counts[name] ?? 0 })),
    }));

    const domainTableSet = new Set(DOMAIN_LIST.flatMap((d) => d.tables));
    const otherTables = Object.entries(counts)
      .filter(([name]) => !domainTableSet.has(name))
      .map(([table, rows]) => ({ table, rows }));

    const postgresVersion = versionRes.rows[0]?.version ?? 'unknown';
    const versionWarnings = [
      evaluatePgVersionCompatibility({
        toolName: 'pg_dump',
        clientVersion: pgDump.version,
        serverVersion: postgresVersion,
      }),
      evaluatePgVersionCompatibility({
        toolName: 'pg_restore',
        clientVersion: pgRestore.version,
        serverVersion: postgresVersion,
      }),
      evaluatePgVersionCompatibility({
        toolName: 'psql',
        clientVersion: psql.version,
        serverVersion: postgresVersion,
      }),
    ]
      .filter((check) => !check.compatible && check.warning !== null)
      .map((check) => check.warning as string);

    const payload = {
      database: dbName,
      url: redactedUrl,
      nodeEnv: process.env.NODE_ENV ?? 'development',
      serverTimeWib: formatWibTimestamp(versionRes.rows[0]?.now ?? new Date()),
      postgresVersion,
      migrations,
      tools: {
        pg_dump: pgDump,
        pg_restore: pgRestore,
        psql,
      },
      versionWarnings,
      domains: domainSummaries,
      otherTables,
    };

    if (options.json) {
      emitJson(payload);
      return 0;
    }

    console.log(`SAKURA Database Status`);
    console.log(`  Database : ${payload.database} (${payload.nodeEnv})`);
    console.log(`  Endpoint : ${payload.url}`);
    console.log(`  Time     : ${payload.serverTimeWib}`);
    console.log(`  Postgres : ${payload.postgresVersion}`);
    console.log(
      `  Migrate  : ${migrations.count} applied (schema: ${migrations.schema})`,
    );
    console.log(
      `  Tools    : pg_dump=${pgDump.available ? 'ok' : 'missing'}, pg_restore=${pgRestore.available ? 'ok' : 'missing'}, psql=${psql.available ? 'ok' : 'missing'}`,
    );
    for (const warning of versionWarnings) {
      console.log(`  [WARNING] ${warning}`);
    }
    console.log('');
    for (const domain of domainSummaries) {
      console.log(`${domain.label}:`);
      for (const item of domain.tables) {
        console.log(`  - ${item.table.padEnd(28)} ${item.rows}`);
      }
    }
    if (otherTables.length > 0) {
      console.log('\nOther Public Tables (Auth / Infra / Sync / WA / Push):');
      for (const item of otherTables) {
        console.log(`  - ${item.table.padEnd(28)} ${item.rows}`);
      }
    }
    return 0;
  } finally {
    await pool.end();
  }
}
