import crypto from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import {
  buildStorageObjectKey,
  canRoleUploadCategory,
  isGlobalRole,
  isValidStorageObjectKey,
  sanitizeFilename,
  validateUploadFile,
  type PresignedUrlResponse,
  type StorageCategory,
  type StorageObjectDto,
  type UploadStorageResponse,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import type { StorageConfig } from '../../../common/config/storage-config';
import {
  InvalidStorageFileError,
  StorageBranchForbiddenError,
  StorageCategoryForbiddenError,
  StorageFileTooLargeError,
  StorageObjectNotFoundError,
  StorageReferenceInvalidError,
} from '../domain/storage.policies';
import {
  STORAGE_CONFIG,
  STORAGE_GATEWAY,
  STORAGE_OBJECT_REPOSITORY,
  type StorageGateway,
  type StorageObjectEntity,
  type StorageObjectRepository,
} from '../domain/storage.ports';

export interface UploadBufferInput {
  category: StorageCategory;
  branchId?: string | null;
  originalFilename: string;
  claimedMimeType?: string | null;
  buffer: Buffer;
}

export function mapStorageObjectToDto(entity: StorageObjectEntity): StorageObjectDto {
  return {
    id: entity.id,
    branchId: entity.branchId,
    uploadedByUserId: entity.uploadedByUserId,
    category: entity.category,
    bucket: entity.bucket,
    objectKey: entity.objectKey,
    originalFilename: entity.originalFilename,
    contentType: entity.contentType,
    sizeBytes: Number(entity.sizeBytes),
    sha256: entity.sha256,
    status: entity.status,
    createdAt: entity.createdAt.toISOString(),
    deletedAt: entity.deletedAt ? entity.deletedAt.toISOString() : null,
  };
}

@Injectable()
export class StorageService {
  constructor(
    @Inject(STORAGE_CONFIG) private readonly config: StorageConfig,
    @Inject(STORAGE_GATEWAY) private readonly gateway: StorageGateway,
    @Inject(STORAGE_OBJECT_REPOSITORY) private readonly repo: StorageObjectRepository,
  ) {}

  async uploadBuffer(actor: ActorContext, input: UploadBufferInput): Promise<UploadStorageResponse> {
    if (!canRoleUploadCategory(actor.role, input.category)) {
      throw new StorageCategoryForbiddenError(input.category, actor.role);
    }

    const globalActor = isGlobalRole(actor.role);
    let resolvedBranchId: string | null = input.branchId ?? null;
    if (!globalActor) {
      if (resolvedBranchId && resolvedBranchId !== actor.branchId) {
        throw new StorageBranchForbiddenError();
      }
      resolvedBranchId = actor.branchId;
    }

    const validation = validateUploadFile({
      category: input.category,
      sizeBytes: input.buffer.byteLength,
      bytes: input.buffer,
      claimedMimeType: input.claimedMimeType,
    });

    if (!validation.ok) {
      if (validation.code === 'FILE_TOO_LARGE') {
        throw new StorageFileTooLargeError(validation.message);
      }
      throw new InvalidStorageFileError(validation.message, validation.code);
    }

    const objectId = crypto.randomUUID();
    const safeFilename = sanitizeFilename(input.originalFilename);
    const sha256 = crypto.createHash('sha256').update(input.buffer).digest('hex');
    const objectKey = buildStorageObjectKey({
      keyPrefix: this.config.keyPrefix,
      category: input.category,
      branchId: resolvedBranchId,
      ownerUserId: actor.userId,
      objectId,
      extension: validation.extension,
    });

    await this.gateway.putObject({
      objectKey,
      body: input.buffer,
      contentType: validation.detectedMimeType,
    });

    let entity: StorageObjectEntity;
    try {
      entity = await this.repo.create(actor, {
        id: objectId,
        branchId: resolvedBranchId,
        uploadedByUserId: actor.userId,
        category: input.category,
        bucket: this.gateway.bucket,
        objectKey,
        originalFilename: safeFilename,
        contentType: validation.detectedMimeType,
        sizeBytes: input.buffer.byteLength,
        sha256,
      });
    } catch (err) {
      await this.gateway.deleteObject(objectKey).catch(() => undefined);
      throw err;
    }

    const signedUrl = await this.gateway.getPresignedGetUrl(objectKey, {
      contentType: entity.contentType,
    });

    return {
      ...mapStorageObjectToDto(entity),
      signedUrl,
      expiresInSeconds: this.gateway.presignedUrlTtlSeconds,
    };
  }

  async getSignedUrl(
    actor: ActorContext,
    id: string,
    options: { download?: boolean } = {},
  ): Promise<PresignedUrlResponse> {
    const entity = await this.repo.findById(actor, id);
    if (!entity || entity.status !== 'UPLOADED') {
      throw new StorageObjectNotFoundError();
    }

    const url = await this.gateway.getPresignedGetUrl(entity.objectKey, {
      contentType: entity.contentType,
      ...(options.download ? { downloadFilename: entity.originalFilename } : {}),
    });

    return {
      objectId: entity.id,
      objectKey: entity.objectKey,
      url,
      expiresInSeconds: this.gateway.presignedUrlTtlSeconds,
      contentType: entity.contentType,
      originalFilename: entity.originalFilename,
    };
  }

  async resolveSignedUrlForKey(objectKey: string | null | undefined): Promise<string | null> {
    if (!objectKey) return null;
    if (isValidStorageObjectKey(objectKey)) {
      return this.gateway.getPresignedGetUrl(objectKey);
    }
    // Preserve external URLs such as Google OAuth profile avatars on users.image.
    if (/^https?:\/\//i.test(objectKey)) {
      return objectKey;
    }
    return null;
  }

  async assertValidReference(
    actor: ActorContext,
    objectKey: string | null | undefined,
    options: { expectedCategory: StorageCategory; expectedBranchId?: string | null },
  ): Promise<void> {
    if (objectKey === undefined || objectKey === null) return;

    if (!isValidStorageObjectKey(objectKey)) {
      throw new StorageReferenceInvalidError(
        'Referensi berkas harus berupa object key S3 yang valid.',
      );
    }

    const entity = await this.repo.findByObjectKey(actor, objectKey);
    if (!entity || entity.status !== 'UPLOADED') {
      throw new StorageReferenceInvalidError(
        'Berkas yang direferensikan tidak ditemukan atau sudah dihapus.',
      );
    }

    if (entity.category !== options.expectedCategory) {
      throw new StorageReferenceInvalidError(
        `Kategori berkas tidak sesuai (diharapkan ${options.expectedCategory}, ditemukan ${entity.category}).`,
      );
    }

    if (
      options.expectedBranchId &&
      entity.branchId &&
      entity.branchId !== options.expectedBranchId
    ) {
      throw new StorageReferenceInvalidError('Berkas tidak berasal dari cabang yang sama.');
    }
  }

  async deleteObject(actor: ActorContext, id: string): Promise<void> {
    const entity = await this.repo.findById(actor, id);
    if (!entity || entity.status !== 'UPLOADED') {
      throw new StorageObjectNotFoundError();
    }

    await this.gateway.deleteObject(entity.objectKey);
    await this.repo.markDeleted(actor, entity.id, new Date());
  }
}
