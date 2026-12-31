import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Award, CalendarClock, FileText, GraduationCap, UserCheck } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  EmptyState,
  ErrorState,
  Skeleton,
  cn,
} from '@sakura/ui';
import { sakuraApi } from '../../lib/api';
import { useLanguage } from '../../lib/i18n';
import { extractFriendlyError, getGreetingKeyByHour } from '../../lib/parent-view-models';
import { queryKeys } from '../../lib/query-keys';
import { ProactiveGoogleLinkSheet } from '../auth/proactive-google-link-sheet';
import { InstallPwaCard } from '../pwa/install-pwa-card';

function statusBadgeProps(
  status: 'ACTIVE' | 'ON_LEAVE' | 'INACTIVE' | 'GRADUATED',
  t: (k: 'statusActive' | 'statusOnLeave' | 'statusInactive' | 'statusGraduated') => string,
) {
  switch (status) {
    case 'ACTIVE':
      return {
        label: t('statusActive'),
        className: 'bg-[var(--success-soft)] text-[var(--success-foreground)] border-transparent',
      };
    case 'ON_LEAVE':
      return {
        label: t('statusOnLeave'),
        className: 'bg-[var(--warning-soft)] text-[var(--warning-foreground)] border-transparent',
      };
    case 'GRADUATED':
      return {
        label: t('statusGraduated'),
        className: 'bg-[var(--primary-soft)] text-[var(--primary)] border-transparent',
      };
    case 'INACTIVE':
    default:
      return {
        label: t('statusInactive'),
        className: 'bg-[var(--surface-muted)] text-[var(--muted-foreground)] border-transparent',
      };
  }
}

export function HomePage() {
  const { t } = useLanguage();
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);

  const meQuery = useQuery({
    queryKey: queryKeys.parents.me,
    queryFn: () => sakuraApi.parents.me(),
  });

  const children = meQuery.data?.children ?? [];
  const activeChild = children.find((c) => c.id === selectedChildId) ?? children[0] ?? null;

  useEffect(() => {
    if (!selectedChildId && children[0]) {
      setSelectedChildId(children[0].id);
    }
  }, [selectedChildId, children]);

  const greetingKey = getGreetingKeyByHour(new Date().getHours());
  const greetingText =
    greetingKey === 'morning'
      ? t('greetingMorning')
      : greetingKey === 'afternoon'
        ? t('greetingAfternoon')
        : greetingKey === 'evening'
          ? t('greetingEvening')
          : t('greetingNight');

  if (meQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-14 w-3/4 rounded-[var(--radius-md)]" />
        <Skeleton className="h-12 w-full rounded-full" />
        <Skeleton className="h-52 w-full rounded-[var(--radius-lg)]" />
        <Skeleton className="h-24 w-full rounded-[var(--radius-md)]" />
      </div>
    );
  }

  if (meQuery.isError) {
    return (
      <ErrorState
        message={extractFriendlyError(meQuery.error, 'Gagal memuat data belajar anak.')}
        onRetry={() => void meQuery.refetch()}
      />
    );
  }

  const parentName = meQuery.data?.currentMember.fullName ?? 'Bapak/Ibu';

  return (
    <div className="space-y-5">
      {/* Warm Greeting */}
      <section>
        <p className="text-sm font-medium text-[var(--muted-foreground)]">{greetingText},</p>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
          {parentName}
        </h1>
      </section>

      {/* Proactive Google Account Linking Banner (auto-hidden when linked or impersonating) */}
      <ProactiveGoogleLinkSheet />

      {/* Sibling Switcher */}
      {children.length > 1 && (
        <section aria-label={t('chooseChild')} className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            {t('chooseChild')}
          </p>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('chooseChild')}>
            {children.map((child) => {
              const selected = activeChild?.id === child.id;
              return (
                <button
                  key={child.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedChildId(child.id)}
                  className={cn(
                    'min-h-[48px] rounded-full border px-5 text-base font-semibold transition-colors',
                    selected
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white shadow-[var(--shadow-xs)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--primary-soft)]',
                  )}
                >
                  {child.nickname ?? child.fullName}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Child Hero Summary */}
      {!activeChild ? (
        <EmptyState title={t('noChildrenTitle')} description={t('noChildrenDesc')} />
      ) : (
        <Card className="overflow-hidden border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
          <div className="bg-[var(--primary-soft)] px-5 py-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-xl font-bold text-[var(--foreground)]">
                  {activeChild.fullName}
                </h2>
                <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">
                  {t('schoolGrade')}: {activeChild.formalSchoolGrade}
                </p>
              </div>
              <Badge className={statusBadgeProps(activeChild.status, t).className}>
                {statusBadgeProps(activeChild.status, t).label}
              </Badge>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {activeChild.activeSakamotoGradeName && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1 text-sm font-semibold text-[var(--foreground)] ring-1 ring-[var(--border)]">
                  <GraduationCap className="h-4 w-4 text-[var(--primary)]" />
                  {activeChild.activeSakamotoGradeName}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1 text-sm font-medium text-[var(--muted-foreground)] ring-1 ring-[var(--border)]">
                <UserCheck className="h-4 w-4 text-[var(--primary)]" />
                {t('primaryTeacher')}: {activeChild.primaryTeacherName ?? t('noTeacherYet')}
              </span>
            </div>
          </div>

          <CardContent className="grid grid-cols-2 gap-3 p-4">
            <div className="rounded-[var(--radius-sm)] border border-[var(--primary)]/20 bg-[var(--primary-soft)]/50 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)]">
                <CalendarClock className="h-4 w-4" />
                <span>{t('sessionBalance')}</span>
              </div>
              <div className="mt-1.5 text-3xl font-bold tabular-nums text-[var(--foreground)]">
                {activeChild.sessionCreditBalance}
              </div>
            </div>

            <div className="rounded-[var(--radius-sm)] border border-amber-300/60 bg-[var(--warning-soft)]/70 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--warning-foreground)]">
                <Award className="h-4 w-4 text-[var(--warning)]" />
                <span>{t('rewardPoints')}</span>
              </div>
              <div className="mt-1.5 text-3xl font-bold tabular-nums text-[var(--foreground)]">
                {activeChild.rewardPointBalance}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Gentle Install to Home Screen Card */}
      <InstallPwaCard />

      {/* Upcoming Modules — Calm Preview */}
      <section className="space-y-3">
        <Card className="border-[var(--border)] bg-[var(--surface)]">
          <CardContent className="flex items-start gap-3.5 p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--foreground)]">
                {t('upcomingScheduleTitle')}
              </h3>
              <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">
                {t('upcomingScheduleDesc')}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[var(--border)] bg-[var(--surface)]">
          <CardContent className="flex items-start gap-3.5 p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--success-soft)] text-[var(--success)]">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--foreground)]">
                {t('upcomingReportTitle')}
              </h3>
              <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">
                {t('upcomingReportDesc')}
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
