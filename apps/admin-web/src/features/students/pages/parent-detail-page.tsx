import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Mail,
  MessageSquare,
  Pencil,
  Phone,
  Plus,
  Send,
  Star,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import type {
  CreateParentMemberInput,
  CreateStudentInput,
  ParentMemberDto,
  UpdateParentInput,
} from '@sakura/shared';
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
import { ParentMemberDialog } from '../components/parent-member-dialog';
import { StudentFormDialog } from '../components/student-form-dialog';
import {
  BookLanguageBadge,
  ClassTypeBadge,
  SakamotoGradePill,
  StudentStatusBadge,
} from '../components/student-status-badge';
import { getParentRelationshipLabel } from '../view-models';
import { SendMessageDialog } from '../../whatsapp/components/send-message-dialog';

export function ParentDetailPage() {
  const { id = '' } = useParams();
  const { effectiveUser } = useAuth();
  const queryClient = useQueryClient();

  const canManage =
    effectiveUser?.role === 'SUPER_ADMIN' ||
    effectiveUser?.role === 'OWNER' ||
    effectiveUser?.role === 'BRANCH_ADMIN';

  const [editHouseholdOpen, setEditHouseholdOpen] = useState(false);
  const [addChildOpen, setAddChildOpen] = useState(false);
  const [memberDialogOpen, setMemberDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<ParentMemberDto | null>(null);
  const [removingMember, setRemovingMember] = useState<ParentMemberDto | null>(null);
  const [waMember, setWaMember] = useState<ParentMemberDto | null>(null);
  const [waMode, setWaMode] = useState<'TEMPLATE' | 'CUSTOM'>('TEMPLATE');
  const [waTemplateCode, setWaTemplateCode] = useState<string | undefined>(undefined);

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

  const invalidateHousehold = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.parents.detail(id) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.parents.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.students.all }),
    ]);
  };

  const updateHouseholdMutation = useMutation({
    mutationFn: (input: UpdateParentInput) => sakuraApi.parents.update(id, input),
    onSuccess: async () => {
      toast.success('Informasi keluarga berhasil diperbarui.');
      setEditHouseholdOpen(false);
      await invalidateHousehold();
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const addMemberMutation = useMutation({
    mutationFn: (input: CreateParentMemberInput) => sakuraApi.parents.addMember(id, input),
    onSuccess: async () => {
      toast.success('Akun login orang tua / wali baru berhasil ditambahkan.');
      setMemberDialogOpen(false);
      await invalidateHousehold();
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const updateMemberMutation = useMutation({
    mutationFn: ({
      memberId,
      input,
    }: {
      memberId: string;
      input: Partial<CreateParentMemberInput>;
    }) => sakuraApi.parents.updateMember(id, memberId, input),
    onSuccess: async () => {
      toast.success('Akun login wali berhasil diperbarui.');
      setMemberDialogOpen(false);
      setEditingMember(null);
      await invalidateHousehold();
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const removeMemberMutation = useMutation({
    mutationFn: (memberId: string) => sakuraApi.parents.removeMember(id, memberId),
    onSuccess: async (res) => {
      setRemovingMember(null);
      if (res.promotedPrimaryMember) {
        toast.info(
          `Akun wali dihapus. ${res.promotedPrimaryMember.fullName} (${getParentRelationshipLabel(res.promotedPrimaryMember.relationship)}) otomatis menjadi Kontak Utama.`,
          { duration: 6000 },
        );
      } else {
        toast.success('Akun wali berhasil dihapus dari keluarga.');
      }
      await invalidateHousehold();
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const createStudentMutation = useMutation({
    mutationFn: (input: CreateStudentInput) => sakuraApi.students.create(input),
    onSuccess: async () => {
      toast.success('Anak berhasil didaftarkan ke keluarga ini.');
      setAddChildOpen(false);
      await invalidateHousehold();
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
        message={extractErrorMessage(parentQuery.error, 'Profil keluarga tidak ditemukan.')}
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
            Kembali ke Daftar Keluarga
          </Link>
        </Button>
      </div>

      <PageHeader
        title={parent.displayName}
        description={`Profil keluarga di cabang ${parent.branchCode} — ${parent.branchName}`}
        action={
          canManage ? (
            <>
              <Button variant="secondary" onClick={() => setEditHouseholdOpen(true)}>
                <Pencil className="h-4 w-4" />
                Edit Keluarga
              </Button>
              <Button onClick={() => setAddChildOpen(true)}>
                <Plus className="h-4 w-4" />
                Tambah Anak
              </Button>
            </>
          ) : undefined
        }
      />

      {/* Household Metadata */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4 text-[var(--primary)]" />
            Informasi Keluarga
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <div>
            <div className="text-xs text-[var(--muted-foreground)]">Cabang</div>
            <div className="mt-0.5">
              <Badge variant="outline">
                {parent.branchCode} — {parent.branchName}
              </Badge>
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--muted-foreground)]">Kontak Darurat Lainnya</div>
            <div className="mt-0.5 tabular-nums font-medium">{parent.phoneSecondary ?? '—'}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--muted-foreground)]">Alamat Domisili</div>
            <div className="mt-0.5">{parent.address ?? '—'}</div>
          </div>
          {parent.notes && (
            <div className="rounded-[var(--radius-sm)] border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 p-3 sm:col-span-3">
              <div className="text-xs font-medium text-[var(--muted-foreground)]">
                Catatan Internal Admin
              </div>
              <div className="mt-1 text-sm">{parent.notes}</div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Multi-Parent Login Accounts */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">
              Akun Login Orang Tua / Wali ({parent.members.length})
            </CardTitle>
            <CardDescription>
              Setiap akun login (Ibu, Ayah, atau Wali) dapat masuk secara terpisah dengan WA OTP /
              Gmail dan memantau seluruh anak di keluarga ini.
            </CardDescription>
          </div>
          {canManage && parent.members.length < 5 && (
            <Button
              size="sm"
              onClick={() => {
                setEditingMember(null);
                setMemberDialogOpen(true);
              }}
            >
              <UserPlus className="h-4 w-4" />
              Tambah Akun Wali
            </Button>
          )}
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {parent.members.map((member) => (
            <div
              key={member.id}
              className="flex flex-col justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] p-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-[var(--foreground)]">
                      {member.fullName}
                    </span>
                    <Badge variant="outline">
                      {getParentRelationshipLabel(member.relationship)}
                    </Badge>
                    {member.isPrimaryContact && (
                      <Badge variant="primary" className="gap-1">
                        <Star className="h-3 w-3" />
                        Kontak Utama
                      </Badge>
                    )}
                    {!member.isActive && <Badge variant="neutral">Nonaktif</Badge>}
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 tabular-nums font-medium">
                    <Phone className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                    <span>{formatWhatsappDisplay(member.phoneWhatsapp)}</span>
                    {member.receiveWaNotifications && (
                      <Badge variant="success" className="gap-1 text-[10px]">
                        <Bell className="h-2.5 w-2.5" />
                        Notif WA
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{member.email ?? 'Email belum diatur'}</span>
                    {member.email && member.emailVerified && (
                      <Badge variant="success" className="gap-1 text-[10px]">
                        <CheckCircle2 className="h-2.5 w-2.5" />
                        Gmail Siap
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {canManage && (
                <div className="flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-2.5">
                  {member.phoneWhatsapp && (
                    <>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setWaMode('TEMPLATE');
                          setWaTemplateCode('PARENT_PORTAL_INVITE');
                          setWaMember(member);
                        }}
                      >
                        <Send className="h-3.5 w-3.5" />
                        Undangan Portal
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setWaMode('CUSTOM');
                          setWaTemplateCode(undefined);
                          setWaMember(member);
                        }}
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Chat WA
                      </Button>
                    </>
                  )}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setEditingMember(member);
                      setMemberDialogOpen(true);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  {!member.isPrimaryContact && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={updateMemberMutation.isPending}
                      onClick={() =>
                        void updateMemberMutation.mutateAsync({
                          memberId: member.id,
                          input: { isPrimaryContact: true },
                        })
                      }
                    >
                      <Star className="h-3.5 w-3.5" />
                      Jadikan Utama
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-auto text-[var(--destructive)] hover:text-[var(--destructive)]"
                    disabled={parent.members.length <= 1}
                    title={
                      parent.members.length <= 1
                        ? 'Minimal harus ada 1 akun wali tersisa'
                        : 'Hapus akun wali'
                    }
                    onClick={() => setRemovingMember(member)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </Button>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Siblings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Daftar Anak / Sibling ({parent.children.length})
          </CardTitle>
          <CardDescription>
            Semua akun wali di atas otomatis memiliki akses ke seluruh anak berikut.
          </CardDescription>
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
            open={editHouseholdOpen}
            onOpenChange={setEditHouseholdOpen}
            editingParent={parent}
            branches={branchesQuery.data ?? []}
            lockedBranchId={parent.branchId}
            isSubmitting={updateHouseholdMutation.isPending}
            onCreate={async () => undefined}
            onUpdateHousehold={async (_pid, values) => {
              await updateHouseholdMutation.mutateAsync(values);
            }}
          />

          <ParentMemberDialog
            open={memberDialogOpen}
            onOpenChange={(open) => {
              setMemberDialogOpen(open);
              if (!open) setEditingMember(null);
            }}
            editingMember={editingMember}
            defaultRelationship={
              parent.members.some((m) => m.relationship === 'MOTHER') ? 'FATHER' : 'MOTHER'
            }
            isSubmitting={addMemberMutation.isPending || updateMemberMutation.isPending}
            onSubmit={async (values) => {
              if (editingMember) {
                await updateMemberMutation.mutateAsync({
                  memberId: editingMember.id,
                  input: values,
                });
              } else {
                await addMemberMutation.mutateAsync(values);
              }
            }}
          />

          <Dialog
            open={Boolean(removingMember)}
            onOpenChange={(open) => {
              if (!open) setRemovingMember(null);
            }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Hapus Akun Login Wali?</DialogTitle>
                <DialogDescription>
                  Akun <strong>{removingMember?.fullName}</strong> akan dilepas dari keluarga ini
                  dan dinonaktifkan dari login.
                  {removingMember?.isPrimaryContact && (
                    <span className="mt-2 block font-medium text-[var(--foreground)]">
                      Karena ini adalah Kontak Utama, anggota wali tersisa tertua akan otomatis
                      dipromosikan menjadi Kontak Utama.
                    </span>
                  )}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setRemovingMember(null)}>
                  Batal
                </Button>
                <Button
                  variant="destructive"
                  disabled={removeMemberMutation.isPending}
                  onClick={() => {
                    if (removingMember) {
                      void removeMemberMutation.mutateAsync(removingMember.id);
                    }
                  }}
                >
                  {removeMemberMutation.isPending ? 'Menghapus...' : 'Ya, Hapus Akun Wali'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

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

          <SendMessageDialog
            open={Boolean(waMember)}
            onOpenChange={(open) => {
              if (!open) setWaMember(null);
            }}
            defaultMode={waMode}
            defaultTemplateCode={waTemplateCode}
            defaultParentMember={
              waMember && waMember.phoneWhatsapp
                ? {
                    id: waMember.id,
                    fullName: waMember.fullName,
                    phoneWhatsapp: waMember.phoneWhatsapp,
                    receiveWaNotifications: waMember.receiveWaNotifications,
                    branchId: parent.branchId,
                    studentNames: parent.children.map((c) => c.fullName).join(', ') || 'Ananda',
                  }
                : null
            }
          />
        </>
      )}
    </div>
  );
}
