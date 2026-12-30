import type { StorageCategory, UserRole } from '../enums.js';

const MB = 1024 * 1024;

export interface StorageCategoryPolicy {
  scope: 'branch' | 'user';
  folder: string;
  allowedMimeTypes: readonly string[];
  maxSizeBytes: number;
  allowedUploadRoles: readonly UserRole[];
}

export const STORAGE_CATEGORY_POLICIES: Record<StorageCategory, StorageCategoryPolicy> = {
  BRANCH_LOGO: {
    scope: 'branch',
    folder: 'logo',
    allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    maxSizeBytes: 2 * MB,
    allowedUploadRoles: ['SUPER_ADMIN', 'OWNER'],
  },
  DIRECTOR_SIGNATURE: {
    scope: 'branch',
    folder: 'director-signature',
    allowedMimeTypes: ['image/png', 'image/webp'],
    maxSizeBytes: 2 * MB,
    allowedUploadRoles: ['SUPER_ADMIN', 'OWNER'],
  },
  TEACHER_SIGNATURE: {
    scope: 'user',
    folder: 'signature',
    allowedMimeTypes: ['image/png', 'image/webp'],
    maxSizeBytes: 2 * MB,
    allowedUploadRoles: ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER'],
  },
  USER_AVATAR: {
    scope: 'user',
    folder: 'avatar',
    allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    maxSizeBytes: 2 * MB,
    allowedUploadRoles: ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT'],
  },
  UPT_WORKSHEET: {
    scope: 'branch',
    folder: 'upt-worksheets',
    allowedMimeTypes: ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'],
    maxSizeBytes: 10 * MB,
    allowedUploadRoles: ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER'],
  },
  MONTHLY_REPORT_PDF: {
    scope: 'branch',
    folder: 'reports',
    allowedMimeTypes: ['application/pdf'],
    maxSizeBytes: 15 * MB,
    allowedUploadRoles: ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER'],
  },
  PAYMENT_PROOF: {
    scope: 'branch',
    folder: 'payment-proofs',
    allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'],
    maxSizeBytes: 5 * MB,
    allowedUploadRoles: ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'PARENT'],
  },
  REWARD_PRIZE_IMAGE: {
    scope: 'branch',
    folder: 'rewards',
    allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    maxSizeBytes: 5 * MB,
    allowedUploadRoles: ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN'],
  },
};

export const MAX_STORAGE_UPLOAD_BYTES = 15 * MB;

const MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
};

const VALID_OBJECT_KEY_REGEX = /^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+)+\.[A-Za-z0-9]{2,10}$/;

function startsWithBytes(bytes: Uint8Array, signature: readonly number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false;
  for (let i = 0; i < signature.length; i += 1) {
    if (bytes[offset + i] !== signature[i]) return false;
  }
  return true;
}

export function detectMimeTypeFromMagicBytes(bytes: Uint8Array): string | null {
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return 'image/png';
  }
  // JPEG: FF D8 FF
  if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) {
    return 'image/jpeg';
  }
  // WebP: RIFF....WEBP
  if (
    startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46], 0) &&
    startsWithBytes(bytes, [0x57, 0x45, 0x42, 0x50], 8)
  ) {
    return 'image/webp';
  }
  // PDF: %PDF-
  if (startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return 'application/pdf';
  }
  return null;
}

export function mimeToExtension(mimeType: string): string {
  return MIME_TO_EXT[mimeType.toLowerCase()] ?? 'bin';
}

export function sanitizeFilename(filename: string): string {
  const withoutPath = filename.replace(/\\/g, '/').split('/').pop() ?? '';
  const cleaned = withoutPath
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180);
  return cleaned.length > 0 ? cleaned : 'file';
}

export function isValidStorageObjectKey(value: string): boolean {
  if (!value || value.length > 512) return false;
  if (value.startsWith('/') || value.includes('..') || value.includes('://')) return false;
  return VALID_OBJECT_KEY_REGEX.test(value);
}

export interface BuildStorageObjectKeyInput {
  keyPrefix?: string | null;
  category: StorageCategory;
  branchId?: string | null;
  ownerUserId?: string | null;
  objectId: string;
  extension: string;
}

export function buildStorageObjectKey(input: BuildStorageObjectKeyInput): string {
  const policy = STORAGE_CATEGORY_POLICIES[input.category];
  const prefix = (input.keyPrefix ?? '').trim().replace(/^\/+|\/+$/g, '');
  const cleanExt = input.extension.replace(/^\.+/, '').toLowerCase();

  const scopedSegments =
    policy.scope === 'branch'
      ? ['branches', input.branchId || 'global', policy.folder, `${input.objectId}.${cleanExt}`]
      : ['users', input.ownerUserId || 'unassigned', policy.folder, `${input.objectId}.${cleanExt}`];

  return prefix ? [prefix, ...scopedSegments].join('/') : scopedSegments.join('/');
}

export function canRoleUploadCategory(role: UserRole, category: StorageCategory): boolean {
  return STORAGE_CATEGORY_POLICIES[category].allowedUploadRoles.includes(role);
}

export type ValidateUploadFileResult =
  | { ok: true; detectedMimeType: string; extension: string }
  | {
      ok: false;
      code: 'FILE_EMPTY' | 'FILE_TOO_LARGE' | 'UNSUPPORTED_FILE_TYPE' | 'MIME_MISMATCH';
      message: string;
    };

function normalizeClaimedMime(mime: string | null | undefined): string | null {
  if (!mime) return null;
  const base = mime.split(';')[0]?.trim().toLowerCase() ?? '';
  if (!base || base === 'application/octet-stream') return null;
  if (base === 'image/jpg') return 'image/jpeg';
  return base;
}

export function validateUploadFile(input: {
  category: StorageCategory;
  sizeBytes: number;
  bytes: Uint8Array;
  claimedMimeType?: string | null;
}): ValidateUploadFileResult {
  const policy = STORAGE_CATEGORY_POLICIES[input.category];

  if (input.sizeBytes <= 0 || input.bytes.length === 0) {
    return {
      ok: false,
      code: 'FILE_EMPTY',
      message: 'Berkas yang diunggah kosong.',
    };
  }

  if (input.sizeBytes > policy.maxSizeBytes) {
    const maxMb = (policy.maxSizeBytes / MB).toFixed(0);
    return {
      ok: false,
      code: 'FILE_TOO_LARGE',
      message: `Ukuran berkas melebihi batas maksimal ${maxMb} MB.`,
    };
  }

  const detectedMimeType = detectMimeTypeFromMagicBytes(input.bytes);
  if (!detectedMimeType || !policy.allowedMimeTypes.includes(detectedMimeType)) {
    return {
      ok: false,
      code: 'UNSUPPORTED_FILE_TYPE',
      message: `Format berkas tidak didukung. Format yang diizinkan: ${policy.allowedMimeTypes.join(', ')}.`,
    };
  }

  const claimed = normalizeClaimedMime(input.claimedMimeType);
  if (claimed && claimed !== detectedMimeType) {
    return {
      ok: false,
      code: 'MIME_MISMATCH',
      message: `Tipe MIME berkas (${claimed}) tidak sesuai dengan isi berkas (${detectedMimeType}).`,
    };
  }

  return {
    ok: true,
    detectedMimeType,
    extension: mimeToExtension(detectedMimeType),
  };
}
