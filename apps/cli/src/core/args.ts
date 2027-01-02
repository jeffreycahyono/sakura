import { parseDomainId, type DomainId } from './domains.js';

export type BackupFormat = 'custom' | 'plain' | 'directory';
export type SeedMode = 'auto' | 'prod' | 'dev';

export type ParsedCliCommand =
  | { kind: 'command'; command: 'db:status'; json: boolean }
  | {
      kind: 'command';
      command: 'db:backup';
      format: BackupFormat;
      dir: string | undefined;
      out: string | undefined;
      schemaOnly: boolean;
      dataOnly: boolean;
      retentionDays: number | undefined;
      json: boolean;
    }
  | {
      kind: 'command';
      command: 'db:restore';
      backupPath: string;
      clean: boolean;
      dryRun: boolean;
      yes: boolean;
      confirmProduction: string | undefined;
      json: boolean;
    }
  | {
      kind: 'command';
      command: 'db:truncate';
      target: DomainId | 'all';
      booksOnly: boolean;
      cascade: boolean;
      dryRun: boolean;
      yes: boolean;
      confirmProduction: string | undefined;
      json: boolean;
    }
  | {
      kind: 'command';
      command: 'db:seed';
      target: DomainId | 'all';
      seedMode: SeedMode;
      superAdminEmail: string | undefined;
      dryRun: boolean;
      json: boolean;
    }
  | {
      kind: 'command';
      command: 'db:rollback';
      domain: DomainId;
      booksOnly: boolean;
      cascade: boolean;
      seedMode: SeedMode;
      backupFirst: boolean;
      backupDir: string | undefined;
      dryRun: boolean;
      yes: boolean;
      confirmProduction: string | undefined;
      json: boolean;
    }
  | {
      kind: 'command';
      command: 'db:reset';
      seedMode: SeedMode;
      backupFirst: boolean;
      backupDir: string | undefined;
      dryRun: boolean;
      yes: boolean;
      confirmProduction: string | undefined;
      json: boolean;
    }
  | { kind: 'command'; command: 'task:list'; json: boolean }
  | {
      kind: 'command';
      command: 'task:run';
      taskName: string;
      batchSize: number | undefined;
      dryRun: boolean;
      noLock: boolean;
      json: boolean;
    };

export type CliParseResult =
  | ParsedCliCommand
  | { kind: 'help' }
  | { kind: 'version' }
  | { kind: 'error'; message: string };

const VALID_BACKUP_FORMATS = new Set<string>(['custom', 'plain', 'directory']);
const VALID_SEED_MODES = new Set<string>(['auto', 'prod', 'dev']);

const BOOLEAN_FLAGS = new Set([
  '--json',
  '--dry-run',
  '--yes',
  '-y',
  '--cascade',
  '--books-only',
  '--clean',
  '--schema-only',
  '--data-only',
  '--backup-first',
  '--no-lock',
  '--help',
  '-h',
  '--version',
  '-v',
]);

const VALUE_FLAGS = new Set([
  '--format',
  '--dir',
  '--out',
  '--retention-days',
  '--confirm-production',
  '--seed-mode',
  '--super-admin-email',
  '--backup-dir',
  '--batch-size',
]);

interface TokenizedArgs {
  positionals: string[];
  bools: Set<string>;
  values: Map<string, string>;
}

function tokenizeArgs(argv: readonly string[]): { ok: true; data: TokenizedArgs } | { ok: false; message: string } {
  const positionals: string[] = [];
  const bools = new Set<string>();
  const values = new Map<string, string>();

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]!;
    if (token === '--') {
      positionals.push(...argv.slice(i + 1));
      break;
    }

    if (token.startsWith('--') && token.includes('=')) {
      const eqIdx = token.indexOf('=');
      const flag = token.slice(0, eqIdx);
      const value = token.slice(eqIdx + 1);
      if (!VALUE_FLAGS.has(flag)) {
        return { ok: false, message: `Unknown flag: ${flag}` };
      }
      values.set(flag, value);
      continue;
    }

    if (BOOLEAN_FLAGS.has(token)) {
      bools.add(token);
      continue;
    }

    if (VALUE_FLAGS.has(token)) {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) {
        return { ok: false, message: `Missing value for flag: ${token}` };
      }
      values.set(token, next);
      i += 1;
      continue;
    }

    if (token.startsWith('-')) {
      return { ok: false, message: `Unknown flag: ${token}` };
    }

    positionals.push(token);
  }

  return { ok: true, data: { positionals, bools, values } };
}

function parsePositiveInt(raw: string | undefined, flagName: string): { ok: true; value: number | undefined } | { ok: false; message: string } {
  if (raw === undefined) {
    return { ok: true, value: undefined };
  }
  if (!/^\d+$/.test(raw)) {
    return { ok: false, message: `Invalid value for ${flagName}: "${raw}". Expected a positive integer.` };
  }
  const num = Number(raw);
  if (!Number.isSafeInteger(num) || num <= 0) {
    return { ok: false, message: `Invalid value for ${flagName}: "${raw}". Must be >= 1.` };
  }
  return { ok: true, value: num };
}

