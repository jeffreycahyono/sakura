import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { loadMonorepoEnv } from './load-env';

describe('loadMonorepoEnv', () => {
  const tempDirs: string[] = [];

  function makeTempRepo(): { repoRoot: string; appDir: string } {
    const repoRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sakura-env-'));
    const appDir = path.join(repoRoot, 'apps', 'api');
    fs.mkdirSync(appDir, { recursive: true });
    tempDirs.push(repoRoot);
    return { repoRoot, appDir };
  }

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('loads root .env when app-local .env does not exist', () => {
    const { repoRoot, appDir } = makeTempRepo();
    const rootEnvPath = path.join(repoRoot, '.env');
    fs.writeFileSync(rootEnvPath, 'AUTH_MODE=enforced\nAPI_PORT=4000\n', 'utf8');

    const env: NodeJS.ProcessEnv = {};
    const loaded = loadMonorepoEnv({ appDir, repoRoot, env });

    expect(loaded).toEqual([rootEnvPath]);
    expect(env.AUTH_MODE).toBe('enforced');
    expect(env.API_PORT).toBe('4000');
  });

  it('enforces precedence: existing env > app .env > root .env', () => {
    const { repoRoot, appDir } = makeTempRepo();
    const rootEnvPath = path.join(repoRoot, '.env');
    const appEnvPath = path.join(appDir, '.env');

    fs.writeFileSync(
      rootEnvPath,
      'AUTH_MODE=enforced\nFROM_ROOT=root\nOVERRIDE_APP=root\nOVERRIDE_ENV=root\n',
      'utf8',
    );
    fs.writeFileSync(
      appEnvPath,
      'OVERRIDE_APP=app\nOVERRIDE_ENV=app\nFROM_APP=app\n',
      'utf8',
    );

    const env: NodeJS.ProcessEnv = { OVERRIDE_ENV: 'existing' };
    const loaded = loadMonorepoEnv({ appDir, repoRoot, env });

    expect(loaded).toEqual([appEnvPath, rootEnvPath]);
    expect(env.AUTH_MODE).toBe('enforced');
    expect(env.FROM_ROOT).toBe('root');
    expect(env.FROM_APP).toBe('app');
    expect(env.OVERRIDE_APP).toBe('app');
    expect(env.OVERRIDE_ENV).toBe('existing');
  });

  it('does not throw when neither .env file exists', () => {
    const { repoRoot, appDir } = makeTempRepo();
    const env: NodeJS.ProcessEnv = { AUTH_MODE: 'enforced' };

    const loaded = loadMonorepoEnv({ appDir, repoRoot, env });

    expect(loaded).toEqual([]);
    expect(env.AUTH_MODE).toBe('enforced');
  });
});
