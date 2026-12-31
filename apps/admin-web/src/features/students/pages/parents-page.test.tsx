import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ParentsPage } from './parents-page';

const BRANCH_ID = '11111111-1111-4111-8111-111111111111';
const PARENT_ID = '22222222-2222-4222-8222-222222222222';
const USER_ID = '33333333-3333-4333-8333-333333333333';
const USER_2_ID = '44444444-4444-4444-8444-444444444444';
const MEMBER_1_ID = '55555555-5555-4555-8555-555555555555';
const MEMBER_2_ID = '66666666-6666-4666-8666-666666666666';
const STUDENT_1_ID = '77777777-7777-4777-8777-777777777777';
const STUDENT_2_ID = '88888888-8888-4888-8888-888888888888';

vi.mock('../../auth/auth-context', () => ({
  useAuth: () => ({
    effectiveUser: {
      id: USER_ID,
      role: 'BRANCH_ADMIN',
      branchId: BRANCH_ID,
      branchCode: 'TKI',
      branchName: 'Sakamoto TKI',
      fullName: 'Dina',
    },
  }),
}));

const listParents = vi.fn();
const listBranches = vi.fn();

vi.mock('../../../lib/api', () => ({
  sakuraApi: {
    parents: { list: (...args: unknown[]) => listParents(...args) },
    branches: { list: (...args: unknown[]) => listBranches(...args) },
  },
}));

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <ParentsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ParentsPage (multi-parent household)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listBranches.mockResolvedValue([]);
  });

  it('renders household with both Mother and Father login accounts', async () => {
    const mother = {
      id: MEMBER_1_ID,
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
    };
    const father = {
      ...mother,
      id: MEMBER_2_ID,
      userId: USER_2_ID,
      fullName: 'Ayah Rara',
      phoneWhatsapp: '+6281234567891',
      email: 'ayah.rara@example.com',
      relationship: 'FATHER',
      isPrimaryContact: false,
    };

    listParents.mockResolvedValue({
      data: [
        {
          id: PARENT_ID,
          branchId: BRANCH_ID,
          branchCode: 'TKI',
          branchName: 'Sakamoto TKI',
          familyLabel: 'Keluarga Kaurrany',
          displayName: 'Keluarga Kaurrany',
          phoneSecondary: null,
          address: 'TKI Blok I No. 37',
          notes: null,
          childrenCount: 2,
          children: [
            {
              id: STUDENT_1_ID,
              fullName: 'Leandra Mathilda Kaurrany',
              nickname: 'Rara',
              status: 'ACTIVE',
            },
            {
              id: STUDENT_2_ID,
              fullName: 'Raka Kaurrany',
              nickname: null,
              status: 'ON_LEAVE',
            },
          ],
          membersCount: 2,
          primaryMember: mother,
          members: [mother, father],
          createdAt: '2026-10-01T00:00:00.000Z',
          updatedAt: '2026-10-01T00:00:00.000Z',
        },
      ],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getAllByText('Keluarga Kaurrany').length).toBeGreaterThan(0);
    });
    expect(screen.getAllByText('Ibu Rara').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Ayah Rara').length).toBeGreaterThan(0);
    expect(screen.getByText('Nama Anak')).toBeInTheDocument();
    expect(screen.queryByText('Jumlah Anak')).not.toBeInTheDocument();
    expect(screen.queryByText('2 Anak')).not.toBeInTheDocument();

    const raraLinks = screen.getAllByRole('link', { name: /Leandra Mathilda Kaurrany/i });
    expect(raraLinks.length).toBeGreaterThan(0);
    for (const link of raraLinks) {
      expect(link).toHaveAttribute('href', `/students/${STUDENT_1_ID}`);
    }
    expect(screen.getAllByText('(Rara)').length).toBeGreaterThan(0);

    const rakaLinks = screen.getAllByRole('link', { name: /Raka Kaurrany/i });
    expect(rakaLinks.length).toBeGreaterThan(0);
    for (const link of rakaLinks) {
      expect(link).toHaveAttribute('href', `/students/${STUDENT_2_ID}`);
    }
    expect(screen.getAllByText('Cuti').length).toBeGreaterThan(0);
  });

  it('shows empty children label when a household has no students yet', async () => {
    const mother = {
      id: MEMBER_1_ID,
      parentId: PARENT_ID,
      userId: USER_ID,
      fullName: 'Ibu Baru',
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
    };

    listParents.mockResolvedValue({
      data: [
        {
          id: PARENT_ID,
          branchId: BRANCH_ID,
          branchCode: 'TKI',
          branchName: 'Sakamoto TKI',
          familyLabel: 'Keluarga Baru',
          displayName: 'Keluarga Baru',
          phoneSecondary: null,
          address: null,
          notes: null,
          childrenCount: 0,
          children: [],
          membersCount: 1,
          primaryMember: mother,
          members: [mother],
          createdAt: '2026-10-01T00:00:00.000Z',
          updatedAt: '2026-10-01T00:00:00.000Z',
        },
      ],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getAllByText('Keluarga Baru').length).toBeGreaterThan(0);
    });
    expect(screen.getAllByText('Belum ada anak').length).toBeGreaterThan(0);
  });

  it('renders empty state when no families exist', async () => {
    listParents.mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getByText('Belum ada data orang tua')).toBeInTheDocument();
    });
  });

  it('renders error state with retry action on failure', async () => {
    listParents.mockRejectedValue(new Error('Network down'));

    renderPage();

    await waitFor(() => {
      expect(screen.getByText('Network down')).toBeInTheDocument();
    });
  });
});
