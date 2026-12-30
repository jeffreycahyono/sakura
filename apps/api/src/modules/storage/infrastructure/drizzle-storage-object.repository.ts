import { Inject, Injectable } from '@nestjs/common';
import { storageObjects, withRlsContext, type DbClient } from '@sakura/db';
import { eq } from 'drizzle-orm';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import type {
  CreateStorageObjectRecord,
  StorageObjectEntity,
  StorageObjectRepository,
} from '../domain/storage.ports';

@Injectable()
export class DrizzleStorageObjectRepository implements StorageObjectRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async create(
    actor: ActorContext,
    input: CreateStorageObjectRecord,
  ): Promise<StorageObjectEntity> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .insert(storageObjects)
        .values({
          id: input.id,
          branchId: input.branchId,
          uploadedByUserId: input.uploadedByUserId,
          category: input.category,
          bucket: input.bucket,
          objectKey: input.objectKey,
          originalFilename: input.originalFilename,
          contentType: input.contentType,
          sizeBytes: input.sizeBytes,
          sha256: input.sha256,
          status: 'UPLOADED',
        })
        .returning();

      if (!row) {
        throw new Error('Failed to insert storage object metadata row.');
      }
      return row;
    });
  }

  async findById(actor: ActorContext, id: string): Promise<StorageObjectEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select()
        .from(storageObjects)
        .where(eq(storageObjects.id, id))
        .limit(1);
      return row ?? null;
    });
  }

  async findByObjectKey(
    actor: ActorContext,
    objectKey: string,
  ): Promise<StorageObjectEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select()
        .from(storageObjects)
        .where(eq(storageObjects.objectKey, objectKey))
        .limit(1);
      return row ?? null;
    });
  }

  async markDeleted(
    actor: ActorContext,
    id: string,
    deletedAt: Date,
  ): Promise<StorageObjectEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .update(storageObjects)
        .set({ status: 'DELETED', deletedAt })
        .where(eq(storageObjects.id, id))
        .returning();
      return row ?? null;
    });
  }
}
