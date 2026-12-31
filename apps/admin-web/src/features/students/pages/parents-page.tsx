import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { CheckCircle2, Mail, Pencil, Phone, Plus, Search, Users } from 'lucide-react';
import { toast } from 'sonner';
import { isGlobalRole, type CreateParentInput, type ParentDto } from '@sakura/shared';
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
      toast.success('Profil orang tua & akun login berhasil dibuat.');
      setDialogOpen(false);
      await queryClient.invalidateQueries({ queryKey: queryKeys.parents.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal mendaftarkan orang tua.')),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: CreateParentInput }) =>
      sakuraApi.parents.update(id, {
        fullName: input.fullName,
        phoneWhatsapp: input.phoneWhatsapp,
        email: input.email,
        phoneSecondary: input.phoneSecondary,
        address: input.address,
        notes: input.notes,
        isActive: input.isActive,
      }),
    onSuccess: async (_, vars) => {
      toast.success('Data orang tua berhasil diperbarui.');
      setDialogOpen(false);
      setEditingParent(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.parents.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.parents.detail(vars.id) }),
      ]);
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal memperbarui data orang tua.')),
  });

  const columns = useMemo<ColumnDef<ParentDto>[]>(
    () => [
      {
        accessorKey: 'fullName',
        header: 'Orang Tua / Wali',
        cell: ({ row }) => (
          <div className="min-w-[180px]">
            <Link
              to={`/parents/${row.original.id}`}
              className="font-semibold text-[var(--foreground)] hover:text-[var(--primary)] hover:underline"
            >
              {row.original.fullName}
            </Link>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
              <Badge variant="outline">{row.original.branchCode}</Badge>
              {!row.original.isActive && <Badge variant="neutral">Nonaktif</Badge>}
            </div>
          </div>
        ),
      },
      {
        id: 'contacts',
        header: 'Kontak & Akses Login',
        cell: ({ row }) => (
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-1.5 tabular-nums font-medium">
              <Phone className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
              <span>{formatWhatsappDisplay(row.original.phoneWhatsapp)}</span>
            </div>
            {row.original.email ? (
              <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{row.original.email}</span>
                {row.original.emailVerified && (
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0 text-[var(--success)]"
                    aria-label="Email terverifikasi"
                  />
                )}
              </div>
            ) : (
              <div className="text-[var(--muted-foreground)]">Email belum diatur</div>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'childrenCount',
        header: 'Jumlah Anak',
        cell: ({ row }) => (
          <Badge variant={row.original.childrenCount > 0 ? 'primary' : 'neutral'} className="tabular-nums">
            {row.original.childrenCount} Anak
          </Badge>
        ),
      },
      {
        accessorKey: 'address',
        header: 'Alamat',
        cell: ({ row }) => (
          <span className="line-clamp-2 max-w-[240px] text-xs text-[var(--muted-foreground)]">
            {row.original.address ?? '—'}
          </span>
        ),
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
                aria-label={`Edit ${row.original.fullName}`}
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

  const table = useReactTable({
    data: parentsQuery.data?.data ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const rows = parentsQuery.data?.data ?? [];
  const meta = parentsQuery.data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orang Tua & Wali Murid"
        description="Kelola profil keluarga, relasi kakak-beradik (sibling), dan kesiapan akses login WA OTP / Google OAuth2."
        action={
          canManage ? (
            <Button
              onClick={() => {
                setEditingParent(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Tambah Orang Tua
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
              placeholder="Cari nama wali, WhatsApp, email, atau nama anak..."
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
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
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
          message={extractErrorMessage(parentsQuery.error, 'Gagal memuat daftar orang tua.')}
          onRetry={() => void parentsQuery.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Users className="h-8 w-8" />}
          title="Belum ada data orang tua"
          description={
            search
              ? 'Tidak ada keluarga yang cocok dengan pencarian Anda.'
              : 'Daftarkan wali murid pertama untuk mulai menambahkan siswa.'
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
                Tambah Orang Tua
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
                        {parent.fullName}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline">{parent.branchCode}</Badge>
                        <Badge variant="primary" className="tabular-nums">
                          {parent.childrenCount} Anak
                        </Badge>
                        {!parent.isActive && <Badge variant="neutral">Nonaktif</Badge>}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-[var(--muted-foreground)]">
                    <div className="tabular-nums font-medium text-[var(--foreground)]">
                      {formatWhatsappDisplay(parent.phoneWhatsapp)}
                    </div>
                    {parent.email && (
                      <div className="flex items-center gap-1.5">
                        <span>{parent.email}</span>
                        {parent.emailVerified && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 pt-1">
                    <Button variant="secondary" size="sm" className="min-h-[44px] flex-1" asChild>
                      <Link to={`/parents/${parent.id}`}>Lihat Keluarga</Link>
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

          {/* Pagination */}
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
          onSubmit={async (values) => {
            if (editingParent) {
              await updateMutation.mutateAsync({ id: editingParent.id, input: values });
            } else {
              await createMutation.mutateAsync(values);
            }
          }}
        />
      )}
    </div>
  );
}
