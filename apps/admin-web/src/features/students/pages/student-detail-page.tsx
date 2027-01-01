import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarClock,
  ExternalLink,
  FileText,
  Gift,
  Pencil,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import type { CreateStudentInput, UpdateStudentFormInput } from '@sakura/shared';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  ErrorState,
  PageHeader,
  Skeleton,
} from '@sakura/ui';
import { useAuth } from '../../auth/auth-context';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { extractErrorMessage, formatWhatsappDisplay } from '../../organization/view-models';
import { StudentFormDialog } from '../components/student-form-dialog';
import {
  BookLanguageBadge,
  ClassTypeBadge,
  SakamotoGradePill,
  StudentStatusBadge,
} from '../components/student-status-badge';
import {
  buildTeacherQuickLink,
  computeAgeYears,
  formatIsoDateDisplay,
  formatUptSummary,
  getBookLanguageLabel,
  getClassTypeLabel,
  getGenderLabel,
  getParentRelationshipLabel,
} from '../view-models';

export function StudentDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { effectiveUser } = useAuth();
  const queryClient = useQueryClient();

  const canManage =
    effectiveUser?.role === 'SUPER_ADMIN' ||
    effectiveUser?.role === 'OWNER' ||
    effectiveUser?.role === 'BRANCH_ADMIN';

  const [editOpen, setEditOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const studentQuery = useQuery({
    queryKey: queryKeys.students.detail(id),
    queryFn: () => sakuraApi.students.get(id, { includeDeleted: canManage }),
    enabled: Boolean(id),
  });

  const branchesQuery = useQuery({
    queryKey: queryKeys.branches.list(),
    queryFn: () => sakuraApi.branches.list(),
    enabled: canManage && editOpen,
  });

  const gradesQuery = useQuery({
    queryKey: queryKeys.curriculum.grades,
    queryFn: () => sakuraApi.curriculum.listGrades(),
    enabled: editOpen,
  });

  const parentsQuery = useQuery({
    queryKey: queryKeys.parents.list({ page: 1, pageSize: 100 }),
    queryFn: () => sakuraApi.parents.list({ page: 1, pageSize: 100 }),
    enabled: canManage && editOpen,
  });

  const teachersQuery = useQuery({
    queryKey: queryKeys.users.list({ role: 'TEACHER', page: 1, pageSize: 100 }),
    queryFn: () => sakuraApi.users.list({ role: 'TEACHER', page: 1, pageSize: 100 }),
    enabled: canManage && editOpen,
  });

  const updateMutation = useMutation({
    mutationFn: (input: UpdateStudentFormInput) => sakuraApi.students.update(id, input),
    onSuccess: async () => {
      toast.success('Data siswa berhasil diperbarui.');
      setEditOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.students.detail(id) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.students.all }),
      ]);
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: () => sakuraApi.students.delete(id),
    onSuccess: async () => {
      toast.success('Siswa dipindahkan ke daftar terhapus (soft delete).');
      setDeleteConfirmOpen(false);
      await queryClient.invalidateQueries({ queryKey: queryKeys.students.all });
      navigate('/students');
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const restoreMutation = useMutation({
    mutationFn: () => sakuraApi.students.restore(id),
    onSuccess: async () => {
      toast.success('Data siswa berhasil dipulihkan.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.students.detail(id) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.students.all }),
      ]);
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  if (studentQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (studentQuery.isError || !studentQuery.data) {
    return (
      <ErrorState
        message={extractErrorMessage(studentQuery.error, 'Data siswa tidak ditemukan.')}
        onRetry={() => void studentQuery.refetch()}
      />
    );
  }

  const student = studentQuery.data;
  const ageYears = computeAgeYears(student.birthDate);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/students">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar Siswa
          </Link>
        </Button>
      </div>

      <PageHeader
        title={student.fullName}
        description={`${student.nis ?? 'Tanpa NIS'} · ${student.branchCode} — ${student.branchName}`}
        action={
          canManage ? (
            student.deletedAt ? (
              <Button
                onClick={() => void restoreMutation.mutateAsync()}
                disabled={restoreMutation.isPending}
              >
                <RotateCcw className="h-4 w-4" />
                Pulihkan Siswa
              </Button>
            ) : (
              <>
                <Button variant="secondary" onClick={() => setEditOpen(true)}>
                  <Pencil className="h-4 w-4" />
                  Edit Data
                </Button>
                <Button
                  variant="ghost"
                  className="text-[var(--destructive)] hover:text-[var(--destructive)]"
                  onClick={() => setDeleteConfirmOpen(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Hapus
                </Button>
              </>
            )
          ) : undefined
        }
      />

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-[var(--muted-foreground)]">Status Keanggotaan</div>
            <div className="mt-2 flex items-center gap-2">
              <StudentStatusBadge status={student.status} />
              {student.deletedAt && <Badge variant="neutral">Terhapus</Badge>}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-[var(--muted-foreground)]">Kurikulum Sakamoto Aktif</div>
            <div className="mt-2">
              <SakamotoGradePill
                name={student.activeSakamotoGradeName}
                colorHex={student.activeSakamotoGradeColorHex}
              />
            </div>
            <div className="mt-1 text-[11px] text-[var(--muted-foreground)]">
              Sekolah formal: {student.formalSchoolGrade}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-start justify-between p-4">
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Saldo Sesi Paket</div>
              <div className="mt-1 text-2xl font-bold tabular-nums">
                {student.sessionCreditBalance}
              </div>
              <div className="text-[11px] text-[var(--muted-foreground)]">Aktif di Domain 4 &amp; 6</div>
            </div>
            <CalendarClock className="h-5 w-5 text-[var(--muted-foreground)]" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-start justify-between p-4">
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Saldo Poin Hadiah</div>
              <div className="mt-1 text-2xl font-bold tabular-nums">
                {student.rewardPointBalance}
              </div>
              <div className="text-[11px] text-[var(--muted-foreground)]">Aktif di Domain 7</div>
            </div>
            <Gift className="h-5 w-5 text-[var(--muted-foreground)]" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Academic & Identity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Profil Akademik &amp; Identitas</CardTitle>
            <CardDescription>
              Kelas sekolah formal dipisahkan dari tingkat kurikulum Sakamoto (RB-REG-05).
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Nama Panggilan</div>
              <div className="mt-0.5 font-medium">{student.nickname ?? '—'}</div>
            </div>
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Jenis Kelamin</div>
              <div className="mt-0.5 font-medium">{getGenderLabel(student.gender)}</div>
            </div>
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Tanggal Lahir</div>
              <div className="mt-0.5 tabular-nums font-medium">
                {formatIsoDateDisplay(student.birthDate)}
                {ageYears !== null ? ` (${ageYears} tahun)` : ''}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Tanggal Bergabung</div>
              <div className="mt-0.5 tabular-nums font-medium">
                {formatIsoDateDisplay(student.joinedDate)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Asal Sekolah Formal</div>
              <div className="mt-0.5 font-medium">{student.formalSchoolName ?? '—'}</div>
            </div>
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Guru Pembimbing Utama</div>
              <div className="mt-0.5 font-medium">
                {student.primaryTeacherId &&
                (student.primaryTeacherNickname ?? student.primaryTeacherName) &&
                canManage ? (
                  <Link
                    to={buildTeacherQuickLink(
                      student.primaryTeacherId,
                      student.primaryTeacherName ?? student.primaryTeacherNickname,
                    )}
                    title="Buka & ubah data guru"
                    className="inline-flex items-center gap-1 font-medium text-[var(--primary)] hover:underline"
                  >
                    <span>{student.primaryTeacherNickname ?? student.primaryTeacherName}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                ) : (
                  (student.primaryTeacherNickname ??
                  student.primaryTeacherName ??
                  'Belum ditetapkan')
                )}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Versi Bahasa Buku</div>
              <div className="mt-1 flex items-center gap-2">
                <BookLanguageBadge language={student.bookLanguage} />
                <span className="text-xs text-[var(--muted-foreground)]">
                  {getBookLanguageLabel(student.bookLanguage)}
                </span>
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Tipe Kelas</div>
              <div className="mt-1 flex items-center gap-2">
                <ClassTypeBadge classType={student.classType} />
                <span className="text-xs text-[var(--muted-foreground)]">
                  {getClassTypeLabel(student.classType)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Parent & Family */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-[var(--primary)]" />
              Orang Tua / Wali
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to={`/parents/${student.parent.id}`}>
                {canManage ? 'Kelola' : 'Lihat Detail'}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <Link
                to={`/parents/${student.parent.id}`}
                className="inline-flex items-center gap-1 font-semibold text-[var(--primary)] hover:underline"
              >
                <span>{student.parent.displayName}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </Link>
              <div className="mt-2 space-y-2">
                {student.parent.members.map((member) => (
                  <div
                    key={member.id}
                    className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/30 p-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={member.isPrimaryContact ? 'primary' : 'outline'}>
                        {getParentRelationshipLabel(member.relationship)}
                      </Badge>
                      <span className="font-medium text-[var(--foreground)]">
                        {member.fullName}
                      </span>
                      {member.isPrimaryContact && (
                        <Badge variant="neutral" className="text-[10px]">
                          Utama
                        </Badge>
                      )}
                    </div>
                    <div className="mt-1 tabular-nums text-[var(--muted-foreground)]">
                      {formatWhatsappDisplay(member.phoneWhatsapp)}
                    </div>
                    {member.email && (
                      <div className="truncate text-[var(--muted-foreground)]">{member.email}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {student.siblings.length > 0 && (
              <div className="border-t border-[var(--border)] pt-3">
                <div className="mb-2 text-xs font-medium text-[var(--muted-foreground)]">
                  Saudara Kandung ({student.siblings.length})
                </div>
                <div className="space-y-2">
                  {student.siblings.map((sib) => (
                    <Link
                      key={sib.id}
                      to={`/students/${sib.id}`}
                      className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--primary)]"
                    >
                      <span className="font-medium">{sib.fullName}</span>
                      <SakamotoGradePill
                        name={sib.activeSakamotoGradeName}
                        colorHex={sib.activeSakamotoGradeColorHex}
                      />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* UPT Diagnosis & Worksheet */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4 text-[var(--primary)]" />
            Ujian Penempatan Tingkat (UPT)
          </CardTitle>
          <CardDescription>{formatUptSummary(student)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {student.startingBookId && (
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Buku Mulai Awal (UPT)</div>
              <Link
                to={`/curriculum/books/${student.startingBookId}`}
                className="mt-1 inline-flex items-center gap-1.5 font-medium text-[var(--primary)] hover:underline"
              >
                <span className="font-mono text-xs">{student.startingBookCode ?? 'Buku'}</span>
                <span>{student.startingBookTitle ?? 'Lihat detail buku'}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          )}
          <div>
            <div className="text-xs text-[var(--muted-foreground)]">Catatan Diagnosis Internal</div>
            <p className="mt-1 whitespace-pre-line">{student.uptNotes ?? 'Tidak ada catatan UPT.'}</p>
          </div>
          {student.uptWorksheetSignedUrl && (
            <Button variant="secondary" size="sm" asChild>
              <a href={student.uptWorksheetSignedUrl} target="_blank" rel="noreferrer">
                <ExternalLink className="h-4 w-4" />
                Buka Lembar Kerja UPT
              </a>
            </Button>
          )}
        </CardContent>
      </Card>

      {canManage && (
        <>
          <StudentFormDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            editingStudent={student}
            branches={branchesQuery.data ?? []}
            grades={gradesQuery.data ?? []}
            parents={parentsQuery.data?.data ?? []}
            teachers={teachersQuery.data?.data ?? []}
            lockedBranchId={student.branchId}
            isSubmitting={updateMutation.isPending}
            onCreate={async (_: CreateStudentInput) => undefined}
            onUpdate={async (_studentId, values) => {
              await updateMutation.mutateAsync(values);
            }}
          />

          <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Hapus Sementara Data Siswa?</DialogTitle>
                <DialogDescription>
                  Data <strong>{student.fullName}</strong> akan disembunyikan dari daftar aktif
                  (soft delete) untuk melindungi histori akademik dan dapat dipulihkan kembali
                  kapan saja.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setDeleteConfirmOpen(false)}>
                  Batal
                </Button>
                <Button
                  variant="destructive"
                  disabled={deleteMutation.isPending}
                  onClick={() => void deleteMutation.mutateAsync()}
                >
                  {deleteMutation.isPending ? 'Menghapus...' : 'Ya, Hapus Sementara'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
