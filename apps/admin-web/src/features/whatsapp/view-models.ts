import {
  SAKURA_DEFAULT_TIMEZONE,
  SAKURA_DEFAULT_TZ_LABEL,
  type WaDeliveryStatus,
  type WaSessionStatus,
  type WaTemplateCategory,
  type WhatsappConversationDto,
} from '@sakura/shared';

export function formatWibDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const formatted = new Intl.DateTimeFormat('id-ID', {
    timeZone: SAKURA_DEFAULT_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return `${formatted.replace('.', ':')} ${SAKURA_DEFAULT_TZ_LABEL}`;
}

export function formatWibTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const formatted = new Intl.DateTimeFormat('id-ID', {
    timeZone: SAKURA_DEFAULT_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return `${formatted.replace('.', ':')} ${SAKURA_DEFAULT_TZ_LABEL}`;
}

export function getSessionStatusMeta(status: WaSessionStatus): {
  label: string;
  variant: 'success' | 'warning' | 'destructive' | 'neutral' | 'primary';
  description: string;
} {
  switch (status) {
    case 'WORKING':
      return {
        label: 'Terhubung',
        variant: 'success',
        description: 'Siap mengirim OTP, pesan tertemplat, dan menerima balasan.',
      };
    case 'SCAN_QR_CODE':
      return {
        label: 'Perlu Scan QR',
        variant: 'warning',
        description: 'Pindai QR code atau masukkan pairing code untuk menautkan perangkat.',
      };
    case 'STARTING':
      return {
        label: 'Memulai...',
        variant: 'primary',
        description: 'Worker WAHA sedang menginisialisasi sesi cabang.',
      };
    case 'STOPPED':
      return {
        label: 'Berhenti',
        variant: 'neutral',
        description: 'Sesi dihentikan. Mulai kembali untuk menghubungkan perangkat.',
      };
    case 'FAILED':
      return {
        label: 'Terputus / Gagal',
        variant: 'destructive',
        description: 'Sesi kehilangan autentikasi atau gagal dimulai. Restart atau tautkan ulang.',
      };
    case 'NOT_CREATED':
      return {
        label: 'Belum Dibuat',
        variant: 'neutral',
        description: 'Klik "Buat & Mulai Sesi" untuk membuat sesi cabang di WAHA Core.',
      };
  }
}

export function getDeliveryStatusMeta(status: WaDeliveryStatus): {
  label: string;
  tick: string;
  isError: boolean;
  isRead: boolean;
} {
  switch (status) {
    case 'QUEUED':
      return { label: 'Antre', tick: '◷', isError: false, isRead: false };
    case 'SENT':
      return { label: 'Terkirim', tick: '✓', isError: false, isRead: false };
    case 'DELIVERED':
      return { label: 'Diterima', tick: '✓✓', isError: false, isRead: false };
    case 'READ':
      return { label: 'Dibaca', tick: '✓✓', isError: false, isRead: true };
    case 'FAILED':
      return { label: 'Gagal', tick: '!', isError: true, isRead: false };
    case 'RECEIVED':
      return { label: 'Diterima', tick: '', isError: false, isRead: false };
  }
}

export function getTemplateCategoryLabel(category: WaTemplateCategory): string {
  switch (category) {
    case 'ONBOARDING':
      return 'Undangan / Login';
    case 'AUTH_OTP':
      return 'OTP Keamanan';
    case 'ACADEMIC':
      return 'Akademik & Rapor';
    case 'BILLING':
      return 'Tagihan';
    case 'CUSTOM':
      return 'Umum / Kustom';
  }
}

export function getConversationDisplayName(conv: WhatsappConversationDto): string {
  return (
    conv.matchedUserName ||
    conv.matchedParentDisplayName ||
    conv.contactPushName ||
    conv.contactPhone ||
    conv.remoteJid
  );
}

export const RECOMMENDED_TEMPLATE_VARIABLES = [
  { key: 'parent_name', label: 'Nama Orang Tua' },
  { key: 'student_names', label: 'Nama Anak' },
  { key: 'branch_name', label: 'Nama Cabang' },
  { key: 'branch_code', label: 'Kode Cabang' },
  { key: 'portal_url', label: 'URL Portal Orang Tua' },
  { key: 'phone_whatsapp', label: 'Nomor WA Tujuan' },
  { key: 'admin_phone', label: 'Nomor WA Admin' },
  { key: 'custom_note', label: 'Catatan Kustom' },
] as const;
