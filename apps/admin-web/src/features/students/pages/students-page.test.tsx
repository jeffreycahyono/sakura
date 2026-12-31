import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StudentsPage } from './students-page';

const BRANCH_ID = '11111111-1111-4111-8111-111111111111';
const USER_ID = '22222222-2222-4222-8222-222222222222';
const STUDENT_ID = '33333333-3333-4333-8333-333333333333';
const GRADE_ID = '44444444-4444-4444-8444-444444444444';

const mockUseAuth = vi.fn();

vi.mock('../../auth/auth-context', () => ({
  useAuth: () => mockUseAuth(),
}));

const listStudents = vi.fn();
const listGrades = vi.fn();
const listBranches = vi.fn();

vi.mock('../../../lib/api', () => ({
  sakuraApi: {
    students: { list: (...args: unknown[]) => listStudents(...args) },
    curriculum: { listGrades: (...args: unknown[]) => listGrades(...args) },
    branches: { list: (...args: unknown[]) => listBranches(...args) },
    parents: { list: vi.fn().mockResolvedValue({ data: [], meta: { page: 1, pageSize: 100, total: 0, totalPages: 0 } }) },
    users: { list: vi.fn().mockResolvedValue({ data: [], meta: { page: 1, pageSize: 100, total: 0, totalPages: 0 } }) },
  },
}));

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <StudentsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('StudentsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listGrades.mockResolvedValue([]);
    listBranches.mockResolvedValue([]);
    listStudents.mockResolvedValue({
      data: [
        {
          id: STUDENT_ID,
          branchId: BRANCH_ID,
          branchCode: 'TKI',
          branchName: 'Sakamoto TKI',
          parentId: USER_ID,
          parentName: 'Ibu Rara',
          parentPhoneWhatsapp: '+6281234567890',
          parentMembersCount: 2,
          primaryTeacherId: USER_ID,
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
        },
      ],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });
  });

  it('shows Teacher Backup Mode tabs and switches query parameter onlyMyStudents', async () => {
    mockUseAuth.mockReturnValue({
      effectiveUser: { id: USER_ID, role: 'TEACHER', branchId: BRANCH_ID, branchCode: 'TKI' },
    });

    renderPage();

    await waitFor(() => {
      expect(listStudents).toHaveBeenCalledWith(
        expect.objectContaining({ onlyMyStudents: true }),
      );
    });

    const backupTab = screen.getByRole('tab', { name: /Mode Backup/i });
    fireEvent.click(backupTab);

    await waitFor(() => {
      const lastCall = listStudents.mock.calls.at(-1)?.[0] as Record<string, unknown>;
      expect(lastCall?.onlyMyStudents).toBeUndefined();
    });

    expect(screen.queryByRole('button', { name: /Daftarkan Siswa/i })).not.toBeInTheDocument();
  });

  it('shows register button and student rows with quick links for BRANCH_ADMIN', async () => {
    mockUseAuth.mockReturnValue({
      effectiveUser: { id: USER_ID, role: 'BRANCH_ADMIN', branchId: BRANCH_ID, branchCode: 'TKI' },
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getAllByText('Leandra Mathilda Kaurrany').length).toBeGreaterThan(0);
    });
    expect(screen.getByRole('button', { name: /Daftarkan Siswa/i })).toBeInTheDocument();

    const parentLinks = screen.getAllByRole('link', { name: /Ibu Rara/i });
    expect(parentLinks.length).toBeGreaterThan(0);
    for (const link of parentLinks) {
      expect(link).toHaveAttribute('href', `/parents/${USER_ID}`);
    }

    const teacherLinks = screen.getAllByRole('link', { name: /Ms\. Marlinne/i });
    expect(teacherLinks.length).toBeGreaterThan(0);
    for (const link of teacherLinks) {
      expect(link).toHaveAttribute(
        'href',
        `/users?role=TEACHER&search=Marlinne&edit=${USER_ID}`,
      );
    }
  });

  it('links parent but keeps teacher as plain text for TEACHER role', async () => {
    mockUseAuth.mockReturnValue({
      effectiveUser: { id: USER_ID, role: 'TEACHER', branchId: BRANCH_ID, branchCode: 'TKI' },
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getAllByText('Leandra Mathilda Kaurrany').length).toBeGreaterThan(0);
    });

    const parentLinks = screen.getAllByRole('link', { name: /Ibu Rara/i });
    expect(parentLinks.length).toBeGreaterThan(0);
    expect(parentLinks[0]).toHaveAttribute('href', `/parents/${USER_ID}`);
    expect(screen.queryByRole('link', { name: /Ms\. Marlinne/i })).not.toBeInTheDocument();
    expect(screen.getAllByText(/Ms\. Marlinne/).length).toBeGreaterThan(0);
  });

  it('renders unassigned teacher as plain text without a link', async () => {
    mockUseAuth.mockReturnValue({
      effectiveUser: { id: USER_ID, role: 'BRANCH_ADMIN', branchId: BRANCH_ID, branchCode: 'TKI' },
    });
    listStudents.mockResolvedValueOnce({
      data: [
        {
          id: STUDENT_ID,
          branchId: BRANCH_ID,
          branchCode: 'TKI',
          branchName: 'Sakamoto TKI',
          parentId: USER_ID,
          parentName: 'Ibu Rara',
          parentPhoneWhatsapp: '+6281234567890',
          parentMembersCount: 2,
          primaryTeacherId: null,
          primaryTeacherName: null,
          primaryTeacherNickname: null,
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
        },
      ],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getAllByText('Leandra Mathilda Kaurrany').length).toBeGreaterThan(0);
    });
    expect(screen.getByText('Guru belum ditetapkan')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Guru belum ditetapkan/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Belum ditetapkan/i })).not.toBeInTheDocument();
  });
});
