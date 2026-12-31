import { StrictMode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthMeResponse } from '@sakura/shared';
import { sakuraApi } from '../../lib/api';
import { LanguageProvider } from '../../lib/i18n';
import { AuthProvider } from './auth-context';
import { MagicCallbackPage } from './magic-callback-page';

const mockParentAuthMe: AuthMeResponse = {
  realUser: {
    id: '00000000-0000-4000-8000-000000000007',
    role: 'PARENT',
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
  },
  effectiveUser: {
    id: '00000000-0000-4000-8000-000000000007',
    role: 'PARENT',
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
  },
  impersonation: null,
  capabilities: {
    canImpersonate: false,
    allowedImpersonationRoles: [],
    impersonationBranchScoped: false,
    assignableStaffRoles: [],
  },
};

function renderCallback(entry: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <StrictMode>
      <QueryClientProvider client={qc}>
        <LanguageProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={[entry]}>
              <Routes>
                <Route path="/auth/magic" element={<MagicCallbackPage />} />
                <Route path="/" element={<div>Beranda Orang Tua</div>} />
                <Route path="/login" element={<div>Halaman Login</div>} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </LanguageProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}

describe('MagicCallbackPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(sakuraApi.auth, 'me').mockRejectedValue(new Error('401'));
  });

  it('calls verifyWaMagicLink ONLY once even inside React StrictMode and navigates home', async () => {
    const verifySpy = vi
      .spyOn(sakuraApi.auth, 'verifyWaMagicLink')
      .mockResolvedValue(mockParentAuthMe);

    renderCallback('/auth/magic?token=valid_one_time_token_123456');

    expect(await screen.findByText('Beranda Orang Tua')).toBeInTheDocument();
    expect(verifySpy).toHaveBeenCalledTimes(1);
    expect(verifySpy).toHaveBeenCalledWith({ token: 'valid_one_time_token_123456' });
  });

  it('shows friendly expired/used error card when token is missing or invalid', async () => {
    vi.spyOn(sakuraApi.auth, 'verifyWaMagicLink').mockRejectedValue(
      new Error('Tautan masuk sudah kedaluwarsa atau pernah digunakan.'),
    );

    renderCallback('/auth/magic?token=expired_token_123456789');

    await waitFor(() =>
      expect(screen.getByText(/Tautan masuk sudah tidak berlaku/i)).toBeInTheDocument(),
    );
    expect(screen.getByRole('link', { name: /Kembali ke Halaman Masuk/i })).toHaveAttribute(
      'href',
      '/login',
    );
  });

  it('shows connection error message instead of expired message on network/CORS failure', async () => {
    vi.spyOn(sakuraApi.auth, 'verifyWaMagicLink').mockRejectedValue(
      new TypeError('Failed to fetch'),
    );

    renderCallback('/auth/magic?token=valid_network_fail_token_123');

    await waitFor(() =>
      expect(screen.getByText(/Tidak dapat terhubung ke server/i)).toBeInTheDocument(),
    );
    expect(screen.queryByText(/Tautan masuk sudah tidak berlaku/i)).not.toBeInTheDocument();
  });
});
