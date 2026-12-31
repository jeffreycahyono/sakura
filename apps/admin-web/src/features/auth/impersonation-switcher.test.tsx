import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthMeResponse } from '@sakura/shared';
import { AuthContext, type AuthContextValue } from './auth-context';
import { ImpersonationSwitcher } from './impersonation-switcher';

const mockBranchesList = vi.fn();
const mockListTargets = vi.fn();

vi.mock('../../lib/api', () => ({
  sakuraApi: {
    branches: {
      list: (...args: unknown[]) => mockBranchesList(...args),
    },
    impersonation: {
      listTargets: (...args: unknown[]) => mockListTargets(...args),
    },
  },
}));

const tkiBranch = {
  id: '11111111-1111-4111-8111-111111111111',
  code: 'TKI',
  name: 'Sakamoto TKI',
  legalEntityName: null,
  bankName: null,
  bankAccountNumber: null,
  bankAccountHolder: null,
  address: null,
  phoneWhatsapp: null,
  logoUrl: null,
  directorName: null,
  directorSignatureUrl: null,
  defaultMaxSlotCapacity: 5,
  showEhbNumericScore: true,
  restrictTop3Predicates: false,
  isActive: true,
  createdAt: '2026-12-21T00:00:00.000Z',
  updatedAt: '2026-12-21T00:00:00.000Z',
  activeStaffCount: 2,
  activeRoomsCount: 5,
};

const dinaAdmin = {
  id: '00000000-0000-4000-8000-000000000003',
  role: 'BRANCH_ADMIN' as const,
  branchId: tkiBranch.id,
  branchCode: 'TKI',
  branchName: 'Sakamoto TKI',
  email: 'dina@sakamoto-center.id',
  phoneWhatsapp: null,
  fullName: 'Dina',
  nickname: 'Dina',
  image: null,
  isActive: true,
  hasGoogleLinked: false,
};

const marlinneTeacher = {
  id: '00000000-0000-4000-8000-000000000005',
  role: 'TEACHER' as const,
  branchId: tkiBranch.id,
  branchCode: 'TKI',
  branchName: 'Sakamoto TKI',
  email: 'marlinne@sakamoto-center.id',
  phoneWhatsapp: null,
  fullName: 'Marlinne',
  nickname: 'Ms. Marlinne',
  image: null,
  isActive: true,
  hasGoogleLinked: false,
};

describe('ImpersonationSwitcher', () => {
  beforeEach(() => {
    mockBranchesList.mockReset();
    mockListTargets.mockReset();
    mockBranchesList.mockResolvedValue([tkiBranch]);
    mockListTargets.mockResolvedValue({
      data: [marlinneTeacher],
      meta: { page: 1, pageSize: 30, total: 1, totalPages: 1 },
    });
  });

  it('shows locked branch badge and only TEACHER/PARENT role pills for BRANCH_ADMIN', async () => {
    const user = userEvent.setup();
    const startMock = vi.fn().mockResolvedValue({
      realUser: dinaAdmin,
      effectiveUser: marlinneTeacher,
      impersonation: {
        auditLogId: 'aaaa1111-1111-4111-8111-111111111111',
        startedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 3600_000).toISOString(),
        reason: 'Cek jadwal',
      },
      capabilities: {
        canImpersonate: true,
        allowedImpersonationRoles: ['TEACHER', 'PARENT'],
        impersonationBranchScoped: true,
        assignableStaffRoles: ['TEACHER'],
      },
    } satisfies AuthMeResponse);

    const ctx: AuthContextValue = {
      session: null,
      realUser: dinaAdmin,
      effectiveUser: dinaAdmin,
      impersonation: null,
      capabilities: {
        canImpersonate: true,
        allowedImpersonationRoles: ['TEACHER', 'PARENT'],
        impersonationBranchScoped: true,
        assignableStaffRoles: ['TEACHER'],
      },
      isLoading: false,
      isAuthenticated: true,
      logout: vi.fn(),
      startImpersonation: startMock,
      stopImpersonation: vi.fn(),
      refreshSession: vi.fn(),
    };

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const onOpenChange = vi.fn();

    render(
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={ctx}>
          <MemoryRouter>
            <ImpersonationSwitcher open onOpenChange={onOpenChange} />
          </MemoryRouter>
        </AuthContext.Provider>
      </QueryClientProvider>,
    );

    expect(screen.getByText(/terkunci di cabang/i)).toBeInTheDocument();
    const roleGroup = screen.getByRole('group', { name: /filter peran tujuan/i });
    expect(roleGroup).toHaveTextContent('Guru');
    expect(roleGroup).toHaveTextContent('Orang Tua');
    expect(roleGroup).not.toHaveTextContent('Owner');
    expect(roleGroup).not.toHaveTextContent('Admin Cabang');

    await user.type(screen.getByLabelText(/alasan/i), 'Cek jadwal');
    expect(await screen.findByText('Marlinne')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /login sebagai/i }));

    await waitFor(() => {
      expect(startMock).toHaveBeenCalledWith({
        targetUserId: marlinneTeacher.id,
        reason: 'Cek jadwal',
      });
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });
});
