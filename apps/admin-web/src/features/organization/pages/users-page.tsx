import { useContext, useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Power,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  canImpersonate,
  canManageUser,
  isGlobalRole,
  type CreateStaffUserFormInput,
  type UserDto,
  type UserRole,
} from '@sakura/shared';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  EmptyState,
  ErrorState,
  Input,
  PageHeader,
  Select,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@sakura/ui';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { AuthContext, navigateToEffectiveRole } from '../../auth/auth-context';
import { StaffFormDialog } from '../components/staff-form-dialog';
import {
  extractErrorMessage,
  formatWhatsappDisplay,
  getRoleBadgeVariant,
  getRoleLabel,
  parseUsersPageSearchParams,
} from '../view-models';

type StatusFilter = 'all' | 'active' | 'inactive';

export function UsersPage() {
  const queryClient = useQueryClient();
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const parsedParams = parseUsersPageSearchParams(searchParams);
  const editUserId = parsedParams.editUserId;

  const [search, setSearch] = useState(parsedParams.search);
  const [branchFilter, setBranchFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState(parsedParams.role);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserDto | null>(null);
  const [toggleTarget, setToggleTarget] = useState<UserDto | null>(null);
  const [mobileDetailUser, setMobileDetailUser] = useState<UserDto | null>(null);
  const [impersonatingId, setImpersonatingId] = useState<string | null>(null);

  const effectiveUser = auth?.effectiveUser ?? null;
  const realUser = auth?.realUser ?? null;
  const assignableRoles = auth ? auth.capabilities.assignableStaffRoles : undefined;
  const lockedBranchId =
    effectiveUser?.role === 'BRANCH_ADMIN' ? effectiveUser.branchId : null;
  const canCreateStaff = auth ? auth.capabilities.assignableStaffRoles.length > 0 : true;

  const listQuery = {
    page,
    pageSize: 20,
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(branchFilter ? { branchId: branchFilter } : {}),
    ...(roleFilter ? { role: roleFilter as UserRole } : {}),
    ...(statusFilter === 'all' ? {} : { isActive: statusFilter === 'active' }),
  };

  const branchesQuery = useQuery({
    queryKey: queryKeys.branches.list(),
    queryFn: () => sakuraApi.branches.list(),
  });

  const usersQuery = useQuery({
    queryKey: queryKeys.users.list(listQuery),
    queryFn: () => sakuraApi.users.list(listQuery),
  });

  const editUserQuery = useQuery({
    queryKey: queryKeys.users.detail(editUserId ?? ''),
    queryFn: () => sakuraApi.users.get(editUserId!),
    enabled: Boolean(editUserId),
    retry: false,
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.branches.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.students.all });
  };

  const createMutation = useMutation({
    mutationFn: (values: CreateStaffUserFormInput) => sakuraApi.users.create(values),
    onSuccess: (created) => {
      toast.success(`Staf ${created.fullName} berhasil ditambahkan.`);
      invalidate();
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: CreateStaffUserFormInput }) => {
      const { password: _omitted, ...rest } = values;
      return sakuraApi.users.update(id, {
        ...rest,
        branchId: isGlobalRole(values.role) ? null : (values.branchId ?? null),
      });
    },
    onSuccess: (updated) => {
      toast.success(`Data ${updated.fullName} berhasil diperbarui.`);
      invalidate();
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, nextIsActive }: { id: string; nextIsActive: boolean }) =>
      sakuraApi.users.update(id, { isActive: nextIsActive }),
    onSuccess: (updated) => {
      toast.success(
        updated.isActive
          ? `Akun ${updated.fullName} kembali aktif.`
          : `Akun ${updated.fullName} dinonaktifkan.`,
      );
      setToggleTarget(null);
      setMobileDetailUser(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err));
      setToggleTarget(null);
    },
  });

  const handleOpenCreate = () => {
    setEditingUser(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (user: UserDto) => {
    setMobileDetailUser(null);
    setEditingUser(user);
    setFormOpen(true);
  };

  const handleSubmitForm = async (values: CreateStaffUserFormInput) => {
    if (editingUser) {
      await updateMutation.mutateAsync({ id: editingUser.id, values });
    } else {
      await createMutation.mutateAsync(values);
    }
  };

  const handleLoginAs = async (target: UserDto) => {
    if (!auth) return;
    setImpersonatingId(target.id);
    try {
      const next = await auth.startImpersonation({
        targetUserId: target.id,
        reason: null,
      });
      toast.success(
        `Sekarang masuk sebagai ${next.effectiveUser.fullName} (${getRoleLabel(next.effectiveUser.role)}).`,
      );
      setMobileDetailUser(null);
      navigateToEffectiveRole(next.effectiveUser.role, navigate);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setImpersonatingId(null);
    }
  };

  const canManageRow = (rowUser: UserDto): boolean => {
    if (!effectiveUser) return true;
    return canManageUser(
      { userId: effectiveUser.id, role: effectiveUser.role, branchId: effectiveUser.branchId },
      { id: rowUser.id, role: rowUser.role, branchId: rowUser.branchId },
    ).ok;
  };

  useEffect(() => {
    if (!editUserId) return;

    const clearEditParam = () => {
      const next = new URLSearchParams(searchParams);
      next.delete('edit');
      setSearchParams(next, { replace: true });
    };

    if (editUserQuery.data) {
      if (canManageRow(editUserQuery.data)) {
        setEditingUser(editUserQuery.data);
        setFormOpen(true);
      } else {
        toast.info('Anda hanya memiliki akses lihat untuk pengguna ini.');
      }
      clearEditParam();
    } else if (editUserQuery.isError) {
      toast.error(extractErrorMessage(editUserQuery.error, 'Data pengguna tidak ditemukan.'));
      clearEditParam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editUserId, editUserQuery.data, editUserQuery.isError, editUserQuery.error]);

  const canLoginAsRow = (rowUser: UserDto): boolean => {
    if (!realUser) return false;
    return canImpersonate(
      {
        userId: realUser.id,
        role: realUser.role,
        branchId: realUser.branchId,
        isActive: realUser.isActive,
      },
      {
        id: rowUser.id,
        role: rowUser.role,
        branchId: rowUser.branchId,
        isActive: rowUser.isActive,
      },
    ).ok;
  };

  const columns = useMemo<ColumnDef<UserDto>[]>(
    () => [
      {
        id: 'name',
        header: 'Nama & Sapaan',
        cell: ({ row }) => {
          const user = row.original;
          return (
            <div>
              <div className="font-medium text-[var(--foreground)]">{user.fullName}</div>
              {user.nickname && (
                <div className="text-xs text-[var(--muted-foreground)]">{user.nickname}</div>
              )}
            </div>
          );
        },
      },
      {
        id: 'role',
        header: 'Peran',
        cell: ({ row }) => (
          <Badge variant={getRoleBadgeVariant(row.original.role)}>
            {getRoleLabel(row.original.role)}
          </Badge>
        ),
      },
      {
        id: 'branch',
        header: 'Cabang',
        cell: ({ row }) => {
          const user = row.original;
          if (isGlobalRole(user.role)) {
            return <span className="text-xs text-[var(--muted-foreground)]">Lintas Cabang</span>;
          }
          return user.branchCode ? (
            <Badge variant="outline">{user.branchCode}</Badge>
          ) : (
            <span className="text-xs text-[var(--muted-foreground)]">—</span>
          );
        },
      },
      {
        id: 'specialization',
        header: 'Spesialisasi',
        cell: ({ row }) => (
          <span className="text-sm text-[var(--muted-foreground)]">
            {row.original.teacherSpecialization ?? '—'}
          </span>
        ),
      },
      {
        id: 'contact',
        header: 'Kontak',
        cell: ({ row }) => {
          const user = row.original;
          return (
            <div className="text-xs">
              <div className="tabular-nums text-[var(--foreground)]">
                {formatWhatsappDisplay(user.phoneWhatsapp)}
              </div>
              {user.email && (
                <div className="text-[var(--muted-foreground)]">{user.email}</div>
              )}
            </div>
          );
        },
      },
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <Badge variant={row.original.isActive ? 'success' : 'neutral'}>
            {row.original.isActive ? 'Aktif' : 'Nonaktif'}
          </Badge>
        ),
      },
      {
        id: 'actions',
        header: () => <div className="text-right">Aksi</div>,
        cell: ({ row }) => {
          const user = row.original;
          const allowManage = canManageRow(user);
          const allowImpersonate = canLoginAsRow(user);

          return (
            <div className="flex justify-end gap-1">
              {allowImpersonate && (
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Login sebagai ${user.fullName}`}
                  disabled={impersonatingId === user.id}
                  onClick={() => void handleLoginAs(user)}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Login Sebagai
                </Button>
              )}
              {allowManage && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Ubah ${user.fullName}`}
                    onClick={() => handleOpenEdit(user)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Ubah
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={
                      user.isActive
                        ? 'text-[var(--destructive)] hover:bg-[var(--destructive-soft)]/60'
                        : 'text-[var(--success)] hover:bg-[var(--success-soft)]/70'
                    }
                    aria-label={`${user.isActive ? 'Nonaktifkan' : 'Aktifkan'} ${user.fullName}`}
                    onClick={() => setToggleTarget(user)}
                  >
                    <Power className="h-3.5 w-3.5" />
                    {user.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  </Button>
                </>
              )}
            </div>
          );
        },
      },
    ],
    [effectiveUser, realUser, impersonatingId],
  );

  const users = usersQuery.data?.data ?? [];
  const meta = usersQuery.data?.meta;

  const table = useReactTable({
    data: users,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const branches = branchesQuery.data ?? [];

  return (
    <div>
      <PageHeader
        title="Staf & Pengguna"
        description="Kelola akun Super Admin, Owner, Admin Cabang, dan Guru. Akun Orang Tua akan ditambahkan melalui alur Domain 2."
        action={
          canCreateStaff ? (
            <Button onClick={handleOpenCreate}>
              <Plus className="h-4 w-4" />
              Tambah Staf
            </Button>
          ) : undefined
        }
      />

      {/* Filter Toolbar */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <Input
            aria-label="Cari staf"
            placeholder="Cari nama, sapaan, WA, atau email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>

        <Select
          aria-label="Filter cabang"
          value={branchFilter}
          onChange={(e) => {
            setBranchFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Semua Cabang</option>
          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.code} — {branch.name}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter peran"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as UserRole | '');
            setPage(1);
          }}
        >
          <option value="">Semua Peran</option>
          <option value="SUPER_ADMIN">Super Admin</option>
          <option value="OWNER">Owner</option>
          <option value="BRANCH_ADMIN">Admin Cabang</option>
          <option value="TEACHER">Guru</option>
          <option value="PARENT">Orang Tua</option>
        </Select>

        <Select
          aria-label="Filter status staf"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as StatusFilter);
            setPage(1);
          }}
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </Select>
      </div>

      {usersQuery.isLoading ? (
        <div className="space-y-3" aria-label="Memuat daftar staf">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : usersQuery.isError ? (
        <ErrorState
          message={extractErrorMessage(usersQuery.error, 'Tidak dapat memuat daftar staf.')}
          onRetry={() => void usersQuery.refetch()}
        />
      ) : users.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="Belum ada staf ditemukan"
          description={
            search.trim() || branchFilter || roleFilter || statusFilter !== 'all'
              ? 'Tidak ada pengguna yang cocok dengan filter saat ini.'
              : 'Tambahkan akun staf untuk memulai.'
          }
          action={
            canCreateStaff ? (
              <Button onClick={handleOpenCreate}>
                <Plus className="h-4 w-4" />
                Tambah Staf
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* Desktop TanStack Table */}
          <Card className="hidden overflow-hidden lg:block">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Master-Detail Cards */}
          <div className="grid grid-cols-1 gap-3 lg:hidden">
            {users.map((user) => (
              <Card
                key={user.id}
                className="cursor-pointer transition-shadow hover:shadow-[var(--shadow-sm)]"
              >
                <CardContent className="p-0">
                  <button
                    type="button"
                    className="flex min-h-[76px] w-full flex-col gap-2 rounded-[var(--radius-md)] p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                    onClick={() => setMobileDetailUser(user)}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-[var(--foreground)]">
                          {user.fullName}
                        </div>
                        {user.nickname && (
                          <div className="text-xs text-[var(--muted-foreground)]">
                            {user.nickname}
                          </div>
                        )}
                      </div>
                      <Badge variant={user.isActive ? 'success' : 'neutral'}>
                        {user.isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={getRoleBadgeVariant(user.role)}>
                        {getRoleLabel(user.role)}
                      </Badge>
                      {isGlobalRole(user.role) ? (
                        <Badge variant="outline">Lintas Cabang</Badge>
                      ) : (
                        user.branchCode && <Badge variant="outline">{user.branchCode}</Badge>
                      )}
                      {user.teacherSpecialization && (
                        <span className="text-xs text-[var(--muted-foreground)]">
                          {user.teacherSpecialization}
                        </span>
                      )}
                    </div>
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="tabular-nums text-xs text-[var(--muted-foreground)]">
                Halaman {meta.page} dari {meta.totalPages} ({meta.total} pengguna)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Mobile Detail Bottom Drawer */}
      <Drawer
        open={mobileDetailUser !== null}
        onOpenChange={(open) => !open && setMobileDetailUser(null)}
      >
        <DrawerContent side="bottom">
          {mobileDetailUser && (
            <div className="space-y-4">
              <div>
                <DrawerTitle className="text-lg font-semibold text-[var(--foreground)]">
                  {mobileDetailUser.fullName}
                </DrawerTitle>
                <DrawerDescription className="mt-0.5 text-sm text-[var(--muted-foreground)]">
                  {mobileDetailUser.nickname ?? getRoleLabel(mobileDetailUser.role)}
                </DrawerDescription>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <Badge variant={getRoleBadgeVariant(mobileDetailUser.role)}>
                  {getRoleLabel(mobileDetailUser.role)}
                </Badge>
                <Badge variant={mobileDetailUser.isActive ? 'success' : 'neutral'}>
                  {mobileDetailUser.isActive ? 'Aktif' : 'Nonaktif'}
                </Badge>
                <Badge variant="outline">
                  {isGlobalRole(mobileDetailUser.role)
                    ? 'Lintas Cabang'
                    : (mobileDetailUser.branchName ?? mobileDetailUser.branchCode ?? '—')}
                </Badge>
              </div>

              <dl className="grid grid-cols-1 gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/40 p-3.5 text-sm">
                <div>
                  <dt className="text-xs text-[var(--muted-foreground)]">WhatsApp</dt>
                  <dd className="tabular-nums font-medium">
                    {formatWhatsappDisplay(mobileDetailUser.phoneWhatsapp)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--muted-foreground)]">Email</dt>
                  <dd className="font-medium">{mobileDetailUser.email ?? '—'}</dd>
                </div>
                {mobileDetailUser.role === 'TEACHER' && (
                  <div>
                    <dt className="text-xs text-[var(--muted-foreground)]">Spesialisasi Guru</dt>
                    <dd className="font-medium">
                      {mobileDetailUser.teacherSpecialization ?? '—'}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="flex flex-col gap-2">
                {canLoginAsRow(mobileDetailUser) && (
                  <Button
                    variant="secondary"
                    className="min-h-[44px] w-full"
                    disabled={impersonatingId === mobileDetailUser.id}
                    onClick={() => void handleLoginAs(mobileDetailUser)}
                  >
                    <UserCheck className="h-4 w-4" />
                    Login Sebagai {mobileDetailUser.fullName}
                  </Button>
                )}
                {canManageRow(mobileDetailUser) && (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Button
                      className="min-h-[44px] flex-1"
                      onClick={() => handleOpenEdit(mobileDetailUser)}
                    >
                      <Pencil className="h-4 w-4" />
                      Ubah Data
                    </Button>
                    <Button
                      variant={mobileDetailUser.isActive ? 'destructive' : 'secondary'}
                      className="min-h-[44px] flex-1"
                      onClick={() => setToggleTarget(mobileDetailUser)}
                    >
                      <Power className="h-4 w-4" />
                      {mobileDetailUser.isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </DrawerContent>
      </Drawer>

      {/* Create / Edit Staff Dialog */}
      <StaffFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editingUser={editingUser}
        branches={branches}
        assignableRoles={assignableRoles}
        lockedBranchId={lockedBranchId}
        onSubmit={handleSubmitForm}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      {/* Safe Deactivation / Reactivation Confirmation */}
      <Dialog open={toggleTarget !== null} onOpenChange={(o) => !o && setToggleTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {toggleTarget?.isActive ? 'Nonaktifkan Akun Staf?' : 'Aktifkan Kembali Akun?'}
            </DialogTitle>
            <DialogDescription>
              {toggleTarget?.isActive ? (
                <>
                  Akun <strong>{toggleTarget.fullName}</strong> akan dinonaktifkan tanpa menghapus
                  histori akademik atau rapor lama.
                </>
              ) : (
                <>
                  Akun <strong>{toggleTarget?.fullName}</strong> akan kembali berstatus aktif.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setToggleTarget(null)}>
              Batal
            </Button>
            <Button
              variant={toggleTarget?.isActive ? 'destructive' : 'primary'}
              disabled={toggleActiveMutation.isPending}
              onClick={() =>
                toggleTarget &&
                toggleActiveMutation.mutate({
                  id: toggleTarget.id,
                  nextIsActive: !toggleTarget.isActive,
                })
              }
            >
              {toggleActiveMutation.isPending
                ? 'Memproses...'
                : toggleTarget?.isActive
                  ? 'Ya, Nonaktifkan'
                  : 'Ya, Aktifkan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
