import { getAppliedMigrationCount, getTableRowCounts, listPublicTables } from '../../core/pg-inspect.js';
import type { BackgroundTask } from '../types.js';

export const dbStatsTask: BackgroundTask = {
  name: 'db-stats',
  description: 'Capture read-only PostgreSQL table row counts and migration health snapshot.',
  kind: 'cron',
  defaultBatchSize: 100,
  suggestedCron: '0 * * * *',
  async run(ctx) {
    const tables = await listPublicTables(ctx.pool);
    const counts = await getTableRowCounts(ctx.pool, tables);
    const migrations = await getAppliedMigrationCount(ctx.pool);
    const totalRows = Object.values(counts).reduce((sum, n) => sum + n, 0);

    return {
      summary: `Snapshot complete: ${Object.keys(counts).length} table(s), ${totalRows} total row(s), ${migrations.count} migration(s) applied.`,
      metrics: {
        tableCount: Object.keys(counts).length,
        totalRows,
        migrations,
        counts,
      },
    };
  },
};
