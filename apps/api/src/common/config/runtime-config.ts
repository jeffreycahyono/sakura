export const DEFAULT_CORS_ORIGINS: readonly string[] = [
  'http://localhost:5173',
  'http://localhost:5174',
];

function parseBooleanFlag(value: string | undefined): boolean | undefined {
  if (value === undefined) return undefined;
  const normalized = value.trim().toLowerCase();
  if (normalized === '') return undefined;
  if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true;
  if (normalized === 'false' || normalized === '0' || normalized === 'no') return false;
  return undefined;
}

/**
 * Enables Swagger UI (`/docs`) outside production by default, and disables it
 * in production unless explicitly opted in with `SWAGGER_ENABLED=true|1`.
 */
export function shouldEnableSwagger(env: NodeJS.ProcessEnv): boolean {
  const explicit = parseBooleanFlag(env.SWAGGER_ENABLED);
  if (explicit !== undefined) {
    return explicit;
  }
  return env.NODE_ENV !== 'production';
}

/**
 * Parses a comma-separated `CORS_ORIGIN` string into trimmed, non-empty origins.
 * Falls back to local development origins when unset or blank.
 */
export function parseCorsOrigins(raw: string | undefined): string[] {
  if (!raw) {
    return [...DEFAULT_CORS_ORIGINS];
  }
  const origins = raw
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  return origins.length > 0 ? origins : [...DEFAULT_CORS_ORIGINS];
}

/**
 * Enables Fastify `trustProxy` by default so client IPs and HTTPS scheme headers
 * are respected behind Dokploy Traefik and Cloudflare. Disable only with `TRUST_PROXY=false|0`.
 */
export function shouldTrustProxy(env: NodeJS.ProcessEnv): boolean {
  const explicit = parseBooleanFlag(env.TRUST_PROXY);
  return explicit ?? true;
}
