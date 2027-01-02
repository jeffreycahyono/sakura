import { describe, expect, it } from 'vitest';
import { parseCliArgs } from '../src/core/args.js';

describe('parseCliArgs', () => {
  it('returns help when invoked with no args or --help', () => {
    expect(parseCliArgs([])).toMatchObject({ kind: 'help' });
    expect(parseCliArgs(['--help'])).toMatchObject({ kind: 'help' });
    expect(parseCliArgs(['-h'])).toMatchObject({ kind: 'help' });
    expect(parseCliArgs(['help'])).toMatchObject({ kind: 'help' });
  });

  it('returns version when invoked with --version or -v', () => {
    expect(parseCliArgs(['--version'])).toMatchObject({ kind: 'version' });
    expect(parseCliArgs(['-v'])).toMatchObject({ kind: 'version' });
  });

  it('parses db status with --json', () => {
    expect(parseCliArgs(['db', 'status', '--json'])).toEqual({
      kind: 'command',
      command: 'db:status',
      json: true,
    });
  });

  it('parses db backup with format, dir, out, flags, and retention-days', () => {
    expect(
      parseCliArgs([
        'db',
        'backup',
        '--format',
        'plain',
        '--dir',
        '/tmp/backups',
        '--schema-only',
        '--retention-days',
        '14',
        '--json',
      ]),
    ).toEqual({
      kind: 'command',
      command: 'db:backup',
      format: 'plain',
      dir: '/tmp/backups',
      out: undefined,
      schemaOnly: true,
      dataOnly: false,
      retentionDays: 14,
      json: true,
    });
  });

  it('rejects db backup with both --schema-only and --data-only', () => {
    const result = parseCliArgs(['db', 'backup', '--schema-only', '--data-only']);
    expect(result.kind).toBe('error');
  });

  it('rejects invalid backup format and invalid retention days', () => {
    expect(parseCliArgs(['db', 'backup', '--format', 'zip']).kind).toBe('error');
    expect(parseCliArgs(['db', 'backup', '--retention-days', '0']).kind).toBe('error');
    expect(parseCliArgs(['db', 'backup', '--retention-days', 'abc']).kind).toBe('error');
  });

  it('parses db restore with flags', () => {
    expect(
      parseCliArgs([
        'db',
        'restore',
        '/backups/sakura.dump',
        '--clean',
        '--dry-run',
        '--confirm-production',
        'sakura_prod',
      ]),
    ).toEqual({
      kind: 'command',
      command: 'db:restore',
      backupPath: '/backups/sakura.dump',
      clean: true,
      dryRun: true,
      yes: false,
      confirmProduction: 'sakura_prod',
      json: false,
    });
  });

  it('requires backup path for db restore', () => {
    expect(parseCliArgs(['db', 'restore']).kind).toBe('error');
  });

  it('parses db truncate for domain 1, 2, 3, aliases, and all', () => {
    expect(parseCliArgs(['db', 'truncate', '3', '--books-only', '--dry-run'])).toEqual({
      kind: 'command',
      command: 'db:truncate',
      target: 3,
      booksOnly: true,
      cascade: false,
      dryRun: true,
      yes: false,
      confirmProduction: undefined,
      json: false,
    });

    expect(parseCliArgs(['db', 'truncate', 'curriculum', '--cascade', '--yes'])).toMatchObject({
      kind: 'command',
      command: 'db:truncate',
      target: 3,
      cascade: true,
      yes: true,
    });

    expect(parseCliArgs(['db', 'truncate', 'all', '--confirm-production', 'sakura_prod'])).toMatchObject({
      kind: 'command',
      command: 'db:truncate',
      target: 'all',
      confirmProduction: 'sakura_prod',
    });
  });

  it('parses flags when pnpm forwards a leading "--" separator', () => {
    expect(parseCliArgs(['--', 'db', 'truncate', '3', '--books-only', '--cascade'])).toEqual({
      kind: 'command',
      command: 'db:truncate',
      target: 3,
      booksOnly: true,
      cascade: true,
      dryRun: false,
      yes: false,
      confirmProduction: undefined,
      json: false,
    });
  });

  it('rejects --books-only for non-domain-3 truncate or rollback', () => {
    expect(parseCliArgs(['db', 'truncate', '1', '--books-only']).kind).toBe('error');
    expect(parseCliArgs(['db', 'truncate', '2', '--books-only']).kind).toBe('error');
    expect(parseCliArgs(['db', 'rollback', '2', '--books-only']).kind).toBe('error');
  });

  it('parses db seed defaulting to all and supporting domain aliases', () => {
    expect(parseCliArgs(['db', 'seed'])).toMatchObject({
      kind: 'command',
      command: 'db:seed',
      target: 'all',
      seedMode: 'auto',
      dryRun: false,
    });
    expect(
      parseCliArgs(['db', 'seed', 'students', '--seed-mode', 'dev', '--super-admin-email', 'a@b.com']),
    ).toMatchObject({
      kind: 'command',
      command: 'db:seed',
      target: 2,
      seedMode: 'dev',
      superAdminEmail: 'a@b.com',
    });
  });

  it('parses db rollback for domains 1, 2, 3 and rejects all', () => {
    expect(
      parseCliArgs(['db', 'rollback', '3', '--books-only', '--backup-first', '--seed-mode', 'prod']),
    ).toMatchObject({
      kind: 'command',
      command: 'db:rollback',
      domain: 3,
      booksOnly: true,
      backupFirst: true,
      seedMode: 'prod',
    });
    expect(parseCliArgs(['db', 'rollback', 'all']).kind).toBe('error');
    expect(parseCliArgs(['db', 'rollback', '9']).kind).toBe('error');
  });

  it('parses db reset with backup-first and seed-mode', () => {
    expect(
      parseCliArgs([
        'db',
        'reset',
        '--backup-first',
        '--backup-dir',
        '/var/backups',
        '--seed-mode',
        'prod',
        '--confirm-production',
        'sakura_prod',
      ]),
    ).toEqual({
      kind: 'command',
      command: 'db:reset',
      seedMode: 'prod',
      backupFirst: true,
      backupDir: '/var/backups',
      dryRun: false,
      yes: false,
      confirmProduction: 'sakura_prod',
      json: false,
    });
  });

  it('parses task list and task run', () => {
    expect(parseCliArgs(['task', 'list', '--json'])).toEqual({
      kind: 'command',
      command: 'task:list',
      json: true,
    });

    expect(
      parseCliArgs(['task', 'run', 'cleanup-expired-auth', '--batch-size', '250', '--dry-run', '--no-lock']),
    ).toEqual({
      kind: 'command',
      command: 'task:run',
      taskName: 'cleanup-expired-auth',
      batchSize: 250,
      dryRun: true,
      noLock: true,
      json: false,
    });

    expect(parseCliArgs(['task', 'run']).kind).toBe('error');
    expect(parseCliArgs(['task', 'run', 'db-stats', '--batch-size', '0']).kind).toBe('error');
  });
});
