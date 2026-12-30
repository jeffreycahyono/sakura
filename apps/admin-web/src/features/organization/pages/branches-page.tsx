import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Building2, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { isGlobalRole, type CreateBranchFormInput } from '@sakura/shared';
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
  Input,
  PageHeader,
  Select,
  Skeleton,
} from '@sakura/ui';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { AuthContext } from '../../auth/auth-context';
import { CreateBranchDialog } from '../components/create-branch-dialog';
import { extractErrorMessage, formatWhatsappDisplay } from '../view-models';

type StatusFilter = 'all' | 'active' | 'inactive';

export function BranchesPage() {
  const queryClient = useQueryClient();
  const auth = useContext(AuthContext);
  const canCreateBranch = auth?.effectiveUser ? isGlobalRole(auth.effectiveUser.role) : true;
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [createOpen, setCreateOpen] = useState(false);

  const queryParams = {
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(statusFilter === 'all' ? {} : { isActive: statusFilter === 'active' }),
  };

  const branchesQuery = useQuery({
    queryKey: queryKeys.branches.list(queryParams),
    queryFn: () => sakuraApi.branches.list(queryParams),
  });

  const createMutation = useMutation({
    mutationFn: (values: CreateBranchFormInput) => sakuraApi.branches.create(values),
    onSuccess: (created) => {
      toast.success(`Cabang ${created.code} berhasil ditambahkan.`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.branches.all });
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err));
    },
  });

  const branches = branchesQuery.data ?? [];

  return (
    <div>
      <PageHeader
        title="Cabang Sakamoto Center"
        description="Kelola identitas cabang, rekening pembayaran resmi, kebijakan tampilan rapor EHB, serta ruangan kelas opsional."
        action={
          canCreateBranch ? (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Tambah Cabang
            </Button>
          ) : undefined
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <Input
            aria-label="Cari cabang"
            placeholder="Cari kode, nama cabang, atau badan usaha..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          aria-label="Filter status cabang"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="sm:w-44"
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </Select>
      </div>

      {branchesQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2" aria-label="Memuat daftar cabang">
          <Skeleton className="h-52 w-full" />
          <Skeleton className="h-52 w-full" />
        </div>
      ) : branchesQuery.isError ? (
        <ErrorState
          message={extractErrorMessage(branchesQuery.error, 'Tidak dapat memuat daftar cabang.')}
          onRetry={() => void branchesQuery.refetch()}
        />
      ) : branches.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title="Belum ada cabang ditemukan"
          description={
            search.trim() || statusFilter !== 'all'
              ? 'Ubah kata kunci pencarian atau filter status untuk melihat cabang lainnya.'
              : 'Tambahkan cabang pertama untuk mulai mengatur profil, rekening, dan staf.'
          }
          action={
            canCreateBranch ? (
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" />
                Tambah Cabang
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {branches.map((branch) => (
            <Card key={branch.id} className="flex flex-col transition-shadow hover:shadow-[var(--shadow-sm)]">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="primary">{branch.code}</Badge>
                    <Badge variant={branch.isActive ? 'success' : 'neutral'}>
                      {branch.isActive ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                    <Badge variant="outline">
                      {branch.showEhbNumericScore ? 'Nilai Angka EHB' : 'Predikat EHB'}
                    </Badge>
                  </div>
                </div>
                <CardTitle className="mt-2">{branch.name}</CardTitle>
                <CardDescription>
                  {branch.legalEntityName ?? 'Badan usaha belum diisi'}
                  {branch.bankName && branch.bankAccountNumber
                    ? ` · ${branch.bankName} ${branch.bankAccountNumber}`
                    : ''}
                </CardDescription>
              </CardHeader>

              <CardContent className="mt-auto space-y-4">
                <div className="grid grid-cols-3 gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/45 p-3 text-center">
                  <div>
                    <div className="tabular-nums text-lg font-semibold text-[var(--foreground)]">
                      {branch.activeStaffCount}
                    </div>
                    <div className="text-[11px] text-[var(--muted-foreground)]">Staf Aktif</div>
                  </div>
                  <div className="border-x border-[var(--border)]">
                    <div className="tabular-nums text-lg font-semibold text-[var(--foreground)]">
                      {branch.activeRoomsCount}
                    </div>
                    <div className="text-[11px] text-[var(--muted-foreground)]">Ruangan</div>
                  </div>
                  <div>
                    <div className="tabular-nums text-lg font-semibold text-[var(--foreground)]">
                      {branch.defaultMaxSlotCapacity}
                    </div>
                    <div className="text-[11px] text-[var(--muted-foreground)]">Soft Cap</div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="tabular-nums text-xs text-[var(--muted-foreground)]">
                    WA: {formatWhatsappDisplay(branch.phoneWhatsapp)}
                  </span>
                  <Button variant="secondary" size="sm" asChild>
                    <Link to={`/branches/${branch.id}`}>
                      Detail &amp; Pengaturan
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CreateBranchDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={(values) => createMutation.mutateAsync(values)}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}
