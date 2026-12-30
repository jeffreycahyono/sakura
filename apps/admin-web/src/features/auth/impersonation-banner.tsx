import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, LogOut, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@sakura/ui';
import { extractErrorMessage, getRoleLabel } from '../organization/view-models';
import { getDefaultRouteForRole, useAuth } from './auth-context';

export interface ImpersonationBannerProps {
  onOpenSwitcher: () => void;
}

function formatRemainingMinutes(expiresAtIso: string, nowMs: number): string {
  const diffMs = new Date(expiresAtIso).getTime() - nowMs;
  if (diffMs <= 0) return 'Kedaluwarsa';
  const mins = Math.ceil(diffMs / 60_000);
  return `${mins} mnt`;
}

export function ImpersonationBanner({ onOpenSwitcher }: ImpersonationBannerProps) {
  const { realUser, effectiveUser, impersonation, stopImpersonation } = useAuth();
  const navigate = useNavigate();
  const [isExiting, setIsExiting] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!impersonation) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [impersonation]);

  if (!impersonation || !realUser || !effectiveUser) {
    return null;
  }

  const handleExit = async () => {
    setIsExiting(true);
    try {
      const restored = await stopImpersonation();
      toast.success(`Kembali ke akun ${restored.realUser.fullName}.`);
      navigate(getDefaultRouteForRole(restored.effectiveUser.role), { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsExiting(false);
    }
  };

  const targetBranchSuffix = effectiveUser.branchCode ? ` · ${effectiveUser.branchCode}` : '';
  const realBranchSuffix = realUser.branchCode ? ` · ${realUser.branchCode}` : '';

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-40 border-b border-amber-400/60 bg-amber-100 text-amber-950 dark:border-amber-700/70 dark:bg-amber-950 dark:text-amber-50"
    >
      <div className="mx-auto flex flex-col gap-2 px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-2.5 text-xs sm:items-center sm:text-sm">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300 sm:mt-0" />
          <div className="leading-snug">
            <span className="font-semibold">Mode Login Sebagai:</span>{' '}
            <span>
              <strong>{effectiveUser.fullName}</strong> ({getRoleLabel(effectiveUser.role)}
              {targetBranchSuffix})
            </span>
            <span className="mx-1.5 hidden text-amber-700/70 dark:text-amber-300/80 sm:inline">·</span>
            <span className="block text-[11px] text-amber-900/80 dark:text-amber-200 sm:inline sm:text-xs">
              Sesi asli: {realUser.fullName} ({getRoleLabel(realUser.role)}
              {realBranchSuffix}) · Sisa{' '}
              <span className="font-semibold tabular-nums">
                {formatRemainingMinutes(impersonation.expiresAt, nowMs)}
              </span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="min-h-[36px] flex-1 border-amber-400 bg-white/90 text-amber-950 hover:bg-white dark:border-amber-500/70 dark:bg-amber-900/90 dark:text-amber-50 dark:hover:bg-amber-800 sm:flex-initial"
            onClick={onOpenSwitcher}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Ganti Pengguna
          </Button>
          <Button
            type="button"
            size="sm"
            className="min-h-[36px] flex-1 bg-amber-900 text-white hover:bg-amber-800 sm:flex-initial"
            disabled={isExiting}
            onClick={() => void handleExit()}
          >
            <LogOut className="h-3.5 w-3.5" />
            {isExiting ? 'Kembali...' : 'Kembali ke Akun Saya'}
          </Button>
        </div>
      </div>
    </div>
  );
}
