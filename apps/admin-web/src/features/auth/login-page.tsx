import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@sakura/ui';
import { SAKURA_FULL_BRANDING } from '@sakura/shared';
import { sakuraApi } from '../../lib/api';
import { AppVersionFooter } from '../../components/layout/app-version-footer';
import { extractErrorMessage } from '../organization/view-models';
import { getDefaultRouteForRole, useAuth } from './auth-context';

export function LoginPage() {
  const { isAuthenticated, effectiveUser } = useAuth();
  const location = useLocation();
  const [formError, setFormError] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  if (isAuthenticated && effectiveUser) {
    const returnTo =
      typeof (location.state as { from?: unknown } | null)?.from === 'string'
        ? (location.state as { from: string }).from
        : getDefaultRouteForRole(effectiveUser.role);
    return <Navigate to={returnTo} replace />;
  }

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setIsGoogleLoading(true);
    const callbackURL = `${window.location.origin}/`;
    try {
      const res = await sakuraApi.auth.initiateGoogleSignIn(callbackURL);
      if (res.url) {
        window.location.href = res.url;
        return;
      }
      window.location.href = sakuraApi.auth.getGoogleSignInFallbackUrl(callbackURL);
    } catch (err) {
      setFormError(
        extractErrorMessage(
          err,
          'Login Google sedang tidak tersedia. Silakan coba lagi beberapa saat lagi.',
        ),
      );
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--primary)] text-xl font-bold text-white shadow-[var(--shadow-sm)]">
            S
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[var(--foreground)]">
            SAKURA
          </h1>
          <p className="mt-1.5 max-w-sm text-sm font-medium leading-snug text-[var(--foreground)]/85">
            {SAKURA_FULL_BRANDING}
          </p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            JMC Kopo TKI &amp; Kota Baru Parahyangan
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Masuk ke Panel Operasional</CardTitle>
            <CardDescription>
              Khusus akun Super Admin, Owner, Admin Cabang, dan Guru yang telah terdaftar.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-[var(--destructive)]/30 bg-[var(--destructive-soft)] px-3.5 py-2.5 text-sm text-[var(--destructive)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <Button
              type="button"
              variant="secondary"
              className="min-h-[44px] w-full justify-center gap-2.5"
              onClick={() => void handleGoogleSignIn()}
              disabled={isGoogleLoading}
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              {isGoogleLoading ? 'Mengarahkan ke Google...' : 'Masuk dengan Google'}
            </Button>

            <p className="text-center text-xs leading-relaxed text-[var(--muted-foreground)]">
              Demi keamanan, login kata sandi dinonaktifkan. Gunakan akun Gmail resmi yang telah
              didaftarkan oleh Owner atau Admin Cabang Anda.
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-[var(--muted-foreground)]">
          Belum punya akses? Hubungi Owner atau Admin Cabang Anda untuk mengaktifkan akun.
        </p>

        <AppVersionFooter className="pt-2" />
      </div>
    </div>
  );
}
