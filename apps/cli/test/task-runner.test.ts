import { describe, expect, it, vi } from 'vitest';
import { executeTask, hashTaskLockKey, runInBatches } from '../src/tasks/runner.js';
import type { BackgroundTask } from '../src/tasks/types.js';

describe('task runner', () => {
  it('computes deterministic signed 64-bit advisory lock keys', () => {
    const a = hashTaskLockKey('cleanup-expired-auth');
    const b = hashTaskLockKey('cleanup-expired-auth');
    const c = hashTaskLockKey('db-stats');
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(typeof a).toBe('bigint');
  });

  it('processes batch items in fixed chunks and tracks totals', async () => {
    const seen: number[][] = [];
    const summary = await runInBatches([1, 2, 3, 4, 5], {
      batchSize: 2,
      dryRun: false,
      processBatch: async (batch) => {
        seen.push([...batch]);
        return batch.length;
      },
    });

    expect(seen).toEqual([[1, 2], [3, 4], [5]]);
    expect(summary).toEqual({
      totalItems: 5,
      processedItems: 5,
      batches: 3,
      dryRun: false,
    });
  });

  it('skips execution when advisory lock is already held by another cron run', async () => {
    const run = vi.fn(async () => ({ summary: 'ran' }));
    const task: BackgroundTask = {
      name: 'test-cron',
      description: 'Test cron task',
      kind: 'cron',
      defaultBatchSize: 100,
      run,
    };

    const result = await executeTask({
      task,
      dryRun: false,
      batchSize: 100,
      useLock: true,
      lockAdapter: {
        tryAcquire: async () => false,
        release: async () => undefined,
      },
      createContext: async () => ({
        dryRun: false,
        batchSize: 100,
        now: new Date('2027-01-02T03:00:00.000Z'),
        db: null as never,
        pool: null as never,
        log: () => undefined,
      }),
      now: () => new Date('2027-01-02T03:00:00.000Z'),
    });

    expect(result.status).toBe('skipped_locked');
    expect(run).not.toHaveBeenCalled();
  });

  it('acquires and always releases advisory lock even when task throws', async () => {
    const release = vi.fn(async () => undefined);
    const task: BackgroundTask = {
      name: 'failing-task',
      description: 'Always throws',
      kind: 'batch',
      defaultBatchSize: 50,
      run: async () => {
        throw new Error('boom');
      },
    };

    const result = await executeTask({
      task,
      dryRun: false,
      batchSize: 50,
      useLock: true,
      lockAdapter: {
        tryAcquire: async () => true,
        release,
      },
      createContext: async () => ({
        dryRun: false,
        batchSize: 50,
        now: new Date('2027-01-02T03:00:00.000Z'),
        db: null as never,
        pool: null as never,
        log: () => undefined,
      }),
      now: () => new Date('2027-01-02T03:00:00.000Z'),
    });

    expect(result.status).toBe('failed');
    expect(result.error).toBe('boom');
    expect(release).toHaveBeenCalledTimes(1);
  });
});
