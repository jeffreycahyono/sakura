import {
  DomainError,
  ForbiddenDomainError,
  NotFoundDomainError,
  ValidationDomainError,
} from '../../../common/errors/domain.error';

export class InvalidCredentialsError extends DomainError {
  constructor() {
    super(401, 'INVALID_CREDENTIALS', 'Email atau kata sandi salah.');
  }
}

export class AccountInactiveError extends ForbiddenDomainError {
  constructor() {
    super('ACCOUNT_INACTIVE', 'Akun Anda sedang dinonaktifkan. Hubungi Admin atau Owner.');
  }
}

export class AccountNotProvisionedError extends ForbiddenDomainError {
  constructor() {
    super(
      'ACCOUNT_NOT_PROVISIONED',
      'Akun Anda belum terdaftar di SAKURA. Hubungi Admin atau Owner untuk aktivasi.',
    );
  }
}

export class ImpersonationNotAllowedError extends ForbiddenDomainError {
  constructor(code: string, message: string) {
    super(code, message);
  }
}

export class ImpersonationActionForbiddenError extends ForbiddenDomainError {
  constructor(message = 'Aksi ini tidak diperbolehkan saat sedang dalam Mode Login Sebagai.') {
    super('IMPERSONATION_ACTION_FORBIDDEN', message);
  }
}

export class TargetUserNotFoundError extends NotFoundDomainError {
  constructor(userId: string) {
    super('USER_NOT_FOUND', `Pengguna dengan ID '${userId}' tidak ditemukan.`);
  }
}

export class OtpInvalidOrExpiredError extends ValidationDomainError {
  constructor() {
    super('OTP_INVALID_OR_EXPIRED', 'Kode OTP tidak valid atau sudah kedaluwarsa.');
  }
}

export class OtpRateLimitedError extends DomainError {
  constructor(message = 'Terlalu banyak permintaan. Silakan coba lagi beberapa saat lagi.') {
    super(429, 'RATE_LIMITED', message);
  }
}

export class CurrentPasswordInvalidError extends ValidationDomainError {
  constructor() {
    super('CURRENT_PASSWORD_INVALID', 'Kata sandi saat ini tidak sesuai.');
  }
}

export class PasswordLoginDisabledError extends ForbiddenDomainError {
  constructor() {
    super(
      'PASSWORD_LOGIN_DISABLED',
      'Login dengan kata sandi dinonaktifkan. Gunakan Masuk dengan Google (Gmail terdaftar).',
    );
  }
}

export class MagicLinkInvalidOrExpiredError extends ValidationDomainError {
  constructor() {
    super(
      'MAGIC_LINK_INVALID_OR_EXPIRED',
      'Tautan masuk sudah kedaluwarsa atau pernah digunakan. Silakan kirim pesan LOGIN ke WhatsApp Admin cabang untuk tautan baru.',
    );
  }
}

export class GoogleTokenInvalidError extends ValidationDomainError {
  constructor(message = 'Token Google tidak valid atau email belum terverifikasi.') {
    super('GOOGLE_TOKEN_INVALID', message);
  }
}

export class GoogleAccountAlreadyLinkedError extends DomainError {
  constructor(
    message = 'Akun Google atau alamat Gmail ini sudah terhubung ke akun SAKURA lain.',
  ) {
    super(409, 'GOOGLE_ACCOUNT_ALREADY_LINKED', message);
  }
}
