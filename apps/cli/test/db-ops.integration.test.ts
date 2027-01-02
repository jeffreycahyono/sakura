import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDbClient, runSakuraMigrations } from '@sakura/db';
import { Pool } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { runDomainSeeds } from '../src/commands/db-seed.js';
import { executeTruncatePlan, prepareTruncatePlan } from '../src/commands/db-truncate.js';
import { findTaskByName } from '../src/tasks/registry.js';
import {
  createPostgresAdvisoryLockAdapter,
  executeTask,
  hashTaskLockKey,
} from '../src/tasks/runner.js';

const ADMIN_DB_URL =
  process.env.TEST_PG_ADMIN_URL ?? 'postgresql://postgres:postgres@localhost:5432/postgres';
const TEMP_DB_NAME = `sakura_cli_test_${crypto.randomBytes(4).toString('hex')}`;
const TEMP_DB_URL = (() => {
  const url = new URL(ADMIN_DB_URL);
  url.pathname = `/${TEMP_DB_NAME}`;
  return url.toString();
})();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_FOLDER = path.resolve(__dirname, '../../../packages/db/drizzle');

async function countRows(pool: Pool, table: string): Promise<number> {
  const res = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM "public"."${table}"`,
  );
  return Number(res.rows[0]?.count ?? '0');
}

describe('CLI database operations (integration)', () => {
  let adminPool: Pool;
  let dbPool: Pool;
  let db: ReturnType<typeof createDbClient>['db'];

  beforeAll(async () => {
    adminPool = new Pool({ connectionString: ADMIN_DB_URL });
    await adminPool.query(`CREATE DATABASE "${TEMP_DB_NAME}"`);

    const client = createDbClient(TEMP_DB_URL);
    dbPool = client.pool;
    db = client.db;

    await runSakuraMigrations(dbPool, MIGRATIONS_FOLDER);
  });

  afterAll(async () => {
    await dbPool?.end();
    if (adminPool) {
      await adminPool.query(
        `SELECT pg_terminate_backend(pid)
         FROM pg_stat_activity
         WHERE datname = $1 AND pid <> pg_backend_pid()`,
        [TEMP_DB_NAME],
      );
      await adminPool.query(`DROP DATABASE IF EXISTS "${TEMP_DB_NAME}"`);
      await adminPool.end();
    }
  });

  it('seeds all domains in dependency order (1 -> 3 -> 2) and is idempotent', async () => {
    const first = await runDomainSeeds(db, {
      target: 'all',
      isProduction: false,
      superAdminEmail: 'superadmin@sakuracenter.id',
      devPassword: 'TestPassword123!',
    });
    expect(first.map((r) => r.domain)).toEqual([1, 3, 2]);

    const branchesCount = await countRows(dbPool, 'branches');
    const gradesCount = await countRows(dbPool, 'curriculum_grades');
    const booksCount = await countRows(dbPool, 'books');
    const topicsCount = await countRows(dbPool, 'book_topics');
    const studentsCount = await countRows(dbPool, 'students');

    expect(branchesCount).toBe(2);
    expect(gradesCount).toBe(10);
    expect(booksCount).toBeGreaterThan(300);
    expect(topicsCount).toBeGreaterThan(1000);
    expect(studentsCount).toBe(3);

    // Re-running seed must remain idempotent
    await runDomainSeeds(db, {
      target: 'all',
      isProduction: false,
      superAdminEmail: 'superadmin@sakuracenter.id',
      devPassword: 'TestPassword123!',
    });
    expect(await countRows(dbPool, 'books')).toBe(booksCount);
    expect(await countRows(dbPool, 'students')).toBe(studentsCount);
  });

  it('refuses full Domain 3 truncate when students exist without --cascade', async () => {
    const plan = await prepareTruncatePlan(dbPool, {
      target: 3,
      booksOnly: false,
      cascade: false,
    });
    expect(plan.ok).toBe(false);
    if (plan.ok) return;
    expect(plan.blockingDependents.some((d) => d.table === 'students')).toBe(true);
    expect(plan.suggestion).toContain('--books-only');
  });

  it('safely truncates & rolls back Domain 3 --books-only by detaching students.starting_book_id', async () => {
    const beforeStudents = await countRows(dbPool, 'students');
    const beforeGrades = await countRows(dbPool, 'curriculum_grades');
    const beforeBooks = await countRows(dbPool, 'books');

    const linkedRes = await dbPool.query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM "public"."students" WHERE starting_book_id IS NOT NULL',
    );
    expect(Number(linkedRes.rows[0]?.count ?? '0')).toBeGreaterThan(0);

    const plan = await prepareTruncatePlan(dbPool, {
      target: 3,
      booksOnly: true,
      cascade: false,
    });
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;

    await executeTruncatePlan(dbPool, plan);

    expect(await countRows(dbPool, 'books')).toBe(0);
    expect(await countRows(dbPool, 'book_topics')).toBe(0);
    expect(await countRows(dbPool, 'curriculum_grades')).toBe(beforeGrades);
    expect(await countRows(dbPool, 'students')).toBe(beforeStudents);

    const afterLinkedRes = await dbPool.query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM "public"."students" WHERE starting_book_id IS NOT NULL',
    );
    expect(Number(afterLinkedRes.rows[0]?.count ?? '0')).toBe(0);

    // Re-seed Domain 3 restores canonical catalog
    await runDomainSeeds(db, {
      target: 3,
      isProduction: true,
      superAdminEmail: 'superadmin@sakuracenter.id',
      devPassword: 'TestPassword123!',
    });
    expect(await countRows(dbPool, 'books')).toBe(beforeBooks);
  });

  it('truncates & re-seeds Domain 2 without touching Domain 1 or Domain 3', async () => {
    const branchesBefore = await countRows(dbPool, 'branches');
    const booksBefore = await countRows(dbPool, 'books');

    const plan = await prepareTruncatePlan(dbPool, {
      target: 2,
      booksOnly: false,
      cascade: false,
    });
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;

    await executeTruncatePlan(dbPool, plan);
    expect(await countRows(dbPool, 'students')).toBe(0);
    expect(await countRows(dbPool, 'parents')).toBe(0);
    expect(await countRows(dbPool, 'branches')).toBe(branchesBefore);
    expect(await countRows(dbPool, 'books')).toBe(booksBefore);

    await runDomainSeeds(db, {
      target: 2,
      isProduction: false,
      superAdminEmail: 'superadmin@sakuracenter.id',
      devPassword: 'TestPassword123!',
    });
    expect(await countRows(dbPool, 'students')).toBe(3);
  });

  it('resets entire database while preserving drizzle.__drizzle_migrations and respects prod seed mode', async () => {
    const migrationsBeforeRes = await dbPool.query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM drizzle.__drizzle_migrations',
    );
    const migrationsBefore = Number(migrationsBeforeRes.rows[0]?.count ?? '0');
    expect(migrationsBefore).toBeGreaterThan(0);

    const plan = await prepareTruncatePlan(dbPool, {
      target: 'all',
      booksOnly: false,
      cascade: true,
    });
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;

    await executeTruncatePlan(dbPool, plan);

    expect(await countRows(dbPool, 'branches')).toBe(0);
    expect(await countRows(dbPool, 'students')).toBe(0);

    const migrationsAfterRes = await dbPool.query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM drizzle.__drizzle_migrations',
    );
    expect(Number(migrationsAfterRes.rows[0]?.count ?? '0')).toBe(migrationsBefore);

    // Production seed skips sample parents/students
    await runDomainSeeds(db, {
      target: 'all',
      isProduction: true,
      superAdminEmail: 'superadmin@sakuracenter.id',
      devPassword: 'TestPassword123!',
    });
    expect(await countRows(dbPool, 'branches')).toBe(2);
    expect(await countRows(dbPool, 'curriculum_grades')).toBe(10);
    expect(await countRows(dbPool, 'students')).toBe(0);
    expect(await countRows(dbPool, 'parents')).toBe(0);
  });

  it('runs cleanup-expired-auth task in batches and skips when advisory lock is held', async () => {
    const now = new Date('2027-01-02T03:00:00.000Z');
    await dbPool.query(
      `INSERT INTO "public"."auth_verifications" (id, identifier, value, expires_at)
       VALUES
         ('expired-1', 'a@test.id', '111111', '2026-12-01T00:00:00.000Z'),
         ('expired-2', 'b@test.id', '222222', '2026-12-15T00:00:00.000Z'),
         ('active-1',  'c@test.id', '333333', '2028-01-01T00:00:00.000Z')`,
    );

    const task = findTaskByName('cleanup-expired-auth')!;
    expect(task).toBeDefined();

    // Hold lock on separate connection to prove overlap prevention
    const locker = await dbPool.connect();
    const key = hashTaskLockKey(task.name);
    await locker.query('SELECT pg_advisory_lock($1::bigint)', [key.toString()]);
    try {
      const skipped = await executeTask({
        task,
        dryRun: false,
        batchSize: 1,
        useLock: true,
        lockAdapter: createPostgresAdvisoryLockAdapter(dbPool),
        createContext: async () => ({
          dryRun: false,
          batchSize: 1,
          now,
          db,
          pool: dbPool,
          log: () => undefined,
        }),
        now: () => now,
      });
      expect(skipped.status).toBe('skipped_locked');
    } finally {
      await locker.query('SELECT pg_advisory_unlock($1::bigint)', [key.toString()]);
      locker.release();
    }

    // Dry-run leaves rows intact
    const dryRes = await executeTask({
      task,
      dryRun: true,
      batchSize: 1,
      useLock: true,
      lockAdapter: createPostgresAdvisoryLockAdapter(dbPool),
      createContext: async () => ({
        dryRun: true,
        batchSize: 1,
        now,
        db,
        pool: dbPool,
        log: () => undefined,
      }),
      now: () => now,
    });
    expect(dryRes.status).toBe('succeeded');
    expect(await countRows(dbPool, 'auth_verifications')).toBe(3);

    // Real run deletes only the 2 expired rows using batchSize=1
    const realRes = await executeTask({
      task,
      dryRun: false,
      batchSize: 1,
      useLock: true,
      lockAdapter: createPostgresAdvisoryLockAdapter(dbPool),
      createContext: async () => ({
        dryRun: false,
        batchSize: 1,
        now,
        db,
        pool: dbPool,
        log: () => undefined,
      }),
      now: () => now,
    });
    expect(realRes.status).toBe('succeeded');
    expect(await countRows(dbPool, 'auth_verifications')).toBe(1);

    const remaining = await dbPool.query<{ id: string }>(
      'SELECT id FROM "public"."auth_verifications"',
    );
    expect(remaining.rows.map((r) => r.id)).toEqual(['active-1']);
  });
});