function parseSeedMode(raw: string | undefined): { ok: true; value: SeedMode } | { ok: false; message: string } {
  const candidate = (raw ?? 'auto').toLowerCase();
  if (!VALID_SEED_MODES.has(candidate)) {
    return { ok: false, message: `Invalid --seed-mode "${raw}". Use auto, prod, or dev.` };
  }
  return { ok: true, value: candidate as SeedMode };
}

function parseTargetOrAll(raw: string): DomainId | 'all' | null {
  if (raw.trim().toLowerCase() === 'all') {
    return 'all';
  }
  return parseDomainId(raw);
}

export function parseCliArgs(argv: readonly string[]): CliParseResult {
  // pnpm forwards a literal leading "--" when invoked as `pnpm cli -- <args>`.
  const normalizedArgv = argv[0] === '--' ? argv.slice(1) : argv;
  if (normalizedArgv.length === 0) {
    return { kind: 'help' };
  }

  const tokenized = tokenizeArgs(normalizedArgv);
  if (!tokenized.ok) {
    return { kind: 'error', message: tokenized.message };
  }

  const { positionals, bools, values } = tokenized.data;
  if (bools.has('--help') || bools.has('-h') || positionals[0] === 'help') {
    return { kind: 'help' };
  }
  if (bools.has('--version') || bools.has('-v')) {
    return { kind: 'version' };
  }

  const group = positionals[0];
  const action = positionals[1];
  const arg = positionals[2];
  const json = bools.has('--json');
  const dryRun = bools.has('--dry-run');
  const yes = bools.has('--yes') || bools.has('-y');
  const confirmProduction = values.get('--confirm-production');

  if (group === 'db') {
    if (action === 'status') {
      return { kind: 'command', command: 'db:status', json };
    }

    if (action === 'backup') {
      const formatRaw = (values.get('--format') ?? 'custom').toLowerCase();
      if (!VALID_BACKUP_FORMATS.has(formatRaw)) {
        return {
          kind: 'error',
          message: `Invalid --format "${formatRaw}". Use custom, plain, or directory.`,
        };
      }
      const schemaOnly = bools.has('--schema-only');
      const dataOnly = bools.has('--data-only');
      if (schemaOnly && dataOnly) {
        return { kind: 'error', message: 'Cannot combine --schema-only and --data-only.' };
      }
      const retention = parsePositiveInt(values.get('--retention-days'), '--retention-days');
      if (!retention.ok) {
        return { kind: 'error', message: retention.message };
      }
      return {
        kind: 'command',
        command: 'db:backup',
        format: formatRaw as BackupFormat,
        dir: values.get('--dir'),
        out: values.get('--out'),
        schemaOnly,
        dataOnly,
        retentionDays: retention.value,
        json,
      };
    }

    if (action === 'restore') {
      if (!arg) {
        return { kind: 'error', message: 'Usage: sakura-cli db restore <backup-path>' };
      }
      return {
        kind: 'command',
        command: 'db:restore',
        backupPath: arg,
        clean: bools.has('--clean'),
        dryRun,
        yes,
        confirmProduction,
        json,
      };
    }

    if (action === 'truncate') {
      if (!arg) {
        return { kind: 'error', message: 'Usage: sakura-cli db truncate <1|2|3|all>' };
      }
      const target = parseTargetOrAll(arg);
      if (target === null) {
        return {
          kind: 'error',
          message: `Invalid domain "${arg}". Use 1 (organization), 2 (students), 3 (curriculum), or all.`,
        };
      }
      const booksOnly = bools.has('--books-only');
      if (booksOnly && target !== 3) {
        return {
          kind: 'error',
          message: '--books-only is only valid for Domain 3 (curriculum).',
        };
      }
      return {
        kind: 'command',
        command: 'db:truncate',
        target,
        booksOnly,
        cascade: bools.has('--cascade'),
        dryRun,
        yes,
        confirmProduction,
        json,
      };
    }

    if (action === 'seed') {
      const target = arg ? parseTargetOrAll(arg) : 'all';
      if (target === null) {
        return {
          kind: 'error',
          message: `Invalid domain "${arg}". Use 1 (organization), 2 (students), 3 (curriculum), or all.`,
        };
      }
      const seedMode = parseSeedMode(values.get('--seed-mode'));
      if (!seedMode.ok) {
        return { kind: 'error', message: seedMode.message };
      }
      return {
        kind: 'command',
        command: 'db:seed',
        target,
        seedMode: seedMode.value,
        superAdminEmail: values.get('--super-admin-email'),
        dryRun,
        json,
      };
    }

    if (action === 'rollback') {
      if (!arg) {
        return { kind: 'error', message: 'Usage: sakura-cli db rollback <1|2|3>' };
      }
      const domain = parseDomainId(arg);
      if (domain === null) {
        return {
          kind: 'error',
          message: `Invalid domain "${arg}" for rollback. Use 1, 2, or 3 (use "db reset" for full database reset).`,
        };
      }
      const booksOnly = bools.has('--books-only');
      if (booksOnly && domain !== 3) {
        return {
          kind: 'error',
          message: '--books-only is only valid for Domain 3 (curriculum).',
        };
      }
      const seedMode = parseSeedMode(values.get('--seed-mode'));
      if (!seedMode.ok) {
        return { kind: 'error', message: seedMode.message };
      }
      return {
        kind: 'command',
        command: 'db:rollback',
        domain,
        booksOnly,
        cascade: bools.has('--cascade'),
        seedMode: seedMode.value,
        backupFirst: bools.has('--backup-first'),
        backupDir: values.get('--backup-dir'),
        dryRun,
        yes,
        confirmProduction,
        json,
      };
    }

    if (action === 'reset') {
      const seedMode = parseSeedMode(values.get('--seed-mode'));
      if (!seedMode.ok) {
        return { kind: 'error', message: seedMode.message };
      }
      return {
        kind: 'command',
        command: 'db:reset',
        seedMode: seedMode.value,
        backupFirst: bools.has('--backup-first'),
        backupDir: values.get('--backup-dir'),
        dryRun,
        yes,
        confirmProduction,
        json,
      };
    }

    return {
      kind: 'error',
      message: `Unknown db subcommand "${action ?? ''}". Use status, backup, restore, truncate, seed, rollback, or reset.`,
    };
  }

  if (group === 'task') {
    if (action === 'list') {
      return { kind: 'command', command: 'task:list', json };
    }
    if (action === 'run') {
      if (!arg) {
        return { kind: 'error', message: 'Usage: sakura-cli task run <task-name>' };
      }
      const batchSize = parsePositiveInt(values.get('--batch-size'), '--batch-size');
      if (!batchSize.ok) {
        return { kind: 'error', message: batchSize.message };
      }
      return {
        kind: 'command',
        command: 'task:run',
        taskName: arg,
        batchSize: batchSize.value,
        dryRun,
        noLock: bools.has('--no-lock'),
        json,
      };
    }
    return {
      kind: 'error',
      message: `Unknown task subcommand "${action ?? ''}". Use list or run.`,
    };
  }

  return {
    kind: 'error',
    message: `Unknown command "${group ?? ''}". Run "sakura-cli --help" for usage.`,
  };
}

