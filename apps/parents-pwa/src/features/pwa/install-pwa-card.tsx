import { Download, Share, X } from 'lucide-react';
import { useLanguage } from '../../lib/i18n';
import { usePwaInstall } from './use-pwa-install';

export interface InstallPwaCardProps {
  alwaysShowWhenPossible?: boolean;
}

export function InstallPwaCard({ alwaysShowWhenPossible = false }: InstallPwaCardProps) {
  const { t } = useLanguage();
  const { isInstalled, dismissed, canInstallNative, isIosSafari, triggerInstall, dismiss } =
    usePwaInstall();

  if (isInstalled) return null;
  if (!alwaysShowWhenPossible && dismissed) return null;
  if (!canInstallNative && !isIosSafari) return null;

  return (
    <section
      aria-label={t('installTitle')}
      className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-xs)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
            {isIosSafari ? <Share className="h-5 w-5" /> : <Download className="h-5 w-5" />}
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--foreground)]">{t('installTitle')}</h2>
            <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">{t('installDesc')}</p>
          </div>
        </div>
        {!alwaysShowWhenPossible && (
          <button
            type="button"
            aria-label={t('installDismiss')}
            onClick={dismiss}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {canInstallNative && (
        <button
          type="button"
          onClick={() => void triggerInstall()}
          className="mt-3.5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
        >
          <Download className="h-4 w-4" />
          {t('installButton')}
        </button>
      )}

      {isIosSafari && (
        <ol className="mt-3.5 space-y-2 rounded-[var(--radius-sm)] bg-[var(--surface-muted)] p-3 text-sm text-[var(--foreground)]">
          <li className="flex gap-2">
            <span className="font-bold text-[var(--primary)]">1.</span>
            <span>{t('installIosStep1')}</span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-[var(--primary)]">2.</span>
            <span>{t('installIosStep2')}</span>
          </li>
        </ol>
      )}
    </section>
  );
}
