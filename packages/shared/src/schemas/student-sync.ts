import { z } from 'zod';
import {
  BOOK_LANGUAGES,
  CLASS_TYPES,
  PARENT_RELATIONSHIPS,
  SCHOOL_LEVELS,
  STUDENT_GENDERS,
  STUDENT_STATUSES,
} from '../enums.js';
import {
  SYNC_AUTO_FIX_SOURCES,
  SYNC_CANONICAL_FIELDS,
  SYNC_CONFIRMATION_SEVERITIES,
  SYNC_ISSUE_SEVERITIES,
  SYNC_ROW_STATUSES,
  SYNC_SOURCE_TYPES,
} from '../domain/student-sync.js';

export const studentSyncColumnMappingSchema = z.record(
  z.enum(SYNC_CANONICAL_FIELDS),
  z.string().max(200).nullable().optional(),
);

export const syncFieldAutoFixSchema = z.object({
  field: z.string(),
  code: z.string(),
  originalValue: z.string().nullable(),
  fixedValue: z.string().nullable(),
  reason: z.string(),
  source: z.enum(SYNC_AUTO_FIX_SOURCES),
});

export const syncRowIssueSchema = z.object({
  field: z.string(),
  code: z.string(),
  severity: z.enum(SYNC_ISSUE_SEVERITIES),
  message: z.string(),
  fixableHint: z.string().nullable().optional(),
});

export const syncRowConfirmationSchema = z.object({
  code: z.string(),
  field: z.string(),
  message: z.string(),
  severity: z.enum(SYNC_CONFIRMATION_SEVERITIES),
  currentValue: z.string().nullable().optional(),
  proposedValue: z.string().nullable().optional(),
});

export const syncFieldDiffSchema = z.object({
  field: z.string(),
  label: z.string(),
  before: z.string().nullable(),
  after: z.string().nullable(),
});

export const syncParentMemberDraftSchema = z.object({
  fullName: z.string().max(150),
  phoneWhatsapp: z.string().max(30).nullable(),
  email: z.string().max(150).nullable(),
  relationship: z.enum(PARENT_RELATIONSHIPS),
  isPrimaryContact: z.boolean(),
  receiveWaNotifications: z.boolean(),
});

export const syncStudentDraftSchema = z.object({
  nis: z.string().max(30).nullable(),
  fullName: z.string().max(150),
  nickname: z.string().max(60).nullable(),
  gender: z.enum(STUDENT_GENDERS).nullable(),
  birthDate: z.string().nullable(),
  formalSchoolName: z.string().max(150).nullable(),
  schoolLevel: z.enum(SCHOOL_LEVELS).nullable(),
  formalSchoolGrade: z.string().max(20).nullable(),
  activeSakamotoGradeId: z.string().uuid().nullable(),
  activeSakamotoGradeCode: z.string().nullable(),
  bookLanguage: z.enum(BOOK_LANGUAGES).nullable(),
  classType: z.enum(CLASS_TYPES),
  status: z.enum(STUDENT_STATUSES),
  joinedDate: z.string().nullable(),
  primaryTeacherId: z.string().uuid().nullable(),
  primaryTeacherLabel: z.string().nullable(),
  isUptExempt: z.boolean(),
  uptNotes: z.string().nullable(),
  existingParentId: z.string().uuid().nullable(),
  householdFamilyLabel: z.string().max(150).nullable(),
  phoneSecondary: z.string().max(50).nullable(),
  address: z.string().nullable(),
  notes: z.string().nullable(),
  parentMembers: z.array(syncParentMemberDraftSchema),
});

export const syncParentResolutionSchema = z.object({
  mode: z.enum([
    'CREATE_NEW_HOUSEHOLD',
    'LINK_EXISTING_HOUSEHOLD',
    'GROUP_WITH_BATCH_ROW',
    'KEEP_STUDENT_HOUSEHOLD',
  ]),
  parentId: z.string().uuid().nullable().optional(),
  anchorRowNumber: z.number().int().positive().nullable().optional(),
  householdLabel: z.string().nullable().optional(),
  siblingNames: z.array(z.string()),
});

