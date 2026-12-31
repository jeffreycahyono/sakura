import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CORS_ORIGINS,
  parseCorsOrigins,
  shouldEnableSwagger,
  shouldTrustProxy,
} from './runtime-config';

describe('runtime-config', () => {
  describe('shouldEnableSwagger', () => {
    it('returns true outside production by default', () => {
      expect(shouldEnableSwagger({})).toBe(true);
      expect(shouldEnableSwagger({ NODE_ENV: 'development' })).toBe(true);
      expect(shouldEnableSwagger({ NODE_ENV: 'test' })).toBe(true);
    });

    it('returns false in production unless explicitly enabled', () => {
      expect(shouldEnableSwagger({ NODE_ENV: 'production' })).toBe(false);
      expect(shouldEnableSwagger({ NODE_ENV: 'production', SWAGGER_ENABLED: 'false' })).toBe(false);
      expect(shouldEnableSwagger({ NODE_ENV: 'production', SWAGGER_ENABLED: '0' })).toBe(false);
      expect(shouldEnableSwagger({ NODE_ENV: 'production', SWAGGER_ENABLED: 'no' })).toBe(false);
    });

    it('returns true in production when SWAGGER_ENABLED is true or 1', () => {
      expect(shouldEnableSwagger({ NODE_ENV: 'production', SWAGGER_ENABLED: 'true' })).toBe(true);
      expect(shouldEnableSwagger({ NODE_ENV: 'production', SWAGGER_ENABLED: 'TRUE' })).toBe(true);
      expect(shouldEnableSwagger({ NODE_ENV: 'production', SWAGGER_ENABLED: '1' })).toBe(true);
    });

    it('respects explicit SWAGGER_ENABLED=false outside production', () => {
      expect(shouldEnableSwagger({ NODE_ENV: 'development', SWAGGER_ENABLED: 'false' })).toBe(
        false,
      );
      expect(shouldEnableSwagger({ NODE_ENV: 'development', SWAGGER_ENABLED: '0' })).toBe(false);
    });
  });

  describe('parseCorsOrigins', () => {
    it('falls back to local dev origins when unset or blank', () => {
      expect(parseCorsOrigins(undefined)).toEqual(DEFAULT_CORS_ORIGINS);
      expect(parseCorsOrigins('')).toEqual(DEFAULT_CORS_ORIGINS);
      expect(parseCorsOrigins('   ,  ')).toEqual(DEFAULT_CORS_ORIGINS);
    });

    it('splits, trims, and strips empty entries from comma-separated origins', () => {
      expect(
        parseCorsOrigins(
          ' https://admin.sakuracenter.id , , https://parent.sakuracenter.id,https://www.sakuracenter.id ',
        ),
      ).toEqual([
        'https://admin.sakuracenter.id',
        'https://parent.sakuracenter.id',
        'https://www.sakuracenter.id',
      ]);
    });
  });

  describe('shouldTrustProxy', () => {
    it('returns true by default behind Dokploy Traefik and Cloudflare', () => {
      expect(shouldTrustProxy({})).toBe(true);
      expect(shouldTrustProxy({ NODE_ENV: 'production' })).toBe(true);
      expect(shouldTrustProxy({ TRUST_PROXY: 'true' })).toBe(true);
      expect(shouldTrustProxy({ TRUST_PROXY: '1' })).toBe(true);
    });

    it('returns false when TRUST_PROXY is explicitly false or 0', () => {
      expect(shouldTrustProxy({ TRUST_PROXY: 'false' })).toBe(false);
      expect(shouldTrustProxy({ TRUST_PROXY: 'FALSE' })).toBe(false);
      expect(shouldTrustProxy({ TRUST_PROXY: '0' })).toBe(false);
    });
  });
});
