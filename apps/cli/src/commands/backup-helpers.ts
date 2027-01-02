import type { BackupFormat } from '../core/args.js';

export interface PgDumpArgsInput {
  readonly connectionString: string;
  readonly outPath: string;
  readonly format: BackupFormat;
  readonly schemaOnly: boolean;
  readonly dataOnly: boolean;
}

export function buildPgDumpArgs(input: PgDumpArgsInput): string[] {
  const args = [
    `--dbname=${input.connectionString}`,
    `--format=${input.format}`,
    '--no-owner',
    '--no-privileges',
    `--file=${input.outPath}`,
  ];
  if (input.schemaOnly) {
    args.push('--schema-only');
  }
  if (input.dataOnly) {
    args.push('--data-only');
  }
  return args;
}

export function detectBackupFormat(backupPath: string, isDirectory: boolean): BackupFormat {
  if (isDirectory || backupPath.endsWith('.dir')) {
    return 'directory';
  }
  if (backupPath.endsWith('.sql')) {
    return 'plain';
  }
  return 'custom';
}

export interface PgRestoreArgsInput {
  readonly connectionString: string;
  readonly backupPath: string;
  readonly clean: boolean;
}

export function buildPgRestoreArgs(input: PgRestoreArgsInput): string[] {
  const args = [
    `--dbname=${input.connectionString}`,
    '--no-owner',
    '--no-privileges',
    '--single-transaction',
  ];
  if (input.clean) {
    args.push('--clean', '--if-exists');
  }
  args.push(input.backupPath);
  return args;
}

export interface BackupEntry {
  readonly name: string;
  readonly mtimeMs: number;
}

const BACKUP_FILE_PATTERN = /\.(dump|sql|dir)$/;

export function findExpiredBackups(
  entries: readonly BackupEntry[],
  retentionDays: number,
  now: Date,
): string[] {
  const cutoffMs = now.getTime() - retentionDays * 24 * 60 * 60 * 1000;
  return entries
    .filter((entry) => BACKUP_FILE_PATTERN.test(entry.name) && entry.mtimeMs < cutoffMs)
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}
