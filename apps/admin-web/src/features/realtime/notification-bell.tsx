import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Bell, CheckCheck, MessageCircle, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import type { StaffNotificationDto } from '@sakura/shared';
import {
  Badge,
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  EmptyState,
  ErrorState,
  Skeleton,
  cn,
} from '@sakura/ui';
import { sakuraApi } from '../../lib/api';
import { queryKeys } from '../../lib/query-keys';
import { useAuth } from '../auth/auth-context';
import { extractErrorMessage } from '../organization/view-models';
import { formatWibDateTime } from '../whatsapp/view-models';

function getNotificationMeta(type: StaffNotificationDto['type']) {
  switch (type) {
    case 'WA_INBOUND_PARENT':
      return {
        label: 'Orang Tua Terdaftar',
        variant: 'success' as const,
        icon: UserCheck,
      };
    case 'WA_INBOUND_UNKNOWN':
      return {
        label: 'Belum Terdaftar',
        variant: 'warning' as const,
        icon: MessageCircle,
      };
    case 'WA_SESSION_DISCONNECTED':
      return {
        label: 'Sesi Terputus',
        variant: 'destructive' as const,
        icon: AlertTriangle,
      };
  }
}

export function NotificationBell() {
  const { effectiveUser } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const canView =
    Boolean(effectiveUser) && effectiveUser?.role !== 'PARENT';

  const unreadQuery = useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: async () => {
      try {
        return await sakuraApi.notifications.unreadCount();
      } catch {
        return { unreadCount: 0 };
      }
    },
    enabled: canView,
    retry: false,
    refetchInterval: 60_000,
  });

  const listQuery = useQuery({
    queryKey: queryKeys.notifications.list({ page: 1, pageSize: 25 }),
    queryFn: () => sakuraApi.notifications.list({ page: 1, pageSize: 25 }),
    enabled: canView && open,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => sakuraApi.notifications.markRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => sakuraApi.notifications.markAllRead(),
    onSuccess: () => {
      toast.success('Semua notifikasi ditandai sudah dibaca.');
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  if (!canView) return null;

  const unreadCount = unreadQuery.data?.unreadCount ?? 0;
  const items = listQuery.data?.data ?? [];

  const handleOpenItem = (notif: StaffNotificationDto) => {
    if (!notif.readAt) {
      markReadMutation.mutate(notif.id);
    }
    setOpen(false);
    if (notif.linkUrl) {
      navigate(notif.linkUrl);
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="relative min-h-[40px] min-w-[40px]"
        aria-label={
          unreadCount > 0 ? `Notifikasi (${unreadCount} belum dibaca)` : 'Notifikasi'
        }
        onClick={() => setOpen(true)}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span
            data-testid="notification-unread-badge"
            className="absolute right-1 top-1 flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--destructive)] px-1 text-[10px] font-bold text-white tabular-nums"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </Button>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent side="right" className="flex max-w-md flex-col p-0">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
            <div>
              <DrawerTitle className="text-base font-semibold">Notifikasi</DrawerTitle>
              <DrawerDescription className="text-xs text-[var(--muted-foreground)]">
                Pesan WhatsApp masuk &amp; status koneksi cabang
              </DrawerDescription>
            </div>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                disabled={markAllMutation.isPending}
                onClick={() => markAllMutation.mutate()}
              >
                <CheckCheck className="h-4 w-4" />
                Baca Semua
              </Button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {listQuery.isLoading ? (
              <div className="space-y-3" aria-label="Memuat notifikasi">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : listQuery.isError ? (
              <ErrorState
                message={extractErrorMessage(listQuery.error, 'Gagal memuat notifikasi.')}
                onRetry={() => void listQuery.refetch()}
              />
            ) : items.length === 0 ? (
              <EmptyState
                title="Belum ada notifikasi"
                description="Pesan WhatsApp masuk dari orang tua maupun nomor baru akan muncul di sini secara real-time."
              />
            ) : (
              <div className="space-y-2.5">
                {items.map((notif) => {
                  const meta = getNotificationMeta(notif.type);
                  const Icon = meta.icon;
                  const unread = !notif.readAt;
                  return (
                    <button
                      key={notif.id}
                      type="button"
                      onClick={() => handleOpenItem(notif)}
                      className={cn(
                        'w-full rounded-[var(--radius-sm)] border p-3.5 text-left transition-colors hover:bg-[var(--surface-muted)]/70',
                        unread
                          ? 'border-[var(--primary)]/40 bg-[var(--primary-soft)]/30'
                          : 'border-[var(--border)] bg-[var(--surface)]',
                      )}
                    >
                      <div className="flex items-start gap-2.5">
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant={meta.variant}>{meta.label}</Badge>
                            {notif.branchCode && (
                              <Badge variant="outline">{notif.branchCode}</Badge>
                            )}
                            {unread && (
                              <span
                                className="h-2 w-2 rounded-full bg-[var(--primary)]"
                                aria-label="Belum dibaca"
                              />
                            )}
                          </div>
                          <div className="mt-1.5 text-sm font-semibold text-[var(--foreground)]">
                            {notif.title}
                          </div>
                          <div className="mt-0.5 line-clamp-2 text-xs text-[var(--muted-foreground)]">
                            {notif.body}
                          </div>
                          <div className="mt-1.5 text-[11px] tabular-nums text-[var(--muted-foreground)]">
                            {formatWibDateTime(notif.createdAt)}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
