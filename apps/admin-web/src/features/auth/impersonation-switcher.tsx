import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Lock, Search, UserCheck, Users } from 'lucide-react';
import { toast } from 'sonner';
import type { AuthUserSummary, UserRole } from '@sakura/shared';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  EmptyState,
  ErrorState,
  Input,
  Label,
  Select,
  Skeleton,
  cn,
} from '@sakura/ui';
import { sakuraApi } from '../../lib/api';
import { queryKeys } from '../../lib/query-keys';
import { extractErrorMessage, getRoleBadgeVariant, getRoleLabel } from '../organization/view-models';
import { navigateToEffectiveRole, useAuth } from './auth-context';

export interface ImpersonationSwitcherProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(max-width: 767px)');
    const handler = () => setIsMobile(mq.matches);
    handler();
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return isMobile;
}

function SwitcherBody({ onClose }: { onClose: () => void }) {
  const { realUser, effectiveUser, capabilities, startImpersonation } = useAuth();
  const navigate = useNavigate();

  const [roleFilter, setRoleFilter] = useState<UserRole | 'ALL'>('ALL');
  const [branchFilter, setBranchFilter] = useState('');
  const [search, setSearch] = useState('');
  const [reason, setReason] = useState('');
  const [startingUserId, setStartingUserId] = useState<string | null>(null);

  const branchesQuery = useQuery({
    queryKey: queryKeys.branches.list(),
    queryFn: () => sakuraApi.branches.list(),
    enabled: !capabilities.impersonationBranchScoped,
  });

  const targetQuery = {
    page: 1,
    pageSize: 30,
    ...(roleFilter !== 'ALL' ? { role: roleFilter } : {}),
    ...(!capabilities.impersonationBranchScoped && branchFilter ? { branchId: branchFilter } : {}),
    ...(search.trim() ? { search: search.trim() } : {}),
  };

  const targetsQuery = useQuery({
    queryKey: queryKeys.impersonation.targets(targetQuery),
    queryFn: () => sakuraApi.impersonation.listTargets(targetQuery),
  });

  const handleSelectTarget = async (target: AuthUserSummary) => {
    setStartingUserId(target.id);
    try {
      const next = await startImpersonation({
        targetUserId: target.id,
        reason: reason.trim() || null,
      });
      toast.success(
        `Sekarang masuk sebagai ${next.effectiveUser.fullName} (${getRoleLabel(next.effectiveUser.role)}).`,
      );
      onClose();
      navigateToEffectiveRole(next.effectiveUser.role, navigate);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setStartingUserId(null);
    }
  };

  const targets = targetsQuery.data?.data ?? [];

  return (
    <div className="space-y-4">
      {/* Role filter pills */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter peran tujuan">
        <button
          type="button"
          onClick={() => setRoleFilter('ALL')}
          className={cn(
            'min-h-[36px] rounded-full border px-3 text-xs font-medium transition-colors',
            roleFilter === 'ALL'
              ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
          )}
        >
          Semua Peran
        </button>
        {capabilities.allowedImpersonationRoles.map((role) => (
          <button
            key={role}
            type="button"
            onClick={() => setRoleFilter(role)}
            className={cn(
              'min-h-[36px] rounded-full border px-3 text-xs font-medium transition-colors',
              roleFilter === role
                ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
            )}
          >
            {getRoleLabel(role)}
          </button>
        ))}
      </div>

      {/* Search + Branch filter */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <Input
            aria-label="Cari pengguna tujuan"
            placeholder="Cari nama, email, atau WA..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {capabilities.impersonationBranchScoped ? (
          <div className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/60 px-3 py-2 text-xs text-[var(--muted-foreground)]">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>
              Terkunci di cabang <strong>{realUser?.branchCode ?? realUser?.branchName ?? '—'}</strong>
            </span>
          </div>
        ) : (
          <Select
            aria-label="Filter cabang tujuan"
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
          >
            <option value="">Semua Cabang</option>
            {(branchesQuery.data ?? []).map((b) => (
              <option key={b.id} value={b.id}>
                {b.code} — {b.name}
              </option>
            ))}
          </Select>
        )}
      </div>

      {/* Optional reason */}
      <div className="space-y-1">
        <Label htmlFor="imp-reason" className="text-xs text-[var(--muted-foreground)]">
          Alasan / Catatan Audit (opsional)
        </Label>
        <Input
          id="imp-reason"
          placeholder="Contoh: Bantu cek tampilan rapor orang tua"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={300}
        />
      </div>

      {/* Target list */}
      <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
        {targetsQuery.isLoading ? (
          <div className="space-y-2" aria-label="Memuat daftar pengguna">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : targetsQuery.isError ? (
          <ErrorState
            message={extractErrorMessage(targetsQuery.error, 'Gagal memuat daftar pengguna.')}
            onRetry={() => void targetsQuery.refetch()}
          />
        ) : targets.length === 0 ? (
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title="Tidak ada pengguna yang cocok"
            description="Ubah filter peran, cabang, atau kata kunci pencarian."
          />
        ) : (
          targets.map((target) => {
            const isCurrentTarget = effectiveUser?.id === target.id && realUser?.id !== target.id;
            return (
              <div
                key={target.id}
                className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-3"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-[var(--foreground)]">
                    {target.fullName}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <Badge variant={getRoleBadgeVariant(target.role)}>
                      {getRoleLabel(target.role)}
                    </Badge>
                    {target.branchCode && <Badge variant="outline">{target.branchCode}</Badge>}
                    {target.email && (
                      <span className="truncate text-xs text-[var(--muted-foreground)]">
                        {target.email}
                      </span>
                    )}
                  </div>
                </div>
                <Button
                  size="sm"
                  className="min-h-[40px] shrink-0"
                  disabled={startingUserId !== null || isCurrentTarget}
                  onClick={() => void handleSelectTarget(target)}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  {isCurrentTarget
                    ? 'Aktif'
                    : startingUserId === target.id
                      ? 'Masuk...'
                      : 'Login Sebagai'}
                </Button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function ImpersonationSwitcher({ open, onOpenChange }: ImpersonationSwitcherProps) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent side="bottom">
          <div className="mb-3">
            <DrawerTitle className="text-lg font-semibold">Mode Login Sebagai</DrawerTitle>
            <DrawerDescription className="text-xs text-[var(--muted-foreground)]">
              Seluruh aktivitas dicatat pada log audit keamanan. Aksi perubahan kata sandi &amp;
              keamanan akun diblokir otomatis.
            </DrawerDescription>
          </div>
          {open && <SwitcherBody onClose={() => onOpenChange(false)} />}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Mode Login Sebagai</DialogTitle>
          <DialogDescription>
            Pilih akun untuk melihat &amp; menguji aplikasi dengan hak akses serta isolasi cabang
            pengguna tersebut. Semua aktivitas diaudit dan berlaku selama 60 menit.
          </DialogDescription>
        </DialogHeader>
        {open && <SwitcherBody onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}
