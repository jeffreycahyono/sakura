import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Download,
  LogOut,
  Play,
  QrCode,
  RefreshCw,
  Send,
  ShieldCheck,
  Smartphone,
  Webhook,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import type { WhatsappSessionDto } from '@sakura/shared';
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
  Input,
  Label,
  Skeleton,
} from '@sakura/ui';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { extractErrorMessage, formatWhatsappDisplay } from '../../organization/view-models';
import { formatWibDateTime, getSessionStatusMeta } from '../view-models';
import { SessionLinkDialog } from './session-link-dialog';

export function SessionsTab() {
  const queryClient = useQueryClient();
  const [linkSession, setLinkSession] = useState<WhatsappSessionDto | null>(null);
  const [testOtpSession, setTestOtpSession] = useState<WhatsappSessionDto | null>(null);
  const [testPhone, setTestPhone] = useState('');

  const sessionsQuery = useQuery({
    queryKey: queryKeys.whatsapp.sessions,
    queryFn: () => sakuraApi.whatsapp.sessions.list(),
  });

  const readinessQuery = useQuery({
    queryKey: queryKeys.whatsapp.readiness,
    queryFn: () => sakuraApi.whatsapp.readiness(),
  });

  const refreshAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.whatsapp.sessions }),
      queryClient.invalidateQueries({ queryKey: queryKeys.whatsapp.readiness }),
    ]);
  };

  const initMutation = useMutation({
    mutationFn: (branchId: string) => sakuraApi.whatsapp.sessions.init(branchId, {}),
    onSuccess: async (session) => {
      toast.success(`Sesi "${session.sessionName}" siap. Silakan tautkan perangkat WhatsApp.`);
      await refreshAll();
      if (session.status !== 'WORKING') {
        setLinkSession(session);
      }
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      branchId,
      action,
    }: {
      branchId: string;
      action: 'restart' | 'stop' | 'logout' | 'sync-webhook';
    }) => {
      if (action === 'restart') return sakuraApi.whatsapp.sessions.restart(branchId);
      if (action === 'stop') return sakuraApi.whatsapp.sessions.stop(branchId);
      if (action === 'logout') return sakuraApi.whatsapp.sessions.logout(branchId);
      return sakuraApi.whatsapp.sessions.syncWebhook(branchId);
    },
    onSuccess: async (_data, vars) => {
      toast.success(`Aksi "${vars.action}" berhasil dijalankan.`);
      await refreshAll();
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const syncMessagesMutation = useMutation({
    mutationFn: (branchId: string) => sakuraApi.whatsapp.sessions.syncMessages(branchId),
    onSuccess: async (res) => {
      toast.success(
        `Sinkronisasi selesai (${res.chatsScanned} chat diperiksa, ${res.messagesImported} pesan baru).`,
      );
      await Promise.all([
        refreshAll(),
        queryClient.invalidateQueries({ queryKey: ['whatsapp', 'conversations'] }),
      ]);
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const testOtpMutation = useMutation({
    mutationFn: () =>
      sakuraApi.whatsapp.sessions.sendTestOtp(testOtpSession!.branchId, {
        phoneWhatsapp: testPhone,
      }),
    onSuccess: () => {
      toast.success('Pesan uji koneksi berhasil dikirim!');
      setTestOtpSession(null);
      setTestPhone('');
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  if (sessionsQuery.isLoading) {
    return (
      <div className="space-y-4" aria-label="Memuat sesi WhatsApp">
        <Skeleton className="h-28 w-full" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      </div>
    );
  }

  if (sessionsQuery.isError || !sessionsQuery.data) {
    return (
      <ErrorState
        message={extractErrorMessage(sessionsQuery.error, 'Gagal memuat sesi WhatsApp.')}
        onRetry={() => void sessionsQuery.refetch()}
      />
    );
  }

  const data = sessionsQuery.data;
  const readiness = readinessQuery.data;

  return (
    <div className="space-y-6">
      {/* WAHA Worker Overview */}
      <Card>
        <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold">WAHA Core Worker</span>
              <Badge variant={data.wahaReachable ? 'success' : 'destructive'}>
                {data.wahaReachable ? 'Terhubung' : 'Tidak Terjangkau'}
              </Badge>
              {data.webhookPublicUrlConfigured ? (
                <Badge variant="primary" className="gap-1">
                  <Webhook className="h-3 w-3" />
                  Webhook Aktif
                </Badge>
              ) : (
                <Badge variant="warning">Mode Dev (Pull Sync)</Badge>
              )}
            </div>
            <p className="text-xs text-[var(--muted-foreground)]">
              Endpoint: <span className="font-mono">{data.wahaBaseUrl ?? 'Belum dikonfigurasi'}</span>
              {!data.webhookPublicUrlConfigured &&
                ' · Webhook publik belum diset — gunakan tombol "Sinkronkan Pesan" untuk menarik chat terbaru dari remote Docker WAHA.'}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void refreshAll()}
            disabled={sessionsQuery.isFetching}
          >
            <RefreshCw className={`h-4 w-4 ${sessionsQuery.isFetching ? 'animate-spin' : ''}`} />
            Segarkan Status
          </Button>
        </CardContent>
      </Card>

      {/* Branch Session Cards */}
      {data.sessions.length === 0 ? (
        <EmptyState
          title="Belum ada cabang aktif"
          description="Tambahkan cabang terlebih dahulu di menu Cabang sebelum membuat sesi WhatsApp."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {data.sessions.map((session) => {
            const meta = getSessionStatusMeta(session.status);
            const busy =
              initMutation.isPending ||
              actionMutation.isPending ||
              syncMessagesMutation.isPending;

            return (
              <Card key={session.branchId} className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Smartphone className="h-4 w-4 text-[var(--primary)]" />
                        <span>{session.branchName}</span>
                        <Badge variant="outline">{session.branchCode}</Badge>
                      </CardTitle>
                      <CardDescription className="mt-1 font-mono text-xs">
                        {session.sessionName} · {session.engine}
                      </CardDescription>
                    </div>
                    <Badge variant={meta.variant}>{meta.label}</Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {meta.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/40 p-3 text-xs">
                    <div>
                      <div className="text-[var(--muted-foreground)]">Nomor Tertaut</div>
                      <div className="mt-0.5 font-medium tabular-nums">
                        {session.connectedPhone
                          ? formatWhatsappDisplay(session.connectedPhone)
                          : '—'}
                      </div>
                      {session.connectedPushName && (
                        <div className="truncate text-[11px] text-[var(--muted-foreground)]">
                          {session.connectedPushName}
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="text-[var(--muted-foreground)]">Terakhir Terhubung</div>
                      <div className="mt-0.5 font-medium tabular-nums">
                        {formatWibDateTime(session.lastConnectedAt)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {session.status === 'NOT_CREATED' ? (
                      <Button
                        size="sm"
                        disabled={busy || !data.wahaConfigured}
                        onClick={() => initMutation.mutate(session.branchId)}
                      >
                        <Play className="h-4 w-4" />
                        Buat &amp; Mulai Sesi
                      </Button>
                    ) : (
                      <>
                        {session.status !== 'WORKING' && (
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() => setLinkSession(session)}
                          >
                            <QrCode className="h-4 w-4" />
                            Tautkan Perangkat
                          </Button>
                        )}
                        {session.status === 'WORKING' && (
                          <>
                            <Button
                              size="sm"
                              disabled={busy}
                              onClick={() => {
                                setTestOtpSession(session);
                                setTestPhone(session.connectedPhone ?? '');
                              }}
                            >
                              <Send className="h-4 w-4" />
                              Uji Kirim Pesan
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={busy}
                              onClick={() => syncMessagesMutation.mutate(session.branchId)}
                            >
                              <Download className="h-4 w-4" />
                              Sinkronkan Pesan
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={busy}
                          onClick={() =>
                            actionMutation.mutate({ branchId: session.branchId, action: 'restart' })
                          }
                        >
                          <RefreshCw className="h-4 w-4" />
                          Restart
                        </Button>
                        {data.webhookPublicUrlConfigured && (
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={busy}
                            onClick={() =>
                              actionMutation.mutate({
                                branchId: session.branchId,
                                action: 'sync-webhook',
                              })
                            }
                          >
                            <Webhook className="h-4 w-4" />
                            Sync Webhook
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-[var(--destructive)] hover:text-[var(--destructive)]"
                          disabled={busy}
                          onClick={() =>
                            actionMutation.mutate({ branchId: session.branchId, action: 'logout' })
                          }
                        >
                          <LogOut className="h-4 w-4" />
                          Putuskan
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Parents PWA OTP Readiness Checklist */}
      {readiness && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
                  Checklist Kesiapan Scaffold &amp; OTP parents-pwa
                </CardTitle>
                <CardDescription>
                  Memastikan login WhatsApp OTP &amp; undangan portal orang tua siap sebelum tahap
                  berikutnya.
                </CardDescription>
              </div>
              <Badge variant={readiness.readyForParentsPwaOtp ? 'success' : 'warning'}>
                {readiness.readyForParentsPwaOtp ? 'Siap OTP' : 'Perlu Konfigurasi'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {readiness.checks.map((check) => (
              <div
                key={check.key}
                className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] p-3 text-sm"
              >
                {check.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" />
                ) : (
                  <XCircle
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      check.severity === 'REQUIRED'
                        ? 'text-[var(--destructive)]'
                        : 'text-[var(--warning)]'
                    }`}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-medium">
                    <span>{check.label}</span>
                    {!check.ok && (
                      <Badge variant={check.severity === 'REQUIRED' ? 'destructive' : 'warning'}>
                        {check.severity === 'REQUIRED' ? 'Wajib' : 'Disarankan'}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{check.detail}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <SessionLinkDialog
        session={linkSession}
        open={Boolean(linkSession)}
        onOpenChange={(next) => {
          if (!next) setLinkSession(null);
        }}
        onConnected={() => void refreshAll()}
      />

      <Dialog
        open={Boolean(testOtpSession)}
        onOpenChange={(next) => {
          if (!next) setTestOtpSession(null);
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Uji Kirim Pesan — {testOtpSession?.branchCode}</DialogTitle>
            <DialogDescription>
              Kirim pesan uji koneksi melalui sesi{' '}
              <span className="font-mono">{testOtpSession?.sessionName}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="test-otp-phone">Nomor WhatsApp Tujuan</Label>
            <Input
              id="test-otp-phone"
              className="tabular-nums"
              placeholder="081234567890"
              value={testPhone}
              onChange={(e) => setTestPhone(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setTestOtpSession(null)}>
              Batal
            </Button>
            <Button
              disabled={!testPhone.trim() || testOtpMutation.isPending}
              onClick={() => testOtpMutation.mutate()}
            >
              <Send className="h-4 w-4" />
              {testOtpMutation.isPending ? 'Mengirim...' : 'Kirim Tes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
