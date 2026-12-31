import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Building2, DoorOpen, GraduationCap, UserRound, Users } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
  PageHeader,
  Skeleton,
} from '@sakura/ui';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import {
  computeOrganizationStats,
  extractErrorMessage,
  getEhbPolicySummary,
} from '../view-models';

export function OverviewPage() {
  const branchesQuery = useQuery({
    queryKey: queryKeys.branches.list(),
    queryFn: () => sakuraApi.branches.list(),
  });

  const usersQuery = useQuery({
    queryKey: queryKeys.users.list({ page: 1, pageSize: 100 }),
    queryFn: () => sakuraApi.users.list({ page: 1, pageSize: 100 }),
  });

  const parentsSummaryQuery = useQuery({
    queryKey: queryKeys.parents.list({ page: 1, pageSize: 1 }),
    queryFn: () => sakuraApi.parents.list({ page: 1, pageSize: 1 }),
  });

  const activeStudentsSummaryQuery = useQuery({
    queryKey: queryKeys.students.list({ status: 'ACTIVE', page: 1, pageSize: 1 }),
    queryFn: () => sakuraApi.students.list({ status: 'ACTIVE', page: 1, pageSize: 1 }),
  });

  const isLoading = branchesQuery.isLoading || usersQuery.isLoading;
  const isError = branchesQuery.isError || usersQuery.isError;

  const refetchAll = () => {
    void branchesQuery.refetch();
    void usersQuery.refetch();
  };

  return (
    <div>
      <PageHeader
        title="Ringkasan Organisasi"
        description="Pantau cabang Sakamoto Center, staf aktif, serta kebijakan tampilan rapor dan ruangan opsional."
        action={
          <>
            <Button variant="secondary" asChild>
              <Link to="/users">Kelola Staf</Link>
            </Button>
            <Button asChild>
              <Link to="/branches">
                Kelola Cabang
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </>
        }
      />

      {isLoading ? (
        <div className="space-y-6" aria-label="Memuat ringkasan">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Skeleton className="h-44 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        </div>
      ) : isError ? (
        <ErrorState
          message={extractErrorMessage(
            branchesQuery.error ?? usersQuery.error,
            'Tidak dapat memuat data ringkasan organisasi.',
          )}
          onRetry={refetchAll}
        />
      ) : (
        (() => {
          const branches = branchesQuery.data ?? [];
          const users = usersQuery.data?.data ?? [];
          const stats = computeOrganizationStats(branches, users);

          const kpis = [
            {
              label: 'Cabang Aktif',
              value: stats.activeBranchesCount,
              hint: `dari ${stats.totalBranchesCount} terdaftar`,
              icon: Building2,
            },
            {
              label: 'Total Staf Aktif',
              value: stats.activeStaffCount,
              hint: `${stats.activeOwnersCount} Owner · ${stats.activeBranchAdminsCount} Admin`,
              icon: Users,
            },
            {
              label: 'Guru Aktif',
              value: stats.activeTeachersCount,
              hint: 'Pembimbing & backup',
              icon: GraduationCap,
            },
            {
              label: 'Ruangan Opsional',
              value: stats.totalActiveRoomsCount,
              hint: `${stats.branchesWithRoomsCount} cabang memakai ruangan`,
              icon: DoorOpen,
            },
          ];

          return (
            <div className="space-y-8">
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {kpis.map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <Card key={kpi.label}>
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-[var(--muted-foreground)]">
                            {kpi.label}
                          </span>
                          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary)]">
                            <Icon className="h-4 w-4" />
                          </div>
                        </div>
                        <div className="tabular-nums mt-3 text-3xl font-bold tracking-tight text-[var(--foreground)]">
                          {kpi.value}
                        </div>
                        <p className="mt-1 text-xs text-[var(--muted-foreground)]">{kpi.hint}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </section>

              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Link
                  to="/parents"
                  className="group rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--primary)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[var(--muted-foreground)]">
                      Keluarga / Orang Tua Terdaftar
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary)]">
                      <UserRound className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="tabular-nums mt-3 text-3xl font-bold tracking-tight text-[var(--foreground)]">
                    {parentsSummaryQuery.isLoading ? '…' : (parentsSummaryQuery.data?.meta.total ?? 0)}
                  </div>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] group-hover:underline">
                    Kelola orang tua &amp; sibling
                    <ArrowRight className="h-3 w-3" />
                  </p>
                </Link>
                <Link
                  to="/students"
                  className="group rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--primary)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[var(--muted-foreground)]">
                      Siswa Aktif
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary)]">
                      <GraduationCap className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="tabular-nums mt-3 text-3xl font-bold tracking-tight text-[var(--foreground)]">
                    {activeStudentsSummaryQuery.isLoading
                      ? '…'
                      : (activeStudentsSummaryQuery.data?.meta.total ?? 0)}
                  </div>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] group-hover:underline">
                    Kelola data siswa &amp; UPT
                    <ArrowRight className="h-3 w-3" />
                  </p>
                </Link>
              </section>

              <section className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold tracking-tight text-[var(--foreground)]">
                    Daftar Cabang
                  </h2>
                  <Link
                    to="/branches"
                    className="inline-flex items-center gap-1 text-sm font-medium text-[var(--primary)] hover:underline"
                  >
                    Lihat semua
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {branches.length === 0 ? (
                  <EmptyState
                    icon={<Building2 className="h-6 w-6" />}
                    title="Belum ada cabang"
                    description="Tambahkan cabang pertama untuk mulai mengelola ruangan opsional dan staf Sakamoto Center."
                    action={
                      <Button asChild>
                        <Link to="/branches">Buka Halaman Cabang</Link>
                      </Button>
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {branches.map((branch) => (
                      <Card key={branch.id} className="transition-shadow hover:shadow-[var(--shadow-sm)]">
                        <CardHeader>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <Badge variant="primary">{branch.code}</Badge>
                                <Badge variant={branch.isActive ? 'success' : 'neutral'}>
                                  {branch.isActive ? 'Aktif' : 'Nonaktif'}
                                </Badge>
                              </div>
                              <CardTitle className="mt-2">{branch.name}</CardTitle>
                              <CardDescription className="mt-1">
                                {getEhbPolicySummary(branch)}
                              </CardDescription>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                          <div className="tabular-nums flex items-center gap-4 text-sm text-[var(--muted-foreground)]">
                            <span>
                              <strong className="text-[var(--foreground)]">
                                {branch.activeStaffCount}
                              </strong>{' '}
                              staf
                            </span>
                            <span>
                              <strong className="text-[var(--foreground)]">
                                {branch.activeRoomsCount}
                              </strong>{' '}
                              ruangan
                            </span>
                            <span>
                              Soft cap{' '}
                              <strong className="text-[var(--foreground)]">
                                {branch.defaultMaxSlotCapacity}
                              </strong>
                            </span>
                          </div>
                          <Button variant="secondary" size="sm" asChild>
                            <Link to={`/branches/${branch.id}`}>
                              Atur Cabang
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </section>
            </div>
          );
        })()
      )}
    </div>
  );
}