export const syncPreviewRowSchema = z.object({
  rowNumber: z.number().int().positive(),
  rawCells: z.record(z.string(), z.string()),
  status: z.enum(SYNC_ROW_STATUSES),
  action: z.enum(['CREATE', 'UPDATE', 'UNCHANGED', 'SKIP']),
  matchedStudentId: z.string().uuid().nullable(),
  matchMethod: z.enum(['NIS', 'NAME_AND_CONTACT']).nullable(),
  parentResolution: syncParentResolutionSchema,
  draft: syncStudentDraftSchema,
  autoFixes: z.array(syncFieldAutoFixSchema),
  errors: z.array(syncRowIssueSchema),
  warnings: z.array(syncRowIssueSchema),
  confirmations: z.array(syncRowConfirmationSchema),
  changes: z.array(syncFieldDiffSchema),
  aiCleaned: z.boolean(),
});

export const syncMissingInSheetStudentSchema = z.object({
  id: z.string().uuid(),
  nis: z.string().nullable(),
  fullName: z.string(),
  nickname: z.string().nullable(),
  formalSchoolGrade: z.string(),
  activeSakamotoGradeCode: z.string(),
  primaryTeacherLabel: z.string().nullable(),
  status: z.enum(STUDENT_STATUSES),
  parentName: z.string().nullable(),
  parentPhoneWhatsapp: z.string().nullable(),
});
export type SyncMissingInSheetStudentDto = z.infer<typeof syncMissingInSheetStudentSchema>;

export const syncPreviewSummarySchema = z.object({
  totalRows: z.number().int().min(0),
  readyCreate: z.number().int().min(0),
  readyUpdate: z.number().int().min(0),
  needsConfirmation: z.number().int().min(0),
  needsManualFix: z.number().int().min(0),
  unchanged: z.number().int().min(0),
  filteredOut: z.number().int().min(0),
  autoFixedRows: z.number().int().min(0),
  totalAutoFixes: z.number().int().min(0),
  siblingGroupedRows: z.number().int().min(0),
  aiCleanedRows: z.number().int().min(0),
  missingInSheetCount: z.number().int().min(0).default(0),
});

export const syncRowOverrideSchema = z.object({
  nis: z.string().max(30).nullable().optional(),
  fullName: z.string().max(150).optional(),
  nickname: z.string().max(60).nullable().optional(),
  gender: z.enum(STUDENT_GENDERS).nullable().optional(),
  birthDate: z.string().nullable().optional(),
  formalSchoolName: z.string().max(150).nullable().optional(),
  schoolLevel: z.enum(SCHOOL_LEVELS).optional(),
  formalSchoolGrade: z.string().max(20).optional(),
  activeSakamotoGradeId: z.string().uuid().optional(),
  bookLanguage: z.enum(BOOK_LANGUAGES).optional(),
  classType: z.enum(CLASS_TYPES).optional(),
  status: z.enum(STUDENT_STATUSES).optional(),
  joinedDate: z.string().nullable().optional(),
  primaryTeacherId: z.string().uuid().nullable().optional(),
  existingParentId: z.string().uuid().nullable().optional(),
  householdFamilyLabel: z.string().max(150).nullable().optional(),
  phoneSecondary: z.string().max(50).nullable().optional(),
  address: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  parentMembers: z.array(syncParentMemberDraftSchema).optional(),
  keepExistingParentContact: z.boolean().optional(),
  skipRow: z.boolean().optional(),
});

// ---------------------------------------------------------------------------
// Capabilities & Saved Profile / Run History
// ---------------------------------------------------------------------------

export const studentSyncCapabilitiesResponseSchema = z.object({
  googleSheets: z.object({
    serviceAccountConfigured: z.boolean(),
    serviceAccountEmail: z.string().nullable(),
    publicLinkFallbackEnabled: z.boolean(),
  }),
  agyAssist: z.object({
    configured: z.boolean(),
    healthy: z.boolean(),
    defaultModel: z.string().nullable(),
  }),
});
export type StudentSyncCapabilitiesResponse = z.infer<typeof studentSyncCapabilitiesResponseSchema>;

export const studentSyncProfileSchema = z.object({
  id: z.string().uuid(),
  branchId: z.string().uuid(),
  name: z.string(),
  sourceType: z.enum(SYNC_SOURCE_TYPES),
  googleSheetUrl: z.string().nullable(),
  googleSpreadsheetId: z.string().nullable(),
  googleSheetName: z.string().nullable(),
  googleSheetGid: z.string().nullable(),
  headerRowIndex: z.number().int().min(1),
  columnMapping: studentSyncColumnMappingSchema,
  onlyActiveAndLeave: z.boolean(),
  lastSyncedAt: z.string().nullable(),
  updatedAt: z.string(),
});
export type StudentSyncProfileDto = z.infer<typeof studentSyncProfileSchema>;

