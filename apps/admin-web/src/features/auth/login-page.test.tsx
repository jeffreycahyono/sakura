import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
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
    logout: vi.fn().mockResolvedValue(undefined),
    startImpersonation: vi.fn(),
    stopImpersonation: vi.fn(),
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

describe('LoginPage (Google OAuth2 only)', () => {
  beforeEach(() => {
    mockInitiateGoogleSignIn.mockReset();
  });

  it('displays official SAKURA logo and omits hardcoded center names on the admin login page', () => {
    renderLogin(makeAuthCtx());
    expect(
      screen.getByRole('img', {
        name: /sakura — sistem administrasi, kurikulum, ujian, rapor & absensi/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center/i,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Kopo TKI/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Kota Baru Parahyangan/i)).not.toBeInTheDocument();
  });

  it('displays admin web and API version info in the login footer', () => {
    renderLogin(makeAuthCtx());
    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveTextContent(/Admin Web v/i);
    expect(footer).toHaveTextContent(/API/i);
  });

  it('exposes only Google OAuth2 login (no password form and no Parent WA OTP tab)', () => {
    renderLogin(makeAuthCtx());
    expect(screen.getByRole('button', { name: /masuk dengan google/i })).toBeInTheDocument();
    expect(screen.queryByLabelText(/kata sandi/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^email$/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /orang tua/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/nomor whatsapp/i)).not.toBeInTheDocument();
    expect(screen.getByText(/login kata sandi dinonaktifkan/i)).toBeInTheDocument();
  });

  it('initiates Google OAuth2 flow when button is clicked', async () => {
    const user = userEvent.setup();
    mockInitiateGoogleSignIn.mockResolvedValue({ url: undefined, redirect: false });
    // Prevent jsdom navigation warning by capturing href assignment via spy
    const origLocation = window.location;
    const hrefSetter = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        ...origLocation,
        origin: 'http://localhost:5173',
        set href(val: string) {
          hrefSetter(val);
        },
        get href() {
          return 'http://localhost:5173/login';
        },
      },
    });

    try {
      renderLogin(makeAuthCtx());
      await user.click(screen.getByRole('button', { name: /masuk dengan google/i }));

      await waitFor(() => {
        expect(mockInitiateGoogleSignIn).toHaveBeenCalledWith('http://localhost:5173/');
      });
    } finally {
      Object.defineProperty(window, 'location', {
        configurable: true,
        value: origLocation,
      });
    }
  });

  it('shows error alert when Google OAuth2 initiation fails', async () => {
    const user = userEvent.setup();
    mockInitiateGoogleSignIn.mockRejectedValue(new Error('Layanan Google OAuth sedang sibuk.'));
    renderLogin(makeAuthCtx());

    await user.click(screen.getByRole('button', { name: /masuk dengan google/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Layanan Google OAuth sedang sibuk.',
    );
  });
});
