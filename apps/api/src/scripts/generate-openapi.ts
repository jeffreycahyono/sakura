import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { OpenAPIObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import {
  ALL_OPERATION_SPECS,
  buildOpenApiConfig,
  enrichOpenApiDocument,
  validateOpenApiDocument,
} from '../common/openapi';

function parseOutArg(argv: readonly string[]): string | null {
  const idx = argv.indexOf('--out');
  if (idx !== -1 && argv[idx + 1]) {
    return argv[idx + 1]!;
  }
  return null;
}

function main(): void {
  const baseConfig = buildOpenApiConfig();
  const baseline: OpenAPIObject = {
    ...baseConfig,
    openapi: '3.0.0',
    paths: {},
    components: {
      ...baseConfig.components,
      schemas: {},
    },
  };

  const document = enrichOpenApiDocument(baseline, ALL_OPERATION_SPECS);
  const report = validateOpenApiDocument(document);

  console.log(
    `[openapi] Validated v${document.info.version}: ${report.operationCount} operations, ${report.schemaCount} schemas, ${report.linkCount} links.`,
  );

  if (!report.valid) {
    console.error('[openapi] Validation failed:');
    for (const err of report.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  const outPath = parseOutArg(process.argv.slice(2));
  if (outPath) {
    const resolved = resolve(process.cwd(), outPath);
    mkdirSync(dirname(resolved), { recursive: true });
    writeFileSync(resolved, `${JSON.stringify(document, null, 2)}\n`, 'utf8');
    console.log(`[openapi] Wrote spec to ${resolved}`);
  }
}

main();
