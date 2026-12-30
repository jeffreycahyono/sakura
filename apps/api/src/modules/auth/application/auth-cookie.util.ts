import type { FastifyReply } from 'fastify';
import type { RequestWithActor } from '../../../common/auth/actor-context';

export const SESSION_COOKIE_NAME = 'sakura.session_token';
export const BETTER_AUTH_COOKIE_NAME = 'better-auth.session_token';
export const SECURE_BETTER_AUTH_COOKIE_NAME = '__Secure-better-auth.session_token';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const rawValue = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(rawValue);
    } catch {
      result[key] = rawValue;
    }
  }
  return result;
}

export function extractSessionTokenFromRequest(request: RequestWithActor): string | null {
  const rawCookie = request.headers.cookie;
  const cookieHeader = Array.isArray(rawCookie) ? rawCookie.join('; ') : rawCookie;
  const cookies = parseCookies(cookieHeader);

  const candidates = [
    cookies[SESSION_COOKIE_NAME],
    cookies[`__Secure-${SESSION_COOKIE_NAME}`],
    cookies[BETTER_AUTH_COOKIE_NAME],
    cookies[SECURE_BETTER_AUTH_COOKIE_NAME],
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    // Better Auth signed cookies have format "<token>.<signature>" — store raw token part
    const dotIndex = candidate.indexOf('.');
    return dotIndex > 0 ? candidate.slice(0, dotIndex) : candidate;
  }

  const rawAuth = request.headers.authorization;
  const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer.length > 0) return bearer;
  }

  return null;
}

export function buildSessionCookieHeader(token: string, maxAgeSeconds = SESSION_TTL_SECONDS): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (process.env.NODE_ENV === 'production') {
    parts.push('Secure');
  }
  const cookieDomain = process.env.COOKIE_DOMAIN?.trim();
  if (cookieDomain) {
    parts.push(`Domain=${cookieDomain}`);
  }
  return parts.join('; ');
}

export function buildClearSessionCookieHeaders(): string[] {
  const cookieDomain = process.env.COOKIE_DOMAIN?.trim();
  const domainPart = cookieDomain ? `; Domain=${cookieDomain}` : '';
  const securePart = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return [
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${domainPart}${securePart}`,
    `${BETTER_AUTH_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${domainPart}${securePart}`,
  ];
}

export function appendSetCookieHeaders(reply: FastifyReply, cookies: string | string[]): void {
  const incoming = Array.isArray(cookies) ? cookies : [cookies];
  const existing = reply.getHeader('set-cookie');
  if (!existing) {
    reply.header('set-cookie', incoming.length === 1 ? incoming[0]! : incoming);
    return;
  }
  const existingList = Array.isArray(existing) ? existing.map(String) : [String(existing)];
  reply.header('set-cookie', [...existingList, ...incoming]);
}
