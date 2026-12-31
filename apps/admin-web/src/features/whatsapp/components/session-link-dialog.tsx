import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle2, Copy, KeyRound, QrCode, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import type { WhatsappSessionDto } from '@sakura/shared';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@sakura/ui';
import { sakuraApi } from '../../../lib/api';
import { extractErrorMessage } from '../../organization/view-models';
import { useRealtime } from '../../realtime/realtime-context';

export interface SessionLinkDialogProps {
  session: WhatsappSessionDto | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConnected?: () => void;
}

export function SessionLinkDialog({
  session,
  open,
  onOpenChange,
  onConnected,
}: SessionLinkDialogProps) {
  const { lastSessionEvent } = useRealtime();
  const [tab, setTab] = useState<'qr' | 'pairing'>('qr');
  const [pairingPhone, setPairingPhone] = useState('');
  const [pairingCode, setPairingCode] = useState<string | null>(null);

  useEffect(() => {
    if (open && session) {
      setPairingCode(null);
      setPairingPhone(session.connectedPhone ?? '');
    }
  }, [open, session]);

  const qrQuery = useQuery({
    queryKey: ['whatsapp', 'qr', session?.branchId ?? 'none'],
    queryFn: () => sakuraApi.whatsapp.sessions.getQr(session!.branchId),
    enabled: open && Boolean(session) && tab === 'qr',
    refetchInterval: open && tab === 'qr' ? 15_000 : false,
    retry: false,
  });

  // Auto-close with toast as soon as QR poll or Socket.IO event reports WORKING
  useEffect(() => {
    if (!open || !session) return;
    const isWorkingFromPoll = qrQuery.data?.status === 'WORKING';
    const isWorkingFromSocket =
      lastSessionEvent?.branchId === session.branchId && lastSessionEvent.status === 'WORKING';

    if (isWorkingFromPoll || isWorkingFromSocket) {
      toast.success(`WhatsApp cabang ${session.branchCode} berhasil terhubung!`);
      onConnected?.();
      onOpenChange(false);
    }
  }, [open, session, qrQuery.data?.status, lastSessionEvent, onConnected, onOpenChange]);

  const pairingMutation = useMutation({
    mutationFn: () =>
      sakuraApi.whatsapp.sessions.requestPairingCode(session!.branchId, {
        phoneWhatsapp: pairingPhone,
      }),
    onSuccess: (res) => {
      setPairingCode(res.code);
      toast.success('Pairing code berhasil dibuat. Masukkan di HP WhatsApp Admin cabang.');
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const handleCopyCode = async () => {
    if (!pairingCode) return;
    try {
      await navigator.clipboard.writeText(pairingCode);
      toast.success('Pairing code disalin.');
    } catch {
      toast.error('Tidak dapat menyalin kode secara otomatis.');
    }
  };

  if (!session) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Tautkan WhatsApp — {session.branchCode}</DialogTitle>
          <DialogDescription>
            Sesi <span className="font-mono font-medium">{session.sessionName}</span> ({session.branchName})
          </DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={(v) => setTab(v as 'qr' | 'pairing')} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="qr" className="gap-1.5">
              <QrCode className="h-4 w-4" />
              Scan QR Code
            </TabsTrigger>
            <TabsTrigger value="pairing" className="gap-1.5">
              <KeyRound className="h-4 w-4" />
              Pairing Code
            </TabsTrigger>
          </TabsList>

          <TabsContent value="qr" className="mt-4 space-y-4">
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[var(--radius-md)] border border-[var(--border)] bg-white p-4">
              {qrQuery.isLoading ? (
                <div className="flex flex-col items-center gap-3">
                  <Skeleton className="h-48 w-48" />
                  <span className="text-xs text-[var(--muted-foreground)]">
                    Memuat QR code dari WAHA Core...
                  </span>
                </div>
              ) : qrQuery.isError ? (
                <div className="space-y-2 text-center">
                  <p className="text-sm font-medium text-[var(--destructive)]">
                    {extractErrorMessage(qrQuery.error, 'Gagal mengambil QR code.')}
                  </p>
                  <Button size="sm" variant="secondary" onClick={() => void qrQuery.refetch()}>
                    <RefreshCw className="h-4 w-4" />
                    Coba Lagi
                  </Button>
                </div>
              ) : qrQuery.data?.status === 'WORKING' ? (
                <div className="flex flex-col items-center gap-2 text-center text-[var(--success)]">
                  <CheckCircle2 className="h-12 w-12" />
                  <p className="text-sm font-semibold">Perangkat sudah terhubung!</p>
                </div>
              ) : qrQuery.data?.qrDataUrl ? (
                <img
                  src={qrQuery.data.qrDataUrl}
                  alt={`QR code WhatsApp cabang ${session.branchCode}`}
                  className="h-56 w-56 object-contain"
                />
              ) : (
                <div className="space-y-2 text-center text-sm text-[var(--muted-foreground)]">
                  <p>QR code belum siap (status: {qrQuery.data?.status ?? session.status}).</p>
                  <Button size="sm" variant="secondary" onClick={() => void qrQuery.refetch()}>
                    <RefreshCw className="h-4 w-4" />
                    Muat Ulang QR
                  </Button>
                </div>
              )}
            </div>

            <ol className="list-decimal space-y-1 pl-5 text-xs leading-relaxed text-[var(--muted-foreground)]">
              <li>Buka WhatsApp di HP Admin cabang {session.branchCode}.</li>
              <li>Pilih <strong>Menu / Pengaturan → Perangkat Tertaut → Tautkan Perangkat</strong>.</li>
              <li>Arahkan kamera ke QR code di atas. QR diperbarui otomatis tiap 15 detik.</li>
            </ol>

            <div className="flex justify-end">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void qrQuery.refetch()}
                disabled={qrQuery.isFetching}
              >
                <RefreshCw className={`h-4 w-4 ${qrQuery.isFetching ? 'animate-spin' : ''}`} />
                Perbarui QR
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="pairing" className="mt-4 space-y-4">
            <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
              Cocok untuk penautan jarak jauh: Owner/Super Admin cukup meminta kode 8-digit, lalu
              Admin cabang memasukkannya di menu <em>Tautkan dengan nomor telepon saja</em>.
            </p>

            <div className="space-y-1.5">
              <Label htmlFor="pairing-phone">Nomor WhatsApp Admin Cabang</Label>
              <Input
                id="pairing-phone"
                className="tabular-nums"
                placeholder="081234567890 atau +6281234567890"
                value={pairingPhone}
                onChange={(e) => setPairingPhone(e.target.value)}
              />
            </div>

            <Button
              className="w-full"
              disabled={!pairingPhone.trim() || pairingMutation.isPending}
              onClick={() => pairingMutation.mutate()}
            >
              {pairingMutation.isPending ? 'Meminta Kode...' : 'Minta Pairing Code'}
            </Button>

            {pairingCode && (
              <div className="rounded-[var(--radius-md)] border border-[var(--primary)]/30 bg-[var(--primary-soft)]/40 p-4 text-center">
                <div className="text-xs font-medium text-[var(--muted-foreground)]">
                  Pairing Code Anda
                </div>
                <div className="mt-1 font-mono text-3xl font-bold tracking-widest text-[var(--foreground)] tabular-nums">
                  {pairingCode}
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  className="mt-3"
                  onClick={() => void handleCopyCode()}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Salin Kode
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
