import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, SakuraLogo } from '@sakura/ui';
import { sakuraApi } from '../../lib/api';
import { useLanguage } from '../../lib/i18n';
import { extractFriendlyError } from '../../lib/parent-view-models';
import { useAuth } from './auth-context';

function isNetworkFetchError(err: unknown): boolean {
  if (err instanceof TypeError) return true;
  if (err instanceof Error && /failed to fetch|networkerror|load failed/i.test(err.message)) {
    return true;
  }
  return false;
}

export function MagicCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { applySession } = useAuth();
  const { t } = useLanguage();

  const token = searchParams.get('token')?.trim() ?? '';
  // Guard against React 19 StrictMode double-effect consuming the single-use token twice.
  const attemptedTokenRef = useRef<string | null>(null);
  const mountedRef = useRef(true);
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>(
    token ? 'verifying' : 'error',
  );
  const [isNetworkError, setIsNetworkError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>(t('magicInvalidDesc'));

  const runVerify = (magicToken: string) => {
    setIsNetworkError(false);
    setStatus('verifying');
    void sakuraApi.auth
      .verifyWaMagicLink({ token: magicToken })
      .then((authMe) => {
        if (!mountedRef.current) return;
        applySession(authMe);
        setStatus('success');
        toast.success(`Selamat datang, ${authMe.effectiveUser.fullName}!`);
        navigate('/', { replace: true });
      })
      .catch((err: unknown) => {
        if (!mountedRef.current) return;
        const netErr = isNetworkFetchError(err);
        setIsNetworkError(netErr);
        setStatus('error');
        setErrorMessage(
          netErr
            ? 'Periksa koneksi internet Anda atau pastikan server API sudah aktif, lalu coba lagi.'
            : extractFriendlyError(err, t('magicInvalidDesc')),
        );
      });
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!token) {
      setIsNetworkError(false);
      setStatus('error');
      setErrorMessage(t('magicInvalidDesc'));
      return;
    }
    if (attemptedTokenRef.current === token) {
      return;
    }
    attemptedTokenRef.current = token;
    runVerify(token);
  }, [token, applySession, navigate, t]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col items-center justify-center px-5 py-10">
      <Card className="w-full border-[var(--border)] shadow-[var(--shadow-sm)]">
        <CardContent className="flex flex-col items-center p-7 text-center">
          <SakuraLogo size={56} className="mb-5" />

          {status === 'verifying' && (
            <>
              <Loader2 className="mb-3 h-10 w-10 animate-spin text-[var(--primary)]" />
              <h1 className="text-xl font-bold text-[var(--foreground)]">
                {t('magicVerifyingTitle')}
              </h1>
              <p className="mt-2 text-base text-[var(--muted-foreground)]">
                {t('magicVerifyingDesc')}
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              <CheckCircle2 className="mb-3 h-10 w-10 text-[var(--success)]" />
              <h1 className="text-xl font-bold text-[var(--foreground)]">Berhasil masuk!</h1>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
                <AlertCircle className="h-8 w-8" />
              </div>
              <h1 className="text-xl font-bold text-[var(--foreground)]">
                {isNetworkError ? 'Tidak dapat terhubung ke server' : t('magicInvalidTitle')}
              </h1>
              <p className="mt-2 text-base leading-relaxed text-[var(--muted-foreground)]">
                {errorMessage}
              </p>
              {isNetworkError && token && (
                <button
                  type="button"
                  onClick={() => runVerify(token)}
                  className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center rounded-[var(--radius-sm)] bg-[var(--primary)] px-5 text-base font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
                >
                  {t('retry')}
                </button>
              )}
              <Link
                to="/login"
                className={`${isNetworkError && token ? 'mt-3 border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-muted)]' : 'mt-6 bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)]'} inline-flex min-h-[52px] w-full items-center justify-center rounded-[var(--radius-sm)] px-5 text-base font-semibold transition-colors`}
              >
                {t('magicBackToLogin')}
              </Link>
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
