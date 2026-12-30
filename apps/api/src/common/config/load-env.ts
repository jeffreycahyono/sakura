import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

export interface LoadMonorepoEnvOptions {
  appDir?: string;
  repoRoot?: string;
  env?: NodeJS.ProcessEnv;
}

/**
 * Loads environment variables from the app-local `.env` (highest file precedence)
 * and then the monorepo root `.env` without overwriting already-defined values.
 */
export function loadMonorepoEnv(options: LoadMonorepoEnvOptions = {}): string[] {
  const appDir = options.appDir ?? path.resolve(__dirname, '../../..');
  const repoRoot = options.repoRoot ?? path.resolve(appDir, '../..');
  const env = options.env ?? process.env;

  const candidates = Array.from(
    new Set([path.resolve(appDir, '.env'), path.resolve(repoRoot, '.env')]),
  );

  const loaded: string[] = [];
  for (const filePath of candidates) {
    if (!fs.existsSync(filePath)) continue;
    const parsed = dotenv.parse(fs.readFileSync(filePath));
    for (const [key, value] of Object.entries(parsed)) {
      if (!Object.prototype.hasOwnProperty.call(env, key)) {
        env[key] = value;
      }
    }
    loaded.push(filePath);
  }

  return loaded;
}
