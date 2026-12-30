import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { DbClient } from '@sakura/db';
import { sql } from 'drizzle-orm';
import { DB_CLIENT } from '../database/database.module';
import { Public } from '../auth/public.decorator';
import { STORAGE_GATEWAY, type StorageGateway } from '../../modules/storage/domain/storage.ports';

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
    return { status: 'ok' };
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

    return { status: 'ready', checks: { postgres: postgresStatus, storage: storageStatus } };
  }
}
