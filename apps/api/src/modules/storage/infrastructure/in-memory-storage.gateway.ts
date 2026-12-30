import type { MemoryStorageConfig } from '../../../common/config/storage-config';
import type {
  PresignGetOptions,
  PutObjectInput,
  StorageGateway,
} from '../domain/storage.ports';

interface StoredEntry {
  body: Buffer;
  contentType: string;
}

/**
 * Deterministic in-memory StorageGateway for unit & integration tests (zero external network calls).
 */
export class InMemoryStorageGateway implements StorageGateway {
  readonly bucket: string;
  readonly presignedUrlTtlSeconds: number;
  private readonly store = new Map<string, StoredEntry>();

  constructor(config: MemoryStorageConfig) {
    this.bucket = config.bucket;
    this.presignedUrlTtlSeconds = config.presignedUrlTtlSeconds;
  }

  async putObject(input: PutObjectInput): Promise<void> {
    this.store.set(input.objectKey, {
      body: Buffer.from(input.body),
      contentType: input.contentType,
    });
  }

  async getPresignedGetUrl(objectKey: string, options: PresignGetOptions = {}): Promise<string> {
    const ttl = options.expiresInSeconds ?? this.presignedUrlTtlSeconds;
    const params = new URLSearchParams({ expires: String(ttl) });
    if (options.downloadFilename) {
      params.set('download', options.downloadFilename);
    }
    return `https://memory-s3.local/${encodeURIComponent(this.bucket)}/${objectKey}?${params.toString()}`;
  }

  async deleteObject(objectKey: string): Promise<void> {
    this.store.delete(objectKey);
  }

  async headBucket(): Promise<void> {
    // Always healthy in memory mode
  }

  has(objectKey: string): boolean {
    return this.store.has(objectKey);
  }

  get(objectKey: string): StoredEntry | undefined {
    return this.store.get(objectKey);
  }

  clear(): void {
    this.store.clear();
  }
}
