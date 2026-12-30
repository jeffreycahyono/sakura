import { describe, expect, it } from 'vitest';
import {
  buildStorageObjectKey,
  canRoleUploadCategory,
  detectMimeTypeFromMagicBytes,
  isValidStorageObjectKey,
  mimeToExtension,
  sanitizeFilename,
  validateUploadFile,
} from './storage.js';

const PNG_BYTES = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);
const JPEG_BYTES = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const WEBP_BYTES = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);
const PDF_BYTES = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
const TEXT_BYTES = new TextEncoder().encode('not an image file');

describe('storage pure domain helpers', () => {
  describe('detectMimeTypeFromMagicBytes', () => {
    it('detects PNG, JPEG, WebP, and PDF magic bytes', () => {
      expect(detectMimeTypeFromMagicBytes(PNG_BYTES)).toBe('image/png');
      expect(detectMimeTypeFromMagicBytes(JPEG_BYTES)).toBe('image/jpeg');
      expect(detectMimeTypeFromMagicBytes(WEBP_BYTES)).toBe('image/webp');
      expect(detectMimeTypeFromMagicBytes(PDF_BYTES)).toBe('application/pdf');
    });

    it('returns null for unknown or truncated byte arrays', () => {
      expect(detectMimeTypeFromMagicBytes(TEXT_BYTES)).toBeNull();
      expect(detectMimeTypeFromMagicBytes(new Uint8Array([0x89, 0x50]))).toBeNull();
      expect(detectMimeTypeFromMagicBytes(new Uint8Array([]))).toBeNull();
    });
  });

  describe('mimeToExtension', () => {
    it('maps supported MIME types to canonical extensions', () => {
      expect(mimeToExtension('image/png')).toBe('png');
      expect(mimeToExtension('image/jpeg')).toBe('jpg');
      expect(mimeToExtension('image/webp')).toBe('webp');
      expect(mimeToExtension('application/pdf')).toBe('pdf');
      expect(mimeToExtension('application/octet-stream')).toBe('bin');
    });
  });

  describe('sanitizeFilename', () => {
    it('strips paths, control chars, and extra whitespace', () => {
      expect(sanitizeFilename('../../secret/My Logo (Final).png')).toBe('My Logo (Final).png');
      expect(sanitizeFilename('C:\\fakepath\\sig\u0000name.png')).toBe('signame.png');
      expect(sanitizeFilename('   ')).toBe('file');
    });
  });

  describe('isValidStorageObjectKey', () => {
    it('accepts canonical S3 object keys', () => {
      expect(
        isValidStorageObjectKey(
          'dev/branches/11111111-1111-4111-8111-111111111111/logo/22222222-2222-4222-8222-222222222222.png',
        ),
      ).toBe(true);
      expect(
        isValidStorageObjectKey(
          'prod/users/33333333-3333-4333-8333-333333333333/signature/44444444-4444-4444-8444-444444444444.webp',
        ),
      ).toBe(true);
    });

    it('rejects URLs, traversal, leading slashes, and missing extensions', () => {
      expect(isValidStorageObjectKey('https://example.com/logo.png')).toBe(false);
      expect(isValidStorageObjectKey('http://example.com/logo.png')).toBe(false);
      expect(isValidStorageObjectKey('javascript:alert(1)')).toBe(false);
      expect(isValidStorageObjectKey('/dev/branches/1/logo/a.png')).toBe(false);
      expect(isValidStorageObjectKey('dev/branches/../logo/a.png')).toBe(false);
      expect(isValidStorageObjectKey('just-a-file.png')).toBe(false);
      expect(isValidStorageObjectKey('dev/branches/1/logo/noext')).toBe(false);
    });
  });

  describe('buildStorageObjectKey', () => {
    const branchId = '11111111-1111-4111-8111-111111111111';
    const userId = '33333333-3333-4333-8333-333333333333';
    const objectId = '22222222-2222-4222-8222-222222222222';

    it('builds deterministic branch-scoped and user-scoped keys', () => {
      expect(
        buildStorageObjectKey({
          keyPrefix: 'dev',
          category: 'BRANCH_LOGO',
          branchId,
          objectId,
          extension: 'png',
        }),
      ).toBe(`dev/branches/${branchId}/logo/${objectId}.png`);

      expect(
        buildStorageObjectKey({
          keyPrefix: 'prod',
          category: 'DIRECTOR_SIGNATURE',
          branchId: null,
          objectId,
          extension: 'webp',
        }),
      ).toBe(`prod/branches/global/director-signature/${objectId}.webp`);

      expect(
        buildStorageObjectKey({
          keyPrefix: 'dev',
          category: 'TEACHER_SIGNATURE',
          ownerUserId: userId,
          objectId,
          extension: 'png',
        }),
      ).toBe(`dev/users/${userId}/signature/${objectId}.png`);

      expect(
        buildStorageObjectKey({
          keyPrefix: '',
          category: 'PAYMENT_PROOF',
          branchId,
          objectId,
          extension: 'pdf',
        }),
      ).toBe(`branches/${branchId}/payment-proofs/${objectId}.pdf`);
    });
  });

  describe('canRoleUploadCategory', () => {
    it('enforces RBAC per storage category', () => {
      expect(canRoleUploadCategory('SUPER_ADMIN', 'BRANCH_LOGO')).toBe(true);
      expect(canRoleUploadCategory('OWNER', 'DIRECTOR_SIGNATURE')).toBe(true);
      expect(canRoleUploadCategory('BRANCH_ADMIN', 'BRANCH_LOGO')).toBe(false);
      expect(canRoleUploadCategory('BRANCH_ADMIN', 'TEACHER_SIGNATURE')).toBe(true);
      expect(canRoleUploadCategory('TEACHER', 'TEACHER_SIGNATURE')).toBe(true);
      expect(canRoleUploadCategory('TEACHER', 'PAYMENT_PROOF')).toBe(false);
      expect(canRoleUploadCategory('PARENT', 'PAYMENT_PROOF')).toBe(true);
      expect(canRoleUploadCategory('PARENT', 'USER_AVATAR')).toBe(true);
      expect(canRoleUploadCategory('PARENT', 'MONTHLY_REPORT_PDF')).toBe(false);
    });
  });

  describe('validateUploadFile', () => {
    it('accepts valid PNG for BRANCH_LOGO', () => {
      const result = validateUploadFile({
        category: 'BRANCH_LOGO',
        sizeBytes: PNG_BYTES.length,
        bytes: PNG_BYTES,
        claimedMimeType: 'image/png',
      });
      expect(result).toEqual({ ok: true, detectedMimeType: 'image/png', extension: 'png' });
    });

    it('rejects empty files', () => {
      const result = validateUploadFile({
        category: 'BRANCH_LOGO',
        sizeBytes: 0,
        bytes: new Uint8Array([]),
      });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.code).toBe('FILE_EMPTY');
    });

    it('rejects oversized files exceeding category limit', () => {
      const result = validateUploadFile({
        category: 'BRANCH_LOGO',
        sizeBytes: 2 * 1024 * 1024 + 1,
        bytes: PNG_BYTES,
      });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.code).toBe('FILE_TOO_LARGE');
    });

    it('rejects spoofed text bytes claimed as image/png', () => {
      const result = validateUploadFile({
        category: 'BRANCH_LOGO',
        sizeBytes: TEXT_BYTES.length,
        bytes: TEXT_BYTES,
        claimedMimeType: 'image/png',
      });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.code).toBe('UNSUPPORTED_FILE_TYPE');
    });

    it('rejects JPEG for DIRECTOR_SIGNATURE (only PNG/WebP transparent)', () => {
      const result = validateUploadFile({
        category: 'DIRECTOR_SIGNATURE',
        sizeBytes: JPEG_BYTES.length,
        bytes: JPEG_BYTES,
        claimedMimeType: 'image/jpeg',
      });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.code).toBe('UNSUPPORTED_FILE_TYPE');
    });

    it('rejects PDF when claimed MIME disagrees with magic bytes', () => {
      const result = validateUploadFile({
        category: 'PAYMENT_PROOF',
        sizeBytes: PDF_BYTES.length,
        bytes: PDF_BYTES,
        claimedMimeType: 'image/png',
      });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.code).toBe('MIME_MISMATCH');
    });
  });
});
