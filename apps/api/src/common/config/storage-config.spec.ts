import { describe, expect, it } from 'vitest';
import { parseStorageConfig } from './storage-config';

describe('parseStorageConfig', () => {
  it('defaults to memory driver when NODE_ENV=test and STORAGE_DRIVER is unset', () => {
    const config = parseStorageConfig({ NODE_ENV: 'test' });
    expect(config.driver).toBe('memory');
    expect(config.bucket).toBe('sakura-test-memory');
    expect(config.presignedUrlTtlSeconds).toBe(900);
    expect(config.keyPrefix).toBe('test');
  });

  it('normalizes bare S3_ENDPOINT hostnames to https:// without trailing slash', () => {
    const config = parseStorageConfig({
      NODE_ENV: 'development',
      S3_ENDPOINT: 's3.ap-southeast-1.idrivee2.com/',
      S3_REGION: 'ap-southeast-1',
      S3_BUCKET: 'sakura-storage',
      S3_ACCESS_KEY_ID: 'test-access-key',
      S3_SECRET_ACCESS_KEY: 'test-secret-key',
      S3_FORCE_PATH_STYLE: 'true',
      S3_PRESIGNED_URL_TTL_SECONDS: '1200',
      S3_KEY_PREFIX: ' dev/ ',
    });

    expect(config.driver).toBe('s3');
    if (config.driver !== 's3') throw new Error('Expected s3 driver');
    expect(config.endpoint).toBe('https://s3.ap-southeast-1.idrivee2.com');
    expect(config.region).toBe('ap-southeast-1');
    expect(config.bucket).toBe('sakura-storage');
    expect(config.forcePathStyle).toBe(true);
    expect(config.presignedUrlTtlSeconds).toBe(1200);
    expect(config.keyPrefix).toBe('dev');
  });

  it('preserves explicit http:// endpoint for local S3 emulators', () => {
    const config = parseStorageConfig({
      STORAGE_DRIVER: 's3',
      S3_ENDPOINT: 'http://localhost:9000/',
      S3_REGION: 'us-east-1',
      S3_BUCKET: 'local-bucket',
      S3_ACCESS_KEY_ID: 'minioadmin',
      S3_SECRET_ACCESS_KEY: 'minioadmin',
      S3_FORCE_PATH_STYLE: 'false',
    });

    if (config.driver !== 's3') throw new Error('Expected s3 driver');
    expect(config.endpoint).toBe('http://localhost:9000');
    expect(config.forcePathStyle).toBe(false);
  });

  it('throws when required S3 variables are missing for s3 driver', () => {
    expect(() =>
      parseStorageConfig({
        NODE_ENV: 'production',
        S3_ENDPOINT: 'https://s3.ap-southeast-1.idrivee2.com',
      }),
    ).toThrow(/S3_/);
  });

  it('clamps/rejects out-of-range TTL and invalid key prefix', () => {
    expect(() =>
      parseStorageConfig({
        STORAGE_DRIVER: 'memory',
        S3_PRESIGNED_URL_TTL_SECONDS: '10',
      }),
    ).toThrow(/TTL|S3_PRESIGNED_URL_TTL_SECONDS/);

    expect(() =>
      parseStorageConfig({
        STORAGE_DRIVER: 'memory',
        S3_PRESIGNED_URL_TTL_SECONDS: '7200',
      }),
    ).toThrow(/TTL|S3_PRESIGNED_URL_TTL_SECONDS/);

    expect(() =>
      parseStorageConfig({
        STORAGE_DRIVER: 'memory',
        S3_KEY_PREFIX: '../escape',
      }),
    ).toThrow(/S3_KEY_PREFIX/);
  });
});
