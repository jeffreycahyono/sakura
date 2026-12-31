import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Sparkles, X } from 'lucide-react';
import { toast } from 'sonner';
import { sakuraApi } from '../../lib/api';
import { useLanguage } from '../../lib/i18n';
import { extractFriendlyError, shouldPromptGoogleLink } from '../../lib/parent-view-models';
import { queryKeys } from '../../lib/query-keys';
import { useAuth } from './auth-context';

const SNOOZE_KEY = 'sakura.parents.googleLinkSnoozeUntil';
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }) => void;
  prompt: (momentListener?: (notification: { isNotDisplayed?: () => boolean; isSkippedMoment?: () => boolean }) => void) => void;
}

interface WindowWithGoogle extends Window {
  google?: {
    accounts?: {
      id?: GoogleAccountsId;
    };
  };
}

function readSnoozeUntil(): number | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(SNOOZE_KEY);
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

function loadGisScript(): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve();
  const win = window as WindowWithGoogle;
  if (win.google?.accounts?.id) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('GIS failed')), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('GIS failed'));
    document.head.appendChild(script);
  });
}

export function ProactiveGoogleLinkSheet() {
  const { effectiveUser, impersonation, applySession } = useAuth();
  const { t } = useLanguage();
  const [dismissed, setDismissed] = useState(false);
  const [linking, setLinking] = useState(false);
  const [gisDetected, setGisDetected] = useState(false);

  const configQuery = useQuery({
    queryKey: queryKeys.auth.publicConfig,
    queryFn: () => sakuraApi.auth.getPublicConfig(),
    staleTime: 60_000,
    enabled: Boolean(effectiveUser && effectiveUser.role === 'PARENT' && !impersonation),
  });

  const eligible = shouldPromptGoogleLink({
    user: effectiveUser,
    isImpersonating: Boolean(impersonation),
    googleEnabled: Boolean(configQuery.data?.googleEnabled && configQuery.data?.googleClientId),
    snoozeUntilMs: dismissed ? Date.now() + FOURTEEN_DAYS_MS : readSnoozeUntil(),
    nowMs: Date.now(),
  });

  const googleClientId = configQuery.data?.googleClientId ?? null;

  useEffect(() => {
    if (!eligible || !googleClientId) return;
    let active = true;

    void loadGisScript()
      .then(() => {
        if (!active) return;
        const win = window as WindowWithGoogle;
        const gId = win.google?.accounts?.id;
        if (!gId) return;

        gId.initialize({
          client_id: googleClientId,
          auto_select: false,
          cancel_on_tap_outside: true,
          callback: (response) => {
            if (!response.credential) return;
            setLinking(true);
            void sakuraApi.auth
              .linkGoogleIdToken({ idToken: response.credential })
              .then((nextSession) => {
                applySession(nextSession);
                toast.success('Akun Google berhasil dihubungkan!');
              })
              .catch((err: unknown) => {
                toast.error(extractFriendlyError(err, 'Gagal menghubungkan akun Google.'));
              })
              .finally(() => setLinking(false));
          },
        });

        gId.prompt((notification) => {
          if (!active) return;
          const hidden = notification.isNotDisplayed?.() || notification.isSkippedMoment?.();
          setGisDetected(!hidden);
        });
      })
      .catch(() => {
        // Fallback banner still lets parent link manually if GIS script is blocked
        if (active) setGisDetected(false);
      });

    return () => {
      active = false;
    };
  }, [eligible, googleClientId, applySession]);

  if (!eligible) return null;

  const handleSnooze = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SNOOZE_KEY, String(Date.now() + FOURTEEN_DAYS_MS));
    }
    setDismissed(true);
  };

  const handleManualLink = async () => {
    setLinking(true);
    const callbackURL = `${window.location.origin}/profile`;
    try {
      const res = await sakuraApi.auth.initiateGoogleLink(callbackURL);
      if (res.url) {
        window.location.href = res.url;
        return;
      }
      toast.info('Silakan pilih akun Google di pop-up yang tampil.');
    } catch (err) {
      toast.error(extractFriendlyError(err, 'Gagal memulai penautan akun Google.'));
    } finally {
      setLinking(false);
    }
  };

  return (
    <section
      aria-label={t('googlePromptTitle')}
      data-gis-detected={gisDetected ? 'true' : 'false'}
      className="rounded-[var(--radius-md)] border border-[var(--primary)]/30 bg-[var(--primary-soft)] p-4 shadow-[var(--shadow-xs)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--primary)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--foreground)]">
              {t('googlePromptTitle')}
            </h2>
            <p className="mt-0.5 text-sm leading-snug text-[var(--muted-foreground)]">
              {t('googlePromptDesc')}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Tutup"
          onClick={handleSnooze}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--muted-foreground)] hover:bg-[var(--surface)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3.5 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={linking}
          onClick={() => void handleManualLink()}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
        >
          {linking && <Loader2 className="h-4 w-4 animate-spin" />}
          {t('googlePromptLinkButton')}
        </button>
        <button
          type="button"
          onClick={handleSnooze}
          className="inline-flex min-h-[48px] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
        >
          {t('googlePromptLater')}
        </button>
      </div>
    </section>
  );
}
