import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { AuthMeResponse, BranchWithCountsDto } from '@sakura/shared';
import { AppShell } from '../../components/layout/app-shell';
import { AuthProvider, useAuth } from './auth-context';

const mockMe = vi.fn();
const mockStartImpersonation = vi.fn();
const mockBranchesList = vi.fn();
const mockUsersList = vi.fn();

vi.mock('../../lib/api', () => ({
  sakuraApi: {
    auth: {
      me: (...args: unknown[]) => mockMe(...args),
      logout: vi.fn(),
    },
    impersonation: {
      start: (...args: unknown[]) => mockStartImpersonation(...args),
      stop: vi.fn(),
      listTargets: vi.fn(),
    },
    branches: {
      list: (...args: unknown[]) => mockBranchesList(...args),
    },
    users: {
      list: (...args: unknown[]) => mockUsersList(...args),
    },
  },
}));

const superAdminUser = {
  id: '00000000-0000-4000-8000-000000000001',
  role: 'SUPER_ADMIN' as const,
  branchId: null,
  branchCode: null,
  branchName: null,
  email: 'jeffreycahyono@gmail.com',
  phoneWhatsapp: null,
  fullName: 'Jeffrey Cahyono',
  nickname: 'Jeffrey',
  image: null,
  isActive: true,
  hasGoogleLinked: false,
};

const dinaUser = {
  id: '00000000-0000-4000-8000-000000000003',
  role: 'BRANCH_ADMIN' as const,
  branchId: '11111111-1111-4111-8111-111111111111',
  branchCode: 'TKI',
  branchName: 'Sakamoto Center TKI',
  email: 'dina@sakamoto-center.id',
  phoneWhatsapp: null,
  fullName: 'Dina',
  nickname: 'Dina',
  image: null,
  isActive: true,
  hasGoogleLinked: false,
};

const tkiBranch: BranchWithCountsDto = {
  id: '11111111-1111-4111-8111-111111111111',
  code: 'TKI',
  name: 'Sakamoto Center TKI',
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
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  activeStaffCount: 2,
  activeRoomsCount: 5,
};

const kbpBranch: BranchWithCountsDto = {
  ...tkiBranch,
  id: '22222222-2222-4222-8222-222222222222',
  code: 'KBP',
  name: 'Sakamoto Center KBP',
  activeRoomsCount: 0,
};

const saSession: AuthMeResponse = {
  realUser: superAdminUser,
  effectiveUser: superAdminUser,
  impersonation: null,
  capabilities: {
    canImpersonate: true,
    allowedImpersonationRoles: ['OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT'],
    impersonationBranchScoped: false,
    assignableStaffRoles: ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER'],
  },
};

const impDinaSession: AuthMeResponse = {
  realUser: superAdminUser,
  effectiveUser: dinaUser,
  impersonation: {
    auditLogId: 'aaaa1111-1111-4111-8111-111111111111',
    startedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 60 * 60_000).toISOString(),
    reason: 'Live test',
  },
  capabilities: saSession.capabilities,
};

import { useQuery } from '@tanstack/react-query';
import { sakuraApi } from '../../lib/api';
import { queryKeys } from '../../lib/query-keys';

function MockOverviewPage() {
  const { startImpersonation } = useAuth();
  const branchesQuery = useQuery({
    queryKey: queryKeys.branches.list(),
    queryFn: () => sakuraApi.branches.list(),
  });

  return (
    <div>
      <ul>
        {(branchesQuery.data ?? []).map((b) => (
          <li key={b.id}>{b.code}</li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => void startImpersonation({ targetUserId: dinaUser.id, reason: 'Live test' })}
      >
        switch-to-dina
      </button>
    </div>
  );
}

describe('AppShell effectiveUser transition', () => {
  it('remounts the active route and refetches tenant queries when impersonating on the same path', async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: 15_000 } },
    });

    mockMe.mockResolvedValue(saSession);
    mockStartImpersonation.mockResolvedValue(impDinaSession);
    mockBranchesList
      .mockResolvedValueOnce([tkiBranch, kbpBranch])
      .mockResolvedValueOnce([tkiBranch]);
    mockUsersList.mockResolvedValue({ data: [], meta: { page: 1, pageSize: 100, total: 0, totalPages: 0 } });

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter initialEntries={['/']}>
            <Routes>
              <Route element={<AppShell />}>
                <Route path="/" element={<MockOverviewPage />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('TKI')).toBeInTheDocument();
      expect(screen.getByText('KBP')).toBeInTheDocument();
    });
    expect(mockBranchesList).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'switch-to-dina' }));

    await waitFor(() => {
      expect(mockBranchesList).toHaveBeenCalledTimes(2);
      const list = screen.getByRole('list');
      expect(within(list).getByText('TKI')).toBeInTheDocument();
      expect(within(list).queryByText('KBP')).not.toBeInTheDocument();
    });
  });

  it('renders official SAKURA logo and acronym identity in the application shell', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: 15_000 } },
    });

    mockMe.mockResolvedValue(saSession);
    mockBranchesList.mockResolvedValueOnce([tkiBranch]);
    mockUsersList.mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 100, total: 0, totalPages: 0 },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter initialEntries={['/']}>
            <Routes>
              <Route element={<AppShell />}>
                <Route path="/" element={<MockOverviewPage />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>,
    );

    expect(
      await screen.findAllByRole('img', {
        name: /sakura — sistem administrasi, kurikulum, ujian, rapor & absensi/i,
      }),
    ).not.toHaveLength(0);
    expect(
      screen.getByText('Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi'),
    ).toBeInTheDocument();
  });

  it('removes mobile bottom navigation and surfaces nav items and user info inside the mobile drawer', async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: 15_000 } },
    });

    mockMe.mockResolvedValue(saSession);
    mockBranchesList.mockResolvedValueOnce([tkiBranch]);
    mockUsersList.mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 100, total: 0, totalPages: 0 },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter initialEntries={['/']}>
            <Routes>
              <Route element={<AppShell />}>
                <Route path="/" element={<MockOverviewPage />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('TKI')).toBeInTheDocument();
    });

    expect(
      screen.queryByRole('navigation', { name: /navigasi bawah mobile/i }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /buka menu navigasi/i }));

    const drawer = await screen.findByRole('dialog');
    expect(within(drawer).getByText('Ringkasan')).toBeInTheDocument();
    expect(within(drawer).getByText('Log Audit')).toBeInTheDocument();
    expect(within(drawer).getByText('Jeffrey Cahyono')).toBeInTheDocument();
    expect(within(drawer).getByText('Super Admin')).toBeInTheDocument();
  });
});
