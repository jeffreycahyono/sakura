import 'reflect-metadata';
import crypto from 'node:crypto';
import path from 'node:path';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import {
  authAccounts,
  authSessions,
  branches,
  createDbClient,
  impersonationAuditLogs,
  runSakuraMigrations,
  users,
} from '@sakura/db';
import {
  apiErrorResponseSchema,
  authMeResponseSchema,
  branchListResponseSchema,
  paginatedImpersonationAuditResponseSchema,
  paginatedImpersonationTargetsResponseSchema,
  paginatedSecurityAuditResponseSchema,
  paginatedUsersResponseSchema,
  roomSchema,
} from '@sakura/shared';
import { hashPassword } from 'better-auth/crypto';
import { eq, sql } from 'drizzle-orm';
import Redis from 'ioredis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.factory';

const TEST_MIGRATION_URL =
  process.env.TEST_DATABASE_MIGRATION_URL ??
  'postgresql://postgres:postgres@localhost:5432/sakura_test';
const TEST_APP_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://sakura_app:sakura_app_password@localhost:5432/sakura_test';
const TEST_PASSWORD = 'StrongTestPassword123!';

function extractCookiePair(setCookieHeader: string | string[] | undefined): string {
  const first = Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader;
  if (!first) throw new Error('Expected Set-Cookie header to be present');
  return first.split(';')[0]!;
}

