import { describe, expect, it, vi } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import type { MemoryStorageConfig } from '../../../common/config/storage-config';
import {
  InvalidStorageFileError,
  StorageBranchForbiddenError,
  StorageCategoryForbiddenError,
  StorageFileTooLargeError,
  StorageObjectNotFoundError,
  StorageReferenceInvalidError,
} from '../domain/storage.policies';
import type { StorageObjectEntity, StorageObjectRepository } from '../domain/storage.ports';
import { InMemoryStorageGateway } from '../infrastructure/in-memory-storage.gateway';
import { StorageService } from './storage.service';

const PNG_BUFFER = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);
const tkiId = '11111111-1111-4111-8111-111111111111';
const kbpId = '22222222-2222-4222-8222-222222222222';
const ownerActor: ActorContext = {
  userId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  role: 'OWNER',
  branchId: null,
};
const tkiAdminActor: ActorContext = {
  userId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  role: 'BRANCH_ADMIN',
  branchId: tkiId,
};

const memConfig: MemoryStorageConfig = {
  driver: 'memory',
  bucket: 'sakura-test-memory',
  presignedUrlTtlSeconds: 900,
  keyPrefix: 'test',
};

function makeRepo(overrides: Partial<StorageObjectRepository> = {}): StorageObjectRepository {
  const rows = new Map<string, StorageObjectEntity>();
  return {
    create: vi.fn(async (_actor, input) => {
      const entity: StorageObjectEntity = {
        ...input,
        status: 'UPLOADED',
        createdAt: new Date('2026-12-29T16:00:00.000Z'),
        deletedAt: null,
      };
      rows.set(entity.id, entity);
      return entity;
    }),
    findById: vi.fn(async (_actor, id) => rows.get(id) ?? null),
    findByObjectKey: vi.fn(async (_actor, objectKey) => {
      for (const row of rows.values()) {
        if (row.objectKey === objectKey) return row;
      }
      return null;
    }),
    markDeleted: vi.fn(async (_actor, id, deletedAt) => {
      const existing = rows.get(id);
      if (!existing) return null;
      const updated: StorageObjectEntity = { ...existing, status: 'DELETED', deletedAt };
      rows.set(id, updated);
      return updated;
    }),
    ...overrides,
  };
}

