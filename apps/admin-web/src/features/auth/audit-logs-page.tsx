import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import {
  SECURITY_AUDIT_EVENT_TYPES,
  type ImpersonationAuditLogDto,
  type SecurityAuditEventType,
  type SecurityAuditLogDto,
} from '@sakura/shared';
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  ErrorState,
  PageHeader,
  Select,
  Skeleton,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@sakura/ui';
import { sakuraApi } from '../../lib/api';
import { queryKeys } from '../../lib/query-keys';
import { extractErrorMessage, getRoleBadgeVariant, getRoleLabel } from '../organization/view-models';

function formatDateTimeWib(iso: string | null): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Jakarta',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getEndedReasonLabel(reason: ImpersonationAuditLogDto['endedReason']): string {
  switch (reason) {
    case 'MANUAL_EXIT':
      return 'Keluar Manual';
    case 'SWITCHED_TARGET':
      return 'Ganti Pengguna';
    case 'EXPIRED':
      return 'Kedaluwarsa';
    case 'LOGOUT':
      return 'Logout';
    case 'TARGET_INACTIVE':
      return 'Target Nonaktif';
    case 'REVOKED':
      return 'Dicabut';
    default:
      return 'Aktif';
  }
}

function ImpersonationAuditTab() {
  const [page, setPage] = useState(1);
  const [activeOnly, setActiveOnly] = useState(false);

  const query = {
    page,
    pageSize: 20,
    ...(activeOnly ? { activeOnly: true } : {}),
  };

  const logsQuery = useQuery({
    queryKey: queryKeys.audit.impersonation(query),
    queryFn: () => sakuraApi.audit.listImpersonationLogs(query),
  });

  const columns = useMemo<ColumnDef<ImpersonationAuditLogDto>[]>(
    () => [
      {
        id: 'impersonator',
        header: 'Aktor Asli',
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-[var(--foreground)]">
              {row.original.impersonatorName ?? row.original.impersonatorUserId}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1">
              <Badge variant={getRoleBadgeVariant(row.original.impersonatorRole)}>
                {getRoleLabel(row.original.impersonatorRole)}
              </Badge>
              {row.original.impersonatorBranchCode && (
                <Badge variant="outline">{row.original.impersonatorBranchCode}</Badge>
              )}
            </div>
          </div>
        ),
      },
      {
        id: 'target',
        header: 'Login Sebagai',
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-[var(--foreground)]">
              {row.original.targetName ?? row.original.targetUserId}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1">
              <Badge variant={getRoleBadgeVariant(row.original.targetRole)}>
                {getRoleLabel(row.original.targetRole)}
              </Badge>
              {row.original.targetBranchCode && (
                <Badge variant="outline">{row.original.targetBranchCode}</Badge>
              )}
            </div>
          </div>
        ),
      },
      {
        id: 'reason',
        header: 'Alasan',
        cell: ({ row }) => (
          <span className="text-sm text-[var(--muted-foreground)]">
            {row.original.reason ?? '—'}
          </span>
        ),
      },
      {
        id: 'startedAt',
        header: 'Mulai (WIB)',
        cell: ({ row }) => (
          <span className="tabular-nums text-xs text-[var(--foreground)]">
            {formatDateTimeWib(row.original.startedAt)}
          </span>
        ),
      },
      {
        id: 'status',
        header: 'Status Sesi',
        cell: ({ row }) => (
          <Badge variant={row.original.endedAt ? 'neutral' : 'warning'}>
            {getEndedReasonLabel(row.original.endedReason)}
          </Badge>
        ),
      },
    ],
    [],
  );

  const rows = logsQuery.data?.data ?? [];
  const meta = logsQuery.data?.meta;

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
        <span className="text-sm text-[var(--muted-foreground)]">
          Tampilkan hanya sesi yang sedang aktif
        </span>
        <Switch
          aria-label="Hanya sesi aktif"
          checked={activeOnly}
          onCheckedChange={(checked) => {
            setActiveOnly(checked);
            setPage(1);
          }}
        />
      </div>

      {logsQuery.isLoading ? (
        <div className="space-y-2" aria-label="Memuat log login sebagai">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : logsQuery.isError ? (
        <ErrorState
          message={extractErrorMessage(logsQuery.error, 'Gagal memuat log Login Sebagai.')}
          onRetry={() => void logsQuery.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-6 w-6" />}
          title="Belum ada riwayat Login Sebagai"
          description="Aktivitas Mode Login Sebagai dari Super Admin, Owner, atau Admin Cabang akan tercatat di sini."
        />
      ) : (
        <>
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

          <div className="grid grid-cols-1 gap-3 lg:hidden">
            {rows.map((log) => (
              <Card key={log.id}>
                <CardContent className="space-y-2 p-4 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold">
                      {log.impersonatorName ?? '—'} → {log.targetName ?? '—'}
                    </div>
                    <Badge variant={log.endedAt ? 'neutral' : 'warning'}>
                      {getEndedReasonLabel(log.endedReason)}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant={getRoleBadgeVariant(log.impersonatorRole)}>
                      {getRoleLabel(log.impersonatorRole)}
                    </Badge>
                    <span className="text-xs text-[var(--muted-foreground)]">sebagai</span>
                    <Badge variant={getRoleBadgeVariant(log.targetRole)}>
                      {getRoleLabel(log.targetRole)}
                    </Badge>
                  </div>
                  {log.reason && (
                    <p className="text-xs text-[var(--muted-foreground)]">Alasan: {log.reason}</p>
                  )}
                  <div className="tabular-nums text-xs text-[var(--muted-foreground)]">
                    {formatDateTimeWib(log.startedAt)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between gap-3">
              <span className="tabular-nums text-xs text-[var(--muted-foreground)]">
                Halaman {meta.page} dari {meta.totalPages} ({meta.total} catatan)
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
    </div>
  );
}

function SecurityAuditTab() {
  const [page, setPage] = useState(1);
  const [eventType, setEventType] = useState<string>('');

  const query = {
    page,
    pageSize: 20,
    ...(eventType ? { eventType: eventType as SecurityAuditEventType } : {}),
  };

  const logsQuery = useQuery({
    queryKey: queryKeys.audit.security(query),
    queryFn: () => sakuraApi.audit.listSecurityLogs(query),
  });

  const rows = logsQuery.data?.data ?? [];
  const meta = logsQuery.data?.meta;

  const columns = useMemo<ColumnDef<SecurityAuditLogDto>[]>(
    () => [
      {
        id: 'eventType',
        header: 'Event',
        cell: ({ row }) => <Badge variant="outline">{row.original.eventType}</Badge>,
      },
      {
        id: 'actors',
        header: 'Aktor Asli / Efektif',
        cell: ({ row }) => (
          <div className="text-xs">
            <div className="font-medium text-[var(--foreground)]">
              {row.original.realUserName ?? '—'}
            </div>
            {row.original.effectiveUserId !== row.original.realUserId && (
              <div className="text-[var(--muted-foreground)]">
                efektif: {row.original.effectiveUserName ?? row.original.effectiveUserId}
              </div>
            )}
          </div>
        ),
      },
      {
        id: 'resource',
        header: 'Sumber Daya',
        cell: ({ row }) => (
          <span className="font-mono text-xs text-[var(--muted-foreground)]">
            {row.original.resourceType ?? ''} {row.original.resourceId ?? '—'}
          </span>
        ),
      },
      {
        id: 'branch',
        header: 'Cabang',
        cell: ({ row }) =>
          row.original.branchCode ? (
            <Badge variant="outline">{row.original.branchCode}</Badge>
          ) : (
            <span className="text-xs text-[var(--muted-foreground)]">—</span>
          ),
      },
      {
        id: 'time',
        header: 'Waktu (WIB)',
        cell: ({ row }) => (
          <span className="tabular-nums text-xs">{formatDateTimeWib(row.original.createdAt)}</span>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="space-y-4">
      <div className="max-w-xs">
        <Select
          aria-label="Filter tipe event keamanan"
          value={eventType}
          onChange={(e) => {
            setEventType(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Semua Event Keamanan</option>
          {SECURITY_AUDIT_EVENT_TYPES.map((evt) => (
            <option key={evt} value={evt}>
              {evt}
            </option>
          ))}
        </Select>
      </div>

      {logsQuery.isLoading ? (
        <div className="space-y-2" aria-label="Memuat log keamanan">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : logsQuery.isError ? (
        <ErrorState
          message={extractErrorMessage(logsQuery.error, 'Gagal memuat log keamanan.')}
          onRetry={() => void logsQuery.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-6 w-6" />}
          title="Belum ada log keamanan"
          description="Peristiwa autentikasi dan mutasi saat impersonation akan tercatat di sini."
        />
      ) : (
        <>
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

          <div className="grid grid-cols-1 gap-3 lg:hidden">
            {rows.map((log) => (
              <Card key={log.id}>
                <CardContent className="space-y-1.5 p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline">{log.eventType}</Badge>
                    <span className="tabular-nums text-[var(--muted-foreground)]">
                      {formatDateTimeWib(log.createdAt)}
                    </span>
                  </div>
                  <div className="font-medium text-[var(--foreground)]">
                    {log.realUserName ?? '—'}
                    {log.effectiveUserId !== log.realUserId &&
                      ` → ${log.effectiveUserName ?? log.effectiveUserId}`}
                  </div>
                  <div className="font-mono text-[var(--muted-foreground)]">
                    {log.resourceType ?? ''} {log.resourceId ?? '—'}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between gap-3">
              <span className="tabular-nums text-xs text-[var(--muted-foreground)]">
                Halaman {meta.page} dari {meta.totalPages} ({meta.total} event)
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
    </div>
  );
}

export function AuditLogsPage() {
  return (
    <div>
      <PageHeader
        title="Log Audit & Keamanan"
        description="Riwayat tidak dapat diubah (append-only) untuk Mode Login Sebagai dan peristiwa keamanan akun. Khusus Super Admin."
      />

      <Tabs defaultValue="impersonation">
        <TabsList>
          <TabsTrigger value="impersonation">Log Login Sebagai</TabsTrigger>
          <TabsTrigger value="security">Log Keamanan</TabsTrigger>
        </TabsList>
        <TabsContent value="impersonation">
          <ImpersonationAuditTab />
        </TabsContent>
        <TabsContent value="security">
          <SecurityAuditTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
