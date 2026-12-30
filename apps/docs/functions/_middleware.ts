export interface Env {
  BASIC_AUTH_USER?: string;
  BASIC_AUTH_PASS?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
}

const REALM = 'SAKURA Developer Docs';
const encoder = new TextEncoder();

function unauthorizedResponse(): Response {
  return new Response('Authentication required.', {
    status: 401,
    headers: {
      'WWW-Authenticate': `Basic realm="${REALM}", charset="UTF-8"`,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function misconfiguredResponse(): Response {
  return new Response('Documentation access is not configured.', {
    status: 503,
    headers: {
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function parseBasicAuthHeader(header: string | null): { user: string; pass: string } | null {
  if (!header) return null;
  const match = header.match(/^Basic\s+(.+)$/i);
  if (!match?.[1]) return null;

  let decoded: string;
  try {
    const binary = atob(match[1].trim());
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return null;
  }

  const separatorIndex = decoded.indexOf(':');
  if (separatorIndex === -1) return null;

  return {
    user: decoded.slice(0, separatorIndex),
    pass: decoded.slice(separatorIndex + 1),
  };
}

async function timingSafeEqualString(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);

  let diff = bytesA.length ^ bytesB.length;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= (bytesA[i] ?? 0) ^ (bytesB[i] ?? 0);
  }
  return diff === 0;
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const expectedUser = context.env.BASIC_AUTH_USER;
  const expectedPass = context.env.BASIC_AUTH_PASS;

  if (!expectedUser || !expectedPass) {
    return misconfiguredResponse();
  }

  const credentials = parseBasicAuthHeader(context.request.headers.get('Authorization'));
  if (!credentials) {
    return unauthorizedResponse();
  }

  const [userOk, passOk] = await Promise.all([
    timingSafeEqualString(credentials.user, expectedUser),
    timingSafeEqualString(credentials.pass, expectedPass),
  ]);

  if (!userOk || !passOk) {
    return unauthorizedResponse();
  }

  const response = await context.next();
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  headers.set('Cache-Control', 'private, no-cache');

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
