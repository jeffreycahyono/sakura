import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthMeResponse } from '@sakura/shared';
import { AuthProvider, useAuth } from './auth-context';

const mockMe = vi.fn();
const mockLogin = vi.fn();
const mockLogout = vi.fn();
const mockStartImpersonation = vi.fn();
const mockStopImpersonation = vi.fn();

vi.mock('../../lib/api', () => ({
  sakuraApi: {
    auth: {
      me: (...args: unknown[]) => mockMe(...args),
      loginWithPassword: (...args: unknown[]) => mockLogin(...args),
      logout: (...args: unknown[]) => mockLogout(...args),
    },
    impersonation: {
      start: (...args: unknown[]) => mockStartImpersonation(...args),
      stop: (...args: unknown[]) => mockStopImpersonation(...args),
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
};

const dinaUser = {
  id: '00000000-0000-4000-8000-000000000003',
  role: 'BRANCH_ADMIN' as const,
  branchId: '11111111-1111-4111-8111-111111111111',
  branchCode: 'TKI',
  branchName: 'Sakamoto TKI',
  email: 'dina@sakamoto-center.id',
  phoneWhatsapp: null,
  fullName: 'Dina',
  nickname: 'Dina',
  image: null,
  isActive: true,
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
    startedAt: '2026-12-22T02:40:00.000Z',
    expiresAt: '2026-12-22T03:40:00.000Z',
    reason: 'Live test',
  },
  capabilities: saSession.capabilities,
};

function Probe() {
  const auth = useAuth();
  return (
    <div>
      <div data-testid="status">{auth.isAuthenticated ? 'authenticated' : 'anonymous'}</div>
      <div data-testid="effective">{auth.effectiveUser?.fullName ?? 'none'}</div>
      <div data-testid="role">{auth.effectiveUser?.role ?? 'none'}</div>
      <button
        type="button"
        onClick={() =>
          void auth.loginWithPassword({
            email: 'jeffreycahyono@gmail.com',
            password: 'SakuraDev123!',
          })
        }
      >
        login
      </button>
      <button
        type="button"
        onClick={() =>
          void auth.startImpersonation({ targetUserId: dinaUser.id, reason: 'Live test' })
        }
      >
        impersonate
      </button>
      <button type="button" onClick={() => void auth.stopImpersonation()}>
        stop
      </button>
      <button type="button" onClick={() => void auth.logout()}>
        logout
      </button>
    </div>
  );
}

describe('AuthProvider live session transitions (regression test)', () => {
  beforeEach(() => {
    mockMe.mockReset();
    mockLogin.mockReset();
    mockLogout.mockReset();
    mockStartImpersonation.mockReset();
    mockStopImpersonation.mockReset();
  });

  it('immediately updates auth state without page reload on login, impersonate, stop, and logout while purging tenant cache', async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    // Seed non-auth tenant cache to verify purging
    queryClient.setQueryData(['branches', 'list', {}], [{ code: 'OLD' }]);

    mockMe.mockResolvedValue(null);
    mockLogin.mockResolvedValue(saSession);
    mockStartImpersonation.mockResolvedValue(impDinaSession);
    mockStopImpersonation.mockResolvedValue(saSession);
    mockLogout.mockResolvedValue(undefined);

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Probe />
        </AuthProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('anonymous'));

    // 1. Login
    await user.click(screen.getByRole('button', { name: 'login' }));
    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
      expect(screen.getByTestId('effective')).toHaveTextContent('Jeffrey Cahyono');
      expect(screen.getByTestId('role')).toHaveTextContent('SUPER_ADMIN');
    });
    expect(queryClient.getQueryData(['branches', 'list', {}])).toBeUndefined();

    // 2. Start impersonation
    queryClient.setQueryData(['branches', 'list', {}], [{ code: 'TKI' }, { code: 'KBP' }]);
    await user.click(screen.getByRole('button', { name: 'impersonate' }));
    await waitFor(() => {
      expect(screen.getByTestId('effective')).toHaveTextContent('Dina');
      expect(screen.getByTestId('role')).toHaveTextContent('BRANCH_ADMIN');
    });
    expect(queryClient.getQueryData(['branches', 'list', {}])).toBeUndefined();

    // 3. Stop impersonation
    await user.click(screen.getByRole('button', { name: 'stop' }));
    await waitFor(() => {
      expect(screen.getByTestId('effective')).toHaveTextContent('Jeffrey Cahyono');
      expect(screen.getByTestId('role')).toHaveTextContent('SUPER_ADMIN');
    });

    // 4. Logout
    await user.click(screen.getByRole('button', { name: 'logout' }));
    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('anonymous');
      expect(screen.getByTestId('effective')).toHaveTextContent('none');
    });
  });
});
