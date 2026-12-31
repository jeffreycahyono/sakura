import { Bell, BellOff, BellRing, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, EmptyState } from '@sakura/ui';
import { useLanguage } from '../../lib/i18n';
import { useAuth } from '../auth/auth-context';
import { InstallPwaCard } from '../pwa/install-pwa-card';
import { useWebPush } from '../pwa/use-web-push';

export function NotificationsPage() {
  const { t } = useLanguage();
  const { impersonation } = useAuth();
  const { uiState, busy, enableNotifications, disableNotifications, sendTest } = useWebPush(
    !impersonation,
  );

  const handleEnable = async () => {
    const res = await enableNotifications();
    if (res.ok) {
      toast.success('Notifikasi berhasil diaktifkan di perangkat ini!');
    } else if (res.error) {
      toast.error(res.error);
    }
  };

  const handleTest = async () => {
    const res = await sendTest();
    if (res.sent > 0) {
      toast.success('Notifikasi uji coba dikirim! Periksa bilah notifikasi HP Anda.');
    } else {
      toast.info('Belum ada perangkat aktif yang menerima notifikasi.');
    }
  };

  const handleDisable = async () => {
    await disableNotifications();
    toast.success('Notifikasi perangkat telah dimatikan.');
  };

  return (
    <div className="space-y-5">
      <section>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
          {t('notificationsTitle')}
        </h1>
        <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">
          {t('notificationsSubtitle')}
        </p>
      </section>

      {/* Push Opt-in Card */}
      {!impersonation && (
        <Card className="border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-xs)]">
          <CardContent className="space-y-4 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
                {uiState === 'enabled' ? (
                  <BellRing className="h-5 w-5" />
                ) : uiState === 'denied' || uiState === 'unsupported' ? (
                  <BellOff className="h-5 w-5" />
                ) : (
                  <Bell className="h-5 w-5" />
                )}
              </div>
              <div>
                <h2 className="text-base font-bold text-[var(--foreground)]">
                  {t('pushCardTitle')}
                </h2>
                <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                  {uiState === 'enabled'
                    ? t('pushEnabledDesc')
                    : uiState === 'ios_needs_install'
                      ? t('pushIosNeedInstall')
                      : uiState === 'denied'
                        ? t('pushBlockedDesc')
                        : uiState === 'server_disabled' || uiState === 'unsupported'
                          ? t('pushUnavailableDesc')
                          : t('pushDisabledDesc')}
                </p>
              </div>
            </div>

            {uiState === 'ready' && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleEnable()}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--primary)] px-4 text-base font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Bell className="h-5 w-5" />}
                {t('pushEnableButton')}
              </button>
            )}

            {uiState === 'enabled' && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--success-soft)] px-3 py-2 text-sm font-medium text-[var(--success-foreground)]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" />
                  <span>Aktif di perangkat ini</span>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleTest()}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--primary-soft)] px-4 text-sm font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft-hover)] disabled:opacity-60"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  {t('pushTestButton')}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDisable()}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)] disabled:opacity-60"
                >
                  {t('pushDisableButton')}
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {uiState === 'ios_needs_install' && <InstallPwaCard alwaysShowWhenPossible />}

      <EmptyState
        title={t('notificationsEmptyTitle')}
        description={t('notificationsEmptyDesc')}
      />
    </div>
  );
}
