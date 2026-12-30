import {
  presignedUrlResponseSchema,
  uploadStorageResponseSchema,
  type PresignedUrlResponse,
  type StorageCategory,
  type UploadStorageResponse,
} from '@sakura/shared';
import type { ZodSchema } from 'zod';
import type { RequestOptions } from './http.js';

type RequestFn = <T>(path: string, options: RequestOptions, schema?: ZodSchema<T>) => Promise<T>;

export interface UploadStorageInput {
  file: File | Blob;
  filename?: string;
  category: StorageCategory;
  branchId?: string | null;
}

export function createStorageApiModule(request: RequestFn) {
  return {
    storage: {
      upload: (input: UploadStorageInput): Promise<UploadStorageResponse> => {
        const formData = new FormData();
        formData.append('category', input.category);
        if (input.branchId) {
          formData.append('branchId', input.branchId);
        }
        if (input.filename) {
          formData.append('file', input.file, input.filename);
        } else {
          formData.append('file', input.file);
        }

        return request(
          '/api/v1/storage/upload',
          { method: 'POST', body: formData },
          uploadStorageResponseSchema,
        );
      },
      getSignedUrl: (
        id: string,
        options?: { download?: boolean },
      ): Promise<PresignedUrlResponse> =>
        request(
          `/api/v1/storage/objects/${encodeURIComponent(id)}/url`,
          {
            method: 'GET',
            query: options?.download !== undefined ? { download: options.download } : undefined,
          },
          presignedUrlResponseSchema,
        ),
      delete: (id: string): Promise<void> =>
        request<void>(`/api/v1/storage/objects/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    },
  };
}
