import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpenCheck, CalendarClock, FileText, Gift, ShieldCheck } from 'lucide-react';
import {
  Badge,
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
import { sakuraApi } from '../../lib/api';
import { queryKeys } from '../../lib/query-keys';
import { extractErrorMessage, formatWhatsappDisplay } from '../organization/view-models';
import {
  BookLanguageBadge,
  ClassTypeBadge,
  SakamotoGradePill,
  StudentStatusBadge,
} from '../students/components/student-status-badge';
import {
  formatIsoDateDisplay,
  getBookLanguageLabel,
  getParentRelationshipLabel,
} from '../students/view-models';
import { useAuth } from './auth-context';

export function ParentPortalPreviewPage() {
  const { effectiveUser, impersonation } = useAuth();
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pratinjau Portal Orang Tua"
        description={
          impersonation
            ? `Anda sedang melihat tampilan sebagai Wali Murid: ${effectiveUser?.fullName ?? '—'} (RLS aktif).`
            : 'Portal Orang Tua Sakamoto Center.'
        }
      />

      {meQuery.isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : meQuery.isError ? (
        <ErrorState
          message={extractErrorMessage(meQuery.error, 'Gagal memuat profil keluarga.')}
          onRetry={() => void meQuery.refetch()}
        />
      ) : meQuery.data ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
                Profil Wali Murid Aktif
              </CardTitle>
              <CardDescription>
                Pratinjau tampilan Portal Orang Tua langsung dari panel admin (akses menggunakan RLS akun wali aktif).
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
              <div>
                <div className="text-xs text-[var(--muted-foreground)]">Wali yang Sedang Login</div>
                <div className="font-semibold">{meQuery.data.currentMember.fullName}</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  <Badge variant="primary">
                    {getParentRelationshipLabel(meQuery.data.currentMember.relationship)}
                  </Badge>
                  {meQuery.data.currentMember.isPrimaryContact && (
                    <Badge variant="neutral">Kontak Utama</Badge>
                  )}
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--muted-foreground)]">Keluarga &amp; Cabang</div>
                <div className="font-medium">{meQuery.data.displayName}</div>
                <div className="mt-0.5">
                  <Badge variant="outline">
                    {meQuery.data.branchCode} — {meQuery.data.branchName}
                  </Badge>
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--muted-foreground)]">Kontak &amp; Wali Lain</div>
                <div className="tabular-nums font-medium">
                  {formatWhatsappDisplay(meQuery.data.currentMember.phoneWhatsapp)}
                </div>
                {meQuery.data.currentMember.email && (
                  <div className="text-xs text-[var(--muted-foreground)]">
                    {meQuery.data.currentMember.email}
                  </div>
                )}
                {meQuery.data.coGuardians.length > 0 && (
                  <div className="mt-1.5 text-xs text-[var(--muted-foreground)]">
                    Wali pendamping:{' '}
                    {meQuery.data.coGuardians
                      .map((g) => `${g.fullName} (${getParentRelationshipLabel(g.relationship)})`)
                      .join(', ')}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Sibling Switcher */}
          {children.length === 0 ? (
            <EmptyState
              title="Belum ada profil anak tertaut"
              description="Hubungi Admin cabang untuk menautkan profil siswa ke akun Anda."
            />
          ) : (
            <div className="space-y-4">
              {children.length > 1 && (
                <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih anak">
                  {children.map((child) => {
                    const selected = activeChild?.id === child.id;
                    return (
                      <button
                        key={child.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setSelectedChildId(child.id)}
                        className={`min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors ${
                          selected
                            ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-muted)]'
                        }`}
                      >
                        {child.nickname ?? child.fullName}
                      </button>
                    );
                  })}
                </div>
              )}

              {activeChild && (
                <Card>
                  <CardHeader>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <CardTitle>{activeChild.fullName}</CardTitle>
                        <CardDescription className="tabular-nums">
                          {activeChild.nis ?? 'NIS belum terbit'} · Sekolah:{' '}
                          {activeChild.formalSchoolGrade} · Bergabung:{' '}
                          {formatIsoDateDisplay(activeChild.joinedDate)}
                        </CardDescription>
                      </div>
                      <StudentStatusBadge status={activeChild.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <SakamotoGradePill
                        name={activeChild.activeSakamotoGradeName}
                        colorHex={activeChild.activeSakamotoGradeColorHex}
                      />
                      <BookLanguageBadge language={activeChild.bookLanguage} />
                      <ClassTypeBadge classType={activeChild.classType} />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-[var(--radius-sm)] border border-[var(--border)] p-3">
                        <div className="text-xs text-[var(--muted-foreground)]">
                          Guru Pembimbing Utama
                        </div>
                        <div className="mt-1 text-sm font-semibold">
                          {activeChild.primaryTeacherName ?? 'Belum ditetapkan'}
                        </div>
                        <div className="text-[11px] text-[var(--muted-foreground)]">
                          Bahasa: {getBookLanguageLabel(activeChild.bookLanguage)}
                        </div>
                      </div>
                      <div className="flex items-start justify-between rounded-[var(--radius-sm)] border border-[var(--border)] p-3">
                        <div>
                          <div className="text-xs text-[var(--muted-foreground)]">
                            Saldo Sesi Paket
                          </div>
                          <div className="mt-1 text-xl font-bold tabular-nums">
                            {activeChild.sessionCreditBalance}
                          </div>
                        </div>
                        <CalendarClock className="h-4 w-4 text-[var(--muted-foreground)]" />
                      </div>
                      <div className="flex items-start justify-between rounded-[var(--radius-sm)] border border-[var(--border)] p-3">
                        <div>
                          <div className="text-xs text-[var(--muted-foreground)]">
                            Saldo Poin Hadiah
                          </div>
                          <div className="mt-1 text-xl font-bold tabular-nums">
                            {activeChild.rewardPointBalance}
                          </div>
                        </div>
                        <Gift className="h-4 w-4 text-[var(--muted-foreground)]" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="border-dashed">
          <CardContent className="flex items-start gap-3 p-5">
            <BookOpenCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--muted-foreground)]" />
            <div>
              <div className="font-medium">Progres Buku &amp; EHB</div>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Akan terisi otomatis setelah Domain 3 &amp; 5 aktif.
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-dashed">
          <CardContent className="flex items-start gap-3 p-5">
            <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[var(--muted-foreground)]" />
            <div>
              <div className="font-medium">Rapor Bulanan PDF (3 Halaman)</div>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Unduhan rapor dwibahasa (ID/EN) akan tersedia setelah Domain 5 aktif.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
