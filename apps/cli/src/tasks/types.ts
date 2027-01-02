import type { SakuraDb } from '@sakura/db';
import type { Pool } from 'pg';

export type TaskKind = 'cron' | 'batch';

export interface TaskContext {
  readonly dryRun: boolean;
  readonly batchSize: number;
  readonly now: Date;
  readonly db: SakuraDb;
  readonly pool: Pool;
  readonly log: (message: string) => void;
}

export interface TaskExecutionOutput {
  readonly summary: string;
  readonly metrics?: Record<string, unknown>;
}

export interface BackgroundTask {
  readonly name: string;
  readonly description: string;
  readonly kind: TaskKind;
  readonly defaultBatchSize: number;
  readonly suggestedCron?: string;
  readonly run: (ctx: TaskContext) => Promise<TaskExecutionOutput>;
}

export interface TaskLockAdapter {
  readonly tryAcquire: (key: bigint) => Promise<boolean>;
  readonly release: (key: bigint) => Promise<void>;
}

export interface TaskRunResult {
  readonly taskName: string;
  readonly kind: TaskKind;
  readonly status: 'succeeded' | 'skipped_locked' | 'failed';
  readonly dryRun: boolean;
  readonly startedAt: string;
  readonly finishedAt: string;
  readonly durationMs: number;
  readonly summary: string;
  readonly metrics?: Record<string, unknown>;
  readonly error?: string;
}

export interface BatchRunSummary {
  readonly totalItems: number;
  readonly processedItems: number;
  readonly batches: number;
  readonly dryRun: boolean;
}
