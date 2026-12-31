import 'reflect-metadata';
import crypto from 'node:crypto';
import path from 'node:path';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import {
  authSessions,
  branches,
  createDbClient,
  curriculumGrades,
  parentMembers,
  parents,
  runSakuraMigrations,
  users,
} from '@sakura/db';
import {
  curriculumGradeListResponseSchema,
  paginatedParentsResponseSchema,
  paginatedStudentsResponseSchema,
  parentDetailSchema,
  parentMeResponseSchema,
  removeParentMemberResponseSchema,
  studentDetailSchema,
  uploadStorageResponseSchema,
} from '@sakura/shared';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.factory';

const TEST_MIGRATION_URL =
  process.env.TEST_DATABASE_MIGRATION_URL ??
  'postgresql://postgres:postgres@localhost:5432/sakura_test';
const TEST_APP_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://sakura_app:sakura_app_password@localhost:5432/sakura_test';

// Minimal valid 1x1 PNG
const PNG_BYTES = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

function buildMultipart(
  fields: Record<string, string>,
  file: { filename: string; contentType: string; content: Buffer },
) {
  const boundary = '----SakuraUptBoundary7MA4YWxkTrZu0gW';
  const parts: Buffer[] = [];
  for (const [key, value] of Object.entries(fields)) {
    parts.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${value}\r\n`,
      ),
    );
  }
  parts.push(
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${file.filename}"\r\nContent-Type: ${file.contentType}\r\n\r\n`,
    ),
  );
  parts.push(file.content);
  parts.push(Buffer.from(`\r\n--${boundary}--\r\n`));
  return {
    headers: { 'content-type': `multipart/form-data; boundary=${boundary}` },
    payload: Buffer.concat(parts),
  };
}

