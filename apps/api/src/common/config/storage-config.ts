export interface S3StorageConfig {
  driver: 's3';
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  forcePathStyle: boolean;
  presignedUrlTtlSeconds: number;
  keyPrefix: string;
}

export interface MemoryStorageConfig {
  driver: 'memory';
  bucket: string;
  presignedUrlTtlSeconds: number;
  keyPrefix: string;
}

export type StorageConfig = S3StorageConfig | MemoryStorageConfig;

const KEY_PREFIX_REGEX = /^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/;

function parseBoolean(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined || value.trim() === '') return defaultValue;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true;
  if (normalized === 'false' || normalized === '0' || normalized === 'no') return false;
  throw new Error(`Invalid boolean value for S3_FORCE_PATH_STYLE: "${value}".`);
}

function parseTtlSeconds(value: string | undefined): number {
  if (value === undefined || value.trim() === '') return 900;
  const parsed = Number.parseInt(value.trim(), 10);
  if (!Number.isFinite(parsed) || parsed < 60 || parsed > 3600) {
    throw new Error(
      `S3_PRESIGNED_URL_TTL_SECONDS must be an integer between 60 and 3600 (received "${value}").`,
    );
  }
  return parsed;
}

function normalizeEndpoint(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function normalizeKeyPrefix(value: string | undefined, defaultValue: string): string {
  const trimmed = (value ?? defaultValue).trim().replace(/^\/+|\/+$/g, '');
  if (trimmed.length === 0) return '';
  if (!KEY_PREFIX_REGEX.test(trimmed)) {
    throw new Error(
      `S3_KEY_PREFIX contains invalid characters (received "${value}"). Allowed: letters, digits, "-", "_", "/".`,
    );
  }
  return trimmed;
}

function requireEnv(env: NodeJS.ProcessEnv, key: string): string {
  const value = env[key]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable ${key} for S3 storage driver.`);
  }
  return value;
}

/**
 * Pure parser for SAKURA object storage configuration.
 * Defaults to `memory` only when `NODE_ENV === 'test'` and `STORAGE_DRIVER` is unset.
 */
export function parseStorageConfig(env: NodeJS.ProcessEnv): StorageConfig {
  const rawDriver = env.STORAGE_DRIVER?.trim().toLowerCase();
  const isTest = env.NODE_ENV === 'test';
  const driver: 's3' | 'memory' =
    rawDriver === 'memory' || rawDriver === 's3'
      ? rawDriver
      : isTest
        ? 'memory'
        : 's3';

  const presignedUrlTtlSeconds = parseTtlSeconds(env.S3_PRESIGNED_URL_TTL_SECONDS);
  const keyPrefix = normalizeKeyPrefix(
    env.S3_KEY_PREFIX,
    isTest ? 'test' : env.NODE_ENV === 'production' ? 'prod' : 'dev',
  );

  if (driver === 'memory') {
    return {
      driver: 'memory',
      bucket: env.S3_BUCKET?.trim() || 'sakura-test-memory',
      presignedUrlTtlSeconds,
      keyPrefix,
    };
  }

  return {
    driver: 's3',
    endpoint: normalizeEndpoint(requireEnv(env, 'S3_ENDPOINT')),
    region: requireEnv(env, 'S3_REGION'),
    bucket: requireEnv(env, 'S3_BUCKET'),
    accessKeyId: requireEnv(env, 'S3_ACCESS_KEY_ID'),
    secretAccessKey: requireEnv(env, 'S3_SECRET_ACCESS_KEY'),
    forcePathStyle: parseBoolean(env.S3_FORCE_PATH_STYLE, true),
    presignedUrlTtlSeconds,
    keyPrefix,
  };
}
