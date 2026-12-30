import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Pool } from 'pg';

interface JournalEntry {
  idx: number;
  version: string;
  when: number;
  tag: string;
  breakpoints?: boolean;
}

interface JournalFile {
  version: string;
  dialect: string;
  entries: JournalEntry[];
}

/**
 * Applies Drizzle SQL migrations sequentially with ONE committed transaction per file.
 * Unlike Drizzle's default migrator (which wraps all pending files in a single transaction),
 * committing per file allows PostgreSQL `ALTER TYPE ... ADD VALUE` migrations to be safely
 * referenced by CHECK constraints and RLS policies in the next migration file.
 */
export async function runSakuraMigrations(pool: Pool, migrationsFolder: string): Promise<void> {
  const journalPath = path.join(migrationsFolder, 'meta', '_journal.json');
  const journal = JSON.parse(fs.readFileSync(journalPath, 'utf8')) as JournalFile;

  const client = await pool.connect();
  try {
    // Serialize concurrent migration runners (e.g., parallel test files) safely.
    await client.query('SELECT pg_advisory_lock(789123456)');
    await client.query('CREATE SCHEMA IF NOT EXISTS drizzle');
    await client.query(`
      CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (
        id SERIAL PRIMARY KEY,
        hash TEXT NOT NULL,
        created_at BIGINT
      )
    `);

    const appliedRes = await client.query<{ created_at: string }>(
      'SELECT created_at FROM drizzle.__drizzle_migrations ORDER BY created_at ASC',
    );
    const maxAppliedWhen = appliedRes.rows.reduce(
      (max, row) => Math.max(max, Number(row.created_at)),
      -1,
    );

    const sortedEntries = [...journal.entries].sort((a, b) => a.when - b.when);

    for (const entry of sortedEntries) {
      if (entry.when <= maxAppliedWhen) {
        continue;
      }

      const sqlFilePath = path.join(migrationsFolder, `${entry.tag}.sql`);
      const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
      const hash = crypto.createHash('sha256').update(sqlContent).digest('hex');

      await client.query('BEGIN');
      try {
        await client.query(sqlContent);
        await client.query(
          'INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES ($1, $2)',
          [hash, entry.when],
        );
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      }
    }
  } finally {
    await client.query('SELECT pg_advisory_unlock(789123456)').catch(() => undefined);
    client.release();
  }
}
