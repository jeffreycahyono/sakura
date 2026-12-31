import 'reflect-metadata';
import crypto from 'node:crypto';
import path from 'node:path';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import {
  authSessions,
  branches,
  createDbClient,
  curriculumGrades,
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

describe('Domain 2 Students & Parents API + Real PostgreSQL RLS Integration', () => {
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
      sql`TRUNCATE TABLE storage_objects, student_branch_transfers, students, parents, security_audit_logs, impersonation_audit_logs, auth_sessions, auth_accounts, auth_verifications, rooms, users, branches RESTART IDENTITY CASCADE`,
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

  it('creates parents via Eager User Creation with emailVerified=true and prevents orphan users on duplicate', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/parents',
      headers: { cookie: dinaCookie },
      payload: {
        fullName: 'Ibu Rara',
        phoneWhatsapp: '0812-3456-7890',
        email: 'Ibu.Rara@Example.com',
        phoneSecondary: '081234567891 (Ayah)',
        address: 'TKI Blok I No. 37',
        notes: 'Catatan internal admin',
      },
    });
    expect(createRes.statusCode).toBe(201);
    const created = parentDetailSchema.parse(createRes.json());
    expect(created.branchId).toBe(tkiId);
    expect(created.phoneWhatsapp).toBe('+6281234567890');
    expect(created.email).toBe('ibu.rara@example.com');
    expect(created.emailVerified).toBe(true);

    // Duplicate email must return 409 without creating an orphan user row
    const dupRes = await app.inject({
      method: 'POST',
      url: '/api/v1/parents',
      headers: { cookie: dinaCookie },
      payload: {
        fullName: 'Ibu Duplicate',
        phoneWhatsapp: '081299998888',
        email: 'ibu.rara@example.com',
      },
    });
    expect(dupRes.statusCode).toBe(409);
    const dupUser = await adminDb
      .select()
      .from(users)
      .where(eq(users.phoneWhatsapp, '+6281299998888'));
    expect(dupUser).toHaveLength(0);

    // Clearing email sets emailVerified = false; setting new email sets emailVerified = true
    const clearRes = await app.inject({
      method: 'PATCH',
      url: `/api/v1/parents/${created.id}`,
      headers: { cookie: dinaCookie },
      payload: { email: '' },
    });
    expect(clearRes.statusCode).toBe(200);
    expect(parentDetailSchema.parse(clearRes.json()).emailVerified).toBe(false);

    const setRes = await app.inject({
      method: 'PATCH',
      url: `/api/v1/parents/${created.id}`,
      headers: { cookie: dinaCookie },
      payload: { email: 'new.rara@example.com' },
    });
    expect(setRes.statusCode).toBe(200);
    const updated = parentDetailSchema.parse(setRes.json());
    expect(updated.email).toBe('new.rara@example.com');
    expect(updated.emailVerified).toBe(true);
  });

  it('atomically creates student + inline newParent and rolls back on duplicate NIS', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students',
      headers: { cookie: dinaCookie },
      payload: {
        newParent: {
          fullName: 'Ibu Rara',
          phoneWhatsapp: '081200001111',
          email: 'rara.inline@example.com',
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
    expect(created.parent.emailVerified).toBe(true);
    expect(created.primaryTeacherId).toBe(marlinneId);

    // Trigger duplicate NIS with a new inline parent -> both users & parents must roll back
    const failRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students',
      headers: { cookie: dinaCookie },
      payload: {
        newParent: {
          fullName: 'Ibu Orphan',
          phoneWhatsapp: '081200009999',
          email: 'orphan@example.com',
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
    const allParents = await adminDb.select().from(parents);
    expect(allParents).toHaveLength(1);
  });

  it('enforces multi-branch RLS isolation, Teacher Backup Mode, and Parent Portal scoping + Impersonation', async () => {
    // Seed TKI family with 2 siblings under Ms. Marlinne & 1 student under Ms. Shofi
    const pTkiRes = await app.inject({
      method: 'POST',
      url: '/api/v1/parents',
      headers: { cookie: dinaCookie },
      payload: {
        fullName: 'Ibu Rara TKI',
        phoneWhatsapp: '081200000101',
        email: 'ibu.rara@tki.id',
        notes: 'RAHASIABISNIS',
      },
    });
    const pTki = parentDetailSchema.parse(pTkiRes.json());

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

    const s2Res = await app.inject({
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
    expect(s2Res.statusCode).toBe(201);

    // Seed KBP family & student
    const pKbpRes = await app.inject({
      method: 'POST',
      url: '/api/v1/parents',
      headers: { cookie: bellaCookie },
      payload: {
        fullName: 'Pak David KBP',
        phoneWhatsapp: '081200000202',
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

    // 1. TKI Admin cannot read KBP parent/student or assign KBP teacher
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/api/v1/parents/${pKbp.id}`,
          headers: { cookie: dinaCookie },
        })
      ).statusCode,
    ).toBe(404);
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/api/v1/students/${sKbp.id}`,
          headers: { cookie: dinaCookie },
        })
      ).statusCode,
    ).toBe(404);
    const badTeacherRes = await app.inject({
      method: 'PATCH',
      url: `/api/v1/students/${s1.id}`,
      headers: { cookie: dinaCookie },
      payload: { primaryTeacherId: winnaId },
    });
    expect(badTeacherRes.statusCode).toBe(422);

    // 2. OWNER sees both branches
    const ownerStudents = paginatedStudentsResponseSchema.parse(
      (
        await app.inject({
          method: 'GET',
          url: '/api/v1/students',
          headers: { cookie: ownerCookie },
        })
      ).json(),
    );
    expect(ownerStudents.meta.total).toBe(3);

    const ownerParents = paginatedParentsResponseSchema.parse(
      (
        await app.inject({
          method: 'GET',
          url: '/api/v1/parents',
          headers: { cookie: ownerCookie },
        })
      ).json(),
    );
    expect(ownerParents.meta.total).toBe(2);

    // 3. Teacher Backup Mode: Ms. Marlinne sees 1 own student, 2 TKI students, 0 KBP, mutations 403
    const myStudents = paginatedStudentsResponseSchema.parse(
      (
        await app.inject({
          method: 'GET',
          url: '/api/v1/students?onlyMyStudents=true',
          headers: { cookie: marlinneCookie },
        })
      ).json(),
    );
    expect(myStudents.meta.total).toBe(1);
    expect(myStudents.data[0]?.nis).toBe('TKI-001');

    const branchStudents = paginatedStudentsResponseSchema.parse(
      (
        await app.inject({
          method: 'GET',
          url: '/api/v1/students?onlyMyStudents=false',
          headers: { cookie: marlinneCookie },
        })
      ).json(),
    );
    expect(branchStudents.meta.total).toBe(2);

    expect(
      (
        await app.inject({
          method: 'PATCH',
          url: `/api/v1/students/${s1.id}`,
          headers: { cookie: marlinneCookie },
          payload: { nickname: 'Blocked' },
        })
      ).statusCode,
    ).toBe(403);

    // 4. Parent RLS & "Login As Parent" Impersonation
    const impStart = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/impersonation/start',
      headers: { cookie: dinaCookie },
      payload: { targetUserId: pTki.userId, reason: 'Cek portal orang tua' },
    });
    expect(impStart.statusCode).toBe(200);

    const meRes = await app.inject({
      method: 'GET',
      url: '/api/v1/parents/me',
      headers: { cookie: dinaCookie },
    });
    expect(meRes.statusCode).toBe(200);
    const me = parentMeResponseSchema.parse(meRes.json());
    expect(me.children).toHaveLength(2);
    expect('notes' in me).toBe(false);
    expect(me.children.some((c) => c.primaryTeacherName === 'Marlinne')).toBe(true);

    const parentStudentsRes = await app.inject({
      method: 'GET',
      url: '/api/v1/students',
      headers: { cookie: dinaCookie },
    });
    expect(parentStudentsRes.statusCode).toBe(200);
    const parentStudents = paginatedStudentsResponseSchema.parse(parentStudentsRes.json());
    expect(parentStudents.meta.total).toBe(2);
    expect(parentStudents.data.every((st) => st.uptNotes === null)).toBe(true);

    // Cannot access KBP child while impersonating TKI parent
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/api/v1/students/${sKbp.id}`,
          headers: { cookie: dinaCookie },
        })
      ).statusCode,
    ).toBe(404);
  });

  it('enforces RB-REG-04, RB-REG-05, UPT_WORKSHEET attachment, and soft-delete / restore', async () => {
    const pRes = await app.inject({
      method: 'POST',
      url: '/api/v1/parents',
      headers: { cookie: dinaCookie },
      payload: { fullName: 'Wali Uji', phoneWhatsapp: '081200003333' },
    });
    const p = parentDetailSchema.parse(pRes.json());

    // RB-REG-04: Grade 4 student cannot start at SD_G3 on registration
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

    // Upload UPT worksheet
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

    // Valid enrollment with UPT worksheet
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

    // RB-REG-05: Enrolled student can advance formal grade while continuing SD_G3
    const patchRes = await app.inject({
      method: 'PATCH',
      url: `/api/v1/students/${student.id}`,
      headers: { cookie: dinaCookie },
      payload: { formalSchoolGrade: 'Grade 4' },
    });
    expect(patchRes.statusCode).toBe(200);
    expect(studentDetailSchema.parse(patchRes.json()).activeSakamotoGradeCode).toBe('SD_G3');

    // Soft delete & restore
    const delRes = await app.inject({
      method: 'DELETE',
      url: `/api/v1/students/${student.id}`,
      headers: { cookie: dinaCookie },
    });
    expect(delRes.statusCode).toBe(204);

    const hiddenList = paginatedStudentsResponseSchema.parse(
      (
        await app.inject({
          method: 'GET',
          url: '/api/v1/students',
          headers: { cookie: dinaCookie },
        })
      ).json(),
    );
    expect(hiddenList.meta.total).toBe(0);

    const deletedList = paginatedStudentsResponseSchema.parse(
      (
        await app.inject({
          method: 'GET',
          url: '/api/v1/students?includeDeleted=true',
          headers: { cookie: dinaCookie },
        })
      ).json(),
    );
    expect(deletedList.meta.total).toBe(1);

    const restoreRes = await app.inject({
      method: 'POST',
      url: `/api/v1/students/${student.id}/restore`,
      headers: { cookie: dinaCookie },
    });
    expect(restoreRes.statusCode).toBe(200);
    expect(studentDetailSchema.parse(restoreRes.json()).deletedAt).toBeNull();
  });
});
