import { createDbClient } from '@sakura/db';
import { emitJson } from '../core/output.js';
import { REGISTERED_TASKS, findTaskByName } from '../tasks/registry.js';
import { createPostgresAdvisoryLockAdapter, executeTask } from '../tasks/runner.js';

export function runTaskListCommand(options: { json: boolean }): number {
  const items = REGISTERED_TASKS.map((task) => ({
    name: task.name,
    kind: task.kind,
    description: task.description,
    defaultBatchSize: task.defaultBatchSize,
    suggestedCron: task.suggestedCron ?? null,
  }));

  if (options.json) {
    emitJson({ ok: true, tasks: items });
    return 0;
  }

  console.log('Registered Background & Batch Tasks:');
  for (const item of items) {
    const cron = item.suggestedCron ? ` (suggested cron: "${item.suggestedCron}")` : '';
    console.log(`  - ${item.name} [${item.kind}]${cron}`);
    console.log(`      ${item.description} (default batch size: ${item.defaultBatchSize})`);
  }
  return 0;
}

export async function runTaskRunCommand(options: {
  connectionString: string;
  taskName: string;
  batchSize: number | undefined;
  dryRun: boolean;
  noLock: boolean;
  json: boolean;
}): Promise<number> {
  const task = findTaskByName(options.taskName);
  if (!task) {
    const available = REGISTERED_TASKS.map((t) => t.name).join(', ');
    const message = `Unknown task "${options.taskName}". Registered tasks: ${available}`;
    if (options.json) emitJson({ ok: false, error: message });
    else console.error(`[sakura-cli] ${message}`);
    return 1;
  }

  const effectiveBatchSize = options.batchSize ?? task.defaultBatchSize;
  const { db, pool } = createDbClient(options.connectionString);
  try {
    const result = await executeTask({
      task,
      dryRun: options.dryRun,
      batchSize: effectiveBatchSize,
      useLock: !options.noLock,
      lockAdapter: createPostgresAdvisoryLockAdapter(pool),
      createContext: async () => ({
        dryRun: options.dryRun,
        batchSize: effectiveBatchSize,
        now: new Date(),
        db,
        pool,
        log: (msg) => {
          if (!options.json) console.log(`  [${task.name}] ${msg}`);
        },
      }),
    });

    if (options.json) {
      emitJson({ ok: result.status !== 'failed', ...result });
    } else {
      console.log(
        `[sakura-cli] Task "${result.taskName}" -> ${result.status} (${result.durationMs} ms)`,
      );
      console.log(`  ${result.summary}`);
      if (result.error) console.error(`  Error: ${result.error}`);
    }

    return result.status === 'failed' ? 1 : 0;
  } finally {
    await pool.end();
  }
}
