import 'reflect-metadata';
import crypto from 'node:crypto';
import path from 'node:path';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import {
  authSessions,
  branches,
  createDbClient,
  parentMembers,
  parents,
  runSakuraMigrations,
  staffNotifications,
  users,
  whatsappConversations,
  whatsappMessages,
  whatsappSessions,
  whatsappTemplates,
} from '@sakura/db';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { createApp } from '../src/app.factory';
import { OTP_STORE, type OtpStore } from '../src/modules/auth/domain/auth.repositories';
import { WAHA_GATEWAY, type WahaGateway } from '../src/modules/whatsapp/domain/whatsapp.ports';

const TEST_MIGRATION_URL =
  process.env.TEST_DATABASE_MIGRATION_URL ??
  'postgresql://postgres:postgres@localhost:5432/sakura_test';
const TEST_APP_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://sakura_app:sakura_app_password@localhost:5432/sakura_test';

const WEBHOOK_SECRET = 'integration-test-hmac-secret-123456';

function signWebhook(rawBody: string): string {
  return crypto.createHmac('sha512', WEBHOOK_SECRET).update(rawBody).digest('hex');
}

describe('WhatsApp WAHA Integration & Real PostgreSQL RLS', () => {
  let app: NestFastifyApplication;
  let adminPool: ReturnType<typeof createDbClient>['pool'];
  let adminDb: ReturnType<typeof createDbClient>['db'];

  let tkiId: string;
  let kbpId: string;
  let superAdminCookie: string;
  let ownerCookie: string;
  let dinaCookie: string; // BRANCH_ADMIN TKI
  let bellaCookie: string; // BRANCH_ADMIN KBP
  let teacherCookie: string; // TEACHER TKI
  let parentCookie: string; // PARENT TKI
  let dinaId: string;
  let ownerId: string;
  let superAdminId: string;

  let sendTextSpy: MockInstance<WahaGateway['sendText']>;

  const memoryOtps = new Map<string, string>();
  const mockOtpStore: OtpStore = {
    setOtp: vi.fn().mockImplementation(async (phone: string, hash: string) => {
      memoryOtps.set(phone, hash);
    }),
    getOtp: vi.fn().mockImplementation(async (phone: string) => memoryOtps.get(phone) ?? null),
    deleteOtp: vi.fn().mockImplementation(async (phone: string) => {
      memoryOtps.delete(phone);
    }),
    acquireCooldown: vi.fn().mockResolvedValue(true),
    incrementAttempts: vi.fn().mockResolvedValue(1),
    resetAttempts: vi.fn().mockResolvedValue(undefined),
    checkRateLimit: vi.fn().mockResolvedValue(true),
    setMagicToken: vi.fn().mockResolvedValue(undefined),
    consumeMagicToken: vi.fn().mockResolvedValue(null),
    acquireMagicCooldown: vi.fn().mockResolvedValue(true),
  };

  async function issueSessionCookie(userId: string): Promise<string> {
    const token = crypto.randomBytes(24).toString('base64url');
    await adminDb.insert(authSessions).values({
      id: crypto.randomUUID(),
      token,
      userId,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    return `sakura.session_token=${token}`;
  }

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.AUTH_MODE = 'enforced';
    process.env.STORAGE_DRIVER = 'memory';
    process.env.DATABASE_URL = TEST_APP_URL;
    process.env.WAHA_BASE_URL = 'http://localhost:4444';
    process.env.WAHA_API_KEY = 'test-api-key';
    process.env.WAHA_WEBHOOK_SECRET = WEBHOOK_SECRET;
    process.env.WAHA_WEBHOOK_PUBLIC_URL = 'https://tunnel.example.com/api/v1/whatsapp/webhooks/waha';
    process.env.PARENTS_PWA_PUBLIC_URL = 'http://localhost:5174';

    const adminClient = createDbClient(TEST_MIGRATION_URL);
    adminPool = adminClient.pool;
    adminDb = adminClient.db;

    await runSakuraMigrations(adminPool, path.resolve(__dirname, '../../../packages/db/drizzle'));

    app = await createApp();
    const wahaGateway = app.get<WahaGateway>(WAHA_GATEWAY);
    vi.spyOn(wahaGateway, 'isConfigured').mockReturnValue(true);
    vi.spyOn(wahaGateway, 'getBaseUrl').mockReturnValue('http://localhost:4444');
    vi.spyOn(wahaGateway, 'checkHealth').mockResolvedValue(true);
    vi.spyOn(wahaGateway, 'listSessions').mockResolvedValue([]);
    vi.spyOn(wahaGateway, 'getSession').mockResolvedValue({
      name: 'sakura-tki',
      status: 'SCAN_QR_CODE',
      me: { id: '628110000001@c.us', pushName: 'Sakamoto TKI' },
      engine: 'WEBJS',
    });
    vi.spyOn(wahaGateway, 'createOrUpdateSession').mockImplementation(async ({ sessionName }) => ({
      name: sessionName,
      status: 'SCAN_QR_CODE',
      engine: 'WEBJS',
    }));
    vi.spyOn(wahaGateway, 'startSession').mockImplementation(async (sessionName) => ({
      name: sessionName,
      status: 'SCAN_QR_CODE',
      engine: 'WEBJS',
    }));
    vi.spyOn(wahaGateway, 'stopSession').mockImplementation(async (sessionName) => ({
      name: sessionName,
      status: 'STOPPED',
      engine: 'WEBJS',
    }));
    vi.spyOn(wahaGateway, 'restartSession').mockImplementation(async (sessionName) => ({
      name: sessionName,
      status: 'STARTING',
      engine: 'WEBJS',
    }));
    vi.spyOn(wahaGateway, 'logoutSession').mockImplementation(async (sessionName) => ({
      name: sessionName,
      status: 'STOPPED',
      engine: 'WEBJS',
    }));
    vi.spyOn(wahaGateway, 'getQrCode').mockResolvedValue({
      qrDataUrl: 'data:image/png;base64,ZmFrZXFy',
      rawValue: 'fake-qr',
    });
    vi.spyOn(wahaGateway, 'requestPairingCode').mockResolvedValue('ABCD-1234');
    sendTextSpy = vi.spyOn(wahaGateway, 'sendText').mockResolvedValue({ wahaMessageId: 'waha-sent-1' });
    vi.spyOn(wahaGateway, 'sendSeen').mockResolvedValue(undefined);
    vi.spyOn(wahaGateway, 'resolveLidToPhone').mockResolvedValue('+6281234567890');
    vi.spyOn(wahaGateway, 'getRecentChats').mockResolvedValue([]);
    vi.spyOn(wahaGateway, 'getChatMessages').mockResolvedValue([]);

    const otpStore = app.get<OtpStore>(OTP_STORE);
    vi.spyOn(otpStore, 'setOtp').mockImplementation(mockOtpStore.setOtp);
    vi.spyOn(otpStore, 'getOtp').mockImplementation(mockOtpStore.getOtp);
    vi.spyOn(otpStore, 'deleteOtp').mockImplementation(mockOtpStore.deleteOtp);
    vi.spyOn(otpStore, 'acquireCooldown').mockImplementation(mockOtpStore.acquireCooldown);
    vi.spyOn(otpStore, 'incrementAttempts').mockImplementation(mockOtpStore.incrementAttempts);
    vi.spyOn(otpStore, 'resetAttempts').mockImplementation(mockOtpStore.resetAttempts);
    vi.spyOn(otpStore, 'checkRateLimit').mockImplementation(mockOtpStore.checkRateLimit);

    await app.init();
    await app.getHttpAdapter().getInstance().ready();

    // Clean whatsapp & notification rows and create isolated test fixtures
    await adminDb.execute(
      sql`TRUNCATE TABLE
        staff_notifications,
        whatsapp_messages,
        whatsapp_conversations,
        whatsapp_sessions,
        parent_members,
        students,
        parents,
        impersonation_audit_logs,
        security_audit_logs,
        auth_sessions,
        auth_accounts,
        users,
        rooms,
        branches
      RESTART IDENTITY CASCADE`,
    );

    const [tki] = await adminDb
      .insert(branches)
      .values({ code: 'TKI', name: 'Sakamoto TKI', phoneWhatsapp: '+628110000001' })
      .returning();
    const [kbp] = await adminDb
      .insert(branches)
      .values({ code: 'KBP', name: 'Sakamoto KBP', phoneWhatsapp: '+628110000002' })
      .returning();
    tkiId = tki!.id;
    kbpId = kbp!.id;

    const [superAdmin] = await adminDb
      .insert(users)
      .values({ role: 'SUPER_ADMIN', fullName: 'Super Admin', email: 'super@sakura.test' })
      .returning();
    const [owner] = await adminDb
      .insert(users)
      .values({ role: 'OWNER', fullName: 'Vanny Owner', email: 'owner@sakura.test' })
      .returning();
    const [dina] = await adminDb
      .insert(users)
      .values({
        role: 'BRANCH_ADMIN',
        branchId: tkiId,
        fullName: 'Dina TKI',
        email: 'dina@sakura.test',
      })
      .returning();
    const [bella] = await adminDb
      .insert(users)
      .values({
        role: 'BRANCH_ADMIN',
        branchId: kbpId,
        fullName: 'Bella KBP',
        email: 'bella@sakura.test',
      })
      .returning();
    const [teacher] = await adminDb
      .insert(users)
      .values({
        role: 'TEACHER',
        branchId: tkiId,
        fullName: 'Teacher TKI',
        email: 'teacher@sakura.test',
      })
      .returning();
    const [parentUser] = await adminDb
      .insert(users)
      .values({
        role: 'PARENT',
        branchId: tkiId,
        fullName: 'Ibu Sari',
        phoneWhatsapp: '+6281234567890',
        email: 'sari@sakura.test',
        emailVerified: true,
      })
      .returning();

    const [parentRow] = await adminDb
      .insert(parents)
      .values({ branchId: tkiId, familyLabel: 'Keluarga Sari' })
      .returning();
    await adminDb.insert(parentMembers).values({
      parentId: parentRow!.id,
      userId: parentUser!.id,
      branchId: tkiId,
      relationship: 'MOTHER',
      isPrimaryContact: true,
      receiveWaNotifications: true,
    });

    // Re-seed global system templates after TRUNCATE ... branches CASCADE
    await adminDb.insert(whatsappTemplates).values([
      {
        branchId: null,
        code: 'PARENT_PORTAL_INVITE',
        name: 'Undangan Login Portal Orang Tua (ID)',
        category: 'ONBOARDING',
        language: 'ID',
        body: 'Halo {{parent_name}}, login di {{portal_url}} dengan {{phone_whatsapp}} ({{branch_name}}).',
        variables: ['parent_name', 'portal_url', 'phone_whatsapp', 'branch_name'],
        isSystem: true,
        isActive: true,
      },
      {
        branchId: null,
        code: 'WA_OTP_LOGIN',
        name: 'Kode OTP Login Portal Orang Tua',
        category: 'AUTH_OTP',
        language: 'ID',
        body: 'Kode OTP SAKURA ({{branch_name}}): {{otp_code}}. Berlaku {{ttl_minutes}} menit.',
        variables: ['branch_name', 'otp_code', 'ttl_minutes'],
        isSystem: true,
        isActive: true,
      },
    ]);

    superAdminId = superAdmin!.id;
    ownerId = owner!.id;
    dinaId = dina!.id;

    superAdminCookie = await issueSessionCookie(superAdmin!.id);
    ownerCookie = await issueSessionCookie(owner!.id);
    dinaCookie = await issueSessionCookie(dina!.id);
    bellaCookie = await issueSessionCookie(bella!.id);
    teacherCookie = await issueSessionCookie(teacher!.id);
    parentCookie = await issueSessionCookie(parentUser!.id);
  });

  beforeEach(() => {
    sendTextSpy.mockClear();
    memoryOtps.clear();
  });

  afterAll(async () => {
    await app?.close();
    await adminPool?.end();
  });

  it('blocks TEACHER and PARENT from accessing WhatsApp endpoints (403)', async () => {
    const teacherRes = await app.inject({
      method: 'GET',
      url: '/api/v1/whatsapp/sessions',
      headers: { cookie: teacherCookie },
    });
    expect(teacherRes.statusCode).toBe(403);

    const parentRes = await app.inject({
      method: 'GET',
      url: '/api/v1/whatsapp/sessions',
      headers: { cookie: parentCookie },
    });
    expect(parentRes.statusCode).toBe(403);
  });

  it('creates branch session, enforces cross-branch RLS isolation, and fetches QR / pairing code', async () => {
    // Dina initializes TKI session
    const initRes = await app.inject({
      method: 'POST',
      url: `/api/v1/whatsapp/sessions/${tkiId}/init`,
      headers: { cookie: dinaCookie },
      payload: {},
    });
    expect(initRes.statusCode).toBe(200);
    expect(initRes.json().sessionName).toBe('sakura-tki');

    // Bella (KBP) cannot init TKI session
    const crossInit = await app.inject({
      method: 'POST',
      url: `/api/v1/whatsapp/sessions/${tkiId}/init`,
      headers: { cookie: bellaCookie },
      payload: {},
    });
    expect(crossInit.statusCode).toBe(403);

    // Bella lists sessions — only sees KBP, never TKI
    const bellaList = await app.inject({
      method: 'GET',
      url: '/api/v1/whatsapp/sessions',
      headers: { cookie: bellaCookie },
    });
    expect(bellaList.statusCode).toBe(200);
    const bellaBranchIds = bellaList.json().sessions.map((s: { branchId: string }) => s.branchId);
    expect(bellaBranchIds).toEqual([kbpId]);

    // Owner sees both branches
    const ownerList = await app.inject({
      method: 'GET',
      url: '/api/v1/whatsapp/sessions',
      headers: { cookie: ownerCookie },
    });
    expect(ownerList.json().sessions).toHaveLength(2);

    // QR and pairing code
    const qrRes = await app.inject({
      method: 'GET',
      url: `/api/v1/whatsapp/sessions/${tkiId}/qr`,
      headers: { cookie: dinaCookie },
    });
    expect(qrRes.statusCode).toBe(200);
    expect(qrRes.json().qrDataUrl).toContain('data:image/png;base64,');

    const pairRes = await app.inject({
      method: 'POST',
      url: `/api/v1/whatsapp/sessions/${tkiId}/pairing-code`,
      headers: { cookie: dinaCookie },
      payload: { phoneWhatsapp: '08110000001' },
    });
    expect(pairRes.statusCode).toBe(200);
    expect(pairRes.json().code).toBe('ABCD-1234');
  });

  it('verifies webhook HMAC, resolves @lid parent, creates notifications for admin/owner/super-admin, and isolates KBP', async () => {
    // Reject bad HMAC
    const badRes = await app.inject({
      method: 'POST',
      url: '/api/v1/whatsapp/webhooks/waha',
      headers: { 'content-type': 'application/json', 'x-webhook-hmac': 'invalid' },
      payload: JSON.stringify({ event: 'message', session: 'sakura-tki', payload: {} }),
    });
    expect(badRes.statusCode).toBe(401);

    // Ignore unregistered session sharing worker
    const unknownSessPayload = JSON.stringify({
      event: 'message',
      session: 'other-app-session',
      payload: { id: 'm-0', from: '6281111111@c.us', body: 'hi' },
    });
    const ignoreRes = await app.inject({
      method: 'POST',
      url: '/api/v1/whatsapp/webhooks/waha',
      headers: {
        'content-type': 'application/json',
        'x-webhook-hmac': signWebhook(unknownSessPayload),
      },
      payload: unknownSessPayload,
    });
    expect(ignoreRes.statusCode).toBe(200);
    expect(ignoreRes.json().ignored).toBe(true);

    // Valid @lid inbound message from registered parent (+6281234567890)
    const lidPayload = JSON.stringify({
      event: 'message',
      session: 'sakura-tki',
      payload: {
        id: 'waha-lid-msg-1',
        from: '999888777666@lid',
        fromMe: false,
        body: 'Selamat siang admin, mau izin besok.',
        timestamp: 1767090100,
      },
    });
    const okRes = await app.inject({
      method: 'POST',
      url: '/api/v1/whatsapp/webhooks/waha',
      headers: {
        'content-type': 'application/json',
        'x-webhook-hmac': signWebhook(lidPayload),
      },
      payload: lidPayload,
    });
    expect(okRes.statusCode).toBe(200);

    // Duplicate retry should be deduplicated
    const dupRes = await app.inject({
      method: 'POST',
      url: '/api/v1/whatsapp/webhooks/waha',
      headers: {
        'content-type': 'application/json',
        'x-webhook-hmac': signWebhook(lidPayload),
      },
      payload: lidPayload,
    });
    expect(dupRes.statusCode).toBe(200);

    // TKI admin sees the conversation as registered parent
    const tkiConvs = await app.inject({
      method: 'GET',
      url: '/api/v1/whatsapp/conversations?filter=REGISTERED_PARENT',
      headers: { cookie: dinaCookie },
    });
    expect(tkiConvs.statusCode).toBe(200);
    expect(tkiConvs.json().data).toHaveLength(1);
    expect(tkiConvs.json().data[0].contactPhone).toBe('+6281234567890');
    expect(tkiConvs.json().data[0].isRegisteredParent).toBe(true);

    // KBP admin sees 0 conversations (RLS enforced!)
    const kbpConvs = await app.inject({
      method: 'GET',
      url: '/api/v1/whatsapp/conversations',
      headers: { cookie: bellaCookie },
    });
    expect(kbpConvs.statusCode).toBe(200);
    expect(kbpConvs.json().data).toHaveLength(0);

    // Dina, Owner, and Super Admin each received exactly 1 notification (deduplicated)
    const notifs = await adminDb.select().from(staffNotifications);
    const recipients = notifs.map((n) => n.recipientUserId).sort();
    expect(recipients).toEqual([dinaId, ownerId, superAdminId].sort());
    expect(notifs[0]!.type).toBe('WA_INBOUND_PARENT');

    // Bella (KBP) unread count is 0
    const bellaUnread = await app.inject({
      method: 'GET',
      url: '/api/v1/notifications/unread-count',
      headers: { cookie: bellaCookie },
    });
    expect(bellaUnread.json().unreadCount).toBe(0);

    // Dina unread count is 1
    const dinaUnread = await app.inject({
      method: 'GET',
      url: '/api/v1/notifications/unread-count',
      headers: { cookie: dinaCookie },
    });
    expect(dinaUnread.json().unreadCount).toBe(1);
  });

  it('sends WA OTP through branch WORKING session and redacts plaintext OTP digits in PostgreSQL', async () => {
    // Mark TKI session as WORKING
    await adminDb
      .update(whatsappSessions)
      .set({ status: 'WORKING', lastConnectedAt: new Date() })
      .where(eq(whatsappSessions.branchId, tkiId));

    const otpReq = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/wa-otp/request',
      payload: { phoneWhatsapp: '081234567890' },
    });
    expect(otpReq.statusCode).toBe(200);

    expect(sendTextSpy).toHaveBeenCalledTimes(1);
    const sentArgs = sendTextSpy.mock.calls[0]![0];
    expect(sentArgs.sessionName).toBe('sakura-tki');
    const codeMatch = sentArgs.text.match(/\b(\d{6})\b/);
    expect(codeMatch).toBeTruthy();
    const sentCode = codeMatch![1]!;

    // Verify stored OTP audit message does NOT contain the plaintext 6-digit OTP
    const otpRows = await adminDb
      .select()
      .from(whatsappMessages)
      .where(eq(whatsappMessages.messageKind, 'OTP'));
    expect(otpRows).toHaveLength(1);
    expect(otpRows[0]!.body).not.toContain(sentCode);
    expect(otpRows[0]!.body.toLowerCase()).toContain('otp');

    // Cleanliness check: conversation was linked to parent
    const convRows = await adminDb
      .select()
      .from(whatsappConversations)
      .where(eq(whatsappConversations.branchId, tkiId));
    expect(convRows.some((c) => c.contactPhone === '+6281234567890' && c.isRegisteredParent)).toBe(
      true,
    );

    // Super admin sees readiness endpoint
    const readyRes = await app.inject({
      method: 'GET',
      url: '/api/v1/whatsapp/readiness',
      headers: { cookie: superAdminCookie },
    });
    expect(readyRes.statusCode).toBe(200);
    expect(readyRes.json().readyForParentsPwaOtp).toBe(true);
  });
});
