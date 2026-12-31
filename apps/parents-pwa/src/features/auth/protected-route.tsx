import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Skeleton } from '@sakura/ui';
import { ADMIN_WEB_URL } from '../../lib/api';
import { useLanguage } from '../../lib/i18n';
import { useAuth } from './auth-context';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated, effectiveUser, impersonation } = useAuth();
  const { t } = useLanguage();

  if (isLoading) {
    return (
      <div className="mx-auto min-h-dvh max-w-[480px] space-y-4 px-4 py-8">
        <Skeleton className="h-14 w-full rounded-[var(--radius-md)]" />
        <Skeleton className="h-36 w-full rounded-[var(--radius-md)]" />
        <Skeleton className="h-28 w-full rounded-[var(--radius-md)]" />
      </div>
    );
  }

  if (!isAuthenticated || !effectiveUser) {
    return <Navigate to="/login" replace />;
  }

  // Staff visiting parents-pwa without impersonating a parent see a calm redirect card
  if (effectiveUser.role !== 'PARENT' && !impersonation) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-[480px] items-center px-4 py-8">
        <Card className="w-full border-[var(--border)] shadow-sm">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl">{t('staffRedirectTitle')}</CardTitle>
            <CardDescription className="text-base">{t('staffRedirectDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <a
              href={ADMIN_WEB_URL}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--primary)] px-5 text-base font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
            >
              <ExternalLink className="h-5 w-5" />
              {t('staffRedirectButton')}
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
