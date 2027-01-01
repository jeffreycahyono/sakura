import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthMeResponse } from '@sakura/shared';
import { sakuraApi } from '../../lib/api';
import { LanguageProvider } from '../../lib/i18n';
import { AuthProvider } from './auth-context';
import { LoginPage } from './login-page';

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

function renderLogin(initialEntry = '/login') {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={qc}>
      <LanguageProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={[initialEntry]}>
            <LoginPage />
          </MemoryRouter>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(sakuraApi.auth, 'me').mockRejectedValue(new Error('401'));
    vi.spyOn(sakuraApi.auth, 'getPublicConfig').mockResolvedValue({
      googleEnabled: true,
      googleClientId: 'test.apps.googleusercontent.com',
      branches: [
        {
          id: '11111111-1111-4111-8111-111111111111',
          code: 'TKI',
          name: 'Sakamoto Kopo TKI',
          whatsappPhone: '+628111111111',
        },
        {
          id: '22222222-2222-4222-8222-222222222222',
          code: 'KBP',
          name: 'Sakamoto Kota Baru Parahyangan',
          whatsappPhone: '+628222222222',
        },
      ],
    });
  });

  it('displays full SAKURA branding expansion on the parent login page', async () => {
    renderLogin();
    expect(
      await screen.findByText(
        /SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center/i,
      ),
    ).toBeInTheDocument();
  });

  it('displays parents PWA and API version info in the login footer', async () => {
    renderLogin();
    const footer = await screen.findByRole('contentinfo');
    expect(footer).toHaveTextContent(/Parents PWA v/i);
    expect(footer).toHaveTextContent(/API/i);
  });

  it('shows WhatsApp direct link primary button, branch picker sheet, and Google button', async () => {
    const user = userEvent.setup();
    renderLogin();

    const waBtn = await screen.findByRole('button', { name: /Masuk Langsung lewat WhatsApp/i });
    expect(waBtn).toBeInTheDocument();
    expect(
      await screen.findByRole('button', { name: /Masuk dengan Google/i }),
    ).toBeInTheDocument();

    await waitFor(() => expect(waBtn).not.toBeDisabled());
    await user.click(waBtn);

    expect(await screen.findByText(/Pilih Cabang Anak Anda/i)).toBeInTheDocument();
    expect(screen.getByText('Sakamoto Kopo TKI')).toBeInTheDocument();
    expect(screen.getByText('Sakamoto Kota Baru Parahyangan')).toBeInTheDocument();
  });

  it('shows calm blue notice when redirected with Google error query param', async () => {
    renderLogin('/login?error=ACCOUNT_NOT_PROVISIONED');
    expect(
      await screen.findByText(/Email Google ini belum terhubung ke akun Sakamoto/i),
    ).toBeInTheDocument();
  });

  it('supports expandable 6-digit OTP request and verification flow', async () => {
    const user = userEvent.setup();
    const requestSpy = vi.spyOn(sakuraApi.auth, 'requestWaOtp').mockResolvedValue({
      ok: true,
      message: 'Sent',
      expiresInSeconds: 300,
    });
    const verifySpy = vi.spyOn(sakuraApi.auth, 'verifyWaOtp').mockResolvedValue(mockParentAuthMe);

    renderLogin();

    await user.click(await screen.findByRole('button', { name: /Masuk pakai kode 6 digit/i }));
    await user.type(screen.getByLabelText(/Nomor WhatsApp Terdaftar/i), '081234567890');
    await user.click(screen.getByRole('button', { name: /Kirim Kode 6 Digit/i }));

    await waitFor(() =>
      expect(requestSpy).toHaveBeenCalledWith({ phoneWhatsapp: '+6281234567890' }),
    );

    const codeInput = await screen.findByLabelText(/Masukkan Kode 6 Digit/i);
    await user.type(codeInput, '654321');
    await user.click(screen.getByRole('button', { name: /Masuk Sekarang/i }));

    await waitFor(() =>
      expect(verifySpy).toHaveBeenCalledWith({
        phoneWhatsapp: '+6281234567890',
        code: '654321',
      }),
    );
  });
});