describe('StorageService', () => {
  it('uploads valid PNG, persists metadata, and returns signed URL', async () => {
    const gateway = new InMemoryStorageGateway(memConfig);
    const repo = makeRepo();
    const service = new StorageService(memConfig, gateway, repo);

    const res = await service.uploadBuffer(ownerActor, {
      category: 'BRANCH_LOGO',
      branchId: tkiId,
      originalFilename: '../Branch Logo.png',
      claimedMimeType: 'image/png',
      buffer: PNG_BUFFER,
    });

    expect(res.objectKey).toMatch(new RegExp(`^test/branches/${tkiId}/logo/.+\\.png$`));
    expect(res.originalFilename).toBe('Branch Logo.png');
    expect(res.contentType).toBe('image/png');
    expect(res.signedUrl).toContain(res.objectKey);
    expect(gateway.has(res.objectKey)).toBe(true);
  });

  it('rejects unauthorized category upload for BRANCH_ADMIN', async () => {
    const service = new StorageService(memConfig, new InMemoryStorageGateway(memConfig), makeRepo());
    await expect(
      service.uploadBuffer(tkiAdminActor, {
        category: 'BRANCH_LOGO',
        branchId: tkiId,
        originalFilename: 'logo.png',
        buffer: PNG_BUFFER,
      }),
    ).rejects.toBeInstanceOf(StorageCategoryForbiddenError);
  });

  it('rejects cross-branch upload for non-global actor', async () => {
    const service = new StorageService(memConfig, new InMemoryStorageGateway(memConfig), makeRepo());
    await expect(
      service.uploadBuffer(tkiAdminActor, {
        category: 'TEACHER_SIGNATURE',
        branchId: kbpId,
        originalFilename: 'sig.png',
        buffer: PNG_BUFFER,
      }),
    ).rejects.toBeInstanceOf(StorageBranchForbiddenError);
  });

  it('rejects spoofed magic bytes and oversized payloads', async () => {
    const service = new StorageService(memConfig, new InMemoryStorageGateway(memConfig), makeRepo());
    await expect(
      service.uploadBuffer(ownerActor, {
        category: 'BRANCH_LOGO',
        branchId: tkiId,
        originalFilename: 'fake.png',
        claimedMimeType: 'image/png',
        buffer: Buffer.from('not really a png'),
      }),
    ).rejects.toBeInstanceOf(InvalidStorageFileError);

    const huge = Buffer.alloc(2 * 1024 * 1024 + 10);
    PNG_BUFFER.copy(huge);
    await expect(
      service.uploadBuffer(ownerActor, {
        category: 'BRANCH_LOGO',
        branchId: tkiId,
        originalFilename: 'huge.png',
        claimedMimeType: 'image/png',
        buffer: huge,
      }),
    ).rejects.toBeInstanceOf(StorageFileTooLargeError);
  });

  it('compensates by deleting S3 object when DB insert fails', async () => {
    const gateway = new InMemoryStorageGateway(memConfig);
    const deleteSpy = vi.spyOn(gateway, 'deleteObject');
    const repo = makeRepo({
      create: vi.fn().mockRejectedValue(new Error('DB failure')),
    });
    const service = new StorageService(memConfig, gateway, repo);

    await expect(
      service.uploadBuffer(ownerActor, {
        category: 'BRANCH_LOGO',
        branchId: tkiId,
        originalFilename: 'logo.png',
        buffer: PNG_BUFFER,
      }),
    ).rejects.toThrow('DB failure');

    expect(deleteSpy).toHaveBeenCalledTimes(1);
    expect(gateway.has(deleteSpy.mock.calls[0]![0])).toBe(false);
  });

  it('validates entity references for category and branch matching', async () => {
    const gateway = new InMemoryStorageGateway(memConfig);
    const repo = makeRepo();
    const service = new StorageService(memConfig, gateway, repo);

    const uploaded = await service.uploadBuffer(ownerActor, {
      category: 'BRANCH_LOGO',
      branchId: tkiId,
      originalFilename: 'logo.png',
      buffer: PNG_BUFFER,
    });

    await expect(
      service.assertValidReference(ownerActor, uploaded.objectKey, {
        expectedCategory: 'BRANCH_LOGO',
        expectedBranchId: tkiId,
      }),
    ).resolves.toBeUndefined();

    await expect(
      service.assertValidReference(ownerActor, uploaded.objectKey, {
        expectedCategory: 'DIRECTOR_SIGNATURE',
        expectedBranchId: tkiId,
      }),
    ).rejects.toBeInstanceOf(StorageReferenceInvalidError);

    await expect(
      service.assertValidReference(ownerActor, uploaded.objectKey, {
        expectedCategory: 'BRANCH_LOGO',
        expectedBranchId: kbpId,
      }),
    ).rejects.toBeInstanceOf(StorageReferenceInvalidError);
  });

  it('resolves managed S3 keys to presigned URLs and preserves Google OAuth avatar URLs', async () => {
    const gateway = new InMemoryStorageGateway(memConfig);
    const service = new StorageService(memConfig, gateway, makeRepo());

    const key = `test/branches/${tkiId}/logo/33333333-3333-4333-8333-333333333333.png`;
    expect(await service.resolveSignedUrlForKey(key)).toContain('https://memory-s3.local/');
    expect(await service.resolveSignedUrlForKey('https://lh3.googleusercontent.com/a/abc')).toBe(
      'https://lh3.googleusercontent.com/a/abc',
    );
    expect(await service.resolveSignedUrlForKey(null)).toBeNull();
  });

  it('deletes object from gateway and marks DB row deleted', async () => {
    const gateway = new InMemoryStorageGateway(memConfig);
    const repo = makeRepo();
    const service = new StorageService(memConfig, gateway, repo);

    const uploaded = await service.uploadBuffer(ownerActor, {
      category: 'BRANCH_LOGO',
      branchId: tkiId,
      originalFilename: 'logo.png',
      buffer: PNG_BUFFER,
    });

    await service.deleteObject(ownerActor, uploaded.id);
    expect(gateway.has(uploaded.objectKey)).toBe(false);
    await expect(service.getSignedUrl(ownerActor, uploaded.id)).rejects.toBeInstanceOf(
      StorageObjectNotFoundError,
    );
  });
});
