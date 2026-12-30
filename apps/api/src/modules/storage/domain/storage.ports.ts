import type { StorageCategory, StorageObjectStatus } from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';

export const STORAGE_CONFIG = Symbol('STORAGE_CONFIG');
export const STORAGE_GATEWAY = Symbol('STORAGE_GATEWAY');
export const STORAGE_OBJECT_REPOSITORY = Symbol('STORAGE_OBJECT_REPOSITORY');

export interface PutObjectInput {
  objectKey: string;
  body: Buffer;
  contentType: string;
  cacheControl?: string;
}

export interface PresignGetOptions {
  expiresInSeconds?: number;
  downloadFilename?: string;
  contentType?: string;
}

export interface StorageGateway {
  readonly bucket: string;
  readonly presignedUrlTtlSeconds: number;
  putObject(input: PutObjectInput): Promise<void>;
  getPresignedGetUrl(objectKey: string, options?: PresignGetOptions): Promise<string>;
  deleteObject(objectKey: string): Promise<void>;
  headBucket(): Promise<void>;
}

export interface StorageObjectEntity {
  id: string;
  branchId: string | null;
  uploadedByUserId: string | null;
  category: StorageCategory;
  bucket: string;
  objectKey: string;
  originalFilename: string;
  contentType: string;
  sizeBytes: number;
  sha256: string;
  status: StorageObjectStatus;
  createdAt: Date;
  deletedAt: Date | null;
}

export interface CreateStorageObjectRecord {
  id: string;
  branchId: string | null;
  uploadedByUserId: string | null;
  category: StorageCategory;
  bucket: string;
  objectKey: string;
  originalFilename: string;
  contentType: string;
  sizeBytes: number;
  sha256: string;
}

export interface StorageObjectRepository {
  create(actor: ActorContext, input: CreateStorageObjectRecord): Promise<StorageObjectEntity>;
  findById(actor: ActorContext, id: string): Promise<StorageObjectEntity | null>;
  findByObjectKey(actor: ActorContext, objectKey: string): Promise<StorageObjectEntity | null>;
  markDeleted(actor: ActorContext, id: string, deletedAt: Date): Promise<StorageObjectEntity | null>;
}
