import '../bootstrap-env';
import crypto from 'node:crypto';
import { parseStorageConfig } from '../common/config/storage-config';
import { S3StorageGateway } from '../modules/storage/infrastructure/s3-storage.gateway';

// Valid minimal 1x1 transparent PNG
const SAMPLE_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

async function main() {
  const config = parseStorageConfig({ ...process.env, STORAGE_DRIVER: 's3' });
  if (config.driver !== 's3') {
    throw new Error('Expected S3 storage driver configuration.');
  }

  const gateway = new S3StorageGateway(config);
  const key = `${config.keyPrefix ? `${config.keyPrefix}/` : ''}_smoke-test/${crypto.randomUUID()}.png`;

  try {
    console.log(`[s3-smoke-test] Endpoint: ${config.endpoint} | Region: ${config.region} | Bucket: ${config.bucket}`);

    await gateway.headBucket();
    console.log('[s3-smoke-test] 1/4 HeadBucket OK');

    await gateway.putObject({
      objectKey: key,
      body: SAMPLE_PNG,
      contentType: 'image/png',
      cacheControl: 'no-store',
    });
    console.log(`[s3-smoke-test] 2/4 PutObject OK (${key})`);

    const signedUrl = await gateway.getPresignedGetUrl(key, { expiresInSeconds: 120 });
    const response = await fetch(signedUrl);
    if (!response.ok) {
      throw new Error(`Presigned GET failed with HTTP ${response.status}`);
    }
    const downloaded = Buffer.from(await response.arrayBuffer());
    if (!downloaded.equals(SAMPLE_PNG)) {
      throw new Error('Downloaded bytes do not match uploaded bytes.');
    }
    console.log(`[s3-smoke-test] 3/4 Presigned GET fetch + byte match OK (${downloaded.byteLength} bytes)`);

    await gateway.deleteObject(key);
    console.log('[s3-smoke-test] 4/4 DeleteObject OK');
    console.log('[s3-smoke-test] PASS: Dedicated IDrive e2 S3 storage is fully operational.');
  } finally {
    await gateway.deleteObject(key).catch(() => undefined);
    gateway.destroy();
  }
}

main().catch((err) => {
  console.error('[s3-smoke-test] FAIL:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
