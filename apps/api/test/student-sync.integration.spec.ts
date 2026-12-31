import 'reflect-metadata';
import crypto from 'node:crypto';
import fs from 'node:fs';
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
  students,
  users,
} from '@sakura/db';
import {
  aiSuggestMappingResponseSchema,
  extractSyncSourceResponseSchema,
  studentSyncCommitResponseSchema,
  studentSyncPreviewResponseSchema,
  studentSyncProfileWithRunsSchema,
} from '@sakura/shared';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.factory';
import {
  AGY_ASSIST_CLIENT,
  GOOGLE_SHEETS_CLIENT,
  type AgyAssistClient,
  type GoogleSheetsClient,
} from '../src/modules/students/domain/student-sync.ports';

// Fix schema reference name cleanly
const profileSchema = studentSyncProfileWithRunsSchema;

const TEST_MIGRATION_URL =
  process.env.TEST_DATABASE_MIGRATION_URL ??
  'postgresql://postgres:postgres@localhost:5432/sakura_test';
const TEST_APP_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://sakura_app:sakura_app_password@localhost:5432/sakura_test';

function buildMultipart(
  fields: Record<string, string>,
  file: { filename: string; contentType: string; content: Buffer },
) {
  const boundary = '----SakuraSyncBoundary7MA4YWxkTrZu0gW';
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

describe('Student Sync API & Real PostgreSQL RLS Integration', () => {
  let app: NestFastifyApplication;
  let adminPool: ReturnType<typeof createDbClient>['pool'];
  let adminDb: ReturnType<typeof createDbClient>['db'];

  let tkiId: string;
  let kbpId: string;
  let dinaCookie: string; // BRANCH_ADMIN TKI
  let bellaCookie: string; // BRANCH_ADMIN KBP
  let marlinneCookie: string; // TEACHER TKI
  let parentCookie: string; // PARENT TKI
  let gradeG4Id: string;
  let marlinneId: string;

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
    // Override external clients with deterministic fakes
    const sheetsClient = app.get<GoogleSheetsClient>(GOOGLE_SHEETS_CLIENT);
    vi.spyOn(sheetsClient, 'inspectSpreadsheet').mockResolvedValue({
      spreadsheetId: '1MockSheetIdForIntegrationTest',
      title: 'Master Siswa TKI',
      authMode: 'SERVICE_ACCOUNT',
      defaultGid: '0',
      sheets: [{ sheetId: '0', title: 'Siswa', rowCount: 100, columnCount: 17 }],
    });
    vi.spyOn(sheetsClient, 'fetchSheetTable').mockResolvedValue({
      spreadsheetId: '1MockSheetIdForIntegrationTest',
      title: 'Master Siswa TKI',
      sheetNames: ['Siswa'],
      selectedSheetName: 'Siswa',
      headers: ['NIS', 'Nama', 'Tingkat', 'Status', 'Guru', 'Nama Orang Tua', 'No Tlp Orang Tua'],
      rows: [
        ['SS070280101', 'Budi Santoso', 'Grade 4', 'Aktif', 'Ms. Marlinne', 'Ibu Budi', '081211112222'],
      ],
      detectedHeaderRowIndex: 1,
    });

    const agyClient = app.get<AgyAssistClient>(AGY_ASSIST_CLIENT);
    vi.spyOn(agyClient, 'getCapabilities').mockResolvedValue({
      configured: true,
      healthy: true,
      defaultModel: 'gemini-3.8-flash-medium',
    });
    vi.spyOn(agyClient, 'suggestColumnMapping').mockResolvedValue({
      ok: true,
      mapping: { fullName: 'Nama', grade: 'Tingkat', parentPhonePrimary: 'No Tlp Orang Tua' },
      notes: 'Mapping otomatis dari AI mock.',
    });
    vi.spyOn(agyClient, 'cleanAnomalousRows').mockResolvedValue({
      ok: false,
      reason: 'mock fallback',
    });

    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  beforeEach(async () => {
    await adminDb.execute(
      sql`TRUNCATE TABLE student_sync_runs, student_sync_profiles, storage_objects, student_branch_transfers, students, parent_members, parents, security_audit_logs, impersonation_audit_logs, auth_sessions, auth_accounts, auth_verifications, rooms, users, branches RESTART IDENTITY CASCADE`,
    );

    const [tki] = await adminDb
      .insert(branches)
      .values({ code: 'TKI', name: 'Sakamoto TKI', isActive: true })
      .returning({ id: branches.id });
    const [kbp] = await adminDb
      .insert(branches)
      .values({ code: 'KBP', name: 'Sakamoto KBP', isActive: true })
      .returning({ id: branches.id });
    tkiId = tki!.id;
    kbpId = kbp!.id;

    const grades = await adminDb.select().from(curriculumGrades);
    let g4 = grades.find((g) => g.code === 'SD_G4');
    let g2 = grades.find((g) => g.code === 'SD_G2');
    if (!g4) {
      [g4] = await adminDb
        .insert(curriculumGrades)
        .values({ code: 'SD_G4', name: 'Grade 4', schoolLevel: 'SD', gradeOrder: 4 })
        .returning();
    }
    if (!g2) {
      [g2] = await adminDb
        .insert(curriculumGrades)
        .values({ code: 'SD_G2', name: 'Grade 2', schoolLevel: 'SD', gradeOrder: 2 })
        .returning();
    }
    gradeG4Id = g4!.id;
    void g2;

    const [dina] = await adminDb
      .insert(users)
      .values({ branchId: tkiId, role: 'BRANCH_ADMIN', fullName: 'Dina', email: 'dina@tki.test', isActive: true })
      .returning({ id: users.id });
    const [bella] = await adminDb
      .insert(users)
      .values({ branchId: kbpId, role: 'BRANCH_ADMIN', fullName: 'Bella', email: 'bella@kbp.test', isActive: true })
      .returning({ id: users.id });
    const [marlinne] = await adminDb
      .insert(users)
      .values({
        branchId: tkiId,
        role: 'TEACHER',
        fullName: 'Marlinne',
        nickname: 'Ms. Marlinne',
        email: 'marlinne@tki.test',
        isActive: true,
      })
      .returning({ id: users.id });
    const [pUser] = await adminDb
      .insert(users)
      .values({
        branchId: tkiId,
        role: 'PARENT',
        fullName: 'Existing Parent',
        phoneWhatsapp: '+6281200009999',
        isActive: true,
        lastLoginAt: new Date('2026-12-20T01:00:00Z'),
      })
      .returning({ id: users.id });
    const [pHousehold] = await adminDb
      .insert(parents)
      .values({ branchId: tkiId, familyLabel: 'Keluarga Existing' })
      .returning({ id: parents.id });
    await adminDb.insert(parentMembers).values({
      parentId: pHousehold!.id,
      userId: pUser!.id,
      branchId: tkiId,
      relationship: 'MOTHER',
      isPrimaryContact: true,
      receiveWaNotifications: true,
    });
    marlinneId = marlinne!.id;

    dinaCookie = await issueSessionCookie(dina!.id);
    bellaCookie = await issueSessionCookie(bella!.id);
    marlinneCookie = await issueSessionCookie(marlinne!.id);
    parentCookie = await issueSessionCookie(pUser!.id);
  });

  afterAll(async () => {
    await app?.close();
    await adminPool?.end();
  });

  it('denies TEACHER and PARENT from accessing sync endpoints and blocks cross-branch writes', async () => {
    const teacherRes = await app.inject({
      method: 'GET',
      url: '/api/v1/students/sync/capabilities',
      headers: { cookie: marlinneCookie },
    });
    expect(teacherRes.statusCode).toBe(403);

    const parentRes = await app.inject({
      method: 'GET',
      url: '/api/v1/students/sync/profile',
      headers: { cookie: parentCookie },
    });
    expect(parentRes.statusCode).toBe(403);

    const crossBranchRes = await app.inject({
      method: 'PUT',
      url: '/api/v1/students/sync/profile',
      headers: { cookie: dinaCookie },
      payload: {
        branchId: kbpId,
        sourceType: 'GOOGLE_SHEET',
        googleSheetUrl: 'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567/edit',
        columnMapping: { fullName: 'Nama' },
      },
    });
    expect(crossBranchRes.statusCode).toBe(403);
  });

  it('saves and isolates sync profile per branch and extracts from Google Sheet mock + AI mapping', async () => {
    const saveRes = await app.inject({
      method: 'PUT',
      url: '/api/v1/students/sync/profile',
      headers: { cookie: dinaCookie },
      payload: {
        sourceType: 'GOOGLE_SHEET',
        googleSheetUrl: 'https://docs.google.com/spreadsheets/d/1MockSheetIdForIntegrationTest/edit',
        googleSheetName: 'Siswa',
        headerRowIndex: 1,
        columnMapping: { nis: 'NIS', fullName: 'Nama', grade: 'Tingkat' },
        onlyActiveAndLeave: true,
      },
    });
    expect(saveRes.statusCode).toBe(200);
    expect(saveRes.json().branchId).toBe(tkiId);

    // KBP admin sees NO profile from TKI
    const kbpGet = await app.inject({
      method: 'GET',
      url: '/api/v1/students/sync/profile',
      headers: { cookie: bellaCookie },
    });
    expect(kbpGet.statusCode).toBe(200);
    const kbpParsed = profileSchema.parse(kbpGet.json());
    expect(kbpParsed.profile).toBeNull();

    // Extract from Google Sheet mock
    const extractRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students/sync/extract',
      headers: { cookie: dinaCookie },
      payload: {
        sourceType: 'GOOGLE_SHEET',
        googleSheetUrl: 'https://docs.google.com/spreadsheets/d/1MockSheetIdForIntegrationTest/edit',
      },
    });
    expect(extractRes.statusCode).toBe(200);
    const extracted = extractSyncSourceResponseSchema.parse(extractRes.json());
    expect(extracted.totalExtractedRows).toBe(1);

    // AI suggest mapping mock
    const aiRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students/sync/ai-suggest-mapping',
      headers: { cookie: dinaCookie },
      payload: { headers: extracted.headers, sampleRows: extracted.rows },
    });
    expect(aiRes.statusCode).toBe(200);
    const aiParsed = aiSuggestMappingResponseSchema.parse(aiRes.json());
    expect(aiParsed.usedAi).toBe(true);
    expect(aiParsed.mapping.fullName).toBe('Nama');
  });

  it('extracts uploaded real siswa.tsv sample, handles edge cases, commits partially, and re-syncs idempotently', async () => {
    const samplePath = path.resolve(
      __dirname,
      '../../../apps/docs/public/files/excel-admin-samples/siswa.tsv',
    );
    const hasSample = fs.existsSync(samplePath);
    const tsvContent = hasSample
      ? fs.readFileSync(samplePath, 'utf8')
      : [
          'No\tNIS\tNama\tNama Pendek\tL/P\tTingkat\tTipe Kelas\tVersi Buku\tGuru\tStatus\tBulan Masuk\tTanggal Lahir\tNama Orang Tua\tNo Tlp Orang Tua\tNo Tlp Orang Tua 2\tAlamat',
          '1\tSS070280002\tLeandra Mathilda Kaurrany\tRara\tP\tGrade 4\tReguler\tB.Indonesia\tMs. Marlinne\tAktif\tSeptember 2024\t16-Mar-2017\tAngelia\t08111660976\t-\tCibolerang',
          '2\tSS070280003\tGeorge mulasimadhi\tGeorge\tL\tGrade 3\tReguler\tB.Indonesia\tMs. Marlinne\tAktif\tSeptember 2024\t15-Jul-2017\t\t\t\t',
          '3\tSS070280022\tMaxwell Andrian\tMaxwell\tL\tGrade 4\tReguler\tB.Indonesia\tMs. Marlinne\tAktif\tNovember 2024\t12-Feb-2015\tMerry\t08122222923\t08112232923\tTKI 3',
          '4\tSS070280023\tMichelle Clairine Andrian\tMichelle\tP\tGrade 2\tReguler\tB.Indonesia\tMs. Marlinne\tAktif\tNovember 2024\t1-Aug-2018\tMerry\t08122222923\t08112232923\tTKI 3',
        ].join('\n');

    const lines = tsvContent.split(/\r?\n/).slice(0, 6).join('\n');
    const multipart = buildMultipart(
      { headerRowIndex: '1' },
      { filename: 'siswa.tsv', contentType: 'text/tab-separated-values', content: Buffer.from(lines, 'utf8') },
    );

    const extractRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students/sync/extract',
      headers: { cookie: dinaCookie, ...multipart.headers },
      payload: multipart.payload,
    });
    expect(extractRes.statusCode).toBe(200);
    const extracted = extractSyncSourceResponseSchema.parse(extractRes.json());

    const previewRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students/sync/preview',
      headers: { cookie: dinaCookie },
      payload: {
        headers: extracted.headers,
        rows: extracted.rows,
        columnMapping: extracted.suggestedMapping,
        onlyActiveAndLeave: true,
        useAiAssist: false,
      },
    });
    expect(previewRes.statusCode).toBe(200);
    const preview = studentSyncPreviewResponseSchema.parse(previewRes.json());

    // Partial commit: apply ready rows, skip error rows
    const commitRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students/sync/commit',
      headers: { cookie: dinaCookie },
      payload: {
        sourceType: 'FILE_UPLOAD',
        sourceLabel: 'siswa.tsv',
        usedAiAssist: false,
        headers: extracted.headers,
        columnMapping: extracted.suggestedMapping,
        onlyActiveAndLeave: true,
        rows: preview.rows
          .filter((r) => r.status !== 'FILTERED_OUT')
          .map((r) => ({
            rowNumber: r.rowNumber,
            decision: r.status === 'READY_CREATE' || r.status === 'READY_UPDATE' ? 'APPLY' : 'SKIP',
            confirmedCodes: [],
            rawCells: r.rawCells,
          })),
      },
    });
    expect(commitRes.statusCode).toBe(200);
    const committed = studentSyncCommitResponseSchema.parse(commitRes.json());
    expect(committed.createdCount).toBeGreaterThanOrEqual(1);

    // Re-preview immediately -> committed students should now be UNCHANGED (idempotent!)
    const rePreviewRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students/sync/preview',
      headers: { cookie: dinaCookie },
      payload: {
        headers: extracted.headers,
        rows: extracted.rows,
        columnMapping: extracted.suggestedMapping,
        onlyActiveAndLeave: true,
        useAiAssist: false,
      },
    });
    expect(rePreviewRes.statusCode).toBe(200);
    const rePreview = studentSyncPreviewResponseSchema.parse(rePreviewRes.json());
    expect(rePreview.summary.unchanged).toBeGreaterThanOrEqual(committed.createdCount);
  });

  it('flags cross-branch NIS and phone conflicts without leaking other branch PII', async () => {
    // Seed a student in KBP
    const [kbpParent] = await adminDb
      .insert(parents)
      .values({ branchId: kbpId, familyLabel: 'Secret KBP Family' })
      .returning({ id: parents.id });
    const [kbpUser] = await adminDb
      .insert(users)
      .values({
        branchId: kbpId,
        role: 'PARENT',
        fullName: 'Secret KBP Mom',
        phoneWhatsapp: '+6281399998888',
        isActive: true,
      })
      .returning({ id: users.id });
    await adminDb.insert(parentMembers).values({
      parentId: kbpParent!.id,
      userId: kbpUser!.id,
      branchId: kbpId,
      relationship: 'MOTHER',
      isPrimaryContact: true,
      receiveWaNotifications: true,
    });
    await adminDb.insert(students).values({
      branchId: kbpId,
      parentId: kbpParent!.id,
      nis: 'SSKBP999',
      fullName: 'Secret KBP Student',
      schoolLevel: 'SD',
      formalSchoolGrade: 'Grade 4',
      activeSakamotoGradeId: gradeG4Id,
      bookLanguage: 'EN',
      classType: 'REGULAR',
      status: 'ACTIVE',
      isUptExempt: true,
    });

    // TKI admin tries to preview colliding NIS & phone
    const previewRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students/sync/preview',
      headers: { cookie: dinaCookie },
      payload: {
        headers: ['NIS', 'Nama', 'Tingkat', 'Nama Orang Tua', 'No Tlp Orang Tua'],
        rows: [['SSKBP999', 'TKI Student', 'Grade 4', 'TKI Mom', '081399998888']],
        columnMapping: {
          nis: 'NIS',
          fullName: 'Nama',
          grade: 'Tingkat',
          parentName: 'Nama Orang Tua',
          parentPhonePrimary: 'No Tlp Orang Tua',
        },
        onlyActiveAndLeave: true,
      },
    });
    expect(previewRes.statusCode).toBe(200);
    const bodyText = previewRes.body;
    expect(bodyText).not.toContain('Secret KBP');
    const preview = studentSyncPreviewResponseSchema.parse(previewRes.json());
    expect(preview.rows[0]?.errors.some((e) => e.code === 'NIS_BELONGS_TO_OTHER_BRANCH')).toBe(true);
    expect(
      preview.rows[0]?.errors.some(
        (e) => e.code === 'PARENT_CONTACT_BELONGS_TO_OTHER_BRANCH_OR_STAFF',
      ),
    ).toBe(true);
  });

  it('auto-groups siblings in a single batch transaction into one household and one parent user', async () => {
    const headers = ['NIS', 'Nama', 'Tingkat', 'Guru', 'Status', 'Nama Orang Tua', 'No Tlp Orang Tua'];
    const rows = [
      ['SSSIB001', 'Maxwell Andrian', 'Grade 4', 'Ms. Marlinne', 'Aktif', 'Merry', '08122222923'],
      ['SSSIB002', 'Michelle Andrian', 'Grade 2', 'Ms. Marlinne', 'Aktif', 'Merry', '08122222923'],
    ];
    const mapping = {
      nis: 'NIS',
      fullName: 'Nama',
      grade: 'Tingkat',
      teacher: 'Guru',
      status: 'Status',
      parentName: 'Nama Orang Tua',
      parentPhonePrimary: 'No Tlp Orang Tua',
    };

    const commitRes = await app.inject({
      method: 'POST',
      url: '/api/v1/students/sync/commit',
      headers: { cookie: dinaCookie },
      payload: {
        sourceType: 'PASTE',
        sourceLabel: 'Siblings batch',
        usedAiAssist: false,
        headers,
        columnMapping: mapping,
        onlyActiveAndLeave: true,
        rows: rows.map((arr, idx) => ({
          rowNumber: idx + 2,
          decision: 'APPLY',
          confirmedCodes: [],
          rawCells: Object.fromEntries(headers.map((h, i) => [h, arr[i] ?? ''])),
        })),
      },
    });

    expect(commitRes.statusCode).toBe(200);
    const res = studentSyncCommitResponseSchema.parse(commitRes.json());
    expect(res.createdCount).toBe(2);
    expect(res.householdsCreatedCount).toBe(1);
    expect(res.siblingsLinkedCount).toBe(1);

    const dbStudents = await adminDb
      .select()
      .from(students)
      .where(eq(students.branchId, tkiId));
    expect(dbStudents).toHaveLength(2);
    expect(dbStudents[0]?.parentId).toBe(dbStudents[1]?.parentId);
    expect(dbStudents[0]?.primaryTeacherId).toBe(marlinneId);
  });
});
