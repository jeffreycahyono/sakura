import { spawn } from 'node:child_process';
import type { Pool } from 'pg';
import {
  EXCLUDED_TABLES,
  quoteIdent,
  type DependentCount,
  type ExternalReference,
} from './domains.js';

export async function listPublicTables(pool: Pool): Promise<string[]> {
  const res = await pool.query<{ tablename: string }>(
    `SELECT tablename
     FROM pg_tables
     WHERE schemaname = 'public'
     ORDER BY tablename ASC`,
  );
  return res.rows.map((row) => row.tablename);
}

export async function getTableRowCounts(
  pool: Pool,
  tables: readonly string[],
): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const table of tables) {
    if (EXCLUDED_TABLES.has(table)) continue;
    const res = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM "public".${quoteIdent(table)}`,
    );
    counts[table] = Number(res.rows[0]?.count ?? '0');
  }
  return counts;
}

export async function countExternalDependents(
  pool: Pool,
  refs: readonly ExternalReference[],
  availablePublicTables: readonly string[],
): Promise<DependentCount[]> {
  const available = new Set(availablePublicTables);
  const results: DependentCount[] = [];

  for (const ref of refs) {
    if (!available.has(ref.table) || !available.has(ref.targetTable)) {
      continue;
    }
    const res = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM "public".${quoteIdent(ref.table)} WHERE ${quoteIdent(ref.column)} IS NOT NULL`,
    );
    results.push({
      table: ref.table,
      column: ref.column,
      rowCount: Number(res.rows[0]?.count ?? '0'),
    });
  }

  return results;
}

export async function getAppliedMigrationCount(pool: Pool): Promise<{
  schema: 'drizzle' | 'public' | 'none';
  count: number;
  latestCreatedAt: number | null;
}> {
  for (const schema of ['drizzle', 'public'] as const) {
    const existsRes = await pool.query<{ exists: boolean }>(
      `SELECT EXISTS (
         SELECT 1
         FROM information_schema.tables
         WHERE table_schema = $1 AND table_name = '__drizzle_migrations'
       ) AS exists`,
      [schema],
    );
    if (!existsRes.rows[0]?.exists) continue;

    const statsRes = await pool.query<{ count: string; max_created: string | null }>(
      `SELECT COUNT(*)::text AS count, MAX(created_at)::text AS max_created
       FROM ${quoteIdent(schema)}."__drizzle_migrations"`,
    );
    return {
      schema,
      count: Number(statsRes.rows[0]?.count ?? '0'),
      latestCreatedAt: statsRes.rows[0]?.max_created ? Number(statsRes.rows[0].max_created) : null,
    };
  }

  return { schema: 'none', count: 0, latestCreatedAt: null };
}

export async function checkBinaryAvailable(binary: string): Promise<{
  available: boolean;
  version: string | null;
}> {
  return new Promise((resolve) => {
    const child = spawn(binary, ['--version'], { stdio: ['ignore', 'pipe', 'ignore'] });
    let stdout = '';
    child.stdout?.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf8');
    });
    child.on('error', () => resolve({ available: false, version: null }));
    child.on('close', (code) => {
      if (code === 0) {
        resolve({ available: true, version: stdout.trim() || null });
      } else {
        resolve({ available: false, version: null });
      }
    });
  });
}

export async function runExternalCommand(
  binary: string,
  args: readonly string[],
  options?: { env?: NodeJS.ProcessEnv },
): Promise<{ exitCode: number; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(binary, [...args], {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: options?.env ?? process.env,
    });
    let stdout = '';
    let stderr = '';
    child.stdout?.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf8');
    });
    child.stderr?.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8');
    });
    child.on('error', (err) => {
      reject(
        new Error(
          `Failed to execute "${binary}": ${err.message}. Ensure PostgreSQL client tools (pg_dump/pg_restore/psql) are installed.`,
        ),
      );
    });
    child.on('close', (code) => {
      resolve({ exitCode: code ?? 1, stdout, stderr });
    });
  });
}
