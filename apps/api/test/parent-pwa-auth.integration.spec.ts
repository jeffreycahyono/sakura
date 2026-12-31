import crypto from 'node:crypto';
import path from 'node:path';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import {
  authAccounts,
  authSessions,
  branches,
  createDbClient,
  pushSubscriptions,
  runSakuraMigrations,
  securityAuditLogs,
  users,
} from '@sakura/db';
import { eq, inArray, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module';
import {
  GOOGLE_ID_TOKEN_VERIFIER,
  OTP_STORE,
  type GoogleIdTokenVerifier,
  type OtpStore,
} from '../src/modules/auth/domain/auth.repositories';

const DEFAULT_TEST_MIGRATION_URL = 'postgresql://postgres:postgres@localhost:5432/sakura_test';
const DEFAULT_TEST_APP_URL = 'postgresql://sakura_app:sakura_app_password@localhost:5432/sakura_test';

describe('Parent PWA Auth, Google Linking & Web Push (Integration + RLS)', () => {
  const migrationUrl = process.env.TEST_DATABASE_MIGRATION_URL ?? DEFAULT_TEST_MIGRATION_URL;
  const appUrl = process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_APP_URL;

  const { pool: adminPool, db: adminDb } = createDbClient(migrationUrl);
  let app: NestFastifyApplication;

  let tkiId: string;
  let parentAId: string;
  let parentBId: string;
  let adminId: string;
  let parentAEmail: string;
  let parentBEmail: string;
  let parentACookie: string;
  let parentBCookie: string;
  let impersonatingAdminCookie: string;

  const magicTokens = new Map<string, string>();
  const mockOtpStore: OtpStore = {
    setOtp: vi.fn(),
    getOtp: vi.fn().mockResolvedValue(null),
    deleteOtp: vi.fn(),
    acquireCooldown: vi.fn().mockResolvedValue(true),
    incrementAttempts: vi.fn().mockResolvedValue(1),
    resetAttempts: vi.fn(),
    checkRateLimit: vi.fn().mockResolvedValue(true),
    setMagicToken: vi.fn().mockImplementation(async (h: string, uid: string) => {
      magicTokens.set(h, uid);
    }),
    consumeMagicToken: vi.fn().mockImplementation(async (h: string) => {
      const uid = magicTokens.get(h) ?? null;
      magicTokens.delete(h);
      return uid;
    }),
    acquireMagicCooldown: vi.fn().mockResolvedValue(true),
  };

  const mockGoogleVerifier: GoogleIdTokenVerifier = {
    verify: vi.fn().mockImplementation(async (idToken: string) => {
      if (idToken.startsWith('conflict-')) {
        return { sub: `google-conflict-${parentBId}`, email: parentBEmail, emailVerified: true };
      }
      return { sub: `google-parenta-${parentAId}`, email: parentAEmail, emailVerified: true };
    }),
  };

  async function issueCookie(userId: string, impersonatedUserId?: string): Promise<string> {
    const token = crypto.randomBytes(24).toString('base64url');
    await adminDb.insert(authSessions).values({
      id: crypto.randomUUID(),
      token,
      userId,
      impersonatedUserId: impersonatedUserId ?? null,
      impersonationExpiresAt: impersonatedUserId ? new Date(Date.now() + 60 * 60 * 1000) : null,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    return `sakura.session_token=${token}`;
  }

  beforeAll(async () => {
    process.env.DATABASE_URL = appUrl;
    process.env.AUTH_MODE = 'enforced';

    const migrationsFolder = path.resolve(__dirname, '../../../packages/db/drizzle');
    await runSakuraMigrations(adminPool, migrationsFolder);

    const suffix = crypto.randomUUID().slice(0, 6);
    const numSuffix = String(Math.floor(100000 + Math.random() * 899999));
    parentAEmail = `parenta-${suffix}@gmail.com`;
    parentBEmail = `parentb-${suffix}@gmail.com`;
    const [tki] = await adminDb
      .insert(branches)
      .values({
        code: `PT${suffix}`,
        name: `Sakamoto PWA Test ${suffix}`,
        phoneWhatsapp: '+628119998887',
      })
      .returning({ id: branches.id });
    tkiId = tki!.id;

    const [parentA] = await adminDb
      .insert(users)
      .values({
        role: 'PARENT',
        branchId: tkiId,
        fullName: 'Parent A PWA',
        phoneWhatsapp: `+6281200${numSuffix}1`,
        email: null,
        isActive: true,
      })
      .returning({ id: users.id });
    parentAId = parentA!.id;

    const [parentB] = await adminDb
      .insert(users)
      .values({
        role: 'PARENT',
        branchId: tkiId,
        fullName: 'Parent B PWA',
        phoneWhatsapp: `+6281200${numSuffix}2`,
        email: parentBEmail,
        isActive: true,
      })
      .returning({ id: users.id });
    parentBId = parentB!.id;

    const [admin] = await adminDb
      .insert(users)
      .values({
        role: 'SUPER_ADMIN',
        branchId: null,
        fullName: 'Admin PWA Test',
        email: `admin-pwa-${suffix}@gmail.com`,
        isActive: true,
      })
      .returning({ id: users.id });
    adminId = admin!.id;

    parentACookie = await issueCookie(parentAId);
    parentBCookie = await issueCookie(parentBId);
    impersonatingAdminCookie = await issueCookie(adminId);

    app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter(), {
      logger: false,
    });

    const otpStore = app.get<OtpStore>(OTP_STORE);
    vi.spyOn(otpStore, 'setOtp').mockImplementation(mockOtpStore.setOtp);
    vi.spyOn(otpStore, 'getOtp').mockImplementation(mockOtpStore.getOtp);
    vi.spyOn(otpStore, 'deleteOtp').mockImplementation(mockOtpStore.deleteOtp);
    vi.spyOn(otpStore, 'acquireCooldown').mockImplementation(mockOtpStore.acquireCooldown);
    vi.spyOn(otpStore, 'incrementAttempts').mockImplementation(mockOtpStore.incrementAttempts);
    vi.spyOn(otpStore, 'resetAttempts').mockImplementation(mockOtpStore.resetAttempts);
    vi.spyOn(otpStore, 'checkRateLimit').mockImplementation(mockOtpStore.checkRateLimit);
    vi.spyOn(otpStore, 'setMagicToken').mockImplementation(mockOtpStore.setMagicToken);
    vi.spyOn(otpStore, 'consumeMagicToken').mockImplementation(mockOtpStore.consumeMagicToken);
    vi.spyOn(otpStore, 'acquireMagicCooldown').mockImplementation(
      mockOtpStore.acquireMagicCooldown,
    );

    const googleVerifier = app.get<GoogleIdTokenVerifier>(GOOGLE_ID_TOKEN_VERIFIER);
    vi.spyOn(googleVerifier, 'verify').mockImplementation(mockGoogleVerifier.verify);

    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app?.close();
    const userIds = [parentAId, parentBId, adminId].filter(Boolean);
    if (userIds.length > 0) {
      await adminDb
        .delete(securityAuditLogs)
        .where(inArray(securityAuditLogs.realUserId, userIds));
      await adminDb.delete(pushSubscriptions).where(inArray(pushSubscriptions.userId, userIds));
      await adminDb.delete(authSessions).where(inArray(authSessions.userId, userIds));
      await adminDb.delete(authAccounts).where(inArray(authAccounts.userId, userIds));
      await adminDb.delete(users).where(inArray(users.id, userIds));
    }
    if (tkiId) {
      await adminDb.delete(branches).where(eq(branches.id, tkiId));
    }
    await adminPool.end();
  });

  it('returns active branches with WhatsApp numbers on GET /api/v1/auth/public-config', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/public-config',
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.branches.some((b: { id: string }) => b.id === tkiId)).toBe(true);
  });

  it('verifies a one-time WA magic token exactly once and sets HttpOnly session cookie', async () => {
    const rawToken = crypto.randomBytes(32).toString('base64url');
    const hash = crypto.createHash('sha256').update(rawToken).digest('hex');
    magicTokens.set(hash, parentAId);

    const first = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/wa-magic/verify',
      payload: { token: rawToken },
    });
    expect(first.statusCode).toBe(200);
    expect(first.json().effectiveUser.id).toBe(parentAId);
    expect(String(first.headers['set-cookie'])).toContain('sakura.session_token=');

    // Second attempt MUST fail (single-use)
    const second = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/wa-magic/verify',
      payload: { token: rawToken },
    });
    expect(second.statusCode).toBe(422);
  });

  it('links Google ID token for unlinked parent and rejects conflict with 409', async () => {
    // Conflict first
    const conflictRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/google/link-id-token',
      headers: { cookie: parentACookie },
      payload: { idToken: `conflict-${'x'.repeat(40)}` },
    });
    expect(conflictRes.statusCode).toBe(409);

    // Happy path
    const okRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/google/link-id-token',
      headers: { cookie: parentACookie },
      payload: { idToken: `valid-${'x'.repeat(40)}` },
    });
    expect(okRes.statusCode).toBe(200);
    expect(okRes.json().effectiveUser.email).toBe(parentAEmail);
    expect(okRes.json().effectiveUser.hasGoogleLinked).toBe(true);

    // Staff/admin blocked from parent-only endpoint
    const adminRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/google/link-id-token',
      headers: { cookie: impersonatingAdminCookie },
      payload: { idToken: `valid-${'x'.repeat(40)}` },
    });
    expect(adminRes.statusCode).toBe(403);
  });

  it('enforces RLS isolation for push_subscriptions across parents', async () => {
    const endpointA = `https://push.example.com/${crypto.randomUUID()}`;
    const subRes = await app.inject({
      method: 'POST',
      url: '/api/v1/push/subscriptions',
      headers: { cookie: parentACookie },
      payload: {
        endpoint: endpointA,
        keys: { p256dh: 'p'.repeat(32), auth: 'a'.repeat(16) },
        deviceLabel: 'Parent A Phone',
      },
    });
    expect(subRes.statusCode).toBe(200);
    expect(subRes.json()).toEqual({ subscribed: true, count: 1 });

    // Parent B sees 0 subscriptions
    const statusB = await app.inject({
      method: 'GET',
      url: '/api/v1/push/subscriptions/status',
      headers: { cookie: parentBCookie },
    });
    expect(statusB.statusCode).toBe(200);
    expect(statusB.json()).toEqual({ subscribed: false, count: 0 });

    // Parent B trying to delete Parent A's endpoint cannot affect Parent A
    await app.inject({
      method: 'DELETE',
      url: '/api/v1/push/subscriptions',
      headers: { cookie: parentBCookie },
      payload: { endpoint: endpointA },
    });

    const statusA = await app.inject({
      method: 'GET',
      url: '/api/v1/push/subscriptions/status',
      headers: { cookie: parentACookie },
    });
    expect(statusA.json()).toEqual({ subscribed: true, count: 1 });

    // Verify cleanup via admin DB check
    const [row] = await adminDb
      .select({ cnt: sql<number>`COUNT(*)::int` })
      .from(pushSubscriptions)
      .where(eq(pushSubscriptions.endpoint, endpointA));
    expect(row?.cnt).toBe(1);
  });
});
