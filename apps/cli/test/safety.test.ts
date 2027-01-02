import { describe, expect, it } from 'vitest';
import {
  buildBackupFilename,
  evaluateDestructiveGuard,
  evaluatePgVersionCompatibility,
  extractDatabaseName,
  parsePostgresMajorVersion,
  redactDatabaseUrl,
  resolveSeedIsProduction,
} from '../src/core/safety.js';

describe('safety', () => {
  it('extracts database name from PostgreSQL connection strings', () => {
    expect(extractDatabaseName('postgresql://postgres:secret@localhost:5432/sakura_dev')).toBe(
      'sakura_dev',
    );
    expect(extractDatabaseName('postgresql://user:pass@db:5432/sakura_prod?sslmode=require')).toBe(
      'sakura_prod',
    );
    expect(extractDatabaseName('postgresql://user:pass@db:5432')).toBe('(unknown)');
  });

  it('redacts password from PostgreSQL connection strings', () => {
    expect(redactDatabaseUrl('postgresql://postgres:supersecret@db:5432/sakura_prod')).toBe(
      'postgresql://postgres:***@db:5432/sakura_prod',
    );
    expect(redactDatabaseUrl('postgresql://postgres@localhost:5432/sakura_dev')).toBe(
      'postgresql://postgres@localhost:5432/sakura_dev',
    );
  });

  it('enforces exact db-name confirmation in production even if --yes is passed', () => {
    expect(
      evaluateDestructiveGuard({
        nodeEnv: 'production',
        dbName: 'sakura_prod',
        yes: true,
        confirmProduction: undefined,
        isInteractive: false,
      }).action,
    ).toBe('deny');

    expect(
      evaluateDestructiveGuard({
        nodeEnv: 'production',
        dbName: 'sakura_prod',
        yes: true,
        confirmProduction: 'wrong_db',
        isInteractive: false,
      }).action,
    ).toBe('deny');

    expect(
      evaluateDestructiveGuard({
        nodeEnv: 'production',
        dbName: 'sakura_prod',
        yes: false,
        confirmProduction: 'sakura_prod',
        isInteractive: false,
      }).action,
    ).toBe('allow');

    expect(
      evaluateDestructiveGuard({
        nodeEnv: 'production',
        dbName: 'sakura_prod',
        yes: false,
        confirmProduction: undefined,
        isInteractive: true,
      }).action,
    ).toBe('prompt-db-name');
  });

  it('allows --yes outside production and prompts when interactive', () => {
    expect(
      evaluateDestructiveGuard({
        nodeEnv: 'development',
        dbName: 'sakura_dev',
        yes: true,
        confirmProduction: undefined,
        isInteractive: false,
      }).action,
    ).toBe('allow');

    expect(
      evaluateDestructiveGuard({
        nodeEnv: 'development',
        dbName: 'sakura_dev',
        yes: false,
        confirmProduction: undefined,
        isInteractive: true,
      }).action,
    ).toBe('prompt-yes');

    expect(
      evaluateDestructiveGuard({
        nodeEnv: 'development',
        dbName: 'sakura_dev',
        yes: false,
        confirmProduction: undefined,
        isInteractive: false,
      }).action,
    ).toBe('deny');
  });

  it('resolves seed mode against NODE_ENV', () => {
    expect(resolveSeedIsProduction('auto', 'production')).toBe(true);
    expect(resolveSeedIsProduction('auto', 'development')).toBe(false);
    expect(resolveSeedIsProduction('prod', 'development')).toBe(true);
    expect(resolveSeedIsProduction('dev', 'production')).toBe(false);
  });

  it('builds deterministic UTC backup filenames per format', () => {
    const now = new Date('2027-01-02T03:04:05.000Z');
    expect(buildBackupFilename({ dbName: 'sakura_prod', format: 'custom', now })).toBe(
      'sakura_prod-20270102-030405Z.dump',
    );
    expect(buildBackupFilename({ dbName: 'sakura_prod', format: 'plain', now })).toBe(
      'sakura_prod-20270102-030405Z.sql',
    );
    expect(buildBackupFilename({ dbName: 'sakura_prod', format: 'directory', now })).toBe(
      'sakura_prod-20270102-030405Z.dir',
    );
  });

  it('parses PostgreSQL major version from server and client version strings', () => {
    expect(parsePostgresMajorVersion('PostgreSQL 17.2 on x86_64-pc-linux-musl, compiled by gcc')).toBe(17);
    expect(parsePostgresMajorVersion('pg_dump (PostgreSQL) 17.12')).toBe(17);
    expect(parsePostgresMajorVersion('pg_restore (PostgreSQL) 16.16')).toBe(16);
    expect(parsePostgresMajorVersion('psql (PostgreSQL) 18.0')).toBe(18);
    expect(parsePostgresMajorVersion(null)).toBeNull();
    expect(parsePostgresMajorVersion('unknown')).toBeNull();
  });

  it('flags when client major version is newer than PostgreSQL server major version', () => {
    expect(
      evaluatePgVersionCompatibility({
        toolName: 'pg_dump',
        clientVersion: 'pg_dump (PostgreSQL) 17.12',
        serverVersion: 'PostgreSQL 17.2 on x86_64-pc-linux-musl',
      }),
    ).toEqual({
      compatible: true,
      clientMajor: 17,
      serverMajor: 17,
      warning: null,
    });

    expect(
      evaluatePgVersionCompatibility({
        toolName: 'pg_dump',
        clientVersion: 'pg_dump (PostgreSQL) 16.16',
        serverVersion: 'PostgreSQL 17.2 on x86_64-pc-linux-musl',
      }),
    ).toEqual({
      compatible: true,
      clientMajor: 16,
      serverMajor: 17,
      warning: null,
    });

    const mismatch = evaluatePgVersionCompatibility({
      toolName: 'pg_dump',
      clientVersion: 'pg_dump (PostgreSQL) 17.12',
      serverVersion: 'PostgreSQL 16.16 on x86_64-pc-linux-musl',
    });
    expect(mismatch.compatible).toBe(false);
    expect(mismatch.clientMajor).toBe(17);
    expect(mismatch.serverMajor).toBe(16);
    expect(mismatch.warning).toContain('17');
    expect(mismatch.warning).toContain('16');
  });
});
