import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  BranchWithCountsDto,
  CurriculumGradeDto,
  ParentDto,
  UserDto,
} from '@sakura/shared';
import { StudentFormDialog } from './student-form-dialog';

const BRANCH_ID = '11111111-1111-4111-8111-111111111111';
const PARENT_1_ID = '22222222-2222-4222-8222-222222222222';
const PARENT_2_ID = '22222222-2222-4222-8222-222222222223';
const TEACHER_1_ID = '33333333-3333-4333-8333-333333333333';
const TEACHER_2_ID = '33333333-3333-4333-8333-333333333334';
const GRADE_1_ID = '44444444-4444-4444-8444-444444444444';
const MEMBER_ID = '55555555-5555-4555-8555-555555555555';
const USER_ID = '66666666-6666-4666-8666-666666666666';

const mockParentsList = vi.fn();
const mockCurriculumListBooks = vi.fn();

vi.mock('../../../lib/api', () => ({
  sakuraApi: {
    parents: {
      list: (...args: unknown[]) => mockParentsList(...args),
    },
    curriculum: {
      listBooks: (...args: unknown[]) => mockCurriculumListBooks(...args),
    },
    storage: {
      upload: vi.fn(),
    },
  },
}));

const sampleBranch: BranchWithCountsDto = {
  id: BRANCH_ID,
  code: 'BDG-01',
  name: 'Sakamoto Center Bandung',
  legalEntityName: null,
  bankName: null,
  bankAccountNumber: null,
  bankAccountHolder: null,
  address: null,
  phoneWhatsapp: null,
  directorName: null,
  logoUrl: null,
  directorSignatureUrl: null,
  defaultMaxSlotCapacity: 5,
  showEhbNumericScore: true,
  restrictTop3Predicates: false,
  isActive: true,
  createdAt: '2026-10-01T00:00:00.000Z',
  updatedAt: '2026-10-01T00:00:00.000Z',
  activeStaffCount: 2,
  activeRoomsCount: 2,
};

const sampleGrades: CurriculumGradeDto[] = [
  {
    id: GRADE_1_ID,
    code: 'SD_G1',
    name: 'Grade 1',
    schoolLevel: 'SD',
    gradeOrder: 1,
    coverColorName: 'Biru',
    coverColorHex: '#3B82F6',
    targetBooksPerYear: 12,
    hasOfficialCertificate: true,
    minCouponsForCert: 8,
    minRegularBooksForCert: 10,
    minStarBooksForCert: 1,
    createdAt: '2026-10-01T00:00:00.000Z',
  },
];

const parent1: ParentDto = {
  id: PARENT_1_ID,
  branchId: BRANCH_ID,
  branchCode: 'BDG-01',
  branchName: 'Sakamoto Center Bandung',
  familyLabel: 'Keluarga Santoso',
  displayName: 'Keluarga Santoso',
  phoneSecondary: null,
  address: null,
  notes: null,
  childrenCount: 1,
  children: [
    {
      id: '77777777-7777-4777-8777-777777777777',
      fullName: 'Budi Santoso',
      nickname: 'Budi',
      status: 'ACTIVE',
    },
  ],
  membersCount: 1,
  primaryMember: {
    id: MEMBER_ID,
    parentId: PARENT_1_ID,
    userId: USER_ID,
    fullName: 'Ibu Sari',
    phoneWhatsapp: '+6281234567890',
    email: null,
    emailVerified: false,
    isActive: true,
    lastLoginAt: null,
    relationship: 'MOTHER',
    isPrimaryContact: true,
    receiveWaNotifications: true,
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z',
  },
  members: [],
  createdAt: '2026-10-01T00:00:00.000Z',
  updatedAt: '2026-10-01T00:00:00.000Z',
};

const parent2: ParentDto = {
  ...parent1,
  id: PARENT_2_ID,
  familyLabel: 'Keluarga Wijaya',
  displayName: 'Keluarga Wijaya',
  childrenCount: 0,
  children: [],
  primaryMember: {
    ...parent1.primaryMember,
    parentId: PARENT_2_ID,
    fullName: 'Ibu Wijaya',
    phoneWhatsapp: '+6281999888777',
  },
};

const sampleTeachers: UserDto[] = [
  {
    id: TEACHER_1_ID,
    role: 'TEACHER',
    branchId: BRANCH_ID,
    branchCode: 'BDG-01',
    branchName: 'Sakamoto Center Bandung',
    email: 'hana@example.com',
    phoneWhatsapp: '+628111111111',
    fullName: 'Hana Kusuma',
    nickname: 'Ms. Hana',
    teacherSpecialization: 'SD Grade 1-3',
    signatureImageUrl: null,
    isActive: true,
    lastLoginAt: null,
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z',
  },
  {
    id: TEACHER_2_ID,
    role: 'TEACHER',
    branchId: BRANCH_ID,
    branchCode: 'BDG-01',
    branchName: 'Sakamoto Center Bandung',
    email: 'rio@example.com',
    phoneWhatsapp: '+628122222222',
    fullName: 'Rio Pratama',
    nickname: 'Mr. Rio',
    teacherSpecialization: 'SMP',
    signatureImageUrl: null,
    isActive: true,
    lastLoginAt: null,
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z',
  },
];

