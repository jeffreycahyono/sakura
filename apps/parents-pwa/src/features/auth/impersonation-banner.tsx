import { useEffect, useState } from 'react';
import { LogOut, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { ADMIN_WEB_URL } from '../../lib/api';
import { useLanguage } from '../../lib/i18n';
import { extractFriendlyError } from '../../lib/parent-view-models';
import { useAuth } from './auth-context';

function formatRemainingMinutes(expiresAtIso: string, nowMs: number): string {
  const diffMs = new Date(expiresAtIso).getTime() - nowMs;
  if (diffMs <= 0) return '0 mnt';
  return `${Math.ceil(diffMs / 60_000)} mnt`;
}

export function ImpersonationBanner() {
  const { impersonation, effectiveUser, stopImpersonation } = useAuth();
  const { t } = useLanguage();
  const [exiting, setExiting] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!impersonation) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [impersonation]);

  if (!impersonation || !effectiveUser) return null;

  const handleExit = async () => {
    setExiting(true);
    try {
      await stopImpersonation();
      window.location.href = ADMIN_WEB_URL;
    } catch (err) {
      toast.error(extractFriendlyError(err, 'Gagal kembali ke akun Admin.'));
      setExiting(false);
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-50 border-b border-amber-300 bg-[var(--warning-soft)] px-3 py-2.5 text-[var(--warning-foreground)]"
    >
      <div className="mx-auto flex max-w-[480px] items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 text-xs leading-snug">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[var(--warning)]" />
          <div className="min-w-0 truncate">
            <span className="font-semibold">{t('impersonationLabel')}</span>{' '}
            <span className="font-bold">{effectiveUser.fullName}</span>{' '}
            <span className="tabular-nums opacity-80">
              ({formatRemainingMinutes(impersonation.expiresAt, nowMs)})
            </span>
          </div>
        </div>
        <button
          type="button"
          disabled={exiting}
          onClick={() => void handleExit()}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--warning)] px-3 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5" />
          {t('impersonationBack')}
        </button>
      </div>
    </div>
  );
}