export const upsertStudentSyncProfileSchema = z.object({
  branchId: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(100).default('Default'),
  sourceType: z.enum(SYNC_SOURCE_TYPES).default('GOOGLE_SHEET'),
  googleSheetUrl: z.string().trim().max(500).nullable().optional(),
  googleSpreadsheetId: z.string().trim().max(120).nullable().optional(),
  googleSheetName: z.string().trim().max(120).nullable().optional(),
  googleSheetGid: z.string().trim().max(40).nullable().optional(),
  headerRowIndex: z.number().int().min(1).max(20).default(1),
  columnMapping: studentSyncColumnMappingSchema.default({}),
  onlyActiveAndLeave: z.boolean().default(true),
});
export type UpsertStudentSyncProfileInput = z.input<typeof upsertStudentSyncProfileSchema>;

export const studentSyncRunSchema = z.object({
  id: z.string().uuid(),
  branchId: z.string().uuid(),
  profileId: z.string().uuid().nullable(),
  executedByUserId: z.string().uuid(),
  executedByName: z.string().nullable(),
  sourceType: z.enum(SYNC_SOURCE_TYPES),
  sourceLabel: z.string().nullable(),
  usedAiAssist: z.boolean(),
  totalRows: z.number().int().min(0),
  createdCount: z.number().int().min(0),
  updatedCount: z.number().int().min(0),
  unchangedCount: z.number().int().min(0),
  skippedCount: z.number().int().min(0),
  failedCount: z.number().int().min(0),
  autoFixedCount: z.number().int().min(0),
  warningsConfirmedCount: z.number().int().min(0),
  createdAt: z.string(),
});
export type StudentSyncRunDto = z.infer<typeof studentSyncRunSchema>;

export const studentSyncProfileWithRunsSchema = z.object({
  branchId: z.string().uuid(),
  profile: studentSyncProfileSchema.nullable(),
  recentRuns: z.array(studentSyncRunSchema),
});
export type StudentSyncProfileWithRunsResponse = z.infer<typeof studentSyncProfileWithRunsSchema>;

// ---------------------------------------------------------------------------
// Google Sheets Inspect & Extract
// ---------------------------------------------------------------------------

export const googleSheetInspectInputSchema = z.object({
  url: z.string().trim().min(1, 'URL atau ID Google Sheet wajib diisi.').max(500),
});
export type GoogleSheetInspectInput = z.infer<typeof googleSheetInspectInputSchema>;

export const googleSheetInspectResponseSchema = z.object({
  spreadsheetId: z.string(),
  title: z.string(),
  authMode: z.enum(['SERVICE_ACCOUNT', 'PUBLIC_CSV']),
  defaultGid: z.string().nullable(),
  sheets: z.array(
    z.object({
      sheetId: z.string(),
      title: z.string(),
      rowCount: z.number().int().min(0).nullable(),
      columnCount: z.number().int().min(0).nullable(),
    }),
  ),
});
export type GoogleSheetInspectResponse = z.infer<typeof googleSheetInspectResponseSchema>;

export const extractSyncSourceInputSchema = z.object({
  branchId: z.string().uuid().optional(),
  sourceType: z.enum(['GOOGLE_SHEET', 'PASTE']),
  googleSheetUrl: z.string().trim().max(500).optional(),
  sheetName: z.string().trim().max(120).optional(),
  gid: z.string().trim().max(40).optional(),
  rawText: z.string().max(5_000_000).optional(),
  headerRowIndex: z.number().int().min(0).max(20).optional(),
});
export type ExtractSyncSourceInput = z.input<typeof extractSyncSourceInputSchema>;

export const extractSyncSourceResponseSchema = z.object({
  sourceType: z.enum(SYNC_SOURCE_TYPES),
  sourceLabel: z.string(),
  spreadsheetId: z.string().nullable(),
  sheetNames: z.array(z.string()),
  selectedSheetName: z.string().nullable(),
  headers: z.array(z.string()),
  rows: z.array(z.array(z.string())),
  suggestedMapping: studentSyncColumnMappingSchema,
  totalExtractedRows: z.number().int().min(0),
  detectedHeaderRowIndex: z.number().int().min(1).optional(),
});
export type ExtractSyncSourceResponse = z.infer<typeof extractSyncSourceResponseSchema>;

// ---------------------------------------------------------------------------
// AI Suggest Mapping
// ---------------------------------------------------------------------------

