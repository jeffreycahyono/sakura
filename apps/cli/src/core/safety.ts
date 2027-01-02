import type { BackupFormat, SeedMode } from './args.js';

export function extractDatabaseName(connectionString: string): string {
  try {
    const url = new URL(connectionString);
    const dbName = url.pathname.replace(/^\//, '').trim();
    return dbName || '(unknown)';
  } catch {
    return '(unknown)';
  }
}

export function redactDatabaseUrl(connectionString: string): string {
  try {
    const url = new URL(connectionString);
    if (url.password) {
      url.password = '***';
    }
    return url.toString();
  } catch {
    return '(invalid-database-url)';
  }
}

export interface DestructiveGuardInput {
  readonly nodeEnv: string | undefined;
  readonly dbName: string;
  readonly yes: boolean;
  readonly confirmProduction: string | undefined;
  readonly isInteractive: boolean;
}

export interface DestructiveGuardDecision {
  readonly action: 'allow' | 'prompt-db-name' | 'prompt-yes' | 'deny';
  readonly reason: string;
}

export function evaluateDestructiveGuard(input: DestructiveGuardInput): DestructiveGuardDecision {
  const isProduction = input.nodeEnv === 'production';

  if (isProduction) {
    if (input.confirmProduction !== undefined) {
      if (input.confirmProduction === input.dbName) {
        return {
          action: 'allow',
          reason: `Confirmed production database "${input.dbName}".`,
        };
      }
      return {
        action: 'deny',
        reason: `--confirm-production "${input.confirmProduction}" does not match target database "${input.dbName}".`,
      };
    }

    if (input.isInteractive) {
      return {
        action: 'prompt-db-name',
        reason: `NODE_ENV=production: type "${input.dbName}" to confirm this destructive operation.`,
      };
    }

    return {
      action: 'deny',
      reason: `Refusing destructive operation while NODE_ENV=production without --confirm-production ${input.dbName} (interactive confirmation unavailable).`,
    };
  }

  if (input.yes || input.confirmProduction === input.dbName) {
    return {
      action: 'allow',
      reason: 'Confirmed non-production operation.',
    };
  }

  if (input.isInteractive) {
    return {
      action: 'prompt-yes',
      reason: `Confirm destructive operation on "${input.dbName}" [y/N].`,
    };
  }

  return {
    action: 'deny',
    reason: `Refusing destructive operation on "${input.dbName}" without --yes (non-interactive shell).`,
  };
}

export function resolveSeedIsProduction(seedMode: SeedMode, nodeEnv: string | undefined): boolean {
  if (seedMode === 'prod') return true;
  if (seedMode === 'dev') return false;
  return nodeEnv === 'production';
}

export function buildBackupFilename(input: {
  dbName: string;
  format: BackupFormat;
  now: Date;
}): string {
  const safeDb = input.dbName.replace(/[^a-zA-Z0-9_-]/g, '_') || 'sakura';
  const iso = input.now.toISOString(); // YYYY-MM-DDTHH:mm:ss.sssZ
  const stamp = `${iso.slice(0, 4)}${iso.slice(5, 7)}${iso.slice(8, 10)}-${iso.slice(11, 13)}${iso.slice(14, 16)}${iso.slice(17, 19)}Z`;
  const ext = input.format === 'custom' ? 'dump' : input.format === 'plain' ? 'sql' : 'dir';
  return `${safeDb}-${stamp}.${ext}`;
}
