import type { SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';

export const SAMPLE_IDS = {
  branchTki: '11111111-1111-4111-8111-111111111101',
  branchKbp: '11111111-1111-4111-8111-111111111102',
  room: '22222222-2222-4222-8222-222222222201',
  superAdmin: '33333333-3333-4333-8333-333333333301',
  owner: '33333333-3333-4333-8333-333333333302',
  teacher: '33333333-3333-4333-8333-333333333303',
  parentUser: '33333333-3333-4333-8333-333333333304',
  parent: '44444444-4444-4444-8444-444444444401',
  parentMember: '44444444-4444-4444-8444-444444444402',
  student: '55555555-5555-4555-8555-555555555501',
  grade: '66666666-6666-4666-8666-666666666603',
  book: '77777777-7777-4777-8777-777777777701',
  topic: '77777777-7777-4777-8777-777777777711',
  storageObject: '88888888-8888-4888-8888-888888888801',
  waSession: '99999999-9999-4999-8999-999999999901',
  waTemplate: '99999999-9999-4999-8999-999999999902',
  waConversation: '99999999-9999-4999-8999-999999999903',
  waMessage: '99999999-9999-4999-8999-999999999904',
  notification: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
  auditLog: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
  syncProfile: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
  syncRun: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2',
} as const;

export const SAMPLE_TIMESTAMPS = {
  createdAt: '2026-11-15T03:00:00.000Z',
  updatedAt: '2026-12-01T07:30:00.000Z',
  expiresAt: '2026-12-01T08:30:00.000Z',
  lastLoginAt: '2026-12-01T06:45:00.000Z',
  joinedDate: '2026-07-14',
  birthDate: '2018-04-21',
  uptTestedAt: '2026-07-10',
} as const;

const EXACT_FIELD_EXAMPLES: Record<string, unknown> = {
  // Common identifiers
  id: SAMPLE_IDS.branchTki,
  branchId: SAMPLE_IDS.branchTki,
  parentId: SAMPLE_IDS.parent,
  memberId: SAMPLE_IDS.parentMember,
  parentMemberId: SAMPLE_IDS.parentMember,
  matchedParentId: SAMPLE_IDS.parent,
  matchedStudentId: SAMPLE_IDS.student,
  matchedUserId: SAMPLE_IDS.parentUser,
  existingParentId: SAMPLE_IDS.parent,
  userId: SAMPLE_IDS.parentUser,
  targetUserId: SAMPLE_IDS.teacher,
  realUserId: SAMPLE_IDS.superAdmin,
  effectiveUserId: SAMPLE_IDS.teacher,
  impersonatorUserId: SAMPLE_IDS.superAdmin,
  executedByUserId: SAMPLE_IDS.owner,
  uploadedByUserId: SAMPLE_IDS.owner,
  recipientUserId: SAMPLE_IDS.teacher,
  sentByUserId: SAMPLE_IDS.owner,
  primaryTeacherId: SAMPLE_IDS.teacher,
  curriculumGradeId: SAMPLE_IDS.grade,
  activeSakamotoGradeId: SAMPLE_IDS.grade,
  bookId: SAMPLE_IDS.book,
  startingBookId: SAMPLE_IDS.book,
  topicId: SAMPLE_IDS.topic,
  objectId: SAMPLE_IDS.storageObject,
  sessionId: SAMPLE_IDS.waSession,
  templateId: SAMPLE_IDS.waTemplate,
  conversationId: SAMPLE_IDS.waConversation,
  messageId: SAMPLE_IDS.waMessage,
  auditLogId: SAMPLE_IDS.auditLog,
  impersonationAuditLogId: SAMPLE_IDS.auditLog,
  profileId: SAMPLE_IDS.syncProfile,
  runId: SAMPLE_IDS.syncRun,
  studentId: SAMPLE_IDS.student,
  ids: [SAMPLE_IDS.book],
  deletedIds: [SAMPLE_IDS.book],
  notFoundIds: [],
  requestId: 'req_01JFK7Z8Q2X9V4M3N5P6R7S8T9',
  idempotencyKey: 'wa-msg-tki-20261201-0001',

  // Auth & security
  email: 'rina.wijaya@sakamoto.id',
  parentEmail: 'dewi.lestari@gmail.com',
  phoneWhatsapp: '+6281234567890',
  whatsappPhone: '+6281223344556',
  phoneSecondary: '022-5412345',
  contactPhone: '+6281234567890',
  connectedPhone: '+6281223344556',
  parentPhoneWhatsapp: '+6281234567890',
  password: 'SakuraPassword#2026',
  currentPassword: 'OldPassword#2025',
  newPassword: 'NewSakuraPassword#2026',
  code: '482910',
  token: 'mlk_9a8f7e6d5c4b3a210fedcba987654321',
  idToken: 'eyJhbGciOiJSUzI1NiIsImtpZCI6Imdvb2dsZS1rZXkifQ.eyJzdWIiOiIxMDM0NTYifQ.sig',
  googleEnabled: true,
  googleClientId: '123456789012-sakura.apps.googleusercontent.com',
  publicKey: 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U',
  endpoint: 'https://fcm.googleapis.com/fcm/send/eX4mPl3-SuBsCrIpTiOn-EnDpOiNt',
  p256dh: 'BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM',
  auth: 'tBHItJI5svbpez7KI4CCXg',
  deviceLabel: 'Chrome Android — HP Ibu Dewi',
  expiresInSeconds: 300,
  sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  ipAddress: '114.122.45.18',
  userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0',

  // Organization
  branchCode: 'TKI',
  branchName: 'Sakamoto Center — JMC Kopo TKI',
  impersonatorBranchCode: 'TKI',
  targetBranchCode: 'KBP',
  legalEntityName: 'Yayasan Pendidikan Sakamoto JMC Bandung',
  bankName: 'BCA',
  bankAccountNumber: '1390456789',
  bankAccountHolder: 'Yayasan Pendidikan Sakamoto JMC',
  address: 'Komplek Taman Kopo Indah II Blok A1 No. 12, Bandung',
  directorName: 'Dr. Budi Santoso',
  defaultMaxSlotCapacity: 5,
  capacity: 5,
  showEhbNumericScore: true,
  restrictTop3Predicates: false,
  activeStaffCount: 8,
  activeRoomsCount: 4,
  dedicatedLevel: 'SD',
  teacherSpecialization: 'SD & Olimpiade Sakamoto',

  // People & Students
  fullName: 'Bima Pratama',
  nickname: 'Bima',
  displayName: 'Keluarga Dewi Lestari',
  familyLabel: 'Keluarga Pratama',
  parentName: 'Dewi Lestari',
  matchedParentDisplayName: 'Keluarga Dewi Lestari',
  matchedUserName: 'Dewi Lestari',
  primaryTeacherName: 'Bu Rina Wijaya',
  primaryTeacherNickname: 'Bu Rina',
  primaryTeacherLabel: 'Bu Rina Wijaya',
  impersonatorName: 'Admin Utama SAKURA',
  targetName: 'Bu Rina Wijaya',
  realUserName: 'Admin Utama SAKURA',
  effectiveUserName: 'Bu Rina Wijaya',
  executedByName: 'Dr. Budi Santoso',
  sentByUserName: 'Admin TKI',
  connectedPushName: 'Admin Sakamoto TKI',
  contactPushName: 'Dewi L.',
  nis: 'TKI-2026-0042',
  formalSchoolName: 'SD Kristen BPK Penabur Kopo',
  formalSchoolGrade: 'Grade 3',
  schoolLevel: 'SD',
  gender: 'L',
  relationship: 'MOTHER',
  isPrimaryContact: true,
  receiveWaNotifications: true,
  hasGoogleLinked: true,
  emailVerified: true,
  isActive: true,
  isUptExempt: false,
  uptNotes: 'Mampu membaca soal cerita penjumlahan 3 digit dengan baik.',
  bookLanguage: 'ID',
  classType: 'REGULAR',
  status: 'ACTIVE',
  sessionCreditBalance: 8,
  rewardPointBalance: 120,
  childrenCount: 2,
  membersCount: 2,

  // Curriculum
  curriculumGradeCode: 'G3',
  curriculumGradeName: 'Grade 3 (Kelas 3 SD)',
  curriculumGradeOrder: 3,
  curriculumGradeColorHex: '#22C55E',
  activeSakamotoGradeCode: 'G3',
  activeSakamotoGradeName: 'Grade 3 (Kelas 3 SD)',
  activeSakamotoGradeOrder: 3,
  activeSakamotoGradeColorHex: '#22C55E',
  gradeOrder: 3,
  coverColorName: 'Hijau Daun',
  coverColorHex: '#22C55E',
  targetBooksPerYear: 12,
  hasOfficialCertificate: true,
  minCouponsForCert: 8,
  minRegularBooksForCert: 10,
  minStarBooksForCert: 1,
  booksCount: 15,
  activeBooksCount: 14,
  starBooksCount: 2,
  bookCode: 'S3-01',
  startingBookCode: 'S3-01',
  subjectPrefix: 'S3',
  serialNumber: 1,
  title: 'Perkalian & Soal Cerita Dasar',
  startingBookTitle: 'Perkalian & Soal Cerita Dasar',
  bookTitle: 'Perkalian & Soal Cerita Dasar',
  category: 'REGULAR',
  isStarBook: false,
  hasEhbTest: true,
  totalPages: 48,
  sequenceOrder: 1,
  topicNumber: 1,
  startPage: 1,
  endPage: 12,
  pageStart: 1,
  pageEnd: 12,
  effectivePageStart: 1,
  effectivePageEnd: 12,
  topicKind: 'MATERI',
  isEhbSection: false,
  includesEhbSection: false,
  topicsCount: 6,
  ehbTopicsCount: 1,
  existingTopicsCount: 6,
  refCount: 3,

  // Storage
  bucket: 'sakura-assets-prod',
  objectKey: 'branches/tki/branch-logo/2026-12/logo-tki.png',
  logoUrl: 'branches/tki/branch-logo/2026-12/logo-tki.png',
  directorSignatureUrl: 'branches/tki/director-signature/2026-12/ttd-direktur.png',
  signatureImageUrl: 'users/teacher/signature/2026-12/ttd-bu-rina.png',
  uptWorksheetUrl: 'branches/tki/upt-worksheet/2026-12/bima-upt.pdf',
  logoSignedUrl: 'https://e2.idrive.com/sakura-assets-prod/logo-tki.png?X-Amz-Signature=example',
  directorSignatureSignedUrl:
    'https://e2.idrive.com/sakura-assets-prod/ttd-direktur.png?X-Amz-Signature=example',
  signatureImageSignedUrl:
    'https://e2.idrive.com/sakura-assets-prod/ttd-bu-rina.png?X-Amz-Signature=example',
  uptWorksheetSignedUrl:
    'https://e2.idrive.com/sakura-assets-prod/bima-upt.pdf?X-Amz-Signature=example',
  signedUrl: 'https://e2.idrive.com/sakura-assets-prod/logo-tki.png?X-Amz-Signature=example',
  url: 'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit#gid=0',
  originalFilename: 'lembar-upt-bima.pdf',
  contentType: 'application/pdf',
  sizeBytes: 245760,
  image: 'https://lh3.googleusercontent.com/a/sakura-parent-avatar',
  download: false,

  // WhatsApp & Notifications
  sessionName: 'sakura-tki',
  engine: 'NOWEB',
  remoteJid: '6281234567890@c.us',
  remoteLid: '123456789012345@lid',
  wahaMessageId: 'true_6281234567890@c.us_3EB0A1B2C3D4',
  wahaBaseUrl: 'https://waha.sakamoto.id',
  parentsPwaPublicUrl: 'https://parents.sakamoto.id',
  fallbackSession: 'sakura-tki',
  templateCode: 'WA_PARENT_WELCOME',
  body: 'Halo {{parentName}}, selamat datang di SAKURA Sakamoto Center {{branchName}}!',
  rendered: 'Halo Dewi Lestari, selamat datang di SAKURA Sakamoto Center JMC Kopo TKI!',
  customText: 'Selamat siang Ibu Dewi, jadwal les Bima hari Jumat pukul 15:00 WIB dikonfirmasi.',
  lastMessagePreview: 'Terima kasih Bu, Bima akan hadir tepat waktu pukul 15:00 WIB.',
  variables: ['parentName', 'branchName'],
  missingVariables: [],
  variablesUsed: { parentName: 'Dewi Lestari', branchName: 'JMC Kopo TKI' },
  templateVariables: { parentName: 'Dewi Lestari', branchName: 'JMC Kopo TKI' },
  mediaMimeType: 'image/jpeg',
  mediaCaption: 'Bukti transfer SPP Desember 2026',
  ackLevel: 3,
  unreadCount: 2,
  updated: 4,
  sent: 2,
  failed: 0,
  count: 2,
  chatsScanned: 18,
  messagesImported: 42,
  workingBranchSessions: 2,
  totalBranches: 2,
  linkUrl: '/whatsapp?conversationId=99999999-9999-4999-8999-999999999903',
  key: 'waha_reachable',
  label: 'Koneksi WAHA Core aktif',
  detail: 'Server WAHA merespons dalam 85 ms.',

  // Sync & Import
  googleSheetUrl:
    'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit#gid=0',
  spreadsheetUrlOrId: '1AbCdEfGhIjKlMnOpQrStUvWxYz',
  spreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYz',
  googleSpreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYz',
  googleSheetName: 'Data Siswa Aktif',
  selectedSheetName: 'Data Siswa Aktif',
  sheetName: 'Data Siswa Aktif',
  booksSheetName: 'MASTER BUKU',
  topicsSheetName: 'MASTER MATERI',
  googleSheetGid: '0',
  gid: '0',
  defaultGid: '0',
  sheetNames: ['Data Siswa Aktif', 'Alumni'],
  headerRowIndex: 1,
  detectedHeaderRowIndex: 1,
  rowNumber: 2,
  rowCount: 120,
  columnCount: 18,
  anchorRowNumber: 2,
  headers: ['NIS', 'Nama Lengkap', 'Kelas', 'Nama Wali', 'No WA'],
  rows: [['TKI-2026-0042', 'Bima Pratama', 'Grade 3', 'Dewi Lestari', '081234567890']],
  sampleRows: [['TKI-2026-0042', 'Bima Pratama', 'Grade 3', 'Dewi Lestari', '081234567890']],
  sourceLabel: 'Google Sheet: Data Siswa TKI 2026',
  rawText: 'NIS\tNama Lengkap\tKelas\nTKI-2026-0042\tBima Pratama\tGrade 3',
  booksTsv: 'Grade\tKode\tJudul\tKategori\tBahasa\nG3\tS3-01\tPerkalian Dasar\tREGULAR\tID',
  topicsTsv: 'Kode\tNo\tJudul\tHal Awal\tHal Akhir\tJenis\nS3-01\t1\tKonsep Perkalian\t1\t12\tMATERI',
  serviceAccountEmail: 'sakura-sheets-sync@sakura-prod.iam.gserviceaccount.com',
  defaultModel: 'gemma-4-26b',
  columnMapping: { nis: 'NIS', fullName: 'Nama Lengkap', grade: 'Kelas' },
  mapping: { nis: 'NIS', fullName: 'Nama Lengkap', grade: 'Kelas' },
  suggestedMapping: { nis: 'NIS', fullName: 'Nama Lengkap', grade: 'Kelas' },
  rawCells: { NIS: 'TKI-2026-0042', 'Nama Lengkap': 'Bima Pratama' },
  confirmedCodes: ['PHONE_NORMALIZED'],
  siblingNames: ['Sari Pratama'],
  originalValue: '0812-3456-7890',
  fixedValue: '+6281234567890',
  currentValue: '081234567890',
  proposedValue: '+6281234567890',
  before: 'Grade 2',
  after: 'Grade 3',
  field: 'phoneWhatsapp',
  fixableHint: 'Gunakan format E.164 (+62...).',
  notes: 'Siswa pindahan dari kelas reguler pagi.',
  reason: 'Verifikasi laporan belajar siswa bersama wali kelas.',
  message: 'Input tidak valid atau aturan bisnis tidak terpenuhi.',
  errorMessage: null,
  lastError: null,
  fallbackReason: null,
  resourceType: 'PATCH',
  resourceId: '/api/v1/students/55555555-5555-4555-8555-555555555501',
  eventType: 'IMPERSONATED_MUTATION',
  metadata: { method: 'PATCH', path: '/api/v1/students/55555555-5555-4555-8555-555555555501', statusCode: 200 },
  name: 'Ruang Anggrek',
  search: 'Bima',
  ok: true,
  subscribed: true,
  enabled: true,
  hasMedia: false,
  isSystem: false,
  isRegisteredParent: true,
  webhookConfigured: true,
  wahaConfigured: true,
  wahaReachable: true,
  webhookPublicUrlConfigured: true,
  webhookSecretConfigured: true,
  parentsPwaUrlConfigured: true,
  readyForParentsPwaOtp: true,
  serviceAccountConfigured: true,
  publicLinkFallbackEnabled: true,
  configured: true,
  healthy: true,
  canImpersonate: true,
  impersonationBranchScoped: false,
  onlyActiveAndLeave: true,
  onlyMyStudents: false,
  activeOnly: true,
  unreadOnly: true,
  includeDeleted: false,
  applyAutoFixes: true,
  replaceExistingTopics: true,
  useAiAssist: false,
  usedAiAssist: false,
  usedAi: true,
  requested: true,
  used: true,
  aiCleaned: false,
  keepExistingParentContact: true,
  skipRow: false,
  forceSend: false,
  allowedImpersonationRoles: ['OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT'],
  assignableStaffRoles: ['OWNER', 'BRANCH_ADMIN', 'TEACHER'],

  // Pagination & counts
  page: 1,
  pageSize: 20,
  total: 42,
  totalRows: 42,
  totalBooks: 15,
  createCount: 5,
  updateCount: 10,
  totalTopics: 84,
  orphanTopicsCount: 0,
  booksCreated: 5,
  booksUpdated: 10,
  topicsWritten: 84,
  autoFixesApplied: 3,
  deletedCount: 2,
  readyCreate: 8,
  readyUpdate: 12,
  needsConfirmation: 2,
  needsManualFix: 1,
  unchanged: 19,
  filteredOut: 3,
  autoFixedRows: 4,
  totalAutoFixes: 6,
  siblingGroupedRows: 2,
  aiCleanedRows: 0,
  missingInSheetCount: 1,
  cleanedCount: 0,
  createdCount: 8,
  updatedCount: 12,
  householdsCreatedCount: 6,
  siblingsLinkedCount: 2,
  unchangedCount: 19,
  skippedCount: 3,
  failedCount: 0,
  autoFixedCount: 4,
  warningsConfirmedCount: 2,

  // Dates & timestamps
  createdAt: SAMPLE_TIMESTAMPS.createdAt,
  updatedAt: SAMPLE_TIMESTAMPS.updatedAt,
  startedAt: SAMPLE_TIMESTAMPS.updatedAt,
  expiresAt: SAMPLE_TIMESTAMPS.expiresAt,
  endedAt: null,
  lastLoginAt: SAMPLE_TIMESTAMPS.lastLoginAt,
  lastConnectedAt: SAMPLE_TIMESTAMPS.updatedAt,
  lastDisconnectedAt: null,
  lastMessageAt: SAMPLE_TIMESTAMPS.updatedAt,
  lastSyncedAt: SAMPLE_TIMESTAMPS.updatedAt,
  fetchedAt: SAMPLE_TIMESTAMPS.updatedAt,
  sentAt: SAMPLE_TIMESTAMPS.updatedAt,
  readAt: null,
  deletedAt: null,
  joinedDate: SAMPLE_TIMESTAMPS.joinedDate,
  birthDate: SAMPLE_TIMESTAMPS.birthDate,
  uptTestedAt: SAMPLE_TIMESTAMPS.uptTestedAt,
};

function sanitizeStringExample(fieldName: string, schema: SchemaObject): string {
  if (schema.format === 'uuid') return SAMPLE_IDS.branchTki;
  if (schema.format === 'email') return 'rina.wijaya@sakamoto.id';
  if (schema.format === 'uri') return 'https://sakura.sakamoto.id/assets/example.png';
  if (schema.format === 'date-time') return SAMPLE_TIMESTAMPS.updatedAt;
  if (schema.format === 'date') return SAMPLE_TIMESTAMPS.joinedDate;
  if (schema.format === 'password') return 'SakuraPassword#2026';
  if (fieldName.toLowerCase().includes('phone')) return '+6281234567890';
  if (fieldName.toLowerCase().includes('color')) return '#22C55E';
  if (fieldName.toLowerCase().includes('code')) return 'S3-01';
  if (fieldName.toLowerCase().includes('url')) return 'https://sakura.sakamoto.id/resource';
  return `Contoh ${fieldName}`;
}

/**
 * Returns a realistic, domain-specific SAKURA example value for a schema field.
 * Never returns generic placeholders like `"string"`.
 */
export function getFieldExample(
  fieldName: string,
  schema: SchemaObject,
  schemaName?: string,
): unknown {
  // Context-sensitive branch/resource overrides
  if (fieldName === 'code' && schemaName && /branch/i.test(schemaName)) return 'TKI';
  if (fieldName === 'code' && schemaName && /template/i.test(schemaName)) return 'WA_PARENT_WELCOME';
  if (fieldName === 'code' && schemaName && /grade/i.test(schemaName)) return 'G3';
  if (fieldName === 'code' && schemaName && /error/i.test(schemaName)) return 'VALIDATION_ERROR';
  if (fieldName === 'code' && schemaName && /pairing/i.test(schemaName)) return '4829-1037';
  if (fieldName === 'name' && schemaName && /branch/i.test(schemaName)) {
    return 'Sakamoto Center — JMC Kopo TKI';
  }
  if (fieldName === 'name' && schemaName && /grade/i.test(schemaName)) return 'Grade 3 (Kelas 3 SD)';
  if (fieldName === 'name' && schemaName && /template/i.test(schemaName)) return 'Undangan Wali Baru';
  if (fieldName === 'name' && schemaName && /sync/i.test(schemaName)) return 'Sheet Utama TKI';
  if (fieldName === 'id' && schemaName && /room/i.test(schemaName)) return SAMPLE_IDS.room;
  if (fieldName === 'id' && schemaName && /user/i.test(schemaName)) return SAMPLE_IDS.teacher;
  if (fieldName === 'id' && schemaName && /student/i.test(schemaName)) return SAMPLE_IDS.student;
  if (fieldName === 'id' && schemaName && /parent/i.test(schemaName)) return SAMPLE_IDS.parent;
  if (fieldName === 'id' && schemaName && /grade/i.test(schemaName)) return SAMPLE_IDS.grade;
  if (fieldName === 'id' && schemaName && /topic/i.test(schemaName)) return SAMPLE_IDS.topic;
  if (fieldName === 'id' && schemaName && /book/i.test(schemaName)) return SAMPLE_IDS.book;
  if (fieldName === 'id' && schemaName && /template/i.test(schemaName)) return SAMPLE_IDS.waTemplate;
  if (fieldName === 'id' && schemaName && /conversation/i.test(schemaName)) {
    return SAMPLE_IDS.waConversation;
  }
  if (fieldName === 'id' && schemaName && /message/i.test(schemaName)) return SAMPLE_IDS.waMessage;
  if (fieldName === 'id' && schemaName && /notification/i.test(schemaName)) {
    return SAMPLE_IDS.notification;
  }
  if (fieldName === 'id' && schemaName && /storage/i.test(schemaName)) {
    return SAMPLE_IDS.storageObject;
  }
  if (fieldName === 'id' && schemaName && /session/i.test(schemaName)) return SAMPLE_IDS.waSession;
  if (fieldName === 'id' && schemaName && /audit/i.test(schemaName)) return SAMPLE_IDS.auditLog;
  if (fieldName === 'status' && schemaName && /session|qr/i.test(schemaName)) return 'WORKING';
  if (fieldName === 'status' && schemaName && /conversation/i.test(schemaName)) return 'OPEN';
  if (fieldName === 'status' && schemaName && /storage/i.test(schemaName)) return 'UPLOADED';
  if (fieldName === 'status' && schemaName && /sync/i.test(schemaName)) return 'READY_CREATE';
  if (fieldName === 'type' && schemaName && /notification/i.test(schemaName)) {
    return 'WA_INBOUND_PARENT';
  }
  if (fieldName === 'title' && schemaName && /notification/i.test(schemaName)) {
    return 'Pesan Baru dari Orang Tua Bima';
  }
  if (fieldName === 'title' && schemaName && /sheet/i.test(schemaName)) {
    return 'Data Siswa TKI 2026';
  }
  if (fieldName === 'title' && schemaName && /topic/i.test(schemaName)) {
    return 'Konsep Dasar Perkalian Bilangan 1–10';
  }
  if (fieldName === 'body' && schemaName && /notification/i.test(schemaName)) {
    return 'Bu, apakah jadwal Bima hari Jumat tetap jam 15:00 WIB?';
  }
  if (fieldName === 'body' && schemaName && /message/i.test(schemaName)) {
    return 'Selamat siang Ibu Dewi, jadwal les Bima hari Jumat pukul 15:00 WIB dikonfirmasi.';
  }
  if (fieldName === 'totalPages' && schemaName && /pagination/i.test(schemaName)) return 3;
  if (fieldName === 'details' && schemaName && /error/i.test(schemaName)) {
    return { field: ['Nomor WhatsApp tidak valid.'] };
  }

  if (Object.prototype.hasOwnProperty.call(EXACT_FIELD_EXAMPLES, fieldName)) {
    return EXACT_FIELD_EXAMPLES[fieldName];
  }

  if (schema.enum && schema.enum.length > 0) {
    return schema.enum[0];
  }

  if (schema.type === 'boolean') return true;
  if (schema.type === 'integer' || schema.type === 'number') {
    const min = typeof schema.minimum === 'number' ? schema.minimum : 1;
    return min >= 1 ? min : 1;
  }
  if (schema.type === 'string') {
    return sanitizeStringExample(fieldName, schema);
  }
  if (schema.type === 'array') {
    return [];
  }
  return undefined;
}