export function renderHelpText(): string {
  return `SAKURA Superadmin CLI (@sakura/cli)

Usage:
  sakura-cli <group> <command> [options]

Database Commands:
  db status
      Inspect database connection, migrations, table row counts, and pg_dump availability.

  db backup [--out <path>] [--dir <dir>] [--format custom|plain|directory]
            [--schema-only | --data-only] [--retention-days <n>]
      Create a PostgreSQL backup using pg_dump and verify output size.

  db restore <backup-path> [--clean] [--dry-run] [--yes] [--confirm-production <dbName>]
      Restore a custom/directory backup via pg_restore or plain SQL via psql.

  db truncate <1|2|3|all> [--books-only] [--cascade] [--dry-run]
              [--yes] [--confirm-production <dbName>]
      Truncate tables for Domain 1 (organization), 2 (students), 3 (curriculum), or all.
      For Domain 3, --books-only detaches students.starting_book_id and preserves
      curriculum_grades and students. Migration history is always preserved.

  db seed [1|2|3|all] [--seed-mode auto|prod|dev] [--super-admin-email <email>] [--dry-run]
      Run idempotent seed for a specific domain or all domains (order: 1 -> 3 -> 2).

  db rollback <1|2|3> [--books-only] [--cascade] [--seed-mode auto|prod|dev]
              [--backup-first] [--backup-dir <dir>] [--dry-run]
              [--yes] [--confirm-production <dbName>]
      Truncate a single domain's tables and immediately re-seed its canonical data.

  db reset [--seed-mode auto|prod|dev] [--backup-first] [--backup-dir <dir>]
           [--dry-run] [--yes] [--confirm-production <dbName>]
      Truncate all public tables (preserving migrations) and re-seed from scratch.

Background Task Commands (cron & batch):
  task list
      List registered background and batch tasks.

  task run <task-name> [--batch-size <n>] [--dry-run] [--no-lock]
      Execute a registered task with PostgreSQL advisory locking (cron-safe).

Global Flags:
  --json                 Emit structured JSON output.
  --help, -h             Show this help message.
  --version, -v          Show CLI version.

Production Safety:
  When NODE_ENV=production, destructive commands require either interactive
  confirmation of the exact database name or --confirm-production <dbName>.
`;
}
