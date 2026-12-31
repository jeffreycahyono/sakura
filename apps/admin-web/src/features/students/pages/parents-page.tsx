import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { CheckCircle2, Pencil, Plus, Search, Users } from 'lucide-react';
import { toast } from 'sonner';
import {
  isGlobalRole,
  type CreateParentInput,
  type ParentDto,
  type UpdateParentInput,
} from '@sakura/shared';
import {
  Badge,
  Button,
  Card,
  CardContent,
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
import { useAuth } from '../../auth/auth-context';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { extractErrorMessage, formatWhatsappDisplay } from '../../organization/view-models';
import { ParentFormDialog } from '../components/parent-form-dialog';
import { StudentStatusBadge } from '../components/student-status-badge';
import { getParentRelationshipLabel } from '../view-models';

export function ParentsPage() {
  const { effectiveUser } = useAuth();
  const queryClient = useQueryClient();

  const canManage =
    effectiveUser?.role === 'SUPER_ADMIN' ||
    effectiveUser?.role === 'OWNER' ||
    effectiveUser?.role === 'BRANCH_ADMIN';
  const showBranchFilter = effectiveUser ? isGlobalRole(effectiveUser.role) : false;

  const [search, setSearch] = useState('');
  const [branchId, setBranchId] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingParent, setEditingParent] = useState<ParentDto | null>(null);

  const queryParams = useMemo(
    () => ({
      page,
      pageSize: 20,
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(showBranchFilter && branchId ? { branchId } : {}),
      ...(activeFilter === 'all' ? {} : { isActive: activeFilter === 'active' }),
    }),
    [page, search, showBranchFilter, branchId, activeFilter],
  );

  const branchesQuery = useQuery({
    queryKey: queryKeys.branches.list(),
    queryFn: () => sakuraApi.branches.list(),
    enabled: canManage,
  });

  const parentsQuery = useQuery({
    queryKey: queryKeys.parents.list(queryParams),
    queryFn: () => sakuraApi.parents.list(queryParams),
  });

  const createMutation = useMutation({
    mutationFn: (input: CreateParentInput) => sakuraApi.parents.create(input),
    onSuccess: async () => {
      toast.success('Profil keluarga & akun login wali berhasil dibuat.');
      setDialogOpen(false);
      await queryClient.invalidateQueries({ queryKey: queryKeys.parents.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal mendaftarkan keluarga.')),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateParentInput }) =>
      sakuraApi.parents.update(id, input),
    onSuccess: async (_, vars) => {
      toast.success('Informasi keluarga berhasil diperbarui.');
      setDialogOpen(false);
      setEditingParent(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.parents.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.parents.detail(vars.id) }),
      ]);
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal memperbarui keluarga.')),
  });

  const columns = useMemo<ColumnDef<ParentDto>[]>(
    () => [
      {
        accessorKey: 'displayName',
        header: 'Keluarga / Wali',
        cell: ({ row }) => (
          <div className="min-w-[180px]">
            <Link
              to={`/parents/${row.original.id}`}
              className="font-semibold text-[var(--foreground)] hover:text-[var(--primary)] hover:underline"
            >
              {row.original.displayName}
            </Link>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
              <Badge variant="outline">{row.original.branchCode}</Badge>
              <Badge variant="neutral" className="tabular-nums">
                {row.original.membersCount} Akun Login
              </Badge>
            </div>
          </div>
        ),
      },
      {
        id: 'members',
        header: 'Akun Login Wali (Ibu / Ayah)',
        cell: ({ row }) => (
          <div className="space-y-1.5 text-xs">
            {row.original.members.map((member) => (
              <div key={member.id} className="flex flex-wrap items-center gap-1.5">
                <Badge variant={member.isPrimaryContact ? 'primary' : 'outline'}>
                  {getParentRelationshipLabel(member.relationship)}
                </Badge>
                <span className="font-medium text-[var(--foreground)]">{member.fullName}</span>
                <span className="tabular-nums text-[var(--muted-foreground)]">
                  {formatWhatsappDisplay(member.phoneWhatsapp)}
                </span>
                {member.email && member.emailVerified && (
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0 text-[var(--success)]"
                    aria-label="Email terverifikasi"
                  />
                )}
              </div>
            ))}
          </div>
        ),
      },
      {
        id: 'children',
        header: 'Nama Anak',
        cell: ({ row }) => {
          const children = row.original.children;
          if (children.length === 0) {
            return (
              <span className="text-xs text-[var(--muted-foreground)]">Belum ada anak</span>
            );
          }
          return (
            <div className="min-w-[180px] space-y-1 text-xs">
              {children.map((child) => (
                <div key={child.id} className="flex flex-wrap items-center gap-1.5">
                  <Link
                    to={`/students/${child.id}`}
                    className="font-medium text-[var(--foreground)] hover:text-[var(--primary)] hover:underline"
                  >
                    {child.fullName}
                  </Link>
                  {child.nickname && (
                    <span className="text-[var(--muted-foreground)]">({child.nickname})</span>
                  )}
                  {child.status !== 'ACTIVE' && <StudentStatusBadge status={child.status} />}
                </div>
              ))}
            </div>
          );
        },
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="sm" asChild>
              <Link to={`/parents/${row.original.id}`}>Detail</Link>
            </Button>
            {canManage && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Edit ${row.original.displayName}`}
                onClick={() => {
                  setEditingParent(row.original);
                  setDialogOpen(true);
                }}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
          </div>
        ),
      },
    ],
    [canManage],
  );

  const rows = parentsQuery.data?.data ?? [];
  const meta = parentsQuery.data?.meta;

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orang Tua & Wali Murid"
        description="Satu keluarga dapat memiliki beberapa akun login (mis. Ibu & Ayah) yang berbagi akses ke seluruh anak (sibling)."
        action={
          canManage ? (
            <Button
              onClick={() => {
                setEditingParent(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Tambah Keluarga
            </Button>
          ) : undefined
        }
      />

      {/* Filter Bar */}
      <Card>
        <CardContent className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4">
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
            <Input
              aria-label="Cari orang tua"
              placeholder="Cari nama keluarga, Ibu/Ayah, WhatsApp, email, atau nama anak..."
              className="pl-9"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {showBranchFilter && (
            <Select
              aria-label="Filter cabang"
              value={branchId}
              onChange={(e) => {
                setBranchId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Semua Cabang</option>
              {(branchesQuery.data ?? []).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} — {b.name}
                </option>
              ))}
            </Select>
          )}

          <Select
            aria-label="Filter status akun"
            value={activeFilter}
            onChange={(e) => {
              setActiveFilter(e.target.value as 'all' | 'active' | 'inactive');
              setPage(1);
            }}
          >
            <option value="all">Semua Status</option>
            <option value="active">Memiliki Akun Aktif</option>
            <option value="inactive">Semua Nonaktif</option>
          </Select>
        </CardContent>
      </Card>

      {parentsQuery.isLoading ? (
        <div className="space-y-3" aria-label="Memuat data orang tua">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : parentsQuery.isError ? (
        <ErrorState
          message={extractErrorMessage(parentsQuery.error, 'Gagal memuat daftar keluarga.')}
          onRetry={() => void parentsQuery.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Users className="h-8 w-8" />}
          title="Belum ada data orang tua"
          description={
            search
              ? 'Tidak ada keluarga yang cocok dengan pencarian Anda.'
              : 'Daftarkan keluarga pertama untuk mulai menambahkan siswa.'
          }
          action={
            canManage && !search ? (
              <Button
                onClick={() => {
                  setEditingParent(null);
                  setDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Tambah Keluarga
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="hidden overflow-hidden lg:block">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((hg) => (
                  <TableRow key={hg.id}>
                    {hg.headers.map((header) => (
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

          {/* Mobile Cards */}
          <div className="space-y-3 lg:hidden">
            {rows.map((parent) => (
              <Card key={parent.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/parents/${parent.id}`}
                        className="text-base font-semibold text-[var(--foreground)] hover:text-[var(--primary)]"
                      >
                        {parent.displayName}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline">{parent.branchCode}</Badge>
                        <Badge variant="neutral" className="tabular-nums">
                          {parent.membersCount} Wali
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="font-medium text-[var(--muted-foreground)]">Anak</div>
                    {parent.children.length === 0 ? (
                      <div className="text-[var(--muted-foreground)]">Belum ada anak</div>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {parent.children.map((child) => (
                          <Link
                            key={child.id}
                            to={`/students/${child.id}`}
                            className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/40 px-2.5 py-1 font-medium text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                          >
                            <span>{child.fullName}</span>
                            {child.nickname && (
                              <span className="font-normal text-[var(--muted-foreground)]">
                                ({child.nickname})
                              </span>
                            )}
                            {child.status !== 'ACTIVE' && (
                              <StudentStatusBadge status={child.status} />
                            )}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5 text-xs">
                    {parent.members.map((member) => (
                      <div key={member.id} className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={member.isPrimaryContact ? 'primary' : 'outline'}>
                          {getParentRelationshipLabel(member.relationship)}
                        </Badge>
                        <span className="font-medium">{member.fullName}</span>
                        <span className="tabular-nums text-[var(--muted-foreground)]">
                          {formatWhatsappDisplay(member.phoneWhatsapp)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-1">
                    <Button variant="secondary" size="sm" className="min-h-[44px] flex-1" asChild>
                      <Link to={`/parents/${parent.id}`}>Kelola Keluarga</Link>
                    </Button>
                    {canManage && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="min-h-[44px]"
                        onClick={() => {
                          setEditingParent(parent);
                          setDialogOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span className="tabular-nums">
                Halaman {meta.page} dari {meta.totalPages} ({meta.total} keluarga)
              </span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Sebelumnya
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Berikutnya
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {canManage && (
        <ParentFormDialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setEditingParent(null);
          }}
          editingParent={editingParent}
          branches={branchesQuery.data ?? []}
          lockedBranchId={showBranchFilter ? null : (effectiveUser?.branchId ?? null)}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
          onCreate={async (values) => {
            await createMutation.mutateAsync(values);
          }}
          onUpdateHousehold={async (id, values) => {
            await updateMutation.mutateAsync({ id, input: values });
          }}
        />
      )}
    </div>
  );
}
