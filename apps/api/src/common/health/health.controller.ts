import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { DbClient } from '@sakura/db';
import { sql } from 'drizzle-orm';
import { DB_CLIENT } from '../database/database.module';
import { Public } from '../auth/public.decorator';
import { STORAGE_GATEWAY, type StorageGateway } from '../../modules/storage/domain/storage.ports';

function resolveApiVersion(): string {
  try {
    const pkgPath = resolve(__dirname, '../../../package.json');
    const parsed = JSON.parse(readFileSync(pkgPath, 'utf8')) as { version?: unknown };
    if (typeof parsed.version === 'string' && parsed.version.trim().length > 0) {
      return parsed.version.trim();
    }
  } catch {
    // Fallback to runtime npm metadata if package.json is unavailable
  }
  return process.env.npm_package_version?.trim() || '0.0.0';
}

const API_VERSION = resolveApiVersion();

@ApiTags('Health')
@Public()
@Controller('health')
export class HealthController {
  constructor(
    @Inject(DB_CLIENT) private readonly dbClient: DbClient,
    @Inject(STORAGE_GATEWAY) private readonly storageGateway: StorageGateway,
  ) {}

  @Get('live')
  @ApiOperation({ summary: 'Liveness probe' })
  live() {
    return { status: 'ok', version: API_VERSION };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Readiness probe (checks PostgreSQL and S3 storage connectivity)' })
  async ready() {
    let postgresStatus: 'up' | 'down' = 'up';
    let storageStatus: 'up' | 'down' = 'up';

    try {
      await this.dbClient.db.execute(sql`SELECT 1`);
    } catch {
      postgresStatus = 'down';
    }

    try {
      await this.storageGateway.headBucket();
    } catch {
      storageStatus = 'down';
    }

    if (postgresStatus !== 'up' || storageStatus !== 'up') {
      throw new ServiceUnavailableException(
        `Dependensi belum siap (postgres: ${postgresStatus}, storage: ${storageStatus}).`,
      );
    }

    return {
      status: 'ready',
      version: API_VERSION,
      checks: { postgres: postgresStatus, storage: storageStatus },
    };
  }
}
