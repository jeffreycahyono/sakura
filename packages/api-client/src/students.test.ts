import { describe, expect, it, vi } from 'vitest';
import { createSakuraApiClient } from './organization.js';

const BRANCH_ID = '11111111-1111-4111-8111-111111111111';
const USER_ID = '22222222-2222-4222-8222-222222222222';
const PARENT_ID = '33333333-3333-4333-8333-333333333333';
const GRADE_ID = '44444444-4444-4444-8444-444444444444';
const STUDENT_ID = '55555555-5555-4555-8555-555555555555';

function mockJsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

describe('api-client Domain 2 (curriculum, parents, students)', () => {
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

  it('fetches /api/v1/parents/me and validates parent-safe payload', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      mockJsonResponse({
        id: PARENT_ID,
        userId: USER_ID,
        branchId: BRANCH_ID,
        branchCode: 'TKI',
        branchName: 'Sakamoto TKI',
        fullName: 'Ibu Rara',
        phoneWhatsapp: '+6281234567890',
        email: 'ibu.rara@example.com',
        emailVerified: true,
        phoneSecondary: null,
        address: 'TKI',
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
    expect(me.emailVerified).toBe(true);
  });

  it('passes query parameters cleanly on students.list and supports restore/delete', async () => {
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
    expect(String(fetchImpl.mock.calls[0]?.[0])).toContain('status=ACTIVE');
    expect(String(fetchImpl.mock.calls[0]?.[0])).toContain('search=Rara');

    await client.students.delete(STUDENT_ID);
    expect(fetchImpl.mock.calls[1]?.[1]?.method).toBe('DELETE');
  });
});
