import fs from 'node:fs';
import path from 'node:path';
import type { BackupFormat } from '../core/args.js';
import { emitJson, formatBytes, formatWibTimestamp } from '../core/output.js';
import { checkBinaryAvailable, runExternalCommand } from '../core/pg-inspect.js';
import { buildBackupFilename, extractDatabaseName } from '../core/safety.js';
import { buildPgDumpArgs, findExpiredBackups } from './backup-helpers.js';

export interface DbBackupResult {
  readonly database: string;
  readonly format: BackupFormat;
  readonly outputPath: string;
  readonly sizeBytes: number;
  readonly durationMs: number;
  readonly createdAtWib: string;
  readonly prunedFiles: readonly string[];
}

function computePathSizeBytes(targetPath: string): number {
  const stat = fs.statSync(targetPath);
  if (!stat.isDirectory()) {
    return stat.size;
  }
  let total = 0;
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    const full = path.join(targetPath, entry.name);
    total += entry.isDirectory() ? computePathSizeBytes(full) : fs.statSync(full).size;
  }
  return total;
}

export async function performDbBackup(options: {
  connectionString: string;
  format: BackupFormat;
  dir: string | undefined;
  out: string | undefined;
  schemaOnly: boolean;
  dataOnly: boolean;
  retentionDays: number | undefined;
  now?: Date;
}): Promise<DbBackupResult> {
  const binaryCheck = await checkBinaryAvailable('pg_dump');
  if (!binaryCheck.available) {
    throw new Error(
      'pg_dump is not installed in PATH. Install postgresql-client (or postgresql17-client on Alpine) to run backups.',
    );
  }

  const now = options.now ?? new Date();
  const dbName = extractDatabaseName(options.connectionString);
  const backupDir = path.resolve(options.dir ?? process.env.BACKUP_DIR ?? './backups');
  const outputPath = options.out
    ? path.resolve(options.out)
    : path.join(backupDir, buildBackupFilename({ dbName, format: options.format, now }));

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  if (options.format === 'directory' && fs.existsSync(outputPath)) {
    throw new Error(`Directory backup target already exists: ${outputPath}`);
  }

  const args = buildPgDumpArgs({
    connectionString: options.connectionString,
    outPath: outputPath,
    format: options.format,
    schemaOnly: options.schemaOnly,
    dataOnly: options.dataOnly,
  });

  const startedAt = Date.now();
  const result = await runExternalCommand('pg_dump', args);
  const durationMs = Date.now() - startedAt;

  if (result.exitCode !== 0) {
    throw new Error(`pg_dump failed (exit ${result.exitCode}): ${result.stderr.trim()}`);
  }

  if (!fs.existsSync(outputPath)) {
    throw new Error(`pg_dump exited cleanly but backup file was not found at ${outputPath}`);
  }

  const sizeBytes = computePathSizeBytes(outputPath);
  if (sizeBytes <= 0) {
    throw new Error(`Backup created at ${outputPath} is empty (0 bytes).`);
  }

  const prunedFiles: string[] = [];
  if (options.retentionDays !== undefined) {
    const dirToPrune = path.dirname(outputPath);
    const entries = fs.readdirSync(dirToPrune).map((name) => ({
      name,
      mtimeMs: fs.statSync(path.join(dirToPrune, name)).mtimeMs,
    }));
    const expired = findExpiredBackups(entries, options.retentionDays, now);
    for (const name of expired) {
      const fullPath = path.join(dirToPrune, name);
      if (fullPath === outputPath) continue;
      fs.rmSync(fullPath, { recursive: true, force: true });
      prunedFiles.push(name);
    }
  }

  return {
    database: dbName,
    format: options.format,
    outputPath,
    sizeBytes,
    durationMs,
    createdAtWib: formatWibTimestamp(now),
    prunedFiles,
  };
}

export async function runDbBackupCommand(options: {
  connectionString: string;
  format: BackupFormat;
  dir: string | undefined;
  out: string | undefined;
  schemaOnly: boolean;
  dataOnly: boolean;
  retentionDays: number | undefined;
  json: boolean;
}): Promise<number> {
  const result = await performDbBackup(options);
  if (options.json) {
    emitJson({ ok: true, ...result });
    return 0;
  }

  console.log(`[sakura-cli] Backup succeeded!`);
  console.log(`  Database : ${result.database}`);
  console.log(`  Format   : ${result.format}`);
  console.log(`  File     : ${result.outputPath}`);
  console.log(`  Size     : ${formatBytes(result.sizeBytes)} (${result.durationMs} ms)`);
  console.log(`  Created  : ${result.createdAtWib}`);
  if (result.prunedFiles.length > 0) {
    console.log(`  Pruned   : ${result.prunedFiles.length} expired backup(s)`);
  }
  return 0;
}