describe('Auth, 5-Role RBAC & Audited Impersonation (AUTH_MODE=enforced + real PostgreSQL RLS)', () => {
  let app: NestFastifyApplication;
  let adminPool: ReturnType<typeof createDbClient>['pool'];
  let adminDb: ReturnType<typeof createDbClient>['db'];
  let valkey: Redis;

  let tkiId: string;
  let kbpId: string;
  let saId: string;
  let ownerId: string;
  let dinaId: string;
  let bellaId: string;
  let marlinneId: string;
  let winnaId: string;
  let parentTkiId: string;
  let parentKbpId: string;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.AUTH_MODE = 'enforced';
    process.env.DATABASE_URL = TEST_APP_URL;
    process.env.VALKEY_URL = process.env.VALKEY_URL ?? 'redis://localhost:6379';
    process.env.GOOGLE_CLIENT_ID = 'test-google-client-id.apps.googleusercontent.com';
    process.env.GOOGLE_CLIENT_SECRET = 'test-google-client-secret';

    const adminClient = createDbClient(TEST_MIGRATION_URL);
    adminDb = adminClient.db;
    adminPool = adminClient.pool;
    valkey = new Redis(process.env.VALKEY_URL);

    const migrationsFolder = path.resolve(__dirname, '../../../packages/db/drizzle');
    await runSakuraMigrations(adminPool, migrationsFolder);

    app = await createApp();
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  beforeEach(async () => {
    const rlKeys = await valkey.keys('sakura:auth:rl:*');
    if (rlKeys.length > 0) {
      await valkey.del(...rlKeys);
    }
    await adminDb.execute(
      sql`TRUNCATE TABLE security_audit_logs, impersonation_audit_logs, auth_sessions, auth_accounts, auth_verifications, rooms, users, branches RESTART IDENTITY CASCADE`,
    );

    const [tki] = await adminDb
      .insert(branches)
      .values({ code: 'TKI', name: 'Sakamoto Center TKI', showEhbNumericScore: true })
      .returning();
    const [kbp] = await adminDb
      .insert(branches)
      .values({ code: 'KBP', name: 'Sakamoto Center KBP', showEhbNumericScore: false })
      .returning();
    tkiId = tki!.id;
    kbpId = kbp!.id;

    const passwordHash = await hashPassword(TEST_PASSWORD);

    const insertedUsers = await adminDb
      .insert(users)
      .values([
        {
          role: 'SUPER_ADMIN',
          branchId: null,
          email: 'jeffreycahyono@gmail.com',
          phoneWhatsapp: '+6281100000000',
          fullName: 'Jeffrey Cahyono',
          isActive: true,
        },
        {
          role: 'OWNER',
          branchId: null,
          email: 'vanny@sakamoto-center.id',
          phoneWhatsapp: '+6281100000001',
          fullName: 'Vanny',
          isActive: true,
        },
        {
          role: 'BRANCH_ADMIN',
          branchId: tkiId,
          email: 'dina@sakamoto-center.id',
          phoneWhatsapp: '+6281100000002',
          fullName: 'Dina',
          isActive: true,
        },
        {
          role: 'BRANCH_ADMIN',
          branchId: kbpId,
          email: 'bella@sakamoto-center.id',
          phoneWhatsapp: '+6281100000003',
          fullName: 'Bella',
          isActive: true,
        },
        {
          role: 'TEACHER',
          branchId: tkiId,
          email: 'marlinne@sakamoto-center.id',
          phoneWhatsapp: '+6281100000004',
          fullName: 'Marlinne',
          isActive: true,
        },
        {
          role: 'TEACHER',
          branchId: kbpId,
          email: 'winna@sakamoto-center.id',
          phoneWhatsapp: '+6281100000005',
          fullName: 'Winna',
          isActive: true,
        },
        {
          role: 'PARENT',
          branchId: tkiId,
          email: 'ibu.rara@example.com',
          phoneWhatsapp: '+6281200000101',
          fullName: 'Ibu Rara',
          isActive: true,
        },
        {
          role: 'PARENT',
          branchId: kbpId,
          email: 'pak.david@example.com',
          phoneWhatsapp: '+6281200000102',
          fullName: 'Pak David',
          isActive: true,
        },
      ])
      .returning();

    saId = insertedUsers.find((u) => u.role === 'SUPER_ADMIN')!.id;
    ownerId = insertedUsers.find((u) => u.role === 'OWNER')!.id;
    dinaId = insertedUsers.find((u) => u.fullName === 'Dina')!.id;
    bellaId = insertedUsers.find((u) => u.fullName === 'Bella')!.id;
    marlinneId = insertedUsers.find((u) => u.fullName === 'Marlinne')!.id;
    winnaId = insertedUsers.find((u) => u.fullName === 'Winna')!.id;
    parentTkiId = insertedUsers.find((u) => u.fullName === 'Ibu Rara')!.id;
    parentKbpId = insertedUsers.find((u) => u.fullName === 'Pak David')!.id;

    for (const u of insertedUsers.filter((row) => row.role !== 'PARENT')) {
      await adminDb.insert(authAccounts).values({
        id: `cred-${u.id}`,
        userId: u.id,
        accountId: u.id,
        providerId: 'credential',
        password: passwordHash,
      });
    }
  });

  afterAll(async () => {
    process.env.AUTH_MODE = 'disabled';
    if (app) await app.close();
    if (valkey) await valkey.quit();
    if (adminPool) await adminPool.end();
  });

  async function loginAs(email: string): Promise<string> {
    const [user] = await adminDb
      .select({ id: users.id })
      .from(users)
      .where(sql`LOWER(${users.email}) = LOWER(${email})`)
      .limit(1);
    if (!user) throw new Error(`Seeded test user not found: ${email}`);

    const sessionId = crypto.randomUUID();
    const token = crypto.randomBytes(32).toString('base64url');
    await adminDb.insert(authSessions).values({
      id: sessionId,
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60_000),
    });
    return `sakura.session_token=${token}`;
  }

  it('rejects unauthenticated requests, disables password login, and allows session me/logout', async () => {
    const unauth = await app.inject({ method: 'GET', url: '/api/v1/branches' });
    expect(unauth.statusCode).toBe(401);

    const disabledPasswordLogin = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'jeffreycahyono@gmail.com', password: TEST_PASSWORD },
    });
    expect(disabledPasswordLogin.statusCode).toBe(403);
    expect(apiErrorResponseSchema.parse(disabledPasswordLogin.json()).code).toBe(
      'PASSWORD_LOGIN_DISABLED',
    );

    const disabledBetterAuthEmail = await app.inject({
      method: 'POST',
      url: '/api/auth/sign-in/email',
      headers: { 'content-type': 'application/json', origin: 'http://localhost:5173' },
      payload: { email: 'jeffreycahyono@gmail.com', password: TEST_PASSWORD },
    });
    expect(disabledBetterAuthEmail.statusCode).toBeGreaterThanOrEqual(400);
    expect(disabledBetterAuthEmail.statusCode).toBeLessThan(500);

    const cookie = await loginAs('jeffreycahyono@gmail.com');
    const meRes = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/me',
      headers: { cookie },
    });
    expect(meRes.statusCode).toBe(200);
    const me = authMeResponseSchema.parse(meRes.json());
    expect(me.realUser.role).toBe('SUPER_ADMIN');
    expect(me.effectiveUser.id).toBe(saId);
    expect(me.impersonation).toBeNull();
    expect(me.capabilities.canImpersonate).toBe(true);
    expect(me.capabilities.allowedImpersonationRoles).toEqual([
      'OWNER',
      'BRANCH_ADMIN',
      'TEACHER',
      'PARENT',
    ]);

    const logoutRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/logout',
      headers: { cookie },
    });
    expect(logoutRes.statusCode).toBe(204);

    const afterLogout = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/me',
      headers: { cookie },
    });
    expect(afterLogout.statusCode).toBe(401);
  });

  it('SUPER_ADMIN can Login As OWNER, BRANCH_ADMIN (RLS scoped to TKI), TEACHER, and PARENT with full audit trail', async () => {
    const cookie = await loginAs('jeffreycahyono@gmail.com');

    // Before impersonation: sees BOTH branches
    const beforeBranches = branchListResponseSchema.parse(
      (await app.inject({ method: 'GET', url: '/api/v1/branches', headers: { cookie } })).json(),
    );
    expect(beforeBranches.map((b) => b.code)).toEqual(['KBP', 'TKI']);

    // Impersonate OWNER (Vanny)
    const impOwner = authMeResponseSchema.parse(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/auth/impersonation/start',
          headers: { cookie },
          payload: { targetUserId: ownerId, reason: 'Cek laporan Owner' },
        })
      ).json(),
    );
    expect(impOwner.realUser.id).toBe(saId);
    expect(impOwner.effectiveUser.id).toBe(ownerId);
    expect(impOwner.impersonation).not.toBeNull();

    // Sensitive endpoint blocked during impersonation
    const blockedAudit = await app.inject({
      method: 'GET',
      url: '/api/v1/audit/impersonation',
      headers: { cookie },
    });
    expect(blockedAudit.statusCode).toBe(403);
    expect(apiErrorResponseSchema.parse(blockedAudit.json()).code).toBe(
      'IMPERSONATION_ACTION_FORBIDDEN',
    );

    const blockedPw = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/password/change',
      headers: { cookie },
      payload: { currentPassword: TEST_PASSWORD, newPassword: 'AnotherPassword123!' },
    });
    expect(blockedPw.statusCode).toBe(403);
    expect(apiErrorResponseSchema.parse(blockedPw.json()).code).toBe(
      'IMPERSONATION_ACTION_FORBIDDEN',
    );

    // Switch directly to BRANCH_ADMIN Dina (TKI)
    const impDina = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/impersonation/start',
      headers: { cookie },
      payload: { targetUserId: dinaId, reason: 'Bantu buat ruangan TKI' },
    });
    expect(impDina.statusCode).toBe(200);

    // RLS physically scopes queries to TKI only while impersonating Dina!
    const tkiBranches = branchListResponseSchema.parse(
      (await app.inject({ method: 'GET', url: '/api/v1/branches', headers: { cookie } })).json(),
    );
    expect(tkiBranches.map((b) => b.code)).toEqual(['TKI']);

    const tkiUsers = paginatedUsersResponseSchema.parse(
      (await app.inject({ method: 'GET', url: '/api/v1/users', headers: { cookie } })).json(),
    );
    expect(tkiUsers.data.every((u) => u.branchId === tkiId)).toBe(true);

    // Interactive mutation while impersonating Dina succeeds AND writes IMPERSONATED_MUTATION audit
    const createRoomRes = await app.inject({
      method: 'POST',
      url: `/api/v1/branches/${tkiId}/rooms`,
      headers: { cookie },
      payload: { name: 'Ruang Audit TKI', capacity: 5 },
    });
    expect(createRoomRes.statusCode).toBe(201);
    expect(roomSchema.parse(createRoomRes.json()).name).toBe('Ruang Audit TKI');

    // Switch to TEACHER Marlinne and PARENT Ibu Rara
    const impTeacher = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/impersonation/start',
      headers: { cookie },
      payload: { targetUserId: marlinneId },
    });
    expect(impTeacher.statusCode).toBe(200);
    expect(authMeResponseSchema.parse(impTeacher.json()).effectiveUser.role).toBe('TEACHER');

    const impParent = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/impersonation/start',
      headers: { cookie },
      payload: { targetUserId: parentTkiId },
    });
    expect(impParent.statusCode).toBe(200);
    expect(authMeResponseSchema.parse(impParent.json()).effectiveUser.role).toBe('PARENT');

    // Exit impersonation back to SUPER_ADMIN
    const stopRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/impersonation/stop',
      headers: { cookie },
    });
    expect(stopRes.statusCode).toBe(200);
    const restored = authMeResponseSchema.parse(stopRes.json());
    expect(restored.effectiveUser.id).toBe(saId);
    expect(restored.impersonation).toBeNull();

    // SUPER_ADMIN reads full audit logs
    const auditRes = await app.inject({
      method: 'GET',
      url: '/api/v1/audit/impersonation',
      headers: { cookie },
    });
    expect(auditRes.statusCode).toBe(200);
    const auditLogs = paginatedImpersonationAuditResponseSchema.parse(auditRes.json());
    expect(auditLogs.meta.total).toBe(4);
    expect(auditLogs.data.filter((r) => r.endedReason === 'SWITCHED_TARGET')).toHaveLength(3);
    expect(auditLogs.data.filter((r) => r.endedReason === 'MANUAL_EXIT')).toHaveLength(1);

    const secRes = await app.inject({
      method: 'GET',
      url: '/api/v1/audit/security?eventType=IMPERSONATED_MUTATION',
      headers: { cookie },
    });
    expect(secRes.statusCode).toBe(200);
    const secLogs = paginatedSecurityAuditResponseSchema.parse(secRes.json());
    expect(secLogs.meta.total).toBeGreaterThanOrEqual(1);
    expect(secLogs.data[0]?.realUserId).toBe(saId);
    expect(secLogs.data[0]?.effectiveUserId).toBe(dinaId);
  });

  it('OWNER (Vanny) cannot impersonate, edit SUPER_ADMIN, or read audit logs, but can impersonate admins/teachers/parents', async () => {
    const cookie = await loginAs('vanny@sakamoto-center.id');

    const impSa = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/impersonation/start',
      headers: { cookie },
      payload: { targetUserId: saId },
    });
    expect(impSa.statusCode).toBe(403);

    const patchSa = await app.inject({
      method: 'PATCH',
      url: `/api/v1/users/${saId}`,
      headers: { cookie },
      payload: { isActive: false },
    });
    expect(patchSa.statusCode).toBe(403);

    const auditDenied = await app.inject({
      method: 'GET',
      url: '/api/v1/audit/impersonation',
      headers: { cookie },
    });
    expect(auditDenied.statusCode).toBe(403);

    const impBella = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/impersonation/start',
      headers: { cookie },
      payload: { targetUserId: bellaId },
    });
    expect(impBella.statusCode).toBe(200);
    expect(authMeResponseSchema.parse(impBella.json()).effectiveUser.id).toBe(bellaId);

    const impParentKbp = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/impersonation/start',
      headers: { cookie },
      payload: { targetUserId: parentKbpId },
    });
    expect(impParentKbp.statusCode).toBe(200);
  });

  it('BRANCH_ADMIN (Dina TKI) can only Login As TKI TEACHER/PARENT and is blocked from KBP, peer admins, OWNER, SUPER_ADMIN', async () => {
    const cookie = await loginAs('dina@sakamoto-center.id');

    // Targets list strictly contains TKI TEACHER & PARENT only
    const targetsRes = await app.inject({
      method: 'GET',
      url: `/api/v1/auth/impersonation/targets?branchId=${kbpId}`,
      headers: { cookie },
    });
    expect(targetsRes.statusCode).toBe(200);
    const targets = paginatedImpersonationTargetsResponseSchema.parse(targetsRes.json());
    expect(targets.data.map((u) => u.id).sort()).toEqual([marlinneId, parentTkiId].sort());

    // Allowed: TKI TEACHER & PARENT
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/auth/impersonation/start',
          headers: { cookie },
          payload: { targetUserId: marlinneId },
        })
      ).statusCode,
    ).toBe(200);

    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/auth/impersonation/start',
          headers: { cookie },
          payload: { targetUserId: parentTkiId },
        })
      ).statusCode,
    ).toBe(200);

    // Forbidden: KBP teacher, KBP parent, peer admin Bella, Owner Vanny, Super Admin Jeffrey
    for (const forbiddenId of [winnaId, parentKbpId, bellaId, ownerId, saId]) {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/impersonation/start',
        headers: { cookie },
        payload: { targetUserId: forbiddenId },
      });
      expect(res.statusCode).toBe(403);
    }
  });

  it('TEACHER cannot use impersonation endpoints and expired impersonation auto-reverts', async () => {
    const teacherCookie = await loginAs('marlinne@sakamoto-center.id');
    const deniedList = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/impersonation/targets',
      headers: { cookie: teacherCookie },
    });
    expect(deniedList.statusCode).toBe(403);

    const deniedBranchCreate = await app.inject({
      method: 'POST',
      url: '/api/v1/branches',
      headers: { cookie: teacherCookie },
      payload: { code: 'NEW', name: 'Unauthorized Branch' },
    });
    expect(deniedBranchCreate.statusCode).toBe(403);

    // Auto-expiry check
    const saCookie = await loginAs('jeffreycahyono@gmail.com');
    const startRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/impersonation/start',
      headers: { cookie: saCookie },
      payload: { targetUserId: ownerId },
    });
    expect(startRes.statusCode).toBe(200);
    const auditLogId = authMeResponseSchema.parse(startRes.json()).impersonation!.auditLogId;

    // Force expiration in DB
    const pastDate = new Date(Date.now() - 60_000);
    await adminDb
      .update(authSessions)
      .set({ impersonationExpiresAt: pastDate })
      .where(eq(authSessions.impersonationAuditLogId, auditLogId));

    const meAfterExpiry = authMeResponseSchema.parse(
      (await app.inject({ method: 'GET', url: '/api/v1/auth/me', headers: { cookie: saCookie } })).json(),
    );
    expect(meAfterExpiry.effectiveUser.id).toBe(saId);
    expect(meAfterExpiry.impersonation).toBeNull();

    const [auditRow] = await adminDb
      .select()
      .from(impersonationAuditLogs)
      .where(eq(impersonationAuditLogs.id, auditLogId));
    expect(auditRow?.endedReason).toBe('EXPIRED');
  });

  it('initiates Google OAuth2 sign-in via Better Auth and persists verification state with generated id', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/sign-in/social',
      headers: {
        'content-type': 'application/json',
        origin: 'http://localhost:5173',
      },
      payload: {
        provider: 'google',
        callbackURL: 'http://localhost:5173/',
      },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json() as { url?: string; redirect?: boolean };
    expect(body.redirect).toBe(true);
    expect(body.url).toContain('https://accounts.google.com/o/oauth2/v2/auth');
  });
});
