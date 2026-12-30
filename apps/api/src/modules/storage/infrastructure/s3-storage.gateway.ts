import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { S3StorageConfig } from '../../../common/config/storage-config';
import type {
  PresignGetOptions,
  PutObjectInput,
  StorageGateway,
} from '../domain/storage.ports';

function formatContentDispositionFilename(filename: string): string {
  const safeAscii = filename.replace(/["\\\r\n]/g, '_');
  const encoded = encodeURIComponent(filename);
  return `attachment; filename="${safeAscii}"; filename*=UTF-8''${encoded}`;
}

export class S3StorageGateway implements StorageGateway {
  readonly bucket: string;
  readonly presignedUrlTtlSeconds: number;
  private readonly client: S3Client;

  constructor(config: S3StorageConfig) {
    this.bucket = config.bucket;
    this.presignedUrlTtlSeconds = config.presignedUrlTtlSeconds;
    this.client = new S3Client({
      endpoint: config.endpoint,
      region: config.region,
      forcePathStyle: config.forcePathStyle,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
      // Prevent AWS SDK v3 default CRC32 checksum headers from breaking S3-compatible providers like IDrive e2.
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    });
  }

  async putObject(input: PutObjectInput): Promise<void> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: input.objectKey,
        Body: input.body,
        ContentType: input.contentType,
        CacheControl: input.cacheControl ?? 'private, max-age=31536000, immutable',
      }),
    );
  }

  async getPresignedGetUrl(objectKey: string, options: PresignGetOptions = {}): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: objectKey,
      ...(options.downloadFilename
        ? { ResponseContentDisposition: formatContentDispositionFilename(options.downloadFilename) }
        : {}),
      ...(options.contentType ? { ResponseContentType: options.contentType } : {}),
    });

    return getSignedUrl(this.client, command, {
      expiresIn: options.expiresInSeconds ?? this.presignedUrlTtlSeconds,
    });
  }

  async deleteObject(objectKey: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: objectKey,
      }),
    );
  }

  async headBucket(): Promise<void> {
    await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
  }

  destroy(): void {
    this.client.destroy();
  }
}
