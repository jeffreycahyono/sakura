import {
  ConflictDomainError,
  DomainError,
  NotFoundDomainError,
  ValidationDomainError,
} from '../../../common/errors/domain.error';

export class WahaNotConfiguredError extends DomainError {
  constructor(
    message = 'WAHA belum dikonfigurasi. Lengkapi WAHA_BASE_URL dan WAHA_API_KEY di environment.',
  ) {
    super(503, 'WAHA_NOT_CONFIGURED', message);
  }
}

export class WahaUpstreamError extends DomainError {
  constructor(message: string, details?: unknown) {
    super(502, 'WAHA_UPSTREAM_ERROR', message, details);
  }
}

export class WhatsappSessionNotFoundError extends NotFoundDomainError {
  constructor(identifier?: string) {
    super(
      'WA_SESSION_NOT_FOUND',
      identifier
        ? `Sesi WhatsApp untuk cabang "${identifier}" belum dibuat.`
        : 'Sesi WhatsApp belum dibuat.',
    );
  }
}

export class WhatsappSessionNotReadyError extends ConflictDomainError {
  constructor(sessionName: string, status: string) {
    super(
      'WA_SESSION_NOT_READY',
      `Sesi WhatsApp "${sessionName}" belum siap (status: ${status}). Silakan tautkan perangkat terlebih dahulu.`,
      { sessionName, status },
    );
  }
}

export class WhatsappTemplateNotFoundError extends NotFoundDomainError {
  constructor(id?: string) {
    super(
      'WA_TEMPLATE_NOT_FOUND',
      id ? `Template WhatsApp "${id}" tidak ditemukan.` : 'Template WhatsApp tidak ditemukan.',
    );
  }
}

export class WhatsappTemplateSystemLockedError extends ConflictDomainError {
  constructor() {
    super(
      'WA_TEMPLATE_SYSTEM_LOCKED',
      'Template sistem tidak dapat dihapus agar alur autentikasi dan undangan tetap berjalan.',
    );
  }
}

export class WhatsappTemplateCodeExistsError extends ConflictDomainError {
  constructor(code: string) {
    super('WA_TEMPLATE_CODE_EXISTS', `Kode template "${code}" sudah digunakan.`);
  }
}

export class WhatsappConversationNotFoundError extends NotFoundDomainError {
  constructor(id?: string) {
    super(
      'WA_CONVERSATION_NOT_FOUND',
      id ? `Percakapan WhatsApp "${id}" tidak ditemukan.` : 'Percakapan WhatsApp tidak ditemukan.',
    );
  }
}

export class WhatsappNotificationOptOutError extends ValidationDomainError {
  constructor(fullName: string) {
    super(
      'WA_RECIPIENT_OPTED_OUT',
      `${fullName} menonaktifkan notifikasi WhatsApp. Aktifkan opsi kirim paksa jika pesan ini bersifat darurat.`,
    );
  }
}

export class InvalidWebhookSignatureError extends DomainError {
  constructor(message = 'Tanda tangan webhook WAHA (X-Webhook-Hmac) tidak valid.') {
    super(401, 'INVALID_WEBHOOK_SIGNATURE', message);
  }
}

export class WhatsappRateLimitedError extends DomainError {
  constructor(message = 'Batas pengiriman pesan WhatsApp tercapai. Tunggu sebentar untuk menjaga keamanan nomor.') {
    super(429, 'WA_RATE_LIMITED', message);
  }
}
