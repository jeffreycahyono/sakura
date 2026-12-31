import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StudentDetailPage } from './student-detail-page';

const BRANCH_ID = '11111111-1111-4111-8111-111111111111';
const PARENT_ID = '22222222-2222-4222-8222-222222222222';
const TEACHER_ID = '33333333-3333-4333-8333-333333333333';
const STUDENT_ID = '44444444-4444-4444-8444-444444444444';
const GRADE_ID = '55555555-5555-4555-8555-555555555555';
const MEMBER_ID = '66666666-6666-4666-8666-666666666666';
const USER_ID = '77777777-7777-4777-8777-777777777777';

const mockUseAuth = vi.fn();
vi.mock('../../auth/auth-context', () => ({
  useAuth: () => mockUseAuth(),
}));

const getStudent = vi.fn();
vi.mock('../../../lib/api', () => ({
  sakuraApi: {
    students: {
      get: (...args: unknown[]) => getStudent(...args),
      update: vi.fn(),
      delete: vi.fn(),
      restore: vi.fn(),
    },
    branches: { list: vi.fn().mockResolvedValue([]) },
    curriculum: { listGrades: vi.fn().mockResolvedValue([]) },
    parents: { list: vi.fn().mockResolvedValue({ data: [], meta: { page: 1, pageSize: 100, total: 0, totalPages: 0 } }) },
    users: { list: vi.fn().mockResolvedValue({ data: [], meta: { page: 1, pageSize: 100, total: 0, totalPages: 0 } }) },
  },
}));

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[`/students/${STUDENT_ID}`]}>
        <Routes>
          <Route path="/students/:id" element={<StudentDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('StudentDetailPage quick-access links', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getStudent.mockResolvedValue({
      id: STUDENT_ID,
      branchId: BRANCH_ID,
      branchCode: 'TKI',
      branchName: 'Sakamoto TKI',
      parentId: PARENT_ID,
      parentName: 'Keluarga Kaurrany',
      parentPhoneWhatsapp: '+6281234567890',
      parentMembersCount: 1,
      primaryTeacherId: TEACHER_ID,
      primaryTeacherName: 'Marlinne',
      primaryTeacherNickname: 'Ms. Marlinne',
      nis: 'SS070280002',
      fullName: 'Leandra Mathilda Kaurrany',
      nickname: 'Rara',
      gender: 'P',
      birthDate: '2017-03-16',
      formalSchoolName: 'SD Kristen',
      schoolLevel: 'SD',
      formalSchoolGrade: 'Grade 4',
      activeSakamotoGradeId: GRADE_ID,
      activeSakamotoGradeCode: 'SD_G4',
      activeSakamotoGradeName: 'Grade 4',
      activeSakamotoGradeOrder: 4,
      activeSakamotoGradeColorHex: '#EAB308',
      bookLanguage: 'ID',
      classType: 'REGULAR',
      status: 'ACTIVE',
      joinedDate: '2024-09-01',
      uptTestedAt: null,
      isUptExempt: false,
      uptNotes: null,
      uptWorksheetUrl: null,
      startingBookId: null,
      sessionCreditBalance: 8,
      rewardPointBalance: 12,
      createdAt: '2026-10-01T00:00:00.000Z',
      updatedAt: '2026-10-01T00:00:00.000Z',
      deletedAt: null,
      parent: {
        id: PARENT_ID,
        familyLabel: 'Keluarga Kaurrany',
        displayName: 'Keluarga Kaurrany',
        phoneSecondary: null,
        address: 'TKI Blok I No. 37',
        members: [
          {
            id: MEMBER_ID,
            parentId: PARENT_ID,
            userId: USER_ID,
            fullName: 'Ibu Rara',
            phoneWhatsapp: '+6281234567890',
            email: 'ibu.rara@example.com',
            emailVerified: true,
            isActive: true,
            lastLoginAt: null,
            relationship: 'MOTHER',
            isPrimaryContact: true,
            receiveWaNotifications: true,
            createdAt: '2026-10-01T00:00:00.000Z',
            updatedAt: '2026-10-01T00:00:00.000Z',
          },
        ],
      },
      siblings: [],
    });
  });

  it('shows quick links to parent and primary teacher for BRANCH_ADMIN', async () => {
    mockUseAuth.mockReturnValue({
      effectiveUser: { id: USER_ID, role: 'BRANCH_ADMIN', branchId: BRANCH_ID, branchCode: 'TKI' },
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getByText('Leandra Mathilda Kaurrany')).toBeInTheDocument();
    });

    expect(screen.getByRole('link', { name: /Keluarga Kaurrany/i })).toHaveAttribute(
      'href',
      `/parents/${PARENT_ID}`,
    );
    expect(screen.getByRole('link', { name: /Kelola/i })).toHaveAttribute(
      'href',
      `/parents/${PARENT_ID}`,
    );
    expect(screen.getByRole('link', { name: /Ms\. Marlinne/i })).toHaveAttribute(
      'href',
      `/users?role=TEACHER&search=Marlinne&edit=${TEACHER_ID}`,
    );
  });

  it('links parent with Lihat Detail and keeps teacher as plain text for TEACHER role', async () => {
    mockUseAuth.mockReturnValue({
      effectiveUser: { id: TEACHER_ID, role: 'TEACHER', branchId: BRANCH_ID, branchCode: 'TKI' },
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getByText('Leandra Mathilda Kaurrany')).toBeInTheDocument();
    });

    expect(screen.getByRole('link', { name: /Keluarga Kaurrany/i })).toHaveAttribute(
      'href',
      `/parents/${PARENT_ID}`,
    );
    expect(screen.getByRole('link', { name: /Lihat Detail/i })).toHaveAttribute(
      'href',
      `/parents/${PARENT_ID}`,
    );
    expect(screen.queryByRole('link', { name: /Ms\. Marlinne/i })).not.toBeInTheDocument();
    expect(screen.getByText('Ms. Marlinne')).toBeInTheDocument();
  });
});
