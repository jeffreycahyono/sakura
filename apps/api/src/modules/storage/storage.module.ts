import { Global, Inject, Module, type OnModuleDestroy } from '@nestjs/common';
import { parseStorageConfig, type StorageConfig } from '../../common/config/storage-config';
import { StorageService } from './application/storage.service';
import {
  STORAGE_CONFIG,
  STORAGE_GATEWAY,
  STORAGE_OBJECT_REPOSITORY,
  type StorageGateway,
} from './domain/storage.ports';
import { DrizzleStorageObjectRepository } from './infrastructure/drizzle-storage-object.repository';
import { InMemoryStorageGateway } from './infrastructure/in-memory-storage.gateway';
import { S3StorageGateway } from './infrastructure/s3-storage.gateway';
import { StorageController } from './presentation/storage.controller';

@Global()
@Module({
  controllers: [StorageController],
  providers: [
    {
      provide: STORAGE_CONFIG,
      useFactory: (): StorageConfig => parseStorageConfig(process.env),
    },
    {
      provide: STORAGE_GATEWAY,
      inject: [STORAGE_CONFIG],
      useFactory: (config: StorageConfig): StorageGateway => {
        if (config.driver === 'memory') {
          return new InMemoryStorageGateway(config);
        }
        return new S3StorageGateway(config);
      },
    },
    { provide: STORAGE_OBJECT_REPOSITORY, useClass: DrizzleStorageObjectRepository },
    StorageService,
  ],
  exports: [STORAGE_CONFIG, STORAGE_GATEWAY, STORAGE_OBJECT_REPOSITORY, StorageService],
})
export class StorageModule implements OnModuleDestroy {
  constructor(@Inject(STORAGE_GATEWAY) private readonly gateway: StorageGateway) {}

  onModuleDestroy(): void {
    if (this.gateway instanceof S3StorageGateway) {
      this.gateway.destroy();
    }
  }
}
