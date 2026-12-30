import {
  DomainError,
  ForbiddenDomainError,
  NotFoundDomainError,
  ValidationDomainError,
} from '../../../common/errors/domain.error';

export class InvalidStorageFileError extends ValidationDomainError {
  constructor(message: string, code = 'INVALID_STORAGE_FILE') {
    super(code, message);
  }
}

export class StorageFileTooLargeError extends DomainError {
  constructor(message: string) {
    super(413, 'STORAGE_FILE_TOO_LARGE', message);
  }
}

export class StorageCategoryForbiddenError extends ForbiddenDomainError {
  constructor(category: string, role: string) {
    super(
      'STORAGE_CATEGORY_FORBIDDEN',
      `Peran ${role} tidak memiliki izin mengunggah berkas kategori ${category}.`,
    );
  }
}

export class StorageBranchForbiddenError extends ForbiddenDomainError {
  constructor() {
    super(
      'STORAGE_BRANCH_FORBIDDEN',
      'Anda hanya dapat mengelola berkas pada cabang Anda sendiri.',
    );
  }
}

export class StorageObjectNotFoundError extends NotFoundDomainError {
  constructor() {
    super('STORAGE_OBJECT_NOT_FOUND', 'Berkas tidak ditemukan atau tidak dapat diakses.');
  }
}

export class StorageReferenceInvalidError extends ValidationDomainError {
  constructor(message = 'Referensi berkas penyimpanan tidak valid.') {
    super('STORAGE_REFERENCE_INVALID', message);
  }
}

export class StorageServiceUnavailableError extends DomainError {
  constructor(message = 'Layanan penyimpanan objek S3 tidak dapat dijangkau.') {
    super(503, 'STORAGE_UNAVAILABLE', message);
  }
}
