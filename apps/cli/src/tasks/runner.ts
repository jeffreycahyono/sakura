import crypto from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import type {
  BackgroundTask,
  BatchRunSummary,
  TaskContext,
  TaskLockAdapter,
  TaskRunResult,
} from './types.js';

/**
 * Generates a deterministic signed 64-bit integer suitable for pg_try_advisory_lock(bigint).
 */
export function hashTaskLockKey(taskName: string): bigint {
  const digest = crypto.createHash('sha256').update(`sakura-cli:task:${taskName}`).digest();
  return digest.readBigInt64BE(0);
}

export function createPostgresAdvisoryLockAdapter(pool: Pool): TaskLockAdapter {
  let heldClient: PoolClient | null = null;

  return {
    async tryAcquire(key: bigint): Promise<boolean> {
      const client = await pool.connect();
      try {
        const res = await client.query<{ locked: boolean }>(
          'SELECT pg_try_advisory_lock($1::bigint) AS locked',
          [key.toString()],
        );
        if (res.rows[0]?.locked) {
          heldClient = client;
          return true;
        }
        client.release();
        return false;
      } catch (err) {
        client.release();
        throw err;
      }
    },
    async release(key: bigint): Promise<void> {
      if (!heldClient) return;
      const client = heldClient;
      heldClient = null;
      try {
        await client.query('SELECT pg_advisory_unlock($1::bigint)', [key.toString()]);
      } finally {
        client.release();
      }
    },
  };
}

export async function runInBatches<TItem>(
  items: readonly TItem[],
  options: {
    batchSize: number;
    dryRun: boolean;
    processBatch: (batch: readonly TItem[], batchIndex: number) => Promise<number>;
    onProgress?: (info: { batchIndex: number; processedSoFar: number; total: number }) => void;
  },
): Promise<BatchRunSummary> {
  const size = Math.max(1, options.batchSize);
  let processedItems = 0;
  let batches = 0;

  for (let i = 0; i < items.length; i += size) {
    const batch = items.slice(i, i + size);
    const count = options.dryRun ? batch.length : await options.processBatch(batch, batches);
    processedItems += count;
    batches += 1;
    options.onProgress?.({ batchIndex: batches, processedSoFar: processedItems, total: items.length });
  }

  return {
    totalItems: items.length,
    processedItems,
    batches,
    dryRun: options.dryRun,
  };
}

export interface ExecuteTaskOptions {
  readonly task: BackgroundTask;
  readonly dryRun: boolean;
  readonly batchSize: number;
  readonly useLock: boolean;
  readonly lockAdapter: TaskLockAdapter;
  readonly createContext: () => Promise<TaskContext>;
  readonly now?: () => Date;
}

export async function executeTask(options: ExecuteTaskOptions): Promise<TaskRunResult> {
  const nowFn = options.now ?? (() => new Date());
  const startedAt = nowFn();
  const lockKey = hashTaskLockKey(options.task.name);
  let locked = false;

  try {
    if (options.useLock) {
      locked = await options.lockAdapter.tryAcquire(lockKey);
      if (!locked) {
        const finishedAt = nowFn();
        return {
          taskName: options.task.name,
          kind: options.task.kind,
          status: 'skipped_locked',
          dryRun: options.dryRun,
          startedAt: startedAt.toISOString(),
          finishedAt: finishedAt.toISOString(),
          durationMs: finishedAt.getTime() - startedAt.getTime(),
          summary: `Skipped "${options.task.name}" because another instance holds the advisory lock.`,
        };
      }
    }

    const ctx = await options.createContext();
    const output = await options.task.run(ctx);
    const finishedAt = nowFn();

    return {
      taskName: options.task.name,
      kind: options.task.kind,
      status: 'succeeded',
      dryRun: options.dryRun,
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString(),
      durationMs: finishedAt.getTime() - startedAt.getTime(),
      summary: output.summary,
      ...(output.metrics ? { metrics: output.metrics } : {}),
    };
  } catch (err) {
    const finishedAt = nowFn();
    return {
      taskName: options.task.name,
      kind: options.task.kind,
      status: 'failed',
      dryRun: options.dryRun,
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString(),
      durationMs: finishedAt.getTime() - startedAt.getTime(),
      summary: `Task "${options.task.name}" failed.`,
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    if (locked) {
      await options.lockAdapter.release(lockKey).catch(() => undefined);
    }
  }
}