function renderDialog(overrides?: {
  onCreate?: (v: unknown) => Promise<void>;
  parents?: ParentDto[];
}) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <StudentFormDialog
        open={true}
        onOpenChange={vi.fn()}
        editingStudent={null}
        branches={[sampleBranch]}
        grades={sampleGrades}
        parents={overrides?.parents ?? [parent1, parent2]}
        teachers={sampleTeachers}
        lockedBranchId={BRANCH_ID}
        isSubmitting={false}
        onCreate={(overrides?.onCreate ?? vi.fn().mockResolvedValue(undefined)) as never}
        onUpdate={vi.fn().mockResolvedValue(undefined)}
      />
    </QueryClientProvider>,
  );
}

describe('StudentFormDialog searchable pickers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCurriculumListBooks.mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 30, total: 0, totalPages: 1 },
    });
    mockParentsList.mockImplementation(async (params?: { search?: string }) => {
      const q = (params?.search ?? '').toLowerCase();
      const all = [parent1, parent2];
      const filtered = q
        ? all.filter(
            (p) =>
              p.displayName.toLowerCase().includes(q) ||
              p.primaryMember.fullName.toLowerCase().includes(q) ||
              (p.primaryMember.phoneWhatsapp ?? '').includes(q) ||
              p.children.some((c) => c.fullName.toLowerCase().includes(q)),
          )
        : all;
      return {
        data: filtered,
        meta: { page: 1, pageSize: 25, total: filtered.length, totalPages: 1 },
      };
    });
  });

  it('uses a searchable combobox for Orang Tua / Wali with rich details and server-side search', async () => {
    const user = userEvent.setup({ delay: null });
    renderDialog();

    const parentTrigger = screen.getByRole('combobox', { name: /orang tua \/ wali/i });
    expect(parentTrigger.tagName).not.toBe('SELECT');

    await user.click(parentTrigger);

    const searchInput = await screen.findByPlaceholderText(
      /cari nama keluarga, wali, wa, atau anak/i,
    );
    await user.type(searchInput, 'Santoso');

    await waitFor(() => {
      expect(mockParentsList).toHaveBeenCalledWith(
        expect.objectContaining({
          branchId: BRANCH_ID,
          search: 'Santoso',
        }),
      );
    });

    const listbox = await screen.findByRole('listbox');
    expect(within(listbox).getByText('Keluarga Santoso')).toBeInTheDocument();
    expect(within(listbox).getByText(/\+6281234567890/)).toBeInTheDocument();
    expect(within(listbox).getByText(/Budi Santoso/)).toBeInTheDocument();

    await user.click(within(listbox).getByRole('option', { name: /keluarga santoso/i }));

    expect(screen.getByRole('combobox', { name: /orang tua \/ wali/i })).toHaveTextContent(
      'Keluarga Santoso',
    );
  });

  it('offers a 1-click fallback to register a new parent when search returns no matches', async () => {
    const user = userEvent.setup({ delay: null });
    renderDialog();

    await user.click(screen.getByRole('combobox', { name: /orang tua \/ wali/i }));
    const searchInput = await screen.findByPlaceholderText(
      /cari nama keluarga, wali, wa, atau anak/i,
    );
    await user.type(searchInput, 'TidakAdaSamaSekali');

    const createFallbackBtn = await screen.findByRole('button', {
      name: /daftarkan sebagai wali baru/i,
    });
    await user.click(createFallbackBtn);

    expect(await screen.findByLabelText(/nama wali 1 \(utama\)/i)).toBeInTheDocument();
  });

  it('uses a searchable combobox for Guru Pembimbing Utama', async () => {
    const user = userEvent.setup({ delay: null });
    renderDialog();

    const teacherTrigger = screen.getByRole('combobox', { name: /guru pembimbing utama/i });
    expect(teacherTrigger.tagName).not.toBe('SELECT');

    await user.click(teacherTrigger);
    const searchInput = await screen.findByPlaceholderText(/cari nama guru atau spesialisasi/i);
    await user.type(searchInput, 'Hana');

    const listbox = await screen.findByRole('listbox');
    expect(within(listbox).getByText('Ms. Hana')).toBeInTheDocument();
    expect(within(listbox).queryByText('Mr. Rio')).not.toBeInTheDocument();

    await user.click(within(listbox).getByRole('option', { name: /ms\. hana/i }));
    expect(screen.getByRole('combobox', { name: /guru pembimbing utama/i })).toHaveTextContent(
      'Ms. Hana',
    );
  });
});
