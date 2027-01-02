import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const DEFAULT_DEV_DB_URL = 'postgresql://postgres:postgres@localhost:5432/sakura_dev';

let envLoaded = false;

export function loadCliEnv(): void {
  if (envLoaded) return;
  envLoaded = true;

  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = Array.from(
    new Set([
      path.resolve(process.cwd(), '.env'),
      path.resolve(currentDir, '../../../.env'),
      path.resolve(currentDir, '../../../../.env'),
    ]),
  );

  for (const candidate of candidates) {
    if (!fs.existsSync(candidate)) continue;
    dotenv.config({ path: candidate, override: false });
  }
}

export function resolveConnectionString(): string {
  loadCliEnv();
  return process.env.DATABASE_MIGRATION_URL ?? process.env.DATABASE_URL ?? DEFAULT_DEV_DB_URL;
}
