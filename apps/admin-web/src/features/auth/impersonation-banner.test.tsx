import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { AuthMeResponse } from '@sakura/shared';
import { AuthContext, type AuthContextValue } from './auth-context';
import { ImpersonationBanner } from './impersonation-banner';

const realAdmin = {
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
  hasGoogleLinked: false,
};

const targetTeacher = {
  id: '00000000-0000-4000-8000-000000000005',
  role: 'TEACHER' as const,
  branchId: '11111111-1111-4111-8111-111111111111',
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

const restoredMe: AuthMeResponse = {
  realUser: realAdmin,
  effectiveUser: realAdmin,
  impersonation: null,
  capabilities: {
    canImpersonate: true,
    allowedImpersonationRoles: ['TEACHER', 'PARENT'],
    impersonationBranchScoped: true,
    assignableStaffRoles: ['TEACHER'],
  },
};

describe('ImpersonationBanner', () => {
  it('displays target user, real user, remaining time, and exits cleanly', async () => {
    const user = userEvent.setup();
    const stopMock = vi.fn().mockResolvedValue(restoredMe);
    const openSwitcherMock = vi.fn();

    const ctx: AuthContextValue = {
      session: {
        realUser: realAdmin,
        effectiveUser: targetTeacher,
        impersonation: {
          auditLogId: 'aaaa1111-1111-4111-8111-111111111111',
          startedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 45 * 60_000).toISOString(),
          reason: 'Bantu input log',
        },
        capabilities: restoredMe.capabilities,
      },
      realUser: realAdmin,
      effectiveUser: targetTeacher,
      impersonation: {
        auditLogId: 'aaaa1111-1111-4111-8111-111111111111',
        startedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 45 * 60_000).toISOString(),
        reason: 'Bantu input log',
      },
      capabilities: restoredMe.capabilities,
      isLoading: false,
      isAuthenticated: true,
      logout: vi.fn(),
      startImpersonation: vi.fn(),
      stopImpersonation: stopMock,
      refreshSession: vi.fn(),
    };

    render(
      <AuthContext.Provider value={ctx}>
        <MemoryRouter>
          <ImpersonationBanner onOpenSwitcher={openSwitcherMock} />
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Marlinne');
    expect(status).toHaveTextContent('Guru · TKI');
    expect(status).toHaveTextContent('Dina');
    expect(status).toHaveTextContent('mnt');

    await user.click(screen.getByRole('button', { name: /ganti pengguna/i }));
    expect(openSwitcherMock).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /kembali ke akun saya/i }));
    await waitFor(() => expect(stopMock).toHaveBeenCalledTimes(1));
  });
});
