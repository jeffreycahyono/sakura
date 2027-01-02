import 'reflect-metadata';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { createDbClient, runSakuraMigrations } from '@sakura/db';
import {
  apiErrorResponseSchema,
  branchListResponseSchema,
  branchWithCountsSchema,
  paginatedUsersResponseSchema,
  roomListResponseSchema,
  roomSchema,
  userSchema,
} from '@sakura/shared';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.factory';

const apiPkg = JSON.parse(
  readFileSync(path.resolve(__dirname, '../package.json'), 'utf8'),
) as { version: string };

const TEST_MIGRATION_URL =
  process.env.TEST_DATABASE_MIGRATION_URL ??
  'postgresql://postgres:postgres@localhost:5432/sakura_test';
const TEST_APP_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://sakura_app:sakura_app_password@localhost:5432/sakura_test';

describe('Organization API & PostgreSQL RLS Integration', () => {
  let app: NestFastifyApplication;
  let adminPool: ReturnType<typeof createDbClient>['pool'];
  let adminDb: ReturnType<typeof createDbClient>['db'];

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.AUTH_MODE = 'disabled';
    process.env.DATABASE_URL = TEST_APP_URL;

    const adminClient = createDbClient(TEST_MIGRATION_URL);
    adminDb = adminClient.db;
    adminPool = adminClient.pool;

    const migrationsFolder = path.resolve(__dirname, '../../../packages/db/drizzle');
    await runSakuraMigrations(adminPool, migrationsFolder);

    app = await createApp();
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  beforeEach(async () => {
    await adminDb.execute(
      sql`TRUNCATE TABLE storage_objects, security_audit_logs, impersonation_audit_logs, auth_sessions, auth_accounts, auth_verifications, rooms, users, branches RESTART IDENTITY CASCADE`,
    );
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
    if (adminPool) {
      await adminPool.end();
    }
  });

  it('exposes /health/live and /health/ready', async () => {
    const live = await app.inject({ method: 'GET', url: '/health/live' });
    expect(live.statusCode).toBe(200);
    expect(live.json()).toEqual({ status: 'ok', version: apiPkg.version });

    const ready = await app.inject({ method: 'GET', url: '/health/ready' });
    expect(ready.statusCode).toBe(200);
    expect(ready.json()).toEqual({
      status: 'ready',
      version: apiPkg.version,
      checks: { postgres: 'up', storage: 'up' },
    });
  });

  it('performs full CRUD for branches and enforces unique code (409)', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/branches',
      payload: {
        code: 'tki',
        name: 'Sakamoto Center JMC Kopo TKI',
        legalEntityName: 'CV Kreatif Tangkas Logika',
        bankName: 'BCA',
        bankAccountNumber: '5151386688',
        bankAccountHolder: 'CV Kreatif Tangkas Logika',
        phoneWhatsapp: '0811-2233-4401',
        showEhbNumericScore: true,
        restrictTop3Predicates: false,
      },
    });
    expect(createRes.statusCode).toBe(201);
    const created = branchWithCountsSchema.parse(createRes.json());
    expect(created.code).toBe('TKI');
    expect(created.phoneWhatsapp).toBe('+6281122334401');
    expect(created.activeStaffCount).toBe(0);
    expect(created.activeRoomsCount).toBe(0);

    const dupRes = await app.inject({
      method: 'POST',
      url: '/api/v1/branches',
      payload: { code: 'TKI', name: 'Duplicate TKI' },
    });
    expect(dupRes.statusCode).toBe(409);
    apiErrorResponseSchema.parse(dupRes.json());

    const patchRes = await app.inject({
      method: 'PATCH',
      url: `/api/v1/branches/${created.id}`,
      payload: { defaultMaxSlotCapacity: 6, directorName: 'Vanny' },
    });
    expect(patchRes.statusCode).toBe(200);
    const patched = branchWithCountsSchema.parse(patchRes.json());
    expect(patched.defaultMaxSlotCapacity).toBe(6);
    expect(patched.directorName).toBe('Vanny');

    const listRes = await app.inject({ method: 'GET', url: '/api/v1/branches' });
    expect(listRes.statusCode).toBe(200);
    const list = branchListResponseSchema.parse(listRes.json());
    expect(list).toHaveLength(1);

    const getRes = await app.inject({ method: 'GET', url: `/api/v1/branches/${created.id}` });
    expect(getRes.statusCode).toBe(200);
    expect(branchWithCountsSchema.parse(getRes.json()).id).toBe(created.id);
  });

  it('performs full CRUD for optional rooms and enforces unique (branch_id, name)', async () => {
    const branch = branchWithCountsSchema.parse(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/branches',
          payload: { code: 'KBP', name: 'Sakamoto KBP', showEhbNumericScore: false },
        })
      ).json(),
    );

    // Branch without rooms returns []
    const emptyRoomsRes = await app.inject({
      method: 'GET',
      url: `/api/v1/branches/${branch.id}/rooms`,
    });
    expect(emptyRoomsRes.statusCode).toBe(200);
    expect(roomListResponseSchema.parse(emptyRoomsRes.json())).toEqual([]);

    // Create room
    const createRes = await app.inject({
      method: 'POST',
      url: `/api/v1/branches/${branch.id}/rooms`,
      payload: { name: 'Ruang TK', dedicatedLevel: 'TK', capacity: 5 },
    });
    expect(createRes.statusCode).toBe(201);
    const room = roomSchema.parse(createRes.json());

    // Duplicate room name in same branch -> 409
    const dupRes = await app.inject({
      method: 'POST',
      url: `/api/v1/branches/${branch.id}/rooms`,
      payload: { name: 'Ruang TK', capacity: 5 },
    });
    expect(dupRes.statusCode).toBe(409);

    // Branch counts update accurately
    const branchDetail = branchWithCountsSchema.parse(
      (await app.inject({ method: 'GET', url: `/api/v1/branches/${branch.id}` })).json(),
    );
    expect(branchDetail.activeRoomsCount).toBe(1);

    // Update room
    const updateRes = await app.inject({
      method: 'PATCH',
      url: `/api/v1/rooms/${room.id}`,
      payload: { name: 'Ruang TK A', capacity: 4 },
    });
    expect(updateRes.statusCode).toBe(200);
    expect(roomSchema.parse(updateRes.json()).name).toBe('Ruang TK A');

    // Delete room
    const delRes = await app.inject({ method: 'DELETE', url: `/api/v1/rooms/${room.id}` });
    expect(delRes.statusCode).toBe(204);

    const afterDel = await app.inject({
      method: 'GET',
      url: `/api/v1/branches/${branch.id}/rooms`,
    });
    expect(roomListResponseSchema.parse(afterDel.json())).toEqual([]);
  });

  it('manages staff users, blocks bare PARENT (422), protects last OWNER, and hides passwordHash', async () => {
    const tki = branchWithCountsSchema.parse(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/branches',
          payload: { code: 'TKI', name: 'Sakamoto TKI' },
        })
      ).json(),
    );

    // Bare PARENT rejected with 422
    const parentRes = await app.inject({
      method: 'POST',
      url: '/api/v1/users',
      payload: { role: 'PARENT', fullName: 'Budi Ortu' },
    });
    expect(parentRes.statusCode).toBe(422);
    expect(apiErrorResponseSchema.parse(parentRes.json()).code).toBe('PARENT_CREATION_FORBIDDEN');

    // Create OWNER
    const ownerRes = await app.inject({
      method: 'POST',
      url: '/api/v1/users',
      payload: {
        role: 'OWNER',
        branchId: null,
        fullName: 'Vanny',
        email: 'Vanny@Sakamoto-Center.ID',
        phoneWhatsapp: '0811-0000-0001',
      },
    });
    expect(ownerRes.statusCode).toBe(201);
    const ownerRaw = ownerRes.json() as Record<string, unknown>;
    expect('passwordHash' in ownerRaw).toBe(false);
    expect('password_hash' in ownerRaw).toBe(false);
    const owner = userSchema.parse(ownerRaw);
    expect(owner.email).toBe('vanny@sakamoto-center.id');

    // Regression test: admin-provisioned staff emails must be marked email_verified=true
    // so Better Auth Google OAuth2 auto-links on first sign-in without account_not_linked.
    const verifyRowRes = await adminDb.execute(
      sql`SELECT email_verified FROM users WHERE id = ${owner.id}::uuid`,
    );
    expect((verifyRowRes.rows[0] as { email_verified: boolean } | undefined)?.email_verified).toBe(
      true,
    );

    // Last active OWNER cannot be deactivated
    const deactivateOwner = await app.inject({
      method: 'PATCH',
      url: `/api/v1/users/${owner.id}`,
      payload: { isActive: false },
    });
    expect(deactivateOwner.statusCode).toBe(422);
    expect(apiErrorResponseSchema.parse(deactivateOwner.json()).code).toBe('LAST_ACTIVE_OWNER');

    // Case-insensitive duplicate email -> 409
    const dupEmail = await app.inject({
      method: 'POST',
      url: '/api/v1/users',
      payload: {
        role: 'TEACHER',
        branchId: tki.id,
        fullName: 'Dup Email',
        email: 'vanny@sakamoto-center.id',
      },
    });
    expect(dupEmail.statusCode).toBe(409);

    // Create TEACHER
    const teacherRes = await app.inject({
      method: 'POST',
      url: '/api/v1/users',
      payload: {
        role: 'TEACHER',
        branchId: tki.id,
        fullName: 'Marlinne',
        nickname: 'Ms. Marlinne',
        teacherSpecialization: 'SD Grade 1-2',
        phoneWhatsapp: '0811-0000-0004',
      },
    });
    expect(teacherRes.statusCode).toBe(201);
    const teacher = userSchema.parse(teacherRes.json());
    expect(teacher.branchCode).toBe('TKI');

    // Search & pagination
    const listRes = await app.inject({
      method: 'GET',
      url: `/api/v1/users?search=marlinne&page=1&pageSize=10`,
    });
    expect(listRes.statusCode).toBe(200);
    const paginated = paginatedUsersResponseSchema.parse(listRes.json());
    expect(paginated.meta.total).toBe(1);
    expect(paginated.data[0]?.id).toBe(teacher.id);

    // Branch activeStaffCount reflects teacher
    const tkiAfter = branchWithCountsSchema.parse(
      (await app.inject({ method: 'GET', url: `/api/v1/branches/${tki.id}` })).json(),
    );
    expect(tkiAfter.activeStaffCount).toBe(1);
  });

  it('enforces real PostgreSQL RLS cross-branch isolation for BRANCH_ADMIN vs OWNER', async () => {
    const tki = branchWithCountsSchema.parse(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/branches',
          payload: { code: 'TKI', name: 'Sakamoto TKI' },
        })
      ).json(),
    );
    const kbp = branchWithCountsSchema.parse(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/branches',
          payload: { code: 'KBP', name: 'Sakamoto KBP' },
        })
      ).json(),
    );

    await app.inject({
      method: 'POST',
      url: `/api/v1/branches/${kbp.id}/rooms`,
      payload: { name: 'Ruang KBP 1', capacity: 5 },
    });

    const dina = userSchema.parse(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/users',
          payload: { role: 'BRANCH_ADMIN', branchId: tki.id, fullName: 'Dina' },
        })
      ).json(),
    );
    await app.inject({
      method: 'POST',
      url: '/api/v1/users',
      payload: { role: 'TEACHER', branchId: kbp.id, fullName: 'Winna' },
    });

    const tkiAdminHeaders = {
      'x-dev-role': 'BRANCH_ADMIN',
      'x-dev-branch-id': tki.id,
      'x-dev-user-id': dina.id,
    };

    // BRANCH_ADMIN TKI sees ONLY TKI branch
    const branchesRes = await app.inject({
      method: 'GET',
      url: '/api/v1/branches',
      headers: tkiAdminHeaders,
    });
    expect(branchesRes.statusCode).toBe(200);
    const visibleBranches = branchListResponseSchema.parse(branchesRes.json());
    expect(visibleBranches.map((b) => b.code)).toEqual(['TKI']);

    // BRANCH_ADMIN TKI cannot read KBP rooms (404 because branch invisible via RLS)
    const kbpRoomsRes = await app.inject({
      method: 'GET',
      url: `/api/v1/branches/${kbp.id}/rooms`,
      headers: tkiAdminHeaders,
    });
    expect(kbpRoomsRes.statusCode).toBe(404);

    // BRANCH_ADMIN TKI cannot create room in KBP
    const createKbpRoomRes = await app.inject({
      method: 'POST',
      url: `/api/v1/branches/${kbp.id}/rooms`,
      headers: tkiAdminHeaders,
      payload: { name: 'Unauthorized Room', capacity: 5 },
    });
    expect([403, 404]).toContain(createKbpRoomRes.statusCode);

    // BRANCH_ADMIN TKI sees ONLY TKI users
    const usersRes = await app.inject({
      method: 'GET',
      url: '/api/v1/users',
      headers: tkiAdminHeaders,
    });
    expect(usersRes.statusCode).toBe(200);
    const visibleUsers = paginatedUsersResponseSchema.parse(usersRes.json());
    expect(visibleUsers.data.map((u) => u.fullName)).toEqual(['Dina']);

    // Default OWNER sees BOTH branches and BOTH users
    const ownerBranches = branchListResponseSchema.parse(
      (await app.inject({ method: 'GET', url: '/api/v1/branches' })).json(),
    );
    expect(ownerBranches.map((b) => b.code)).toEqual(['KBP', 'TKI']);

    const ownerUsers = paginatedUsersResponseSchema.parse(
      (await app.inject({ method: 'GET', url: '/api/v1/users' })).json(),
    );
    expect(ownerUsers.meta.total).toBe(2);
  });
});
