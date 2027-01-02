import { runInBatches } from '../runner.js';
import type { BackgroundTask } from '../types.js';

export const cleanupExpiredAuthTask: BackgroundTask = {
  name: 'cleanup-expired-auth',
  description: 'Batch-delete expired rows from auth_sessions and auth_verifications.',
  kind: 'batch',
  defaultBatchSize: 500,
  suggestedCron: '0 3 * * *',
  async run(ctx) {
    const cutoffIso = ctx.now.toISOString();

    const expiredSessionsRes = await ctx.pool.query<{ id: string }>(
      `SELECT id FROM "public"."auth_sessions" WHERE expires_at < $1::timestamptz ORDER BY expires_at ASC`,
      [cutoffIso],
    );
    const expiredVerificationsRes = await ctx.pool.query<{ id: string }>(
      `SELECT id FROM "public"."auth_verifications" WHERE expires_at < $1::timestamptz ORDER BY expires_at ASC`,
      [cutoffIso],
    );

    const sessionIds = expiredSessionsRes.rows.map((r) => r.id);
    const verificationIds = expiredVerificationsRes.rows.map((r) => r.id);

    const sessionsSummary = await runInBatches(sessionIds, {
      batchSize: ctx.batchSize,
      dryRun: ctx.dryRun,
      processBatch: async (batch) => {
        const res = await ctx.pool.query(
          `DELETE FROM "public"."auth_sessions" WHERE id = ANY($1::text[])`,
          [batch],
        );
        return res.rowCount ?? 0;
      },
      onProgress: ({ processedSoFar, total }) => {
        ctx.log(`auth_sessions: ${processedSoFar}/${total}`);
      },
    });

    const verificationsSummary = await runInBatches(verificationIds, {
      batchSize: ctx.batchSize,
      dryRun: ctx.dryRun,
      processBatch: async (batch) => {
        const res = await ctx.pool.query(
          `DELETE FROM "public"."auth_verifications" WHERE id = ANY($1::text[])`,
          [batch],
        );
        return res.rowCount ?? 0;
      },
      onProgress: ({ processedSoFar, total }) => {
        ctx.log(`auth_verifications: ${processedSoFar}/${total}`);
      },
    });

    const prefix = ctx.dryRun ? '[DRY-RUN] Would delete' : 'Deleted';
    return {
      summary: `${prefix} ${sessionsSummary.processedItems} expired auth_sessions and ${verificationsSummary.processedItems} expired auth_verifications.`,
      metrics: {
        cutoff: cutoffIso,
        sessions: sessionsSummary,
        verifications: verificationsSummary,
      },
    };
  },
};
