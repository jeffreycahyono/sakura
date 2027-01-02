import {
  MAX_STORAGE_UPLOAD_BYTES,
  STORAGE_CATEGORIES,
  USER_ROLES,
  aiSuggestMappingInputSchema,
  aiSuggestMappingResponseSchema,
  apiErrorResponseSchema,
  authCapabilitiesSchema,
  authMeResponseSchema,
  authUserSummarySchema,
  bookDetailSchema,
  bookSchema,
  bookTopicSchema,
  branchSchema,
  branchWithCountsSchema,
  bulkDeleteBooksResponseSchema,
  bulkDeleteBooksSchema,
  bulkReplaceBookTopicsSchema,
  changePasswordSchema,
  createBookSchema,
  createBookTopicSchema,
  createBranchSchema,
  createParentMemberSchema,
  createParentSchema,
  createRoomSchema,
  createStaffUserSchema,
  createStudentSchema,
  createWhatsappTemplateSchema,
  curriculumGradeSchema,
  curriculumGradeWithStatsSchema,
  extractSyncSourceInputSchema,
  extractSyncSourceResponseSchema,
  googleLinkIdTokenSchema,
  googleSheetInspectInputSchema,
  googleSheetInspectResponseSchema,
  impersonationAuditLogSchema,
  impersonationSessionInfoSchema,
  importCurriculumCatalogCommitResponseSchema,
  importCurriculumCatalogPreviewResponseSchema,
  importCurriculumCatalogSchema,
  initWhatsappSessionSchema,
  listWhatsappSessionsResponseSchema,
  loginWithPasswordSchema,
  lookupBookTopicsResponseSchema,
  paginatedBooksResponseSchema,
  paginatedImpersonationAuditResponseSchema,
  paginatedImpersonationTargetsResponseSchema,
  paginatedParentsResponseSchema,
  paginatedSecurityAuditResponseSchema,
  paginatedStaffNotificationsResponseSchema,
  paginatedStudentsResponseSchema,
  paginatedUsersResponseSchema,
  paginatedWhatsappConversationsResponseSchema,
  paginatedWhatsappMessagesResponseSchema,
  paginationMetaSchema,
  pairingCodeResponseSchema,
  parentChildSummarySchema,
  parentDetailSchema,
  parentMeResponseSchema,
  parentMemberSchema,
  parentSchema,
  presignedUrlResponseSchema,
  previewWhatsappTemplateResponseSchema,
  previewWhatsappTemplateSchema,
  publicAuthConfigResponseSchema,
  publicBranchLoginInfoSchema,
  pushSubscriptionDeleteSchema,
  pushSubscriptionInputSchema,
  pushSubscriptionStatusResponseSchema,
  pushTestResponseSchema,
  relinkConversationSchema,
  removeParentMemberResponseSchema,
  requestPairingCodeSchema,
  roomSchema,
  securityAuditLogSchema,
  sendWhatsappMessageResponseSchema,
  sendWhatsappMessageSchema,
  staffNotificationDtoSchema,
  startImpersonationSchema,
  storageObjectSchema,
  studentDetailSchema,
  studentSchema,
  studentSyncCapabilitiesResponseSchema,
  studentSyncCommitInputSchema,
  studentSyncCommitResponseSchema,
  studentSyncPreviewInputSchema,
  studentSyncPreviewResponseSchema,
  studentSyncProfileSchema,
  studentSyncProfileWithRunsSchema,
  studentSyncRunSchema,
  syncCurriculumGoogleSheetSchema,
  syncWahaMessagesResponseSchema,
  testOtpMessageSchema,
  unreadCountResponseSchema,
  updateBookSchema,
  updateBookTopicSchema,
  updateBranchSchema,
  updateCurriculumGradeSchema,
  updateParentMemberSchema,
  updateParentSchema,
  updateRoomSchema,
  updateStudentSchema,
  updateUserSchema,
  updateWhatsappTemplateSchema,
  uploadStorageResponseSchema,
  upsertStudentSyncProfileSchema,
  userSchema,
  vapidPublicKeyResponseSchema,
  waMagicVerifySchema,
  waOtpRequestResponseSchema,
  waOtpRequestSchema,
  waOtpVerifySchema,
  whatsappConversationDetailSchema,
  whatsappConversationDtoSchema,
  whatsappMessageDtoSchema,
  whatsappQrResponseSchema,
  whatsappReadinessResponseSchema,
  whatsappSessionDtoSchema,
  whatsappTemplateDtoSchema,
} from '@sakura/shared';
import type { SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import { z } from 'zod';
import { SAMPLE_IDS, SAMPLE_TIMESTAMPS } from './examples';
import type { NamedSchemaDefinition } from './types';
import { zodToOpenApiSchema } from './zod-to-openapi';

/**
 * Raw endpoint schema for `POST /api/v1/users` where `PARENT` is accepted by the pipe
 * so the controller can return a domain-specific 422 `PARENT_CREATION_FORBIDDEN` instead of 400.
 */
const createUserRequestSchema = z.object({
  role: z.enum(USER_ROLES),
  branchId: z.string().uuid().nullable().optional(),
  fullName: z.string().min(2).max(150).optional(),
  nickname: z.string().max(60).nullable().optional(),
  email: z.string().email().max(150).nullable().optional(),
  phoneWhatsapp: z.string().max(30).nullable().optional(),
  teacherSpecialization: z.string().max(100).nullable().optional(),
  signatureImageUrl: z.string().max(512).nullable().optional(),
  password: z.string().min(8).max(128).optional(),
  isActive: z.boolean().optional(),
});

export const SCHEMA_DEFINITIONS: readonly NamedSchemaDefinition[] = [
  // ---------------------------------------------------------------------------
  // Common & Health
  // ---------------------------------------------------------------------------
  {
    name: 'ApiErrorResponseDto',
    zodSchema: apiErrorResponseSchema,
    kind: 'output',
    description: 'Standard structured error envelope returned by GlobalHttpExceptionFilter for all 4xx/5xx responses.',
  },
  {
    name: 'PaginationMetaDto',
    zodSchema: paginationMetaSchema,
    kind: 'output',
    description: 'Pagination metadata included alongside paginated array responses (`data: []` when empty).',
    fieldExamples: { totalPages: 3 },
  },
  {
    name: 'HealthLiveResponseDto',
    kind: 'output',
    description: 'Liveness probe response confirming the API process is running.',
    schema: {
      type: 'object',
      required: ['status', 'version'],
      properties: {
        status: { type: 'string', enum: ['ok'], example: 'ok' },
        version: { type: 'string', example: '0.6.0' },
      },
    },
  },
  {
    name: 'HealthReadyResponseDto',
    kind: 'output',
    description: 'Readiness probe response verifying PostgreSQL and S3 storage connectivity.',
    schema: {
      type: 'object',
      required: ['status', 'version', 'checks'],
      properties: {
        status: { type: 'string', enum: ['ready'], example: 'ready' },
        version: { type: 'string', example: '0.6.0' },
        checks: {
          type: 'object',
          required: ['postgres', 'storage'],
          properties: {
            postgres: { type: 'string', enum: ['up', 'down'], example: 'up' },
            storage: { type: 'string', enum: ['up', 'down'], example: 'up' },
          },
        },
      },
    },
  },

  // ---------------------------------------------------------------------------
  // Auth, Impersonation & Audit
  // ---------------------------------------------------------------------------
  {
    name: 'LoginWithPasswordInputDto',
    zodSchema: loginWithPasswordSchema,
    kind: 'input',
    description: 'Disabled legacy password login payload (endpoint always returns 403 PASSWORD_LOGIN_DISABLED).',
  },
  {
    name: 'ChangePasswordInputDto',
    zodSchema: changePasswordSchema,
    kind: 'input',
    description: 'Disabled legacy password change payload (endpoint always returns 403 PASSWORD_LOGIN_DISABLED).',
  },
  {
    name: 'WaOtpRequestInputDto',
    zodSchema: waOtpRequestSchema,
    kind: 'input',
    description: 'Request a 6-digit WhatsApp login OTP for a registered parent phone number (E.164 or Indonesian 08xx format).',
  },
  {
    name: 'WaOtpRequestResponseDto',
    zodSchema: waOtpRequestResponseSchema,
    kind: 'output',
    description: 'Generic OTP dispatch acknowledgment (anti-enumeration safe).',
  },
  {
    name: 'WaOtpVerifyInputDto',
    zodSchema: waOtpVerifySchema,
    kind: 'input',
    description: 'Verify a 6-digit WhatsApp OTP code to establish a parent session cookie.',
  },
  {
    name: 'WaMagicVerifyInputDto',
    zodSchema: waMagicVerifySchema,
    kind: 'input',
    description: 'Exchange a one-time WhatsApp magic login token for a parent session cookie.',
  },
  {
    name: 'GoogleLinkIdTokenInputDto',
    zodSchema: googleLinkIdTokenSchema,
    kind: 'input',
    description: 'Google Identity Services One Tap ID Token to link to the authenticated parent account.',
  },
  {
    name: 'PublicBranchLoginInfoDto',
    zodSchema: publicBranchLoginInfoSchema,
    kind: 'output',
    description: 'Public branch contact information shown on the Parents Portal sign-in screen.',
  },
  {
    name: 'PublicAuthConfigResponseDto',
    zodSchema: publicAuthConfigResponseSchema,
    kind: 'output',
    description: 'Public authentication configuration for Parents Portal login.',
  },
  {
    name: 'AuthUserSummaryDto',
    zodSchema: authUserSummarySchema,
    kind: 'output',
    description: 'Authenticated user summary (used for both realUser and effectiveUser).',
  },
  {
    name: 'ImpersonationSessionInfoDto',
    zodSchema: impersonationSessionInfoSchema,
    kind: 'output',
    description: 'Active "Login As" impersonation metadata; null when not impersonating.',
  },
  {
    name: 'AuthCapabilitiesDto',
    zodSchema: authCapabilitiesSchema,
    kind: 'output',
    description: 'Computed RBAC and impersonation capabilities derived from the real authenticated actor.',
  },
  {
    name: 'AuthMeResponseDto',
    zodSchema: authMeResponseSchema,
    kind: 'output',
    description: 'Current session context including real user, effective user, active impersonation, and capabilities.',
  },
  {
    name: 'PaginatedImpersonationTargetsResponseDto',
    zodSchema: paginatedImpersonationTargetsResponseSchema,
    kind: 'output',
    description: 'Paginated list of users eligible to be impersonated by the real actor.',
  },
  {
    name: 'StartImpersonationInputDto',
    zodSchema: startImpersonationSchema,
    kind: 'input',
    description: 'Start or switch an audited impersonation ("Login As") session.',
  },
  {
    name: 'ImpersonationAuditLogDto',
    zodSchema: impersonationAuditLogSchema,
    kind: 'output',
    description: 'Recorded impersonation session entry for SUPER_ADMIN compliance audit.',
  },
  {
    name: 'PaginatedImpersonationAuditResponseDto',
    zodSchema: paginatedImpersonationAuditResponseSchema,
    kind: 'output',
    description: 'Paginated impersonation audit log entries.',
  },
  {
    name: 'SecurityAuditLogDto',
    zodSchema: securityAuditLogSchema,
    kind: 'output',
    description: 'Immutable security event or impersonated mutation audit entry.',
  },
  {
    name: 'PaginatedSecurityAuditResponseDto',
    zodSchema: paginatedSecurityAuditResponseSchema,
    kind: 'output',
    description: 'Paginated security audit log entries.',
  },

  // ---------------------------------------------------------------------------
  // Organization (Branches, Rooms, Users)
  // ---------------------------------------------------------------------------
  {
    name: 'BranchDto',
    zodSchema: branchSchema,
    kind: 'output',
    description: 'Branch configuration and profile record.',
  },
  {
    name: 'BranchWithCountsDto',
    zodSchema: branchWithCountsSchema,
    kind: 'output',
    description: 'Branch profile enriched with active staff and room counts and signed asset URLs.',
  },
  {
    name: 'CreateBranchInputDto',
    zodSchema: createBranchSchema,
    kind: 'input',
    description: 'Payload to create a new Sakamoto branch center.',
  },
  {
    name: 'UpdateBranchInputDto',
    zodSchema: updateBranchSchema,
    kind: 'input',
    description: 'Partial update payload for a branch profile, bank account, or academic display policies.',
  },
  {
    name: 'RoomDto',
    zodSchema: roomSchema,
    kind: 'output',
    description: 'Optional classroom record belonging to a branch.',
  },
  {
    name: 'CreateRoomInputDto',
    zodSchema: createRoomSchema,
    kind: 'input',
    description: 'Payload to create an optional room within a branch.',
  },
  {
    name: 'UpdateRoomInputDto',
    zodSchema: updateRoomSchema,
    kind: 'input',
    description: 'Partial update payload for a branch room.',
  },
  {
    name: 'UserDto',
    zodSchema: userSchema,
    kind: 'output',
    description: 'User/staff account record with optional signed signature URL.',
  },
  {
    name: 'CreateStaffUserInputDto',
    zodSchema: createUserRequestSchema,
    kind: 'input',
    description:
      'Payload to create a staff account (`SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, `TEACHER`). Passing `role = PARENT` returns 422 `PARENT_CREATION_FORBIDDEN`. See `createStaffUserSchema` for role-branch invariants.',
    fieldExamples: {
      role: 'TEACHER',
      fullName: 'Rina Wijaya',
      nickname: 'Bu Rina',
    },
  },
  {
    name: 'UpdateUserInputDto',
    zodSchema: updateUserSchema,
    kind: 'input',
    description: 'Partial update payload for user profile, role, branch assignment, or active status.',
    fieldExamples: {
      role: 'TEACHER',
      fullName: 'Rina Wijaya',
      nickname: 'Bu Rina',
    },
  },
  {
    name: 'PaginatedUsersResponseDto',
    zodSchema: paginatedUsersResponseSchema,
    kind: 'output',
    description: 'Paginated list of users/staff.',
  },
  {
    name: 'CreateStaffUserValidatedHintDto',
    zodSchema: createStaffUserSchema,
    kind: 'input',
    description: 'Strict Zod validation contract enforced after rejecting bare PARENT creation.',
    fieldExamples: {
      role: 'TEACHER',
      fullName: 'Rina Wijaya',
      nickname: 'Bu Rina',
    },
  },

  // ---------------------------------------------------------------------------
  // Curriculum (Grades, Books, Book Topics)
  // ---------------------------------------------------------------------------
  {
    name: 'CurriculumGradeDto',
    zodSchema: curriculumGradeSchema,
    kind: 'output',
    description: 'Official Sakamoto curriculum grade metadata.',
  },
  {
    name: 'CurriculumGradeWithStatsDto',
    zodSchema: curriculumGradeWithStatsSchema,
    kind: 'output',
    description: 'Official Sakamoto curriculum grade with book counts.',
  },
  {
    name: 'UpdateCurriculumGradeInputDto',
    zodSchema: updateCurriculumGradeSchema,
    kind: 'input',
    description: 'Partial update payload for grade display settings and certificate eligibility thresholds.',
  },
  {
    name: 'BookTopicDto',
    zodSchema: bookTopicSchema,
    kind: 'output',
    description: 'Single table-of-contents subtopic belonging to a curriculum book.',
  },
  {
    name: 'CreateBookTopicInputDto',
    zodSchema: createBookTopicSchema,
    kind: 'input',
    description: 'Payload to add a subtopic entry to a book table of contents.',
  },
  {
    name: 'UpdateBookTopicInputDto',
    zodSchema: updateBookTopicSchema,
    kind: 'input',
    description: 'Partial update payload for a book subtopic.',
  },
  {
    name: 'BulkReplaceBookTopicsInputDto',
    zodSchema: bulkReplaceBookTopicsSchema,
    kind: 'input',
    description: 'Atomically replace all subtopics of a book (max 200 topics).',
  },
  {
    name: 'LookupBookTopicsResponseDto',
    zodSchema: lookupBookTopicsResponseSchema,
    kind: 'output',
    description: 'Matched subtopics resolved from a page range for fast teacher session logging.',
  },
  {
    name: 'BookDto',
    zodSchema: bookSchema,
    kind: 'output',
    description: 'Curriculum module book summary scoped by grade, language, and code.',
  },
  {
    name: 'BookDetailDto',
    zodSchema: bookDetailSchema,
    kind: 'output',
    description: 'Curriculum book with its ordered table-of-contents subtopics.',
  },
  {
    name: 'PaginatedBooksResponseDto',
    zodSchema: paginatedBooksResponseSchema,
    kind: 'output',
    description: 'Paginated list of curriculum books.',
  },
  {
    name: 'CreateBookInputDto',
    zodSchema: createBookSchema,
    kind: 'input',
    description: 'Payload to create a new curriculum book (with optional inline subtopics).',
  },
  {
    name: 'UpdateBookInputDto',
    zodSchema: updateBookSchema,
    kind: 'input',
    description: 'Partial update payload for curriculum book metadata.',
  },
  {
    name: 'BulkDeleteBooksInputDto',
    zodSchema: bulkDeleteBooksSchema,
    kind: 'input',
    description: 'List of book UUIDs to delete in bulk (1–200 items).',
  },
  {
    name: 'BulkDeleteBooksResponseDto',
    zodSchema: bulkDeleteBooksResponseSchema,
    kind: 'output',
    description: 'Summary of deleted, blocked (still referenced by students), and missing book IDs.',
  },
  {
    name: 'ImportCurriculumCatalogInputDto',
    zodSchema: importCurriculumCatalogSchema,
    kind: 'input',
    description: 'Dual-TSV payload for importing MASTER BUKU and MASTER MATERI.',
  },
  {
    name: 'SyncCurriculumGoogleSheetInputDto',
    zodSchema: syncCurriculumGoogleSheetSchema,
    kind: 'input',
    description: 'Google Sheet source configuration for one-click curriculum catalog synchronization.',
  },
  {
    name: 'ImportCurriculumCatalogPreviewResponseDto',
    zodSchema: importCurriculumCatalogPreviewResponseSchema,
    kind: 'output',
    description: 'Dry-run diff, auto-fix suggestions, and row validation errors for catalog import/sync.',
  },
  {
    name: 'ImportCurriculumCatalogCommitResponseDto',
    zodSchema: importCurriculumCatalogCommitResponseSchema,
    kind: 'output',
    description: 'Summary of books and topics created/updated during catalog import/sync commit.',
  },

  // ---------------------------------------------------------------------------
  // Students & Parents
  // ---------------------------------------------------------------------------
  {
    name: 'ParentChildSummaryDto',
    zodSchema: parentChildSummarySchema,
    kind: 'output',
    description: 'Compact student summary displayed inside parent detail and sibling lists.',
  },
  {
    name: 'ParentMemberDto',
    zodSchema: parentMemberSchema,
    kind: 'output',
    description: 'Individual guardian login account belonging to a household (Mother, Father, Guardian).',
    fieldExamples: { fullName: 'Dewi Lestari' },
  },
  {
    name: 'CreateParentMemberInputDto',
    zodSchema: createParentMemberSchema,
    kind: 'input',
    description: 'Payload to create an additional guardian login account (Eager User Creation).',
    fieldExamples: { fullName: 'Hendra Pratama', relationship: 'FATHER' },
  },
  {
    name: 'UpdateParentMemberInputDto',
    zodSchema: updateParentMemberSchema,
    kind: 'input',
    description: 'Partial update payload for a guardian login account.',
    fieldExamples: { fullName: 'Dewi Lestari' },
  },
  {
    name: 'ParentDto',
    zodSchema: parentSchema,
    kind: 'output',
    description: 'Household summary supporting 1..5 guardian login accounts.',
  },
  {
    name: 'ParentDetailDto',
    zodSchema: parentDetailSchema,
    kind: 'output',
    description: 'Detailed household record including all guardian accounts and linked children.',
  },
  {
    name: 'PaginatedParentsResponseDto',
    zodSchema: paginatedParentsResponseSchema,
    kind: 'output',
    description: 'Paginated list of parent households.',
  },
  {
    name: 'RemoveParentMemberResponseDto',
    zodSchema: removeParentMemberResponseSchema,
    kind: 'output',
    description: 'Updated household detail and optionally promoted primary contact after removing a guardian.',
  },
  {
    name: 'ParentMeResponseDto',
    zodSchema: parentMeResponseSchema,
    kind: 'output',
    description: 'Authenticated parent self-service profile with co-guardians and children balances.',
  },
  {
    name: 'CreateParentInputDto',
    zodSchema: createParentSchema,
    kind: 'input',
    description: 'Payload to create a household and 1..5 guardian login accounts atomically.',
  },
  {
    name: 'UpdateParentInputDto',
    zodSchema: updateParentSchema,
    kind: 'input',
    description: 'Partial update payload for household-level information.',
  },
  {
    name: 'StudentDto',
    zodSchema: studentSchema,
    kind: 'output',
    description: 'Student summary record including branch, household, active curriculum grade, and balances.',
  },
  {
    name: 'StudentDetailDto',
    zodSchema: studentDetailSchema,
    kind: 'output',
    description: 'Detailed student profile with parent household members, siblings, and signed UPT worksheet URL.',
  },
  {
    name: 'PaginatedStudentsResponseDto',
    zodSchema: paginatedStudentsResponseSchema,
    kind: 'output',
    description: 'Paginated list of students scoped by RLS and role.',
  },
  {
    name: 'CreateStudentInputDto',
    zodSchema: createStudentSchema,
    kind: 'input',
    description:
      'Payload to enroll a new student. Provide exactly one of `parentId` (existing household) or `newParent` (inline household creation).',
  },
  {
    name: 'UpdateStudentInputDto',
    zodSchema: updateStudentSchema,
    kind: 'input',
    description: 'Partial update payload for student profile, primary teacher, UPT placement, or curriculum grade.',
  },

  // ---------------------------------------------------------------------------
  // Student Sync
  // ---------------------------------------------------------------------------
  {
    name: 'StudentSyncCapabilitiesResponseDto',
    zodSchema: studentSyncCapabilitiesResponseSchema,
    kind: 'output',
    description: 'Runtime availability of Google Sheets integration and AI column/cleaning assist.',
  },
  {
    name: 'StudentSyncProfileDto',
    zodSchema: studentSyncProfileSchema,
    kind: 'output',
    description: 'Saved branch Google Sheet sync profile and column mapping.',
  },
  {
    name: 'StudentSyncRunDto',
    zodSchema: studentSyncRunSchema,
    kind: 'output',
    description: 'Historical execution summary of a student sync commit run.',
  },
  {
    name: 'StudentSyncProfileWithRunsResponseDto',
    zodSchema: studentSyncProfileWithRunsSchema,
    kind: 'output',
    description: 'Saved branch sync profile together with recent sync runs.',
  },
  {
    name: 'UpsertStudentSyncProfileInputDto',
    zodSchema: upsertStudentSyncProfileSchema,
    kind: 'input',
    description: 'Create or update the branch student sync mapping profile.',
  },
  {
    name: 'GoogleSheetInspectInputDto',
    zodSchema: googleSheetInspectInputSchema,
    kind: 'input',
    description: 'Google Sheet URL or spreadsheet ID to inspect (read-only).',
  },
  {
    name: 'GoogleSheetInspectResponseDto',
    zodSchema: googleSheetInspectResponseSchema,
    kind: 'output',
    description: 'Spreadsheet title, auth mode used, and tab metadata.',
  },
  {
    name: 'ExtractSyncSourceInputDto',
    zodSchema: extractSyncSourceInputSchema,
    kind: 'input',
    description: 'JSON extraction payload for `GOOGLE_SHEET` or `PASTE` tabular data.',
  },
  {
    name: 'ExtractSyncSourceMultipartInputDto',
    kind: 'input',
    description: 'Multipart form-data payload for uploading `.xlsx`, `.csv`, or `.tsv` files.',
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Spreadsheet file (`.xlsx`, `.csv`, or `.tsv`) to extract.',
          example: 'data-siswa-tki.xlsx',
        },
        branchId: {
          type: 'string',
          format: 'uuid',
          description: 'Optional target branch UUID (global roles only).',
          example: SAMPLE_IDS.branchTki,
        },
        sheetName: {
          type: 'string',
          maxLength: 120,
          description: 'Optional Excel worksheet tab name.',
          example: 'Data Siswa Aktif',
        },
        headerRowIndex: {
          type: 'integer',
          minimum: 1,
          maximum: 20,
          description: 'Optional 1-based row index containing column headers.',
          example: 1,
        },
      },
    },
  },
  {
    name: 'ExtractSyncSourceResponseDto',
    zodSchema: extractSyncSourceResponseSchema,
    kind: 'output',
    description: 'Extracted header row, data matrix, and heuristic column mapping suggestions.',
  },
  {
    name: 'AiSuggestMappingInputDto',
    zodSchema: aiSuggestMappingInputSchema,
    kind: 'input',
    description: 'Spreadsheet headers and sample rows sent to AI mapping assistant.',
  },
  {
    name: 'AiSuggestMappingResponseDto',
    zodSchema: aiSuggestMappingResponseSchema,
    kind: 'output',
    description: 'Suggested canonical column mapping with fallback info when AI is unavailable.',
  },
  {
    name: 'StudentSyncPreviewInputDto',
    zodSchema: studentSyncPreviewInputSchema,
    kind: 'input',
    description: 'Raw extracted rows, column mapping, and optional manual row overrides for dry-run diffing.',
  },
  {
    name: 'StudentSyncPreviewResponseDto',
    zodSchema: studentSyncPreviewResponseSchema,
    kind: 'output',
    description: 'Row-by-row diff preview, auto-fixes, warnings, confirmations, and missing-in-sheet students.',
  },
  {
    name: 'StudentSyncCommitInputDto',
    zodSchema: studentSyncCommitInputSchema,
    kind: 'input',
    description: 'Approved sync rows to persist transactionally per row.',
  },
  {
    name: 'StudentSyncCommitResponseDto',
    zodSchema: studentSyncCommitResponseSchema,
    kind: 'output',
    description: 'Transactional commit results summary and per-row outcomes.',
  },

  // ---------------------------------------------------------------------------
  // Storage & Web Push
  // ---------------------------------------------------------------------------
  {
    name: 'StorageObjectDto',
    zodSchema: storageObjectSchema,
    kind: 'output',
    description: 'Persisted S3 object storage metadata record.',
  },
  {
    name: 'UploadStorageMultipartInputDto',
    kind: 'input',
    description: 'Multipart form-data payload for uploading an image or document to S3 Object Storage (IDrive e2).',
    schema: {
      type: 'object',
      required: ['file', 'category'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: `Binary file payload (max ${Math.round(MAX_STORAGE_UPLOAD_BYTES / (1024 * 1024))} MB).`,
          example: 'lembar-upt-bima.pdf',
        },
        category: {
          type: 'string',
          enum: [...STORAGE_CATEGORIES],
          description: 'Asset category governing allowed MIME types and RBAC permissions.',
          example: 'UPT_WORKSHEET',
        },
        branchId: {
          type: 'string',
          format: 'uuid',
          nullable: true,
          description: 'Target branch UUID (required for global roles when uploading branch-scoped categories).',
          example: SAMPLE_IDS.branchTki,
        },
      },
    },
  },
  {
    name: 'UploadStorageResponseDto',
    zodSchema: uploadStorageResponseSchema,
    kind: 'output',
    description: 'Uploaded object metadata enriched with a temporary presigned GET URL.',
  },
  {
    name: 'PresignedUrlResponseDto',
    zodSchema: presignedUrlResponseSchema,
    kind: 'output',
    description: 'Short-lived presigned GET URL for viewing or downloading an asset.',
  },
  {
    name: 'VapidPublicKeyResponseDto',
    zodSchema: vapidPublicKeyResponseSchema,
    kind: 'output',
    description: 'Server Web Push enablement status and VAPID public key.',
  },
  {
    name: 'PushSubscriptionInputDto',
    zodSchema: pushSubscriptionInputSchema,
    kind: 'input',
    description: 'Browser Web Push API subscription payload to register for a parent device.',
  },
  {
    name: 'PushSubscriptionDeleteInputDto',
    zodSchema: pushSubscriptionDeleteSchema,
    kind: 'input',
    description: 'Push subscription endpoint URL to deactivate/remove.',
  },
  {
    name: 'PushSubscriptionStatusResponseDto',
    zodSchema: pushSubscriptionStatusResponseSchema,
    kind: 'output',
    description: 'Active device subscription status for the authenticated parent.',
  },
  {
    name: 'PushTestResponseDto',
    zodSchema: pushTestResponseSchema,
    kind: 'output',
    description: 'Delivery summary of a Web Push test notification.',
  },

  // ---------------------------------------------------------------------------
  // WhatsApp & Notifications
  // ---------------------------------------------------------------------------
  {
    name: 'WhatsappSessionDto',
    zodSchema: whatsappSessionDtoSchema,
    kind: 'output',
    description: 'WAHA WhatsApp session status for a branch.',
  },
  {
    name: 'ListWhatsappSessionsResponseDto',
    zodSchema: listWhatsappSessionsResponseSchema,
    kind: 'output',
    description: 'WAHA runtime diagnostics plus accessible branch sessions.',
  },
  {
    name: 'InitWhatsappSessionInputDto',
    zodSchema: initWhatsappSessionSchema,
    kind: 'input',
    description: 'Optional session name and engine configuration when creating/updating a branch WAHA session.',
  },
  {
    name: 'WhatsappQrResponseDto',
    zodSchema: whatsappQrResponseSchema,
    kind: 'output',
    description: 'QR code payload used to link a branch WhatsApp device.',
  },
  {
    name: 'RequestPairingCodeInputDto',
    zodSchema: requestPairingCodeSchema,
    kind: 'input',
    description: 'Branch WhatsApp phone number to generate an 8-digit remote pairing code.',
  },
  {
    name: 'PairingCodeResponseDto',
    zodSchema: pairingCodeResponseSchema,
    kind: 'output',
    description: 'Generated WAHA 8-digit pairing code.',
  },
  {
    name: 'TestOtpMessageInputDto',
    zodSchema: testOtpMessageSchema,
    kind: 'input',
    description: 'Destination phone number and optional test message text.',
  },
  {
    name: 'TestOtpMessageResponseDto',
    kind: 'output',
    description: 'Result of dispatching a connectivity/OTP test message via WAHA.',
    schema: {
      type: 'object',
      required: ['ok', 'sessionName', 'wahaMessageId'],
      properties: {
        ok: { type: 'boolean', enum: [true], example: true },
        sessionName: { type: 'string', example: 'sakura-tki' },
        wahaMessageId: {
          type: 'string',
          nullable: true,
          example: 'true_6281234567890@c.us_3EB0A1B2C3D4',
        },
      },
    },
  },
  {
    name: 'SyncWahaMessagesResponseDto',
    zodSchema: syncWahaMessagesResponseSchema,
    kind: 'output',
    description: 'Summary of chats scanned and messages imported during WAHA pull fallback.',
  },
  {
    name: 'WhatsappReadinessResponseDto',
    zodSchema: whatsappReadinessResponseSchema,
    kind: 'output',
    description: 'Aggregated readiness checks for WAHA Core, webhooks, sessions, and Parents PWA OTP.',
  },
  {
    name: 'WhatsappTemplateDto',
    zodSchema: whatsappTemplateDtoSchema,
    kind: 'output',
    description: 'Global or branch-specific WhatsApp message template.',
  },
  {
    name: 'CreateWhatsappTemplateInputDto',
    zodSchema: createWhatsappTemplateSchema,
    kind: 'input',
    description: 'Payload to create a new WhatsApp message template.',
  },
  {
    name: 'UpdateWhatsappTemplateInputDto',
    zodSchema: updateWhatsappTemplateSchema,
    kind: 'input',
    description: 'Partial update payload for a WhatsApp message template.',
  },
  {
    name: 'PreviewWhatsappTemplateInputDto',
    zodSchema: previewWhatsappTemplateSchema,
    kind: 'input',
    description: 'Context identifiers or explicit variables to preview template interpolation.',
  },
  {
    name: 'PreviewWhatsappTemplateResponseDto',
    zodSchema: previewWhatsappTemplateResponseSchema,
    kind: 'output',
    description: 'Rendered message preview alongside used and missing template variables.',
  },
  {
    name: 'WhatsappConversationDto',
    zodSchema: whatsappConversationDtoSchema,
    kind: 'output',
    description: 'Two-way WhatsApp conversation summary record.',
  },
  {
    name: 'WhatsappConversationDetailDto',
    zodSchema: whatsappConversationDetailSchema,
    kind: 'output',
    description: 'Detailed WhatsApp conversation enriched with linked student summaries.',
  },
  {
    name: 'PaginatedWhatsappConversationsResponseDto',
    zodSchema: paginatedWhatsappConversationsResponseSchema,
    kind: 'output',
    description: 'Paginated list of WhatsApp conversations.',
  },
  {
    name: 'WhatsappMessageDto',
    zodSchema: whatsappMessageDtoSchema,
    kind: 'output',
    description: 'Single inbound or outbound WhatsApp message record.',
  },
  {
    name: 'PaginatedWhatsappMessagesResponseDto',
    zodSchema: paginatedWhatsappMessagesResponseSchema,
    kind: 'output',
    description: 'Paginated message history within a conversation.',
  },
  {
    name: 'RelinkConversationInputDto',
    zodSchema: relinkConversationSchema,
    kind: 'input',
    description: 'Link an unknown WhatsApp conversation to an existing registered parent household.',
  },
  {
    name: 'SendWhatsappMessageInputDto',
    zodSchema: sendWhatsappMessageSchema,
    kind: 'input',
    description:
      'Send an outbound WhatsApp message using either `TEMPLATE` or `CUSTOM` mode. Supply at least one target (`conversationId`, `parentMemberId`, or `phoneWhatsapp`).',
  },
  {
    name: 'SendWhatsappMessageResponseDto',
    zodSchema: sendWhatsappMessageResponseSchema,
    kind: 'output',
    description: 'Updated conversation summary and persisted outbound message record.',
  },
  {
    name: 'WahaWebhookEnvelopeInputDto',
    kind: 'input',
    description: 'Inbound webhook payload delivered by WAHA Core (verified via `X-Webhook-Hmac` HMAC-SHA512).',
    schema: {
      type: 'object',
      properties: {
        event: {
          type: 'string',
          description: 'WAHA webhook event type (e.g. `message`, `message.ack`, `session.status`).',
          example: 'message',
        },
        session: {
          type: 'string',
          description: 'WAHA session identifier mapped to a SAKURA branch.',
          example: 'sakura-tki',
        },
        engine: {
          type: 'string',
          description: 'WAHA engine name.',
          example: 'NOWEB',
        },
        payload: {
          type: 'object',
          additionalProperties: true,
          description: 'Event-specific payload emitted by WAHA Core.',
          example: {
            id: 'false_6281234567890@c.us_3EB0C1D2',
            from: '6281234567890@c.us',
            body: 'LOGIN',
            timestamp: 1764574200,
          },
        },
      },
    },
  },
  {
    name: 'WahaWebhookResponseDto',
    kind: 'output',
    description: 'Webhook acknowledgment (ignored unknown sessions still return `ok: true`).',
    schema: {
      type: 'object',
      required: ['ok'],
      properties: {
        ok: { type: 'boolean', enum: [true], example: true },
        ignored: { type: 'boolean', example: false },
        reason: { type: 'string', example: 'PROCESSED' },
      },
    },
  },
  {
    name: 'StaffNotificationDto',
    zodSchema: staffNotificationDtoSchema,
    kind: 'output',
    description: 'In-app staff notification entry (inbound WA messages or session disconnects).',
  },
  {
    name: 'PaginatedStaffNotificationsResponseDto',
    zodSchema: paginatedStaffNotificationsResponseSchema,
    kind: 'output',
    description: 'Paginated staff notification list.',
  },
  {
    name: 'UnreadCountResponseDto',
    zodSchema: unreadCountResponseSchema,
    kind: 'output',
    description: 'Unread staff notification badge counter.',
  },
  {
    name: 'MarkAllNotificationsReadResponseDto',
    kind: 'output',
    description: 'Number of unread notifications transitioned to read state.',
    schema: {
      type: 'object',
      required: ['updated'],
      properties: {
        updated: { type: 'integer', minimum: 0, example: 4 },
      },
    },
  },
  {
    name: 'BetterAuthProxyPayloadDto',
    kind: 'input',
    description: 'Opaque pass-through JSON payload forwarded directly to Better Auth handler (Google OAuth2 / session routes).',
    schema: {
      type: 'object',
      additionalProperties: true,
      example: {
        provider: 'google',
        callbackURL: 'https://admin.sakamoto.id/auth/callback',
      },
    },
  },
  {
    name: 'BetterAuthProxyResponseDto',
    kind: 'output',
    description: 'Opaque pass-through response emitted by Better Auth (JSON body or HTTP 302 redirect).',
    schema: {
      type: 'object',
      additionalProperties: true,
      example: {
        url: 'https://accounts.google.com/o/oauth2/v2/auth?client_id=sakura',
        redirect: true,
      },
    },
  },
  {
    name: 'SampleTimestampHintDto',
    kind: 'shared',
    description: 'Documentation reference schema showing SAKURA UTC ISO-8601 timestamp format (presented as `Asia/Jakarta` / WIB at UI boundaries).',
    schema: {
      type: 'object',
      properties: {
        createdAt: { type: 'string', format: 'date-time', example: SAMPLE_TIMESTAMPS.createdAt },
        joinedDate: { type: 'string', format: 'date', example: SAMPLE_TIMESTAMPS.joinedDate },
      },
    },
  },
];

/**
 * Compiles all registered `NamedSchemaDefinition` items into OpenAPI 3.0.3 component schemas.
 */
export function buildComponentSchemas(): Record<string, SchemaObject> {
  const result: Record<string, SchemaObject> = {};

  for (const def of SCHEMA_DEFINITIONS) {
    let schemaObj: SchemaObject;
    if (def.zodSchema) {
      schemaObj = zodToOpenApiSchema(def.zodSchema, {
        schemaName: def.name,
        fieldExamples: def.fieldExamples,
        withExamples: true,
        kind: def.kind ?? 'shared',
      });
    } else if (def.schema) {
      schemaObj = structuredClone(def.schema);
    } else {
      throw new Error(`OpenAPI schema definition "${def.name}" must specify zodSchema or schema.`);
    }

    if (def.description) {
      schemaObj.description = def.description;
    }
    if (def.example !== undefined) {
      schemaObj.example = def.example;
    }

    result[def.name] = schemaObj;
  }

  return result;
}
