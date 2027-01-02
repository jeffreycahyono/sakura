#!/usr/bin/env node
import { parseCliArgs, renderHelpText } from './core/args.js';
import { resolveConnectionString } from './core/env.js';
import { runDbBackupCommand } from './commands/db-backup.js';
import { runDbResetCommand } from './commands/db-reset.js';
import { runDbRestoreCommand } from './commands/db-restore.js';
import { runDbRollbackCommand } from './commands/db-rollback.js';
import { runDbSeedCommand } from './commands/db-seed.js';
import { runDbStatusCommand } from './commands/db-status.js';
import { runDbTruncateCommand } from './commands/db-truncate.js';
import { runTaskListCommand, runTaskRunCommand } from './commands/task-cli.js';

const CLI_VERSION = '0.1.0';

async function main(): Promise<void> {
  const parsed = parseCliArgs(process.argv.slice(2));

  if (parsed.kind === 'help') {
    console.log(renderHelpText());
    return;
  }

  if (parsed.kind === 'version') {
    console.log(`@sakura/cli v${CLI_VERSION}`);
    return;
  }

  if (parsed.kind === 'error') {
    console.error(`[sakura-cli] ${parsed.message}`);
    console.error('Run "sakura-cli --help" for usage.');
    process.exit(1);
  }

  let exitCode = 0;

  switch (parsed.command) {
    case 'task:list': {
      exitCode = runTaskListCommand({ json: parsed.json });
      break;
    }
    case 'task:run': {
      exitCode = await runTaskRunCommand({
        connectionString: resolveConnectionString(),
        taskName: parsed.taskName,
        batchSize: parsed.batchSize,
        dryRun: parsed.dryRun,
        noLock: parsed.noLock,
        json: parsed.json,
      });
      break;
    }
    case 'db:status': {
      exitCode = await runDbStatusCommand({
        connectionString: resolveConnectionString(),
        json: parsed.json,
      });
      break;
    }
    case 'db:backup': {
      exitCode = await runDbBackupCommand({
        connectionString: resolveConnectionString(),
        format: parsed.format,
        dir: parsed.dir,
        out: parsed.out,
        schemaOnly: parsed.schemaOnly,
        dataOnly: parsed.dataOnly,
        retentionDays: parsed.retentionDays,
        json: parsed.json,
      });
      break;
    }
    case 'db:restore': {
      exitCode = await runDbRestoreCommand({
        connectionString: resolveConnectionString(),
        backupPath: parsed.backupPath,
        clean: parsed.clean,
        dryRun: parsed.dryRun,
        yes: parsed.yes,
        confirmProduction: parsed.confirmProduction,
        json: parsed.json,
      });
      break;
    }
    case 'db:truncate': {
      exitCode = await runDbTruncateCommand({
        connectionString: resolveConnectionString(),
        target: parsed.target,
        booksOnly: parsed.booksOnly,
        cascade: parsed.cascade,
        dryRun: parsed.dryRun,
        yes: parsed.yes,
        confirmProduction: parsed.confirmProduction,
        json: parsed.json,
      });
      break;
    }
    case 'db:seed': {
      exitCode = await runDbSeedCommand({
        connectionString: resolveConnectionString(),
        target: parsed.target,
        seedMode: parsed.seedMode,
        superAdminEmail: parsed.superAdminEmail,
        dryRun: parsed.dryRun,
        json: parsed.json,
      });
      break;
    }
    case 'db:rollback': {
      exitCode = await runDbRollbackCommand({
        connectionString: resolveConnectionString(),
        domain: parsed.domain,
        booksOnly: parsed.booksOnly,
        cascade: parsed.cascade,
        seedMode: parsed.seedMode,
        backupFirst: parsed.backupFirst,
        backupDir: parsed.backupDir,
        dryRun: parsed.dryRun,
        yes: parsed.yes,
        confirmProduction: parsed.confirmProduction,
        json: parsed.json,
      });
      break;
    }
    case 'db:reset': {
      exitCode = await runDbResetCommand({
        connectionString: resolveConnectionString(),
        seedMode: parsed.seedMode,
        backupFirst: parsed.backupFirst,
        backupDir: parsed.backupDir,
        dryRun: parsed.dryRun,
        yes: parsed.yes,
        confirmProduction: parsed.confirmProduction,
        json: parsed.json,
      });
      break;
    }
  }

  if (exitCode !== 0) {
    process.exit(exitCode);
  }
}

main().catch((err) => {
  console.error(`[sakura-cli] ERROR: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