export const aiSuggestMappingInputSchema = z.object({
  branchId: z.string().uuid().optional(),
  headers: z.array(z.string().max(200)).min(1).max(100),
  sampleRows: z.array(z.array(z.string().max(500))).max(10),
});
export type AiSuggestMappingInput = z.infer<typeof aiSuggestMappingInputSchema>;

export const aiSuggestMappingResponseSchema = z.object({
  usedAi: z.boolean(),
  fallbackReason: z.string().nullable(),
  mapping: studentSyncColumnMappingSchema,
  notes: z.string().nullable(),
});
export type AiSuggestMappingResponse = z.infer<typeof aiSuggestMappingResponseSchema>;

// ---------------------------------------------------------------------------
// Preview & Commit
// ---------------------------------------------------------------------------

export const studentSyncPreviewInputSchema = z.object({
  branchId: z.string().uuid().optional(),
  headers: z.array(z.string().max(200)).min(1).max(100),
  rows: z.array(z.array(z.string().max(1000))).max(2000),
  columnMapping: studentSyncColumnMappingSchema,
  onlyActiveAndLeave: z.boolean().default(true),
  useAiAssist: z.boolean().default(false),
  rowOverrides: z.record(z.string(), syncRowOverrideSchema).optional(),
});
export type StudentSyncPreviewInput = z.input<typeof studentSyncPreviewInputSchema>;

export const studentSyncPreviewResponseSchema = z.object({
  branchId: z.string().uuid(),
  rows: z.array(syncPreviewRowSchema),
  summary: syncPreviewSummarySchema,
  missingInSheet: z.array(syncMissingInSheetStudentSchema).default([]),
  aiAssist: z.object({
    requested: z.boolean(),
    used: z.boolean(),
    cleanedCount: z.number().int().min(0),
    fallbackReason: z.string().nullable(),
  }),
});
export type StudentSyncPreviewResponse = z.infer<typeof studentSyncPreviewResponseSchema>;

export const studentSyncCommitRowSchema = z.object({
  rowNumber: z.number().int().positive(),
  decision: z.enum(['APPLY', 'SKIP']),
  confirmedCodes: z.array(z.string()).default([]),
  keepExistingParentContact: z.boolean().optional(),
  rawCells: z.record(z.string(), z.string()).optional(),
  override: syncRowOverrideSchema.optional(),
  draft: syncStudentDraftSchema.optional(),
  matchedStudentId: z.string().uuid().nullable().optional(),
  parentResolution: syncParentResolutionSchema.optional(),
});

export const studentSyncCommitInputSchema = z.object({
  branchId: z.string().uuid().optional(),
  profileId: z.string().uuid().nullable().optional(),
  sourceType: z.enum(SYNC_SOURCE_TYPES),
  sourceLabel: z.string().max(255).default('Sinkronisasi Siswa'),
  usedAiAssist: z.boolean().default(false),
  headers: z.array(z.string().max(200)).optional(),
  columnMapping: studentSyncColumnMappingSchema.optional(),
  onlyActiveAndLeave: z.boolean().default(true),
  rows: z.array(studentSyncCommitRowSchema).min(1).max(2000),
});
export type StudentSyncCommitInput = z.input<typeof studentSyncCommitInputSchema>;

export const studentSyncCommitResultRowSchema = z.object({
  rowNumber: z.number().int().positive(),
  studentName: z.string(),
  nis: z.string().nullable(),
  outcome: z.enum(['CREATED', 'UPDATED', 'UNCHANGED', 'SKIPPED', 'FAILED']),
  studentId: z.string().uuid().nullable(),
  parentId: z.string().uuid().nullable(),
  errorMessage: z.string().nullable(),
});

export const studentSyncCommitResponseSchema = z.object({
  runId: z.string().uuid(),
  branchId: z.string().uuid(),
  createdCount: z.number().int().min(0),
  updatedCount: z.number().int().min(0),
  householdsCreatedCount: z.number().int().min(0),
  siblingsLinkedCount: z.number().int().min(0),
  unchangedCount: z.number().int().min(0),
  skippedCount: z.number().int().min(0),
  failedCount: z.number().int().min(0),
  autoFixedCount: z.number().int().min(0),
  warningsConfirmedCount: z.number().int().min(0),
  results: z.array(studentSyncCommitResultRowSchema),
});
export type StudentSyncCommitResponse = z.infer<typeof studentSyncCommitResponseSchema>;
