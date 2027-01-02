import { describe, expect, it } from 'vitest';
import {
  buildPgDumpArgs,
  buildPgRestoreArgs,
  detectBackupFormat,
  findExpiredBackups,
} from '../src/commands/backup-helpers.js';

describe('backup helpers', () => {
  it('builds pg_dump args for custom, plain, and directory formats', () => {
    expect(
      buildPgDumpArgs({
        connectionString: 'postgresql://postgres:pass@db:5432/sakura_prod',
        outPath: '/backups/out.dump',
        format: 'custom',
        schemaOnly: false,
        dataOnly: false,
      }),
    ).toEqual([
      '--dbname=postgresql://postgres:pass@db:5432/sakura_prod',
      '--format=custom',
      '--no-owner',
      '--no-privileges',
      '--file=/backups/out.dump',
    ]);

    expect(
      buildPgDumpArgs({
        connectionString: 'postgresql://postgres:pass@db:5432/sakura_prod',
        outPath: '/backups/out.sql',
        format: 'plain',
        schemaOnly: true,
        dataOnly: false,
      }),
    ).toContain('--schema-only');

    expect(
      buildPgDumpArgs({
        connectionString: 'postgresql://postgres:pass@db:5432/sakura_prod',
        outPath: '/backups/out.dir',
        format: 'directory',
        schemaOnly: false,
        dataOnly: true,
      }),
    ).toContain('--data-only');
  });

  it('detects backup format from extension or directory flag', () => {
    expect(detectBackupFormat('/backups/a.dump', false)).toBe('custom');
    expect(detectBackupFormat('/backups/a.sql', false)).toBe('plain');
    expect(detectBackupFormat('/backups/a.dir', true)).toBe('directory');
    expect(detectBackupFormat('/backups/a', true)).toBe('directory');
  });

  it('builds pg_restore args with optional --clean --if-exists', () => {
    expect(
      buildPgRestoreArgs({
        connectionString: 'postgresql://postgres:pass@db:5432/sakura_prod',
        backupPath: '/backups/out.dump',
        clean: true,
      }),
    ).toEqual([
      '--dbname=postgresql://postgres:pass@db:5432/sakura_prod',
      '--no-owner',
      '--no-privileges',
      '--single-transaction',
      '--clean',
      '--if-exists',
      '/backups/out.dump',
    ]);
  });

  it('identifies expired backup files matching sakura backup extensions only', () => {
    const now = new Date('2027-01-15T00:00:00.000Z');
    const entries = [
      { name: 'sakura_prod-20270101-000000Z.dump', mtimeMs: Date.parse('2027-01-01T00:00:00.000Z') },
      { name: 'sakura_prod-20270112-000000Z.dump', mtimeMs: Date.parse('2027-01-12T00:00:00.000Z') },
      { name: 'README.txt', mtimeMs: Date.parse('2026-01-01T00:00:00.000Z') },
    ];

    expect(findExpiredBackups(entries, 7, now)).toEqual(['sakura_prod-20270101-000000Z.dump']);
  });
});
