import fs from 'node:fs';
import path from 'node:path';
import { confirmDestructiveOperation } from '../core/confirm.js';
import { emitJson } from '../core/output.js';
import { checkBinaryAvailable, runExternalCommand } from '../core/pg-inspect.js';
import { extractDatabaseName } from '../core/safety.js';
import { buildPgRestoreArgs, detectBackupFormat } from './backup-helpers.js';

export async function runDbRestoreCommand(options: {
  connectionString: string;
  backupPath: string;
  clean: boolean;
  dryRun: boolean;
  yes: boolean;
  confirmProduction: string | undefined;
  json: boolean;
}): Promise<number> {
  const resolvedPath = path.resolve(options.backupPath);
  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`Backup path does not exist: ${resolvedPath}`);
  }

  const isDirectory = fs.statSync(resolvedPath).isDirectory();
  const format = detectBackupFormat(resolvedPath, isDirectory);
  const dbName = extractDatabaseName(options.connectionString);
  const binary = format === 'plain' ? 'psql' : 'pg_restore';
  const args =
    format === 'plain'
      ? ['--dbname', options.connectionString, '--set', 'ON_ERROR_STOP=1', '--single-transaction', '--file', resolvedPath]
      : buildPgRestoreArgs({
          connectionString: options.connectionString,
          backupPath: resolvedPath,
          clean: options.clean,
        });

  if (options.dryRun) {
    const payload = {
      ok: true,
      dryRun: true,
      database: dbName,
      format,
      backupPath: resolvedPath,
      binary,
      clean: options.clean,
    };
    if (options.json) emitJson(payload);
    else {
      console.log(`[DRY-RUN] Would restore "${resolvedPath}" (${format}) into "${dbName}" using ${binary}.`);
    }
    return 0;
  }

  const guard = await confirmDestructiveOperation({
    operationLabel: `RESTORE database from ${path.basename(resolvedPath)}`,
    dbName,
    yes: options.yes,
    confirmProduction: options.confirmProduction,
  });
  if (!guard.allowed) {
    if (options.json) emitJson({ ok: false, error: guard.reason });
    else console.error(`[sakura-cli] ${guard.reason}`);
    return 1;
  }

  const binCheck = await checkBinaryAvailable(binary);
  if (!binCheck.available) {
    throw new Error(
      `${binary} is not installed in PATH. Install postgresql-client (or postgresql17-client on Alpine) to restore backups.`,
    );
  }

  const startedAt = Date.now();
  const res = await runExternalCommand(binary, args);
  const durationMs = Date.now() - startedAt;

  if (res.exitCode !== 0) {
    throw new Error(`${binary} failed (exit ${res.exitCode}): ${res.stderr.trim()}`);
  }

  const payload = { ok: true, database: dbName, format, backupPath: resolvedPath, durationMs };
  if (options.json) emitJson(payload);
  else {
    console.log(`[sakura-cli] Restored "${resolvedPath}" into "${dbName}" in ${durationMs} ms.`);
  }
  return 0;
}
