import { describe, expect, it, vi } from 'vitest';
import { createSakuraApiClient } from './organization.js';

const BRANCH_ID = '11111111-1111-4111-8111-111111111111';
const USER_ID = '22222222-2222-4222-8222-222222222222';
const PARENT_ID = '33333333-3333-4333-8333-333333333333';
const GRADE_ID = '44444444-4444-4444-8444-444444444444';
const STUDENT_ID = '55555555-5555-4555-8555-555555555555';
const MEMBER_ID = '66666666-6666-4666-8666-666666666666';

function mockJsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function makeParentMember() {
  return {
    id: MEMBER_ID,
    parentId: PARENT_ID,
    userId: USER_ID,
    fullName: 'Ayah Rara',
    phoneWhatsapp: '+6281234567891',
    email: 'ayah.rara@example.com',
    emailVerified: true,
    isActive: true,
    lastLoginAt: null,
    relationship: 'FATHER',
    isPrimaryContact: true,
    receiveWaNotifications: true,
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z',
  };
}

describe('api-client Domain 2 (multi-parent household)', () => {
  it('fetches and validates curriculum grades', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      mockJsonResponse([
        {
          id: GRADE_ID,
          code: 'SD_G4',
          name: 'Grade 4',
          schoolLevel: 'SD',
          gradeOrder: 4,
          coverColorName: 'Kuning',
          coverColorHex: '#EAB308',
          targetBooksPerYear: 15,
          hasOfficialCertificate: true,
          minCouponsForCert: 8,
          minRegularBooksForCert: 10,
          minStarBooksForCert: 1,
          createdAt: '2026-10-01T00:00:00.000Z',
        },
      ]),
    );
    const client = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl });
    const grades = await client.curriculum.listGrades();
    expect(grades).toHaveLength(1);
    expect(grades[0]?.code).toBe('SD_G4');
  });

  it('fetches /api/v1/parents/me with currentMember and coGuardians', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      mockJsonResponse({
        id: PARENT_ID,
        branchId: BRANCH_ID,
        branchCode: 'TKI',
        branchName: 'Sakamoto TKI',
        familyLabel: 'Keluarga Kaurrany',
        displayName: 'Keluarga Kaurrany',
        phoneSecondary: null,
        address: 'TKI',
        currentMember: {
          id: MEMBER_ID,
          userId: USER_ID,
          fullName: 'Ibu Rara',
          phoneWhatsapp: '+6281234567890',
          email: 'ibu.rara@example.com',
          emailVerified: true,
          relationship: 'MOTHER',
          isPrimaryContact: true,
          receiveWaNotifications: true,
        },
        coGuardians: [
          { fullName: 'Ayah Rara', relationship: 'FATHER', isPrimaryContact: false },
        ],
        children: [
          {
            id: STUDENT_ID,
            nis: 'SS070280002',
            fullName: 'Leandra Mathilda Kaurrany',
            nickname: 'Rara',
            schoolLevel: 'SD',
            formalSchoolGrade: 'Grade 4',
            activeSakamotoGradeId: GRADE_ID,
            activeSakamotoGradeCode: 'SD_G4',
            activeSakamotoGradeName: 'Grade 4',
            activeSakamotoGradeColorHex: '#EAB308',
            bookLanguage: 'ID',
            classType: 'REGULAR',
            status: 'ACTIVE',
            primaryTeacherId: null,
            primaryTeacherName: 'Ms. Marlinne',
            joinedDate: '2024-09-01',
            sessionCreditBalance: 8,
            rewardPointBalance: 10,
          },
        ],
      }),
    );

    const client = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl });
    const me = await client.parents.me();
    expect(me.children).toHaveLength(1);
    expect(me.currentMember.relationship).toBe('MOTHER');
    expect(me.coGuardians).toHaveLength(1);
  });

  it('calls removeMember and validates promotedPrimaryMember response', async () => {
    const member = makeParentMember();
    const fetchImpl = vi.fn().mockResolvedValue(
      mockJsonResponse({
        parent: {
          id: PARENT_ID,
          branchId: BRANCH_ID,
          branchCode: 'TKI',
          branchName: 'Sakamoto TKI',
          familyLabel: 'Keluarga Kaurrany',
          displayName: 'Keluarga Kaurrany',
          phoneSecondary: null,
          address: null,
          notes: null,
          childrenCount: 1,
          membersCount: 1,
          primaryMember: member,
          members: [member],
          children: [],
          createdAt: '2026-10-01T00:00:00.000Z',
          updatedAt: '2026-10-01T00:00:00.000Z',
        },
        promotedPrimaryMember: member,
      }),
    );

    const client = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl });
    const res = await client.parents.removeMember(PARENT_ID, MEMBER_ID);
    expect(res.promotedPrimaryMember?.fullName).toBe('Ayah Rara');
    expect(fetchImpl.mock.calls[0]?.[1]?.method).toBe('DELETE');
  });

  it('passes query parameters cleanly on students.list and supports delete', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse({
          data: [],
          meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
        }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    const client = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl });
    await client.students.list({ onlyMyStudents: true, status: 'ACTIVE', search: 'Rara' });
    expect(String(fetchImpl.mock.calls[0]?.[0])).toContain('onlyMyStudents=true');

    await client.students.delete(STUDENT_ID);
    expect(fetchImpl.mock.calls[1]?.[1]?.method).toBe('DELETE');
  });

  it('calls studentSync endpoints including multipart extractFile', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse({
          googleSheets: {
            serviceAccountConfigured: false,
            serviceAccountEmail: null,
            publicLinkFallbackEnabled: true,
          },
          agyAssist: { configured: true, healthy: true, defaultModel: 'flash' },
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse({
          sourceType: 'FILE_UPLOAD',
          sourceLabel: 'siswa.csv',
          spreadsheetId: null,
          sheetNames: [],
          selectedSheetName: null,
          headers: ['Nama', 'Tingkat'],
          rows: [['Rara', 'Grade 4']],
          suggestedMapping: { fullName: 'Nama', grade: 'Tingkat' },
          totalExtractedRows: 1,
        }),
      );

    const client = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl });
    const caps = await client.studentSync.capabilities();
    expect(caps.agyAssist.healthy).toBe(true);

    const extracted = await client.studentSync.extractFile({
      file: new Blob(['Nama,Tingkat\nRara,Grade 4'], { type: 'text/csv' }),
      filename: 'siswa.csv',
      headerRowIndex: 1,
    });
    expect(extracted.totalExtractedRows).toBe(1);
    expect(fetchImpl.mock.calls[1]?.[1]?.body).toBeInstanceOf(FormData);
  });
});
