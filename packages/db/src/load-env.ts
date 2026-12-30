import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const candidates = Array.from(
  new Set([
    path.resolve(currentDir, '../.env'),
    path.resolve(currentDir, '../../../.env'),
  ]),
);

for (const filePath of candidates) {
  if (!fs.existsSync(filePath)) continue;
  dotenv.config({ path: filePath, override: false });
}
