import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Info,
  KeyRound,
  Loader2,
  MessageCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  buildWaMeLoginUrl,
  normalizeWhatsappPhone,
  SAKURA_FULL_BRANDING,
  type PublicBranchLoginInfo,
} from '@sakura/shared';
import {
  Card,
  CardContent,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  Input,
  Label,
  SakuraLogo,
} from '@sakura/ui';
import { sakuraApi } from '../../lib/api';
import { AppVersionFooter } from '../../components/app-version-footer';
import { useLanguage } from '../../lib/i18n';
import { extractFriendlyError } from '../../lib/parent-view-models';
import { queryKeys } from '../../lib/query-keys';
import { useAuth } from './auth-context';

function GoogleGIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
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
        d="M5.27 14.29A7.18 7.18 0 0 1 4.9 12c0-.8.14-1.57.37-2.29V6.62H1.29A11.96 11.96 0 0 0 0 12c0 1.92.46 3.74 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function LoginPage() {
  const { t } = useLanguage();
  const { isAuthenticated, applySession } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [branchSheetOpen, setBranchSheetOpen] = useState(false);
  const [otpExpanded, setOtpExpanded] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [normalizedPhone, setNormalizedPhone] = useState<string | null>(null);
  const [otpStep, setOtpStep] = useState<'phone' | 'code'>('phone');
  const [otpCode, setOtpCode] = useState('');
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [googleBusy, setGoogleBusy] = useState(false);

  const authErrorParam = searchParams.get('error');

  const configQuery = useQuery({
    queryKey: queryKeys.auth.publicConfig,
    queryFn: () => sakuraApi.auth.getPublicConfig(),
    staleTime: 60_000,
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (resendCountdown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCountdown]);

  const branchesWithWa: PublicBranchLoginInfo[] = (configQuery.data?.branches ?? []).filter(
    (b) => Boolean(b.whatsappPhone),
  );
  const googleEnabled = configQuery.data?.googleEnabled ?? false;

  const openWaForBranch = (phone: string) => {
    const url = buildWaMeLoginUrl(phone, 'LOGIN');
    setBranchSheetOpen(false);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleWaMagicClick = () => {
    if (branchesWithWa.length === 1 && branchesWithWa[0]?.whatsappPhone) {
      openWaForBranch(branchesWithWa[0].whatsappPhone);
      return;
    }
    if (branchesWithWa.length > 1) {
      setBranchSheetOpen(true);
      return;
    }
    // Fallback gracefully to OTP form if no branch WA number is configured yet
    setOtpExpanded(true);
    toast.info('Silakan masuk dengan kode 6 digit (OTP) WhatsApp di bawah.');
  };

  const handleGoogleSignIn = async () => {
    setGoogleBusy(true);
    const callbackURL = `${window.location.origin}/`;
    try {
      const res = await sakuraApi.auth.initiateGoogleSignIn(callbackURL);
      if (res.url) {
        window.location.href = res.url;
        return;
      }
      window.location.href = sakuraApi.auth.getGoogleSignInFallbackUrl(callbackURL);
    } catch {
      window.location.href = sakuraApi.auth.getGoogleSignInFallbackUrl(callbackURL);
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleRequestOtp = async (e?: FormEvent) => {
    e?.preventDefault();
    setOtpError(null);
    const normalized = normalizeWhatsappPhone(phoneInput);
    if (!normalized) {
      setOtpError('Format nomor WhatsApp belum tepat. Contoh: 081234567890.');
      return;
    }

    setOtpSending(true);
    try {
      await sakuraApi.auth.requestWaOtp({ phoneWhatsapp: normalized });
      setNormalizedPhone(normalized);
      setOtpStep('code');
      setOtpCode('');
      setResendCountdown(60);
      toast.success(t('otpSentNotice'));
    } catch (err) {
      setOtpError(extractFriendlyError(err, 'Gagal mengirim kode. Coba beberapa saat lagi.'));
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    const phone = normalizedPhone ?? normalizeWhatsappPhone(phoneInput);
    const cleanedCode = otpCode.replace(/\D/g, '');
    if (!phone || cleanedCode.length !== 6) {
      setOtpError('Masukkan 6 digit angka kode OTP dari WhatsApp Anda.');
      return;
    }

    setOtpVerifying(true);
    try {
      const authMe = await sakuraApi.auth.verifyWaOtp({
        phoneWhatsapp: phone,
        code: cleanedCode,
      });
      applySession(authMe);
      toast.success(`Selamat datang, ${authMe.effectiveUser.fullName}!`);
      navigate('/', { replace: true });
    } catch (err) {
      setOtpError(extractFriendlyError(err, 'Kode OTP tidak cocok atau sudah kedaluwarsa.'));
    } finally {
      setOtpVerifying(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col justify-center px-5 py-8 pt-safe pb-safe">
      {/* Brand header */}
      <div className="mb-7 text-center">
        <div className="mx-auto mb-3 inline-flex rounded-[1.5rem] bg-[var(--surface)] p-2 shadow-[var(--shadow-sm)] ring-1 ring-[var(--border)]">
          <SakuraLogo size={64} />
        </div>
        <p className="mx-auto mb-2 max-w-sm text-xs font-semibold leading-snug text-[var(--primary)]">
          {SAKURA_FULL_BRANDING}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
          {t('loginHeading')}
        </h1>
        <p className="mt-1.5 text-base text-[var(--muted-foreground)]">{t('loginSubheading')}</p>
      </div>

      {/* Calm blue notice when Google account isn't linked yet */}
      {authErrorParam && (
        <div
          role="status"
          className="mb-4 flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--primary)]/30 bg-[var(--primary-soft)] p-4 text-sm text-[var(--foreground)]"
        >
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" />
          <p className="leading-relaxed">{t('googleNotLinkedInfo')}</p>
        </div>
      )}

      <Card className="border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
        <CardContent className="space-y-4 p-5">
          {/* Option 1: Primary — Direct WhatsApp Signed Link */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleWaMagicClick}
              disabled={configQuery.isLoading}
              className="flex min-h-[56px] w-full items-center justify-center gap-3 rounded-[var(--radius-sm)] bg-[var(--whatsapp)] px-5 py-3 text-base font-semibold text-[var(--whatsapp-foreground)] shadow-[var(--shadow-xs)] transition-colors hover:bg-[var(--whatsapp-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--whatsapp)] focus-visible:ring-offset-2 disabled:opacity-60"
            >
              <MessageCircle className="h-5 w-5 shrink-0" />
              <span>{t('waMagicButton')}</span>
            </button>
            <p className="text-center text-sm leading-snug text-[var(--muted-foreground)]">
              {t('waMagicHint')}
            </p>
          </div>

          {/* Option 2: Secondary — Google Sign-In */}
          {googleEnabled && (
            <>
              <div className="flex items-center gap-3 py-1">
                <span className="h-px flex-1 bg-[var(--border)]" />
                <span className="text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
                  {t('orDivider')}
                </span>
                <span className="h-px flex-1 bg-[var(--border)]" />
              </div>

              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                disabled={googleBusy}
                className="flex min-h-[52px] w-full items-center justify-center gap-3 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-base font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 disabled:opacity-60"
              >
                {googleBusy ? (
                  <Loader2 className="h-5 w-5 animate-spin text-[var(--primary)]" />
                ) : (
                  <GoogleGIcon />
                )}
                <span>{t('googleButton')}</span>
              </button>
            </>
          )}

          {/* Option 3: Expandable 6-Digit OTP */}
          <div className="border-t border-[var(--border)] pt-3">
            <button
              type="button"
              onClick={() => setOtpExpanded((v) => !v)}
              aria-expanded={otpExpanded}
              className="flex min-h-[48px] w-full items-center justify-between rounded-[var(--radius-sm)] px-2 text-sm font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)]"
            >
              <span className="flex items-center gap-2">
                <KeyRound className="h-4 w-4" />
                {t('otpToggle')}
              </span>
              {otpExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            {otpExpanded && (
              <div className="mt-3 space-y-4 rounded-[var(--radius-sm)] bg-[var(--surface-muted)] p-4">
                {otpStep === 'phone' ? (
                  <form onSubmit={(e) => void handleRequestOtp(e)} className="space-y-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="wa-phone" className="text-sm font-semibold">
                        {t('otpPhoneLabel')}
                      </Label>
                      <Input
                        id="wa-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="081234567890"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        className="min-h-[52px] bg-[var(--surface)] text-base tabular-nums"
                      />
                      <p className="text-xs text-[var(--muted-foreground)]">{t('otpPhoneHint')}</p>
                    </div>
                    {otpError && (
                      <p
                        role="alert"
                        className="rounded-[var(--radius-sm)] bg-[var(--destructive-soft)] px-3 py-2 text-sm font-medium text-[var(--destructive-foreground)]"
                      >
                        {otpError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={otpSending}
                      className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--primary)] px-4 text-base font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
                    >
                      {otpSending ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          {t('otpSending')}
                        </>
                      ) : (
                        t('otpSendButton')
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={(e) => void handleVerifyOtp(e)} className="space-y-3">
                    <p className="rounded-[var(--radius-sm)] bg-[var(--primary-soft)] px-3 py-2 text-sm text-[var(--foreground)]">
                      {t('otpSentNotice')}
                    </p>
                    <div className="space-y-1.5">
                      <Label htmlFor="wa-otp-code" className="text-sm font-semibold">
                        {t('otpCodeLabel')}
                      </Label>
                      <Input
                        id="wa-otp-code"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        placeholder="123456"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="min-h-[56px] bg-[var(--surface)] text-center text-2xl font-bold tracking-[0.35em] tabular-nums"
                      />
                    </div>
                    {otpError && (
                      <p
                        role="alert"
                        className="rounded-[var(--radius-sm)] bg-[var(--destructive-soft)] px-3 py-2 text-sm font-medium text-[var(--destructive-foreground)]"
                      >
                        {otpError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={otpVerifying || otpCode.length !== 6}
                      className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--primary)] px-4 text-base font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
                    >
                      {otpVerifying ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          {t('otpVerifying')}
                        </>
                      ) : (
                        t('otpVerifyButton')
                      )}
                    </button>
                    <div className="flex items-center justify-between pt-1 text-sm">
                      <button
                        type="button"
                        onClick={() => {
                          setOtpStep('phone');
                          setOtpError(null);
                        }}
                        className="min-h-[44px] px-2 font-medium text-[var(--muted-foreground)] underline"
                      >
                        {t('otpChangePhone')}
                      </button>
                      <button
                        type="button"
                        disabled={resendCountdown > 0 || otpSending}
                        onClick={() => void handleRequestOtp()}
                        className="min-h-[44px] px-2 font-semibold text-[var(--primary)] disabled:text-[var(--muted-foreground)]"
                      >
                        {resendCountdown > 0
                          ? `${t('otpResendIn')} ${resendCountdown}d`
                          : t('otpResendButton')}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-sm text-[var(--muted-foreground)]">{t('needHelpNote')}</p>

      <AppVersionFooter className="mt-4" />

      {/* Branch selector sheet for wa.me */}
      <Drawer open={branchSheetOpen} onOpenChange={setBranchSheetOpen}>
        <DrawerContent className="mx-auto max-w-[480px] p-5 pb-safe">
          <DrawerTitle className="text-lg font-bold text-[var(--foreground)]">
            {t('pickBranchTitle')}
          </DrawerTitle>
          <DrawerDescription className="mt-1 text-sm text-[var(--muted-foreground)]">
            {t('pickBranchHint')}
          </DrawerDescription>
          <div className="mt-4 space-y-3">
            {branchesWithWa.map((branch) => (
              <button
                key={branch.id}
                type="button"
                onClick={() => branch.whatsappPhone && openWaForBranch(branch.whatsappPhone)}
                className="flex min-h-[56px] w-full items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left transition-colors hover:border-[var(--whatsapp)] hover:bg-[var(--whatsapp-soft)]"
              >
                <div>
                  <div className="text-base font-semibold text-[var(--foreground)]">
                    {branch.name}
                  </div>
                  <div className="text-xs font-medium text-[var(--muted-foreground)]">
                    Cabang {branch.code}
                  </div>
                </div>
                <ExternalLink className="h-5 w-5 shrink-0 text-[var(--whatsapp)]" />
              </button>
            ))}
          </div>
        </DrawerContent>
      </Drawer>
    </main>
  );
}
