import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  Globe,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  ErrorState,
  Skeleton,
  cn,
} from '@sakura/ui';
import { sakuraApi } from '../../lib/api';
import { useLanguage, type AppLanguage } from '../../lib/i18n';
import { extractFriendlyError, formatPhoneDisplay } from '../../lib/parent-view-models';
import { queryKeys } from '../../lib/query-keys';
import { useAuth } from '../auth/auth-context';
import { InstallPwaCard } from '../pwa/install-pwa-card';

export function ProfilePage() {
  const { effectiveUser, impersonation, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const [linkingGoogle, setLinkingGoogle] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const meQuery = useQuery({
    queryKey: queryKeys.parents.me,
    queryFn: () => sakuraApi.parents.me(),
  });

  const handleLinkGoogle = async () => {
    setLinkingGoogle(true);
    const callbackURL = `${window.location.origin}/profile`;
    try {
      const res = await sakuraApi.auth.initiateGoogleLink(callbackURL);
      if (res.url) {
        window.location.href = res.url;
        return;
      }
      toast.info('Silakan pilih akun Google Anda.');
    } catch (err) {
      toast.error(extractFriendlyError(err, 'Gagal memulai penautan Google.'));
    } finally {
      setLinkingGoogle(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setConfirmLogoutOpen(false);
    } finally {
      setLoggingOut(false);
    }
  };

  if (meQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-[var(--radius-md)]" />
        <Skeleton className="h-40 w-full rounded-[var(--radius-md)]" />
      </div>
    );
  }

  if (meQuery.isError) {
    return (
      <ErrorState
        message={extractFriendlyError(meQuery.error, 'Gagal memuat profil keluarga.')}
        onRetry={() => void meQuery.refetch()}
      />
    );
  }

  const data = meQuery.data;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
        {t('profileTitle')}
      </h1>

      {/* Identity Card */}
      <Card className="border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-xs)]">
        <CardContent className="space-y-2 p-5">
          <div className="text-xl font-bold text-[var(--foreground)]">
            {data?.currentMember.fullName ?? effectiveUser?.fullName}
          </div>
          <div className="text-sm text-[var(--muted-foreground)]">{data?.displayName}</div>
          <div className="pt-1">
            <Badge className="border-transparent bg-[var(--primary-soft)] font-semibold text-[var(--primary)]">
              {data?.branchCode} — {data?.branchName}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Linked Accounts */}
      <Card className="border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-xs)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold">{t('linkedAccountsTitle')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 p-5 pt-2">
          {/* WhatsApp */}
          <div className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3.5">
            <div className="flex items-center gap-3">
              <MessageCircle className="h-5 w-5 shrink-0 text-[var(--whatsapp)]" />
              <div>
                <div className="text-sm font-semibold text-[var(--foreground)]">WhatsApp</div>
                <div className="text-sm tabular-nums text-[var(--muted-foreground)]">
                  {formatPhoneDisplay(effectiveUser?.phoneWhatsapp)}
                </div>
              </div>
            </div>
            <Badge className="border-transparent bg-[var(--success-soft)] text-[var(--success-foreground)]">
              <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
              {t('waVerifiedLabel')}
            </Badge>
          </div>

          {/* Google / Gmail */}
          <div className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-[var(--primary)]" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--foreground)]">
                    Google (Gmail)
                  </div>
                  <div className="truncate text-sm text-[var(--muted-foreground)]">
                    {effectiveUser?.email ?? t('googleNotLinkedLabel')}
                  </div>
                </div>
              </div>
              {effectiveUser?.hasGoogleLinked && (
                <Badge className="shrink-0 border-transparent bg-[var(--success-soft)] text-[var(--success-foreground)]">
                  <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                  {t('googleLinkedLabel')}
                </Badge>
              )}
            </div>

            {!effectiveUser?.hasGoogleLinked && (
              impersonation ? (
                <p className="text-xs text-[var(--muted-foreground)]">
                  {t('googleImpersonationNote')}
                </p>
              ) : (
                <button
                  type="button"
                  disabled={linkingGoogle}
                  onClick={() => void handleLinkGoogle()}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
                >
                  {linkingGoogle && <Loader2 className="h-4 w-4 animate-spin" />}
                  {t('googleLinkNowButton')}
                </button>
              )
            )}
          </div>
        </CardContent>
      </Card>

      {/* Co-guardians */}
      {data && data.coGuardians.length > 0 && (
        <Card className="border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-xs)]">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <Users className="h-4 w-4 text-[var(--primary)]" />
              {t('coGuardiansTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 p-5 pt-2">
            {data.coGuardians.map((g, idx) => (
              <div
                key={`${g.fullName}-${g.relationship}-${idx}`}
                className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border)] px-3.5 py-2.5 text-sm"
              >
                <span className="font-medium text-[var(--foreground)]">{g.fullName}</span>
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  {g.relationship === 'MOTHER'
                    ? 'Ibu'
                    : g.relationship === 'FATHER'
                      ? 'Ayah'
                      : g.relationship === 'GUARDIAN'
                        ? 'Wali'
                        : 'Lainnya'}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Language Switcher */}
      <Card className="border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-xs)]">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base font-bold">
            <Globe className="h-4 w-4 text-[var(--primary)]" />
            {t('languageTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-2.5 p-5 pt-2">
          {(
            [
              { code: 'ID', label: 'Bahasa Indonesia' },
              { code: 'EN', label: 'English' },
            ] as Array<{ code: AppLanguage; label: string }>
          ).map((opt) => {
            const active = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={cn(
                  'min-h-[48px] rounded-[var(--radius-sm)] border px-3 text-sm font-semibold transition-colors',
                  active
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--primary-soft)]',
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </CardContent>
      </Card>

      <InstallPwaCard alwaysShowWhenPossible />

      {/* Logout — strict red reserved exclusively for destructive action */}
      <button
        type="button"
        onClick={() => setConfirmLogoutOpen(true)}
        className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--destructive)]/30 bg-[var(--surface)] px-5 text-base font-semibold text-[var(--destructive)] transition-colors hover:bg-[var(--destructive-soft)]"
      >
        <LogOut className="h-5 w-5" />
        {t('logoutButton')}
      </button>

      <Dialog open={confirmLogoutOpen} onOpenChange={setConfirmLogoutOpen}>
        <DialogContent className="max-w-[380px] rounded-[var(--radius-lg)]">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">{t('logoutConfirmTitle')}</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              {t('logoutConfirmDesc')}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => setConfirmLogoutOpen(false)}
              className="min-h-[48px] flex-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--foreground)]"
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              className="min-h-[48px] flex-1 rounded-[var(--radius-sm)] bg-[var(--destructive)] px-4 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
            >
              {loggingOut ? '...' : t('confirmLogout')}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
