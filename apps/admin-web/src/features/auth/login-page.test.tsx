import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthMeResponse } from '@sakura/shared';
import { AuthContext, type AuthContextValue } from './auth-context';
import { LoginPage } from './login-page';

const mockInitiateGoogleSignIn = vi.fn();
vi.mock('../../lib/api', () => ({
  sakuraApi: {
    auth: {
      initiateGoogleSignIn: (...args: unknown[]) => mockInitiateGoogleSignIn(...args),
      getGoogleSignInFallbackUrl: (cb: string) => `http://localhost:4000/google?cb=${cb}`,
    },
  },
}));

const sampleMe: AuthMeResponse = {
  realUser: {
    id: '00000000-0000-4000-8000-000000000001',
    role: 'SUPER_ADMIN',
    branchId: null,
    branchCode: null,
    branchName: null,
    email: 'jeffreycahyono@gmail.com',
    phoneWhatsapp: null,
    fullName: 'Jeffrey Cahyono',
    nickname: 'Jeffrey',
    image: null,
    isActive: true,
  },
  effectiveUser: {
    id: '00000000-0000-4000-8000-000000000001',
    role: 'SUPER_ADMIN',
    branchId: null,
    branchCode: null,
    branchName: null,
    email: 'jeffreycahyono@gmail.com',
    phoneWhatsapp: null,
    fullName: 'Jeffrey Cahyono',
    nickname: 'Jeffrey',
    image: null,
    isActive: true,
  },
  impersonation: null,
  capabilities: {
    canImpersonate: true,
    allowedImpersonationRoles: ['OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT'],
    impersonationBranchScoped: false,
    assignableStaffRoles: ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER'],
  },
};

function makeAuthCtx(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    session: null,
    realUser: null,
    effectiveUser: null,
    impersonation: null,
    capabilities: {
      canImpersonate: false,
      allowedImpersonationRoles: [],
      impersonationBranchScoped: false,
      assignableStaffRoles: [],
    },
    isLoading: false,
    isAuthenticated: false,
    loginWithPassword: vi.fn().mockResolvedValue(sampleMe),
    logout: vi.fn().mockResolvedValue(undefined),
    startImpersonation: vi.fn().mockResolvedValue(sampleMe),
    stopImpersonation: vi.fn().mockResolvedValue(sampleMe),
    refreshSession: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

function renderLogin(ctx: AuthContextValue) {
  return render(
    <AuthContext.Provider value={ctx}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<div>Halaman Utama</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    mockInitiateGoogleSignIn.mockReset();
  });

  it('is staff-only and does not expose Parent WhatsApp OTP login (lives in apps/parents-pwa)', () => {
    renderLogin(makeAuthCtx());
    expect(screen.queryByRole('tab', { name: /orang tua/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/nomor whatsapp/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/kode otp/i)).not.toBeInTheDocument();
    expect(screen.getByText(/masuk ke panel operasional/i)).toBeInTheDocument();
  });

  it('displays official SAKURA acronym identity and logo without hardcoded two-branch copy', () => {
    renderLogin(makeAuthCtx());
    expect(
      screen.getByRole('img', {
        name: /sakura — sistem administrasi, kurikulum, ujian, rapor & absensi/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi'),
    ).toBeInTheDocument();
    expect(screen.getByText('Sakamoto Center')).toBeInTheDocument();
    expect(screen.queryByText(/jmc kopo tki/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/kota baru parahyangan/i)).not.toBeInTheDocument();
  });

  it('shows validation errors for invalid email and empty password', async () => {
    const user = userEvent.setup();
    const ctx = makeAuthCtx();
    renderLogin(ctx);

    await user.click(screen.getByRole('button', { name: /^masuk$/i }));
    expect(await screen.findByText(/format email tidak valid/i)).toBeInTheDocument();
    expect(screen.getByText(/kata sandi wajib diisi/i)).toBeInTheDocument();
    expect(ctx.loginWithPassword).not.toHaveBeenCalled();
  });

  it('shows alert banner when login fails with wrong credentials', async () => {
    const user = userEvent.setup();
    const ctx = makeAuthCtx({
      loginWithPassword: vi.fn().mockRejectedValue(new Error('Email atau kata sandi salah.')),
    });
    renderLogin(ctx);

    await user.type(screen.getByLabelText(/^email$/i), 'jeffreycahyono@gmail.com');
    await user.type(screen.getByLabelText(/kata sandi/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /^masuk$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email atau kata sandi salah.');
  });

  it('submits valid credentials and redirects to dashboard', async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockResolvedValue(sampleMe);
    renderLogin(makeAuthCtx({ loginWithPassword: loginMock }));

    await user.type(screen.getByLabelText(/^email$/i), 'jeffreycahyono@gmail.com');
    await user.type(screen.getByLabelText(/kata sandi/i), 'SakuraDev123!');
    await user.click(screen.getByRole('button', { name: /^masuk$/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith({
        email: 'jeffreycahyono@gmail.com',
        password: 'SakuraDev123!',
      });
      expect(screen.getByText('Halaman Utama')).toBeInTheDocument();
    });
  });
});
