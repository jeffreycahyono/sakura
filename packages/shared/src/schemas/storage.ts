import { z } from 'zod';
import { STORAGE_CATEGORIES, STORAGE_OBJECT_STATUSES } from '../enums.js';
import { isValidStorageObjectKey } from '../domain/storage.js';

export const optionalStorageObjectKey = z.preprocess(
  (val) => {
    if (val === undefined || val === null) return val;
    if (typeof val !== 'string') return val;
    const trimmed = val.trim();
    return trimmed.length === 0 ? null : trimmed;
  },
  z
    .string()
    .max(512, 'Referensi berkas penyimpanan terlalu panjang.')
    .refine((value) => isValidStorageObjectKey(value), {
      message:
        'Referensi berkas harus berupa object key S3 yang valid (unggah berkas melalui sistem penyimpanan SAKURA).',
    })
    .nullable()
    .optional(),
);

export const storageObjectSchema = z.object({
  id: z.string().uuid(),
  branchId: z.string().uuid().nullable(),
  uploadedByUserId: z.string().uuid().nullable(),
  category: z.enum(STORAGE_CATEGORIES),
  bucket: z.string(),
  objectKey: z.string(),
  originalFilename: z.string(),
  contentType: z.string(),
  sizeBytes: z.number().int().positive(),
  sha256: z.string().length(64),
  status: z.enum(STORAGE_OBJECT_STATUSES),
  createdAt: z.string(),
  deletedAt: z.string().nullable(),
});
export type StorageObjectDto = z.infer<typeof storageObjectSchema>;

export const uploadStorageResponseSchema = storageObjectSchema.extend({
  signedUrl: z.string().url(),
  expiresInSeconds: z.number().int().positive(),
});
export type UploadStorageResponse = z.infer<typeof uploadStorageResponseSchema>;

export const presignedUrlResponseSchema = z.object({
  objectId: z.string().uuid(),
  objectKey: z.string(),
  url: z.string().url(),
  expiresInSeconds: z.number().int().positive(),
  contentType: z.string(),
  originalFilename: z.string(),
});
export type PresignedUrlResponse = z.infer<typeof presignedUrlResponseSchema>;

export const presignedUrlQuerySchema = z.object({
  download: z
    .preprocess((val) => {
      if (val === undefined || val === '') return undefined;
      if (typeof val === 'boolean') return val;
      if (val === 'true' || val === '1') return true;
      if (val === 'false' || val === '0') return false;
      return val;
    }, z.boolean().optional())
    .default(false),
});
export type PresignedUrlQuery = z.infer<typeof presignedUrlQuerySchema>;
