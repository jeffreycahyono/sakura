import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthMeResponse } from '@sakura/shared';
import { sakuraApi } from '../../lib/api';
import { LanguageProvider } from '../../lib/i18n';
import { AuthProvider } from './auth-context';
import { ProactiveGoogleLinkSheet } from './proactive-google-link-sheet';

function makeAuthMe(overrides?: Partial<AuthMeResponse['effectiveUser']> & { impersonated?: boolean }): AuthMeResponse {
  const user = {
    id: '00000000-0000-4000-8000-000000000007',
    role: 'PARENT' as const,
    branchId: '11111111-1111-4111-8111-111111111111',
    branchCode: 'TKI',
    branchName: 'Sakamoto Kopo TKI',
    email: null,
    phoneWhatsapp: '+6281234567890',
    fullName: 'Ibu Sari',
    nickname: 'Sari',
    image: null,
    isActive: true,
    hasGoogleLinked: false,
    ...overrides,
  };
  return {
    realUser: user,
    effectiveUser: user,
    impersonation: overrides?.impersonated
      ? {
          auditLogId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
          startedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 3600_000).toISOString(),
          reason: 'Support',
        }
      : null,
    capabilities: {
      canImpersonate: false,
      allowedImpersonationRoles: [],
      impersonationBranchScoped: false,
      assignableStaffRoles: [],
    },
  };
}

function renderSheet() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <LanguageProvider>
        <AuthProvider>
          <ProactiveGoogleLinkSheet />
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>,
  );
}

describe('ProactiveGoogleLinkSheet', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
    vi.spyOn(sakuraApi.auth, 'getPublicConfig').mockResolvedValue({
      googleEnabled: true,
      googleClientId: 'test.apps.googleusercontent.com',
      branches: [],
    });
  });

  it('stays hidden during Admin Impersonation', async () => {
    vi.spyOn(sakuraApi.auth, 'me').mockResolvedValue(makeAuthMe({ impersonated: true }));
    renderSheet();
    await waitFor(() => expect(sakuraApi.auth.me).toHaveBeenCalled());
    expect(screen.queryByText(/Masuk lebih cepat lain kali/i)).not.toBeInTheDocument();
  });

  it('stays hidden when parent already has Google linked', async () => {
    vi.spyOn(sakuraApi.auth, 'me').mockResolvedValue(
      makeAuthMe({ hasGoogleLinked: true, email: 'sari@gmail.com' }),
    );
    renderSheet();
    await waitFor(() => expect(sakuraApi.auth.me).toHaveBeenCalled());
    expect(screen.queryByText(/Masuk lebih cepat lain kali/i)).not.toBeInTheDocument();
  });

  it('shows proactive prompt for unlinked parent and snoozes for 14 days on dismiss', async () => {
    const user = userEvent.setup();
    vi.spyOn(sakuraApi.auth, 'me').mockResolvedValue(makeAuthMe());
    renderSheet();

    expect(await screen.findByText(/Masuk lebih cepat lain kali/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Nanti Saja' }));

    await waitFor(() =>
      expect(screen.queryByText(/Masuk lebih cepat lain kali/i)).not.toBeInTheDocument(),
    );
    expect(window.localStorage.getItem('sakura.parents.googleLinkSnoozeUntil')).toBeTruthy();
  });
});
