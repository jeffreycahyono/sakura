import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { loginWithPasswordSchema, type LoginWithPasswordInput } from '@sakura/shared';
import type { z } from 'zod';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  SAKURA_BRAND,
  SakuraLogo,
} from '@sakura/ui';
import { sakuraApi } from '../../lib/api';
import { extractErrorMessage } from '../organization/view-models';
import { getDefaultRouteForRole, useAuth } from './auth-context';

export function LoginPage() {
  const { isAuthenticated, effectiveUser, loginWithPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof loginWithPasswordSchema>, unknown, LoginWithPasswordInput>({
    resolver: zodResolver(loginWithPasswordSchema),
    defaultValues: { email: '', password: '' },
  });

  if (isAuthenticated && effectiveUser) {
    const returnTo =
      typeof (location.state as { from?: unknown } | null)?.from === 'string'
        ? (location.state as { from: string }).from
        : getDefaultRouteForRole(effectiveUser.role);
    return <Navigate to={returnTo} replace />;
  }

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const next = await loginWithPassword(values);
      toast.success(`Selamat datang, ${next.effectiveUser.fullName}.`);
      const destination =
        typeof (location.state as { from?: unknown } | null)?.from === 'string' &&
        (location.state as { from: string }).from !== '/login'
          ? (location.state as { from: string }).from
          : getDefaultRouteForRole(next.effectiveUser.role);
      navigate(destination, { replace: true });
    } catch (err) {
      setFormError(extractErrorMessage(err, 'Email atau kata sandi salah.'));
    }
  });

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
          'Login Google belum tersedia. Silakan gunakan email & kata sandi.',
        ),
      );
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <SakuraLogo size={60} className="shadow-[var(--shadow-sm)] rounded-[22%]" />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[var(--foreground)]">
            {SAKURA_BRAND.name}
          </h1>
          <p className="mt-1 max-w-sm text-sm font-medium text-[var(--foreground)]/80">
            {SAKURA_BRAND.fullName}
          </p>
          <p className="mt-1 text-xs font-medium text-[var(--muted-foreground)]">
            {SAKURA_BRAND.organization}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Masuk ke Panel Operasional</CardTitle>
            <CardDescription>
              Khusus akun Super Admin, Owner, Admin Cabang, dan Guru yang telah terdaftar.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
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
              disabled={isGoogleLoading || isSubmitting}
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

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[var(--border)]" />
              <span className="mx-3 shrink-0 text-xs font-medium text-[var(--muted-foreground)]">
                atau dengan email &amp; kata sandi
              </span>
              <div className="flex-grow border-t border-[var(--border)]" />
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="nama@sakamoto-center.id"
                  className="min-h-[44px]"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-xs text-[var(--destructive)]">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="login-password">Kata Sandi</Label>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  className="min-h-[44px]"
                  {...register('password')}
                />
                {errors.password && (
                  <p className="text-xs text-[var(--destructive)]">{errors.password.message}</p>
                )}
              </div>

              <Button type="submit" className="min-h-[44px] w-full" disabled={isSubmitting}>
                <LogIn className="h-4 w-4" />
                {isSubmitting ? 'Memverifikasi...' : 'Masuk'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-[var(--muted-foreground)]">
          Belum punya akses? Hubungi Owner atau Admin Cabang Anda untuk mengaktifkan akun.
        </p>
      </div>
    </div>
  );
}