describe('Domain 2 Multi-Parent Households, Students API & Real PostgreSQL RLS Integration', () => {
  let app: NestFastifyApplication;
  let adminPool: ReturnType<typeof createDbClient>['pool'];
  let adminDb: ReturnType<typeof createDbClient>['db'];

  let tkiId: string;
  let kbpId: string;
  let ownerCookie: string;
  let dinaCookie: string; // BRANCH_ADMIN TKI
  let bellaCookie: string; // BRANCH_ADMIN KBP
  let marlinneId: string;
  let marlinneCookie: string; // TEACHER TKI
  let shofiId: string; // TEACHER TKI #2
  let winnaId: string; // TEACHER KBP

  let gradeTkId: string;
  let gradeG3Id: string;
  let gradeG4Id: string;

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
      sql`TRUNCATE TABLE storage_objects, student_branch_transfers, students, parent_members, parents, security_audit_logs, impersonation_audit_logs, auth_sessions, auth_accounts, auth_verifications, rooms, users, branches RESTART IDENTITY CASCADE`,
    );

    const grades = await adminDb.select().from(curriculumGrades);
    gradeTkId = grades.find((g) => g.code === 'TK')!.id;
    gradeG3Id = grades.find((g) => g.code === 'SD_G3')!.id;
    gradeG4Id = grades.find((g) => g.code === 'SD_G4')!.id;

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

    const [owner] = await adminDb
      .insert(users)
      .values({
        role: 'OWNER',
        branchId: null,
        fullName: 'Vanny',
        email: 'vanny@test.id',
        emailVerified: true,
        phoneWhatsapp: '+6281100000001',
      })
      .returning();
    const [dina] = await adminDb
      .insert(users)
      .values({
        role: 'BRANCH_ADMIN',
        branchId: tkiId,
        fullName: 'Dina',
        email: 'dina@test.id',
        emailVerified: true,
        phoneWhatsapp: '+6281100000002',
      })
      .returning();
    const [bella] = await adminDb
      .insert(users)
      .values({
        role: 'BRANCH_ADMIN',
        branchId: kbpId,
        fullName: 'Bella',
        email: 'bella@test.id',
        emailVerified: true,
        phoneWhatsapp: '+6281100000003',
      })
      .returning();
    const [marlinne] = await adminDb
      .insert(users)
      .values({
        role: 'TEACHER',
        branchId: tkiId,
        fullName: 'Marlinne',
        nickname: 'Ms. Marlinne',
        email: 'marlinne@test.id',
        emailVerified: true,
        phoneWhatsapp: '+6281100000004',
      })
      .returning();
    const [shofi] = await adminDb
      .insert(users)
      .values({
        role: 'TEACHER',
        branchId: tkiId,
        fullName: 'Shofi',
        nickname: 'Ms. Shofi',
        email: 'shofi@test.id',
        emailVerified: true,
        phoneWhatsapp: '+6281100000005',
      })
      .returning();
    const [winna] = await adminDb
      .insert(users)
      .values({
        role: 'TEACHER',
        branchId: kbpId,
        fullName: 'Winna',
        nickname: 'Ms. Winna',
        email: 'winna@test.id',
        emailVerified: true,
        phoneWhatsapp: '+6281100000006',
      })
      .returning();

    marlinneId = marlinne!.id;
    shofiId = shofi!.id;
    winnaId = winna!.id;

    ownerCookie = await issueSessionCookie(owner!.id);
    dinaCookie = await issueSessionCookie(dina!.id);
    bellaCookie = await issueSessionCookie(bella!.id);
    marlinneCookie = await issueSessionCookie(marlinne!.id);
  });

  afterAll(async () => {
    if (app) await app.close();
    if (adminPool) await adminPool.end();
  });

  it('lists all 10 canonical curriculum grades for authenticated users', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/curriculum/grades',
      headers: { cookie: dinaCookie },
    });
    expect(res.statusCode).toBe(200);
    const grades = curriculumGradeListResponseSchema.parse(res.json());
    expect(grades).toHaveLength(10);
    expect(grades[0]?.code).toBe('TK');
    expect(grades[9]?.code).toBe('SMP_G9');
  });

  it('creates household with Mother + Father logins (emailVerified=true), auto-promotes on primary removal, and prevents removing last member', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/parents',
      headers: { cookie: dinaCookie },
      payload: {
        familyLabel: 'Keluarga Kaurrany',
        address: 'TKI Blok I No. 37',
        notes: 'Catatan internal admin',
        members: [
          {
            fullName: 'Ibu Rara',
            phoneWhatsapp: '0812-3456-7890',
            email: 'Ibu.Rara@Example.com',
            relationship: 'MOTHER',
            isPrimaryContact: true,
          },
          {
            fullName: 'Ayah Rara',
            phoneWhatsapp: '0812-3456-7891',
            email: 'Ayah.Rara@Example.com',
            relationship: 'FATHER',
            isPrimaryContact: false,
          },
        ],
      },
    });
    expect(createRes.statusCode).toBe(201);
    const created = parentDetailSchema.parse(createRes.json());
    expect(created.branchId).toBe(tkiId);
    expect(created.familyLabel).toBe('Keluarga Kaurrany');
    expect(created.membersCount).toBe(2);
    expect(created.primaryMember.fullName).toBe('Ibu Rara');
    expect(created.members.every((m) => m.emailVerified === true)).toBe(true);

    const mother = created.members.find((m) => m.relationship === 'MOTHER')!;
    const father = created.members.find((m) => m.relationship === 'FATHER')!;

    // Duplicate member email must return 409 with zero orphan users
    const dupRes = await app.inject({
      method: 'POST',
      url: `/api/v1/parents/${created.id}/members`,
      headers: { cookie: dinaCookie },
      payload: {
        fullName: 'Wali Duplicate',
        phoneWhatsapp: '081299998888',
        email: 'ibu.rara@example.com',
        relationship: 'GUARDIAN',
      },
    });
    expect(dupRes.statusCode).toBe(409);
    const dupUser = await adminDb
      .select()
      .from(users)
      .where(eq(users.phoneWhatsapp, '+6281299998888'));
    expect(dupUser).toHaveLength(0);

    // Search matches second member (Ayah)
    const searchRes = paginatedParentsResponseSchema.parse(
      (
        await app.inject({
          method: 'GET',
          url: '/api/v1/parents?search=Ayah',
          headers: { cookie: dinaCookie },
        })
      ).json(),
    );
    expect(searchRes.meta.total).toBe(1);
    expect(searchRes.data[0]?.id).toBe(created.id);

    // Clearing Father email sets emailVerified = false; setting new email sets emailVerified = true
    const clearRes = await app.inject({
      method: 'PATCH',
      url: `/api/v1/parents/${created.id}/members/${father.id}`,
      headers: { cookie: dinaCookie },
      payload: { email: '' },
    });
    expect(clearRes.statusCode).toBe(200);
    const clearedFather = parentDetailSchema
      .parse(clearRes.json())
      .members.find((m) => m.id === father.id)!;
    expect(clearedFather.emailVerified).toBe(false);

    // Removing Primary Contact (Mother) auto-promotes Father and deactivates Mother's user login
    const removeRes = await app.inject({
      method: 'DELETE',
      url: `/api/v1/parents/${created.id}/members/${mother.id}`,
      headers: { cookie: dinaCookie },
    });
    expect(removeRes.statusCode).toBe(200);
    const removed = removeParentMemberResponseSchema.parse(removeRes.json());
    expect(removed.promotedPrimaryMember?.id).toBe(father.id);
    expect(removed.promotedPrimaryMember?.isPrimaryContact).toBe(true);
    expect(removed.parent.membersCount).toBe(1);

    const [motherUserRow] = await adminDb
      .select()
      .from(users)
      .where(eq(users.id, mother.userId));
    expect(motherUserRow?.isActive).toBe(false);

    // Attempting to remove the last remaining member returns 422
    const lastRemoveRes = await app.inject({
      method: 'DELETE',
      url: `/api/v1/parents/${created.id}/members/${father.id}`,
      headers: { cookie: dinaCookie },
    });
    expect(lastRemoveRes.statusCode).toBe(422);
  });

  it('atomically creates student + inline multi-member newParent and rolls back on duplicate NIS', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students',
      headers: { cookie: dinaCookie },
      payload: {
        newParent: {
          familyLabel: 'Keluarga Kaurrany',
          members: [
            {
              fullName: 'Ibu Rara',
              phoneWhatsapp: '081200001111',
              email: 'rara.mother@example.com',
              relationship: 'MOTHER',
            },
            {
              fullName: 'Ayah Rara',
              phoneWhatsapp: '081200001112',
              email: 'rara.father@example.com',
              relationship: 'FATHER',
            },
          ],
        },
        primaryTeacherId: marlinneId,
        nis: 'SS070280002',
        fullName: 'Leandra Mathilda Kaurrany',
        nickname: 'Rara',
        gender: 'P',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 4',
        activeSakamotoGradeId: gradeG4Id,
        bookLanguage: 'ID',
        classType: 'REGULAR',
      },
    });
    expect(createRes.statusCode).toBe(201);
    const created = studentDetailSchema.parse(createRes.json());
    expect(created.nis).toBe('SS070280002');
    expect(created.parentMembersCount).toBe(2);
    expect(created.parent.members.every((m) => m.emailVerified === true)).toBe(true);

    // Trigger duplicate NIS with inline newParent -> users, parent_members & parents all roll back
    const failRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students',
      headers: { cookie: dinaCookie },
      payload: {
        newParent: {
          members: [
            {
              fullName: 'Ibu Orphan',
              phoneWhatsapp: '081200009999',
              email: 'orphan@example.com',
            },
          ],
        },
        nis: 'ss070280002', // case-insensitive duplicate
        fullName: 'Siswa Duplicate',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 4',
        activeSakamotoGradeId: gradeG4Id,
        bookLanguage: 'ID',
      },
    });
    expect(failRes.statusCode).toBe(409);

    const orphanUsers = await adminDb
      .select()
      .from(users)
      .where(eq(users.phoneWhatsapp, '+6281200009999'));
    expect(orphanUsers).toHaveLength(0);
    expect(await adminDb.select().from(parents)).toHaveLength(1);
    expect(await adminDb.select().from(parentMembers)).toHaveLength(2);
  });

  it('gives BOTH Mother and Father independent login/impersonation access to the same siblings under non-recursive RLS', async () => {
    const pTkiRes = await app.inject({
      method: 'POST',
      url: '/api/v1/parents',
      headers: { cookie: dinaCookie },
      payload: {
        familyLabel: 'Keluarga Rara',
        notes: 'RAHASIABISNIS',
        members: [
          {
            fullName: 'Ibu Rara TKI',
            phoneWhatsapp: '081200000101',
            email: 'ibu.rara@tki.id',
            relationship: 'MOTHER',
            isPrimaryContact: true,
          },
          {
            fullName: 'Ayah Rara TKI',
            phoneWhatsapp: '081200000102',
            email: 'ayah.rara@tki.id',
            relationship: 'FATHER',
            isPrimaryContact: false,
          },
        ],
      },
    });
    const pTki = parentDetailSchema.parse(pTkiRes.json());
    const mother = pTki.members.find((m) => m.relationship === 'MOTHER')!;
    const father = pTki.members.find((m) => m.relationship === 'FATHER')!;

    const s1Res = await app.inject({
      method: 'POST',
      url: '/api/v1/students',
      headers: { cookie: dinaCookie },
      payload: {
        parentId: pTki.id,
        primaryTeacherId: marlinneId,
        nis: 'TKI-001',
        fullName: 'Rara TKI',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 4',
        activeSakamotoGradeId: gradeG4Id,
        bookLanguage: 'ID',
        uptNotes: 'INTERNAL_UPT_TKI',
      },
    });
    const s1 = studentDetailSchema.parse(s1Res.json());

    await app.inject({
      method: 'POST',
      url: '/api/v1/students',
      headers: { cookie: dinaCookie },
      payload: {
        parentId: pTki.id,
        primaryTeacherId: shofiId,
        nis: 'TKI-002',
        fullName: 'Raka TKI',
        schoolLevel: 'TK',
        formalSchoolGrade: 'TK',
        activeSakamotoGradeId: gradeTkId,
        bookLanguage: 'BILINGUAL',
        isUptExempt: true,
      },
    });

    // KBP family & student
    const pKbpRes = await app.inject({
      method: 'POST',
      url: '/api/v1/parents',
      headers: { cookie: bellaCookie },
      payload: {
        members: [{ fullName: 'Pak David KBP', phoneWhatsapp: '081200000202', relationship: 'FATHER' }],
      },
    });
    const pKbp = parentDetailSchema.parse(pKbpRes.json());
    const sKbpRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students',
      headers: { cookie: bellaCookie },
      payload: {
        parentId: pKbp.id,
        primaryTeacherId: winnaId,
        nis: 'KBP-001',
        fullName: 'David KBP',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 3',
        activeSakamotoGradeId: gradeG3Id,
        bookLanguage: 'EN',
      },
    });
    const sKbp = studentDetailSchema.parse(sKbpRes.json());

    // Search /students by Father's name or phone matches BOTH siblings
    const searchByFather = paginatedStudentsResponseSchema.parse(
      (
        await app.inject({
          method: 'GET',
          url: '/api/v1/students?search=Ayah+Rara',
          headers: { cookie: dinaCookie },
        })
      ).json(),
    );
    expect(searchByFather.meta.total).toBe(2);

    // Cross-branch RLS check for TKI Admin & OWNER
    expect(
      (await app.inject({ method: 'GET', url: `/api/v1/parents/${pKbp.id}`, headers: { cookie: dinaCookie } })).statusCode,
    ).toBe(404);
    expect(
      (await app.inject({ method: 'GET', url: `/api/v1/students/${sKbp.id}`, headers: { cookie: dinaCookie } })).statusCode,
    ).toBe(404);
    expect(
      paginatedStudentsResponseSchema.parse(
        (await app.inject({ method: 'GET', url: '/api/v1/students', headers: { cookie: ownerCookie } })).json(),
      ).meta.total,
    ).toBe(3);

    // GET /api/v1/parents returns lightweight children sorted alphabetically and scoped by RLS
    const tkiParentsList = paginatedParentsResponseSchema.parse(
      (await app.inject({ method: 'GET', url: '/api/v1/parents', headers: { cookie: dinaCookie } })).json(),
    );
    expect(tkiParentsList.data).toHaveLength(1);
    expect(tkiParentsList.data[0]?.children.map((c) => c.fullName)).toEqual([
      'Raka TKI',
      'Rara TKI',
    ]);

    // Soft-deleted students must be excluded from GET /api/v1/parents children list
    const s2 = tkiParentsList.data[0]!.children.find((c) => c.fullName === 'Raka TKI')!;
    expect(
      (await app.inject({ method: 'DELETE', url: `/api/v1/students/${s2.id}`, headers: { cookie: dinaCookie } })).statusCode,
    ).toBe(204);
    const tkiParentsAfterDelete = paginatedParentsResponseSchema.parse(
      (await app.inject({ method: 'GET', url: '/api/v1/parents', headers: { cookie: dinaCookie } })).json(),
    );
    expect(tkiParentsAfterDelete.data[0]?.children.map((c) => c.fullName)).toEqual(['Rara TKI']);
    await app.inject({
      method: 'POST',
      url: `/api/v1/students/${s2.id}/restore`,
      headers: { cookie: dinaCookie },
    });

    // Teacher Backup Mode
    expect(
      paginatedStudentsResponseSchema.parse(
        (await app.inject({ method: 'GET', url: '/api/v1/students?onlyMyStudents=true', headers: { cookie: marlinneCookie } })).json(),
      ).meta.total,
    ).toBe(1);
    expect(
      paginatedStudentsResponseSchema.parse(
        (await app.inject({ method: 'GET', url: '/api/v1/students?onlyMyStudents=false', headers: { cookie: marlinneCookie } })).json(),
      ).meta.total,
    ).toBe(2);
    expect(
      (await app.inject({ method: 'PATCH', url: `/api/v1/students/${s1.id}`, headers: { cookie: marlinneCookie }, payload: { nickname: 'Blocked' } })).statusCode,
    ).toBe(403);

    // Direct session for Mother
    const motherCookie = await issueSessionCookie(mother.userId);
    const motherMe = parentMeResponseSchema.parse(
      (await app.inject({ method: 'GET', url: '/api/v1/parents/me', headers: { cookie: motherCookie } })).json(),
    );
    expect(motherMe.currentMember.relationship).toBe('MOTHER');
    expect(motherMe.coGuardians).toEqual([
      { fullName: 'Ayah Rara TKI', relationship: 'FATHER', isPrimaryContact: false },
    ]);
    expect(motherMe.children).toHaveLength(2);
    expect('notes' in motherMe).toBe(false);

    // Direct session for Father sees EXACT same 2 siblings and NO KBP children
    const fatherCookie = await issueSessionCookie(father.userId);
    const fatherMe = parentMeResponseSchema.parse(
      (await app.inject({ method: 'GET', url: '/api/v1/parents/me', headers: { cookie: fatherCookie } })).json(),
    );
    expect(fatherMe.currentMember.relationship).toBe('FATHER');
    expect(fatherMe.coGuardians).toEqual([
      { fullName: 'Ibu Rara TKI', relationship: 'MOTHER', isPrimaryContact: true },
    ]);
    expect(fatherMe.children).toHaveLength(2);

    const fatherStudents = paginatedStudentsResponseSchema.parse(
      (await app.inject({ method: 'GET', url: '/api/v1/students', headers: { cookie: fatherCookie } })).json(),
    );
    expect(fatherStudents.meta.total).toBe(2);
    expect(fatherStudents.data.every((st) => st.uptNotes === null)).toBe(true);
    expect(
      (await app.inject({ method: 'GET', url: `/api/v1/students/${sKbp.id}`, headers: { cookie: fatherCookie } })).statusCode,
    ).toBe(404);

    // Impersonating Father as TKI Admin also works cleanly
    const impStart = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/impersonation/start',
      headers: { cookie: dinaCookie },
      payload: { targetUserId: father.userId, reason: 'Cek portal Ayah' },
    });
    expect(impStart.statusCode).toBe(200);
    const impMe = parentMeResponseSchema.parse(
      (await app.inject({ method: 'GET', url: '/api/v1/parents/me', headers: { cookie: dinaCookie } })).json(),
    );
    expect(impMe.currentMember.userId).toBe(father.userId);
    expect(impMe.children).toHaveLength(2);
  });

  it('enforces RB-REG-04, RB-REG-05, UPT_WORKSHEET attachment, and soft-delete / restore', async () => {
    const pRes = await app.inject({
      method: 'POST',
      url: '/api/v1/parents',
      headers: { cookie: dinaCookie },
      payload: { members: [{ fullName: 'Wali Uji', phoneWhatsapp: '081200003333' }] },
    });
    const p = parentDetailSchema.parse(pRes.json());

    const downgradeRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students',
      headers: { cookie: dinaCookie },
      payload: {
        parentId: p.id,
        fullName: 'Anak Downgrade',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 4',
        activeSakamotoGradeId: gradeG3Id,
        bookLanguage: 'ID',
      },
    });
    expect(downgradeRes.statusCode).toBe(422);

    const mp = buildMultipart(
      { category: 'UPT_WORKSHEET', branchId: tkiId },
      { filename: 'upt-scan.png', contentType: 'image/png', content: PNG_BYTES },
    );
    const uploadRes = await app.inject({
      method: 'POST',
      url: '/api/v1/storage/upload',
      headers: { cookie: dinaCookie, ...mp.headers },
      payload: mp.payload,
    });
    expect(uploadRes.statusCode).toBe(201);
    const uploaded = uploadStorageResponseSchema.parse(uploadRes.json());

    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students',
      headers: { cookie: dinaCookie },
      payload: {
        parentId: p.id,
        fullName: 'Anak Grade 3',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 3',
        activeSakamotoGradeId: gradeG3Id,
        bookLanguage: 'ID',
        uptTestedAt: '2026-10-10',
        uptWorksheetUrl: uploaded.objectKey,
      },
    });
    expect(createRes.statusCode).toBe(201);
    const student = studentDetailSchema.parse(createRes.json());
    expect(student.uptWorksheetSignedUrl).toBeTruthy();

    const patchRes = await app.inject({
      method: 'PATCH',
      url: `/api/v1/students/${student.id}`,
      headers: { cookie: dinaCookie },
      payload: { formalSchoolGrade: 'Grade 4' },
    });
    expect(patchRes.statusCode).toBe(200);
    expect(studentDetailSchema.parse(patchRes.json()).activeSakamotoGradeCode).toBe('SD_G3');

    const delRes = await app.inject({
      method: 'DELETE',
      url: `/api/v1/students/${student.id}`,
      headers: { cookie: dinaCookie },
    });
    expect(delRes.statusCode).toBe(204);

    const restoreRes = await app.inject({
      method: 'POST',
      url: `/api/v1/students/${student.id}/restore`,
      headers: { cookie: dinaCookie },
    });
    expect(restoreRes.statusCode).toBe(200);
    expect(studentDetailSchema.parse(restoreRes.json()).deletedAt).toBeNull();
  });
});
