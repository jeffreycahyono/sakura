import { cleanupExpiredAuthTask } from './builtins/cleanup-expired-auth.js';
import { dbStatsTask } from './builtins/db-stats.js';
import type { BackgroundTask } from './types.js';

/**
 * Central registry for cron scripts and batch background tasks.
 * Add new tasks here to expose them automatically via `sakura-cli task list`
 * and `sakura-cli task run <name>`.
 */
export const REGISTERED_TASKS: readonly BackgroundTask[] = [
  dbStatsTask,
  cleanupExpiredAuthTask,
];

export function findTaskByName(name: string): BackgroundTask | undefined {
  return REGISTERED_TASKS.find((task) => task.name === name);
}
