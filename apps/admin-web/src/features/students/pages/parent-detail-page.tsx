import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Mail, Pencil, Phone, Plus, User } from 'lucide-react';
import { toast } from 'sonner';
import type { CreateParentInput, CreateStudentInput } from '@sakura/shared';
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
import { useAuth } from '../../auth/auth-context';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { extractErrorMessage, formatWhatsappDisplay } from '../../organization/view-models';
import { ParentFormDialog } from '../components/parent-form-dialog';
import { StudentFormDialog } from '../components/student-form-dialog';
import {
  BookLanguageBadge,
  ClassTypeBadge,
  SakamotoGradePill,
  StudentStatusBadge,
} from '../components/student-status-badge';

export function ParentDetailPage() {
  const { id = '' } = useParams();
  const { effectiveUser } = useAuth();
  const queryClient = useQueryClient();

  const canManage =
    effectiveUser?.role === 'SUPER_ADMIN' ||
    effectiveUser?.role === 'OWNER' ||
    effectiveUser?.role === 'BRANCH_ADMIN';

  const [editOpen, setEditOpen] = useState(false);
  const [addChildOpen, setAddChildOpen] = useState(false);

  const parentQuery = useQuery({
    queryKey: queryKeys.parents.detail(id),
    queryFn: () => sakuraApi.parents.get(id),
    enabled: Boolean(id),
  });

  const branchesQuery = useQuery({
    queryKey: queryKeys.branches.list(),
    queryFn: () => sakuraApi.branches.list(),
    enabled: canManage,
  });

  const gradesQuery = useQuery({
    queryKey: queryKeys.curriculum.grades,
    queryFn: () => sakuraApi.curriculum.listGrades(),
    enabled: addChildOpen,
  });

  const teachersQuery = useQuery({
    queryKey: queryKeys.users.list({ role: 'TEACHER', page: 1, pageSize: 100 }),
    queryFn: () => sakuraApi.users.list({ role: 'TEACHER', page: 1, pageSize: 100 }),
    enabled: addChildOpen,
  });

  const updateParentMutation = useMutation({
    mutationFn: (input: CreateParentInput) =>
      sakuraApi.parents.update(id, {
        fullName: input.fullName,
        phoneWhatsapp: input.phoneWhatsapp,
        email: input.email,
        phoneSecondary: input.phoneSecondary,
        address: input.address,
        notes: input.notes,
        isActive: input.isActive,
      }),
    onSuccess: async () => {
      toast.success('Profil orang tua berhasil diperbarui.');
      setEditOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.parents.detail(id) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.parents.all }),
      ]);
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const createStudentMutation = useMutation({
    mutationFn: (input: CreateStudentInput) => sakuraApi.students.create(input),
    onSuccess: async () => {
      toast.success('Anak berhasil didaftarkan ke keluarga ini.');
      setAddChildOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.parents.detail(id) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.parents.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.students.all }),
      ]);
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  if (parentQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-52 w-full" />
      </div>
    );
  }

  if (parentQuery.isError || !parentQuery.data) {
    return (
      <ErrorState
        message={extractErrorMessage(parentQuery.error, 'Profil orang tua tidak ditemukan.')}
        onRetry={() => void parentQuery.refetch()}
      />
    );
  }

  const parent = parentQuery.data;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/parents">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar Orang Tua
          </Link>
        </Button>
      </div>

      <PageHeader
        title={parent.fullName}
        description={`Profil keluarga terdaftar di cabang ${parent.branchCode} — ${parent.branchName}`}
        action={
          canManage ? (
            <>
              <Button variant="secondary" onClick={() => setEditOpen(true)}>
                <Pencil className="h-4 w-4" />
                Edit Profil
              </Button>
              <Button onClick={() => setAddChildOpen(true)}>
                <Plus className="h-4 w-4" />
                Tambah Anak
              </Button>
            </>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4 text-[var(--primary)]" />
              Kontak &amp; Profil Keluarga
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">No. WhatsApp Utama</div>
              <div className="mt-0.5 flex items-center gap-1.5 tabular-nums font-medium">
                <Phone className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                {formatWhatsappDisplay(parent.phoneWhatsapp)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Kontak Cadangan</div>
              <div className="mt-0.5 tabular-nums font-medium">
                {parent.phoneSecondary ?? '—'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Email Google</div>
              <div className="mt-0.5 flex items-center gap-1.5 font-medium">
                <Mail className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                <span>{parent.email ?? '—'}</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--muted-foreground)]">Cabang</div>
              <div className="mt-0.5">
                <Badge variant="outline">
                  {parent.branchCode} — {parent.branchName}
                </Badge>
              </div>
            </div>
            <div className="sm:col-span-2">
              <div className="text-xs text-[var(--muted-foreground)]">Alamat Domisili</div>
              <div className="mt-0.5">{parent.address ?? '—'}</div>
            </div>
            {parent.notes && (
              <div className="rounded-[var(--radius-sm)] border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 p-3 sm:col-span-2">
                <div className="text-xs font-medium text-[var(--muted-foreground)]">
                  Catatan Internal Admin
                </div>
                <div className="mt-1 text-sm">{parent.notes}</div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Kesiapan Login Portal Ortu</CardTitle>
            <CardDescription>Satu akun terpadu untuk seluruh anak.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span>Status Akun</span>
              <Badge variant={parent.isActive ? 'success' : 'neutral'}>
                {parent.isActive ? 'Aktif' : 'Nonaktif'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>WhatsApp OTP</span>
              <Badge variant={parent.phoneWhatsapp ? 'success' : 'neutral'}>
                {parent.phoneWhatsapp ? 'Siap' : 'Belum Diatur'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Google OAuth2 (Gmail)</span>
              {parent.email && parent.emailVerified ? (
                <Badge variant="success" className="gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Terverifikasi
                </Badge>
              ) : (
                <Badge variant="neutral">Belum Ada Email</Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Siblings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">
              Daftar Anak / Sibling ({parent.children.length})
            </CardTitle>
            <CardDescription>
              Semua anak di bawah wali ini berbagi satu akun akses Portal Orang Tua.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {parent.children.length === 0 ? (
            <EmptyState
              title="Belum ada anak terdaftar"
              description="Tambahkan siswa pertama pada keluarga ini."
              action={
                canManage ? (
                  <Button size="sm" onClick={() => setAddChildOpen(true)}>
                    <Plus className="h-4 w-4" />
                    Tambah Anak
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {parent.children.map((child) => (
                <Link
                  key={child.id}
                  to={`/students/${child.id}`}
                  className="rounded-[var(--radius-sm)] border border-[var(--border)] p-4 transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-muted)]/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-[var(--foreground)]">{child.fullName}</div>
                      <div className="mt-0.5 text-xs tabular-nums text-[var(--muted-foreground)]">
                        {child.nis ?? 'NIS belum diatur'} · Sekolah: {child.formalSchoolGrade}
                      </div>
                    </div>
                    <StudentStatusBadge status={child.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <SakamotoGradePill
                      name={child.activeSakamotoGradeName}
                      colorHex={child.activeSakamotoGradeColorHex}
                    />
                    <BookLanguageBadge language={child.bookLanguage} />
                    <ClassTypeBadge classType={child.classType} />
                  </div>
                  <div className="mt-2 text-xs text-[var(--muted-foreground)]">
                    Guru Utama: {child.primaryTeacherName ?? 'Belum ditetapkan'}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {canManage && (
        <>
          <ParentFormDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            editingParent={parent}
            branches={branchesQuery.data ?? []}
            lockedBranchId={parent.branchId}
            isSubmitting={updateParentMutation.isPending}
            onSubmit={async (values) => {
              await updateParentMutation.mutateAsync(values);
            }}
          />

          <StudentFormDialog
            open={addChildOpen}
            onOpenChange={setAddChildOpen}
            editingStudent={null}
            branches={branchesQuery.data ?? []}
            grades={gradesQuery.data ?? []}
            parents={[parent]}
            teachers={teachersQuery.data?.data ?? []}
            lockedBranchId={parent.branchId}
            defaultParentId={parent.id}
            isSubmitting={createStudentMutation.isPending}
            onCreate={async (values) => {
              await createStudentMutation.mutateAsync(values);
            }}
            onUpdate={async () => undefined}
          />
        </>
      )}
    </div>
  );
}
