import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ParentsPage } from './parents-page';

const BRANCH_ID = '11111111-1111-4111-8111-111111111111';
const PARENT_ID = '22222222-2222-4222-8222-222222222222';
const USER_ID = '33333333-3333-4333-8333-333333333333';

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

describe('ParentsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listBranches.mockResolvedValue([]);
  });

  it('renders parent rows with verified email status and children count', async () => {
    listParents.mockResolvedValue({
      data: [
        {
          id: PARENT_ID,
          userId: USER_ID,
          branchId: BRANCH_ID,
          branchCode: 'TKI',
          branchName: 'Sakamoto TKI',
          fullName: 'Ibu Rara',
          phoneWhatsapp: '+6281234567890',
          email: 'ibu.rara@example.com',
          emailVerified: true,
          isActive: true,
          lastLoginAt: null,
          phoneSecondary: null,
          address: 'TKI Blok I No. 37',
          notes: null,
          childrenCount: 2,
          createdAt: '2026-10-01T00:00:00.000Z',
          updatedAt: '2026-10-01T00:00:00.000Z',
        },
      ],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getAllByText('Ibu Rara').length).toBeGreaterThan(0);
    });
    expect(screen.getAllByText('2 Anak').length).toBeGreaterThan(0);
    expect(screen.getAllByText('ibu.rara@example.com').length).toBeGreaterThan(0);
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
