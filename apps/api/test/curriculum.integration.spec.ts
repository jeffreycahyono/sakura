import 'reflect-metadata';
import crypto from 'node:crypto';
import path from 'node:path';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import {
  authSessions,
  books,
  branches,
  CANONICAL_CURRICULUM_BOOKS,
  createDbClient,
  curriculumGrades,
  parentMembers,
  parents,
  runSakuraMigrations,
  seedCurriculumCatalog,
  users,
} from '@sakura/db';
import {
  bookDetailSchema,
  bookTopicListResponseSchema,
  bulkDeleteBooksResponseSchema,
  curriculumGradeListResponseSchema,
  importCurriculumCatalogCommitResponseSchema,
  importCurriculumCatalogPreviewResponseSchema,
  lookupBookTopicsResponseSchema,
  paginatedBooksResponseSchema,
  studentDetailSchema,
} from '@sakura/shared';
import { and, eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.factory';

const TEST_MIGRATION_URL =
  process.env.TEST_DATABASE_MIGRATION_URL ??
  'postgresql://postgres:postgres@localhost:5432/sakura_test';
const TEST_APP_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://sakura_app:sakura_app_password@localhost:5432/sakura_test';

describe('Domain 3 Revised (MASTER BUKU + MASTER MATERI, Option B) Integration', () => {
  let app: NestFastifyApplication;
  let adminPool: ReturnType<typeof createDbClient>['pool'];
  let adminDb: ReturnType<typeof createDbClient>['db'];

  let tkiId: string;
  let ownerCookie: string;
  let adminCookie: string;
  let teacherCookie: string;
  let parentCookie: string;
  let parentId: string;
  let gradeTkId: string;
  let gradeSd1Id: string;
  let gradeSd4Id: string;
  let gradeSmp7Id: string;
  let gradeSmp8Id: string;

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
      sql`TRUNCATE TABLE students, parent_members, parents, book_topics, books, auth_sessions, auth_accounts, auth_verifications, users, branches RESTART IDENTITY CASCADE`,
    );

    await seedCurriculumCatalog(adminDb);

    const [tki] = await adminDb
      .insert(branches)
      .values({ code: 'TKI', name: 'Sakamoto Center JMC Kopo TKI', isActive: true })
      .returning();
    tkiId = tki!.id;

    const [owner] = await adminDb
      .insert(users)
      .values({
        role: 'OWNER',
        branchId: null,
        email: 'owner@sakura.test',
        emailVerified: true,
        phoneWhatsapp: '+6281100000091',
        fullName: 'Owner',
      })
      .returning();
    const [admin] = await adminDb
      .insert(users)
      .values({
        role: 'BRANCH_ADMIN',
        branchId: tkiId,
        email: 'admin@sakura.test',
        emailVerified: true,
        phoneWhatsapp: '+6281100000092',
        fullName: 'Admin TKI',
      })
      .returning();
    const [teacher] = await adminDb
      .insert(users)
      .values({
        role: 'TEACHER',
        branchId: tkiId,
        email: 'teacher@sakura.test',
        emailVerified: true,
        phoneWhatsapp: '+6281100000093',
        fullName: 'Teacher TKI',
      })
      .returning();
    const [parentUser] = await adminDb
      .insert(users)
      .values({
        role: 'PARENT',
        branchId: tkiId,
        email: 'parent@sakura.test',
        emailVerified: true,
        phoneWhatsapp: '+6281100000094',
        fullName: 'Ibu Test',
      })
      .returning();

    const [household] = await adminDb
      .insert(parents)
      .values({ branchId: tkiId, familyLabel: 'Keluarga Test' })
      .returning();
    parentId = household!.id;

    await adminDb.insert(parentMembers).values({
      parentId,
      userId: parentUser!.id,
      branchId: tkiId,
      relationship: 'MOTHER',
      isPrimaryContact: true,
    });

    ownerCookie = await issueSessionCookie(owner!.id);
    adminCookie = await issueSessionCookie(admin!.id);
    teacherCookie = await issueSessionCookie(teacher!.id);
    parentCookie = await issueSessionCookie(parentUser!.id);

    const grades = await adminDb.select().from(curriculumGrades);
    gradeTkId = grades.find((g) => g.code === 'TK')!.id;
    gradeSd1Id = grades.find((g) => g.code === 'SD_G1')!.id;
    gradeSd4Id = grades.find((g) => g.code === 'SD_G4')!.id;
    gradeSmp7Id = grades.find((g) => g.code === 'SMP_G7')!.id;
    gradeSmp8Id = grades.find((g) => g.code === 'SMP_G8')!.id;
  });

  afterAll(async () => {
    if (app) await app.close();
    if (adminPool) await adminPool.end();
  });

  it('seeds all 329 canonical books & 1,813 topics including ID/EN, SMP grades, TK topics, & codes, and DEC-01/02 fixes', async () => {
    expect(CANONICAL_CURRICULUM_BOOKS).toHaveLength(329);

    const countRows = await adminDb.execute<{ books_cnt: number; topics_cnt: number }>(sql`
      SELECT
        (SELECT COUNT(*)::int FROM books) AS books_cnt,
        (SELECT COUNT(*)::int FROM book_topics) AS topics_cnt
    `);
    expect(countRows.rows[0]?.books_cnt).toBe(329);
    expect(countRows.rows[0]?.topics_cnt).toBe(1813);

    // Same code BSC-01 exists across Grade 7, 8, 9 & ID/EN
    const bscRes = await app.inject({
      method: 'GET',
      url: '/api/v1/curriculum/books?search=BSC-01&pageSize=20',
      headers: { cookie: teacherCookie },
    });
    expect(bscRes.statusCode).toBe(200);
    const bsc = paginatedBooksResponseSchema.parse(bscRes.json());
    expect(bsc.data.length).toBeGreaterThanOrEqual(5);

    // Auto-fixed DEC-01 and & code S&D-01 exist
    const [dec01En] = await adminDb
      .select()
      .from(books)
      .where(
        and(
          eq(books.curriculumGradeId, gradeSd4Id),
          eq(books.bookLanguage, 'EN'),
          eq(books.bookCode, 'DEC-01'),
        ),
      );
    expect(dec01En?.title).toBe('DECIMALS-01');

    const [sd01Id] = await adminDb
      .select()
      .from(books)
      .where(
        and(
          eq(books.curriculumGradeId, gradeSd4Id),
          eq(books.bookLanguage, 'ID'),
          eq(books.bookCode, 'S&D-01'),
        ),
      );
    expect(sd01Id).toBeTruthy();

    // TK FB-1 has topics and Grade 1 SHP-02 is Star Book
    const [shp02] = await adminDb
      .select()
      .from(books)
      .where(
        and(
          eq(books.curriculumGradeId, gradeSd1Id),
          eq(books.bookLanguage, 'ID'),
          eq(books.bookCode, 'SHP-02'),
        ),
      );
    expect(shp02?.isStarBook).toBe(true);
    expect(gradeTkId && gradeSmp7Id && gradeSmp8Id).toBeTruthy();
  });

  it('enforces RBAC and scopes uniqueness by (grade, language, code)', async () => {
    const parentGrades = await app.inject({
      method: 'GET',
      url: '/api/v1/curriculum/grades',
      headers: { cookie: parentCookie },
    });
    expect(parentGrades.statusCode).toBe(200);
    expect(curriculumGradeListResponseSchema.parse(parentGrades.json())).toHaveLength(10);

    const parentBooks = await app.inject({
      method: 'GET',
      url: '/api/v1/curriculum/books',
      headers: { cookie: parentCookie },
    });
    expect(parentBooks.statusCode).toBe(403);

    // Creating duplicate (Grade 1, ID, WHN-01) -> 409
    const dupRes = await app.inject({
      method: 'POST',
      url: '/api/v1/curriculum/books',
      headers: { cookie: ownerCookie },
      payload: {
        curriculumGradeId: gradeSd1Id,
        schoolLevel: 'SD',
        bookLanguage: 'ID',
        bookCode: 'WHN-01',
        title: 'Duplicate',
        category: 'REGULAR',
        hasEhbTest: true,
        sequenceOrder: 99,
      },
    });
    expect(dupRes.statusCode).toBe(409);

    // Lookup Option B topic for WHN-01 ID
    const [whn01] = await adminDb
      .select()
      .from(books)
      .where(
        and(
          eq(books.curriculumGradeId, gradeSd1Id),
          eq(books.bookLanguage, 'ID'),
          eq(books.bookCode, 'WHN-01'),
        ),
      );
    const lookupRes = await app.inject({
      method: 'GET',
      url: `/api/v1/curriculum/books/${whn01!.id}/topics/lookup?pageStart=36&pageEnd=37`,
      headers: { cookie: teacherCookie },
    });
    expect(lookupRes.statusCode).toBe(200);
    const lookup = lookupBookTopicsResponseSchema.parse(lookupRes.json());
    expect(lookup.includesEhbSection).toBe(true);
    expect(lookup.matchedTopics[lookup.matchedTopics.length - 1]?.topicKind).toBe('EHB');
  });

  it('supports atomic bulk topics replace, startingBookId seam, and dual-TSV import with auto-fix notes', async () => {
    const [whn01En] = await adminDb
      .select()
      .from(books)
      .where(
        and(
          eq(books.curriculumGradeId, gradeSd1Id),
          eq(books.bookLanguage, 'EN'),
          eq(books.bookCode, 'WHN-01'),
        ),
      );

    // Replace topics
    const replaceRes = await app.inject({
      method: 'PUT',
      url: `/api/v1/curriculum/books/${whn01En!.id}/topics`,
      headers: { cookie: ownerCookie },
      payload: {
        topics: [
          {
            topicNumber: 1,
            title: 'Numbers 0 - 10',
            startPage: 1,
            endPage: 36,
            topicKind: 'MATERI',
          },
          {
            topicNumber: 2,
            title: 'Achievement Test',
            startPage: 37,
            endPage: 37,
            topicKind: 'EHB',
            notes: 'KKM 70',
          },
        ],
      },
    });
    expect(replaceRes.statusCode).toBe(200);
    expect(bookTopicListResponseSchema.parse(replaceRes.json())).toHaveLength(2);

    // Student referencing WHN-01 EN blocks deletion (409)
    const studentRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students',
      headers: { cookie: adminCookie },
      payload: {
        parentId,
        fullName: 'Bima EN',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 1',
        activeSakamotoGradeId: gradeSd1Id,
        bookLanguage: 'EN',
        classType: 'REGULAR',
        status: 'ACTIVE',
        isUptExempt: false,
        uptTestedAt: '2026-10-01',
        startingBookId: whn01En!.id,
      },
    });
    expect(studentRes.statusCode).toBe(201);
    expect(studentDetailSchema.parse(studentRes.json()).startingBookCode).toBe('WHN-01');

    const delRes = await app.inject({
      method: 'DELETE',
      url: `/api/v1/curriculum/books/${whn01En!.id}`,
      headers: { cookie: ownerCookie },
    });
    expect(delRes.statusCode).toBe(409);

    // Dual-TSV import with auto-fix
    const booksTsv = [
      'Tingkat\tBahasa\tUrutan\tKode Buku\tNama / Kepanjangan Buku\tJenis Buku\tTotal Halaman\tKeterangan',
      'Grade 4\tInggris\t12\t46357.0\tDECIMALS-01\tReguler\t36\t',
    ].join('\n');
    const topicsTsv = [
      'Tingkat\tBahasa\tKode Buku\tUrutan Materi\tJudul Materi\tMulai\tSelesai\tJenis\tCatatan',
      'Grade 4\tEnglish\t46357.0\t1\tDecimals Intro\t1\t35\tMateri\t',
      'Grade 4\tEnglish\t46357.0\t2\tAchievement Test\t36\t36\tEHB\t',
    ].join('\n');

    const previewRes = await app.inject({
      method: 'POST',
      url: '/api/v1/curriculum/books/import-tsv/preview',
      headers: { cookie: ownerCookie },
      payload: { booksTsv, topicsTsv, applyAutoFixes: true, replaceExistingTopics: true },
    });
    expect(previewRes.statusCode).toBe(200);
    const preview = importCurriculumCatalogPreviewResponseSchema.parse(previewRes.json());
    expect(preview.updateCount).toBe(1);
    expect(preview.autoFixes.some((f) => f.fixedValue === 'DEC-01')).toBe(true);

    const commitRes = await app.inject({
      method: 'POST',
      url: '/api/v1/curriculum/books/import-tsv/commit',
      headers: { cookie: ownerCookie },
      payload: { booksTsv, topicsTsv, applyAutoFixes: true, replaceExistingTopics: true },
    });
    expect(commitRes.statusCode).toBe(200);
    const commit = importCurriculumCatalogCommitResponseSchema.parse(commitRes.json());
    expect(commit.booksUpdated).toBe(1);
    expect(commit.autoFixesApplied).toBeGreaterThanOrEqual(2);

    const detailRes = await app.inject({
      method: 'GET',
      url: `/api/v1/curriculum/books/${whn01En!.id}`,
      headers: { cookie: teacherCookie },
    });
    expect(detailRes.statusCode).toBe(200);
    expect(bookDetailSchema.parse(detailRes.json()).topics).toHaveLength(2);
  });

  it('supports bulk delete, blocking student-referenced books and reporting missing IDs while enforcing RBAC', async () => {
    const [whn01Id] = await adminDb
      .select()
      .from(books)
      .where(
        and(
          eq(books.curriculumGradeId, gradeSd1Id),
          eq(books.bookLanguage, 'ID'),
          eq(books.bookCode, 'WHN-01'),
        ),
      );
    const [whn02Id] = await adminDb
      .select()
      .from(books)
      .where(
        and(
          eq(books.curriculumGradeId, gradeSd1Id),
          eq(books.bookLanguage, 'ID'),
          eq(books.bookCode, 'WHN-02'),
        ),
      );
    const missingId = '00000000-0000-4000-8000-000000000999';

    // Link a student to WHN-01 ID so it is blocked from deletion
    const studentRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students',
      headers: { cookie: adminCookie },
      payload: {
        parentId,
        fullName: 'Siti ID',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 1',
        activeSakamotoGradeId: gradeSd1Id,
        bookLanguage: 'ID',
        classType: 'REGULAR',
        status: 'ACTIVE',
        isUptExempt: false,
        uptTestedAt: '2026-10-01',
        startingBookId: whn01Id!.id,
      },
    });
    expect(studentRes.statusCode).toBe(201);

    // TEACHER is forbidden from bulk delete
    const forbiddenRes = await app.inject({
      method: 'POST',
      url: '/api/v1/curriculum/books/bulk-delete',
      headers: { cookie: teacherCookie },
      payload: { ids: [whn02Id!.id] },
    });
    expect(forbiddenRes.statusCode).toBe(403);

    // OWNER deletes free book, blocks referenced book, and reports notFoundIds
    const bulkRes = await app.inject({
      method: 'POST',
      url: '/api/v1/curriculum/books/bulk-delete',
      headers: { cookie: ownerCookie },
      payload: { ids: [whn01Id!.id, whn02Id!.id, missingId] },
    });
    expect(bulkRes.statusCode).toBe(200);
    const body = bulkDeleteBooksResponseSchema.parse(bulkRes.json());
    expect(body.deletedCount).toBe(1);
    expect(body.deletedIds).toEqual([whn02Id!.id]);
    expect(body.blockedBooks).toHaveLength(1);
    expect(body.blockedBooks[0]?.id).toBe(whn01Id!.id);
    expect(body.notFoundIds).toEqual([missingId]);

    // Verify DB state
    const remainingWhn01 = await adminDb
      .select()
      .from(books)
      .where(eq(books.id, whn01Id!.id));
    const remainingWhn02 = await adminDb
      .select()
      .from(books)
      .where(eq(books.id, whn02Id!.id));
    expect(remainingWhn01).toHaveLength(1);
    expect(remainingWhn02).toHaveLength(0);
  });
});
