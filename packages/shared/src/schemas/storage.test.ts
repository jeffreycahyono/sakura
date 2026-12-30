import { describe, expect, it } from 'vitest';
import {
  optionalStorageObjectKey,
  presignedUrlResponseSchema,
  uploadStorageResponseSchema,
} from './storage.js';

describe('storage Zod schemas', () => {
  const sampleKey =
    'dev/branches/11111111-1111-4111-8111-111111111111/logo/22222222-2222-4222-8222-222222222222.png';

  it('normalizes empty optionalStorageObjectKey to null and accepts canonical keys', () => {
    expect(optionalStorageObjectKey.parse('')).toBeNull();
    expect(optionalStorageObjectKey.parse('   ')).toBeNull();
    expect(optionalStorageObjectKey.parse(null)).toBeNull();
    expect(optionalStorageObjectKey.parse(undefined)).toBeUndefined();
    expect(optionalStorageObjectKey.parse(`  ${sampleKey}  `)).toBe(sampleKey);
  });

  it('rejects external URLs and path traversal in optionalStorageObjectKey', () => {
    expect(optionalStorageObjectKey.safeParse('https://example.com/logo.png').success).toBe(false);
    expect(optionalStorageObjectKey.safeParse('http://example.com/logo.png').success).toBe(false);
    expect(optionalStorageObjectKey.safeParse('dev/../secret.png').success).toBe(false);
  });

  it('parses uploadStorageResponseSchema and presignedUrlResponseSchema', () => {
    const uploaded = uploadStorageResponseSchema.parse({
      id: '33333333-3333-4333-8333-333333333333',
      branchId: '11111111-1111-4111-8111-111111111111',
      uploadedByUserId: null,
      category: 'BRANCH_LOGO',
      bucket: 'sakura-storage',
      objectKey: sampleKey,
      originalFilename: 'logo.png',
      contentType: 'image/png',
      sizeBytes: 1234,
      sha256: 'a'.repeat(64),
      status: 'UPLOADED',
      createdAt: '2026-12-29T16:00:00.000Z',
      deletedAt: null,
      signedUrl: 'https://s3.ap-southeast-1.idrivee2.com/sakura-storage/dev/logo.png?sig=abc',
      expiresInSeconds: 900,
    });
    expect(uploaded.objectKey).toBe(sampleKey);

    const presigned = presignedUrlResponseSchema.parse({
      objectId: uploaded.id,
      objectKey: sampleKey,
      url: uploaded.signedUrl,
      expiresInSeconds: 900,
      contentType: 'image/png',
      originalFilename: 'logo.png',
    });
    expect(presigned.expiresInSeconds).toBe(900);
  });
});
