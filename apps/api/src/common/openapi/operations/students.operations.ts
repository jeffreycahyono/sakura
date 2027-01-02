import {
  listParentsQuerySchema,
  listStudentsQuerySchema,
  parentMemberParamsSchema,
  uuidParamSchema,
} from '@sakura/shared';
import type { OpenApiOperationSpec } from '../types';
import { AUTH_401, ROLE_403, VALIDATION_400, stdErrors } from './helpers';

export const STUDENTS_OPERATIONS: readonly OpenApiOperationSpec[] = [
  // ---------------------------------------------------------------------------
  // Parents
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/parents',
    tag: 'Parents',
    operationId: 'listParents',
    summary: 'List parent households with multi-login guardians',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.',
      'Branch-scoped roles only view households in their own branch via RLS.',
    ],
    relatedEndpoints: [
      'Next step: Inspect full household via `GET /api/v1/parents/{id}` (`getParentById`).',
      'Enroll student into existing household: Pass `parentId` to `POST /api/v1/students` (`createStudent`).',
    ],
    sideEffects: ['Read-only; returns `data: []` when no households match filters.'],
    queryParamsSchema: listParentsQuerySchema,
    responses: {
      '200': {
        description: 'Paginated parent households.',
        schemaRef: 'PaginatedParentsResponseDto',
        links: {
          getParentById: {
            operationId: 'getParentById',
            parameters: { id: '$response.body#/data/0/id' },
          },
        },
      },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/parents/me',
    tag: 'Parents',
    operationId: 'getCurrentParentProfile',
    summary: 'Get authenticated parent household and children',
    prerequisites: ['Authenticated role: `PARENT`.'],
    relatedEndpoints: [
      'Prerequisite: Authenticate via `POST /api/v1/auth/wa-otp/verify` (`verifyWaOtp`), `POST /api/v1/auth/wa-magic/verify` (`verifyWaMagicLink`), or Google OAuth2 (`handleBetterAuth`).',
      'Next step: View specific child detail via `GET /api/v1/students/{id}` (`getStudentById`).',
    ],
    sideEffects: ['Read-only; scoped strictly to the authenticated guardian household.'],
    responses: {
      '200': {
        description: 'Parent household, co-guardians, and children with session/reward balances.',
        schemaRef: 'ParentMeResponseDto',
        links: {
          getChildDetail: {
            operationId: 'getStudentById',
            parameters: { id: '$response.body#/children/0/id' },
          },
        },
      },
      ...stdErrors({
        '401': AUTH_401,
        '403': `${ROLE_403} (requires \`PARENT\`).`,
        '404': 'Parent household record missing (`PARENT_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/parents/{id}',
    tag: 'Parents',
    operationId: 'getParentById',
    summary: 'Get household detail with all guardian accounts and children',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER` (branch-scoped via RLS).',
    ],
    relatedEndpoints: [
      'Prerequisite: List IDs via `GET /api/v1/parents` (`listParents`).',
      'Next step: Add another guardian login via `POST /api/v1/parents/{id}/members` (`addParentMember`) or enroll child via `POST /api/v1/students` (`createStudent`).',
    ],
    sideEffects: ['Read-only.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Parent household UUID.' },
    responses: {
      '200': {
        description: 'Full household detail including guardians and linked children.',
        schemaRef: 'ParentDetailDto',
        links: {
          addParentMember: {
            operationId: 'addParentMember',
            parameters: { id: '$response.body#/id' },
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Household not found (`PARENT_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/parents',
    tag: 'Parents',
    operationId: 'createParent',
    summary: 'Create parent household and 1–5 guardian accounts',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.',
      'Global roles must provide `branchId`; `BRANCH_ADMIN` is locked to their own branch.',
      'Implements **Eager User Creation**: atomically creates `users` (`role = PARENT`) + `parents` + `parent_members` (1–5 members, unique emails/phones).',
    ],
    relatedEndpoints: [
      'Next step: Enroll a child under this household using `POST /api/v1/students` (`createStudent`).',
    ],
    sideEffects: ['Single DB transaction; rolls back all created `users` if any insert fails.'],
    requestBody: { schemaRef: 'CreateParentInputDto' },
    responses: {
      '201': {
        description: 'Household and guardian login accounts created.',
        schemaRef: 'ParentDetailDto',
        links: {
          getParentById: {
            operationId: 'getParentById',
            parameters: { id: '$response.body#/id' },
          },
          addParentMember: {
            operationId: 'addParentMember',
            parameters: { id: '$response.body#/id' },
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '409': 'Guardian email or WhatsApp phone already registered (`USER_EMAIL_EXISTS` / `USER_PHONE_EXISTS`).',
        '422': 'Missing `branchId` for global role or invalid guardian list.',
      }),
    },
  },
  {
    method: 'patch',
    path: '/api/v1/parents/{id}',
    tag: 'Parents',
    operationId: 'updateParent',
    summary: 'Update household-level contact and address info',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).'],
    relatedEndpoints: [
      'Prerequisite: Fetch current household via `GET /api/v1/parents/{id}` (`getParentById`).',
      'Related: To change guardian email/phone/relationship, use `PATCH /api/v1/parents/{id}/members/{memberId}` (`updateParentMember`).',
    ],
    sideEffects: ['Updates `parents` household fields without modifying individual guardian logins.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Parent household UUID.' },
    requestBody: { schemaRef: 'UpdateParentInputDto' },
    responses: {
      '200': { description: 'Household updated.', schemaRef: 'ParentDetailDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Household not found (`PARENT_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/parents/{id}/members',
    tag: 'Parents',
    operationId: 'addParentMember',
    summary: 'Add an additional guardian login account to a household',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'Household cannot exceed 5 guardian members.',
    ],
    relatedEndpoints: [
      'Prerequisite: Verify household via `GET /api/v1/parents/{id}` (`getParentById`).',
    ],
    sideEffects: ['Atomically creates a `PARENT` user row and links it to the household. Demotes previous primary contact if `isPrimaryContact: true`.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Parent household UUID.' },
    requestBody: { schemaRef: 'CreateParentMemberInputDto' },
    responses: {
      '201': { description: 'Guardian added; returns refreshed household detail.', schemaRef: 'ParentDetailDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Household not found (`PARENT_NOT_FOUND`).',
        '409': 'Email or phone already registered (`USER_EMAIL_EXISTS` / `USER_PHONE_EXISTS`).',
        '422': 'Maximum 5 guardian members per household exceeded.',
      }),
    },
  },
  {
    method: 'patch',
    path: '/api/v1/parents/{id}/members/{memberId}',
    tag: 'Parents',
    operationId: 'updateParentMember',
    summary: 'Update a guardian login account in a household',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).'],
    relatedEndpoints: [
      'Prerequisite: Retrieve `memberId` from `GET /api/v1/parents/{id}` (`getParentById`).',
    ],
    sideEffects: ['Promoting a member to `isPrimaryContact: true` unsets the previous primary contact.', 'Setting `receiveWaNotifications: false` blocks non-forced outbound WA messages.'],
    pathParamsSchema: parentMemberParamsSchema,
    requestBody: { schemaRef: 'UpdateParentMemberInputDto' },
    responses: {
      '200': { description: 'Guardian updated; returns refreshed household detail.', schemaRef: 'ParentDetailDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Household or guardian member not found (`PARENT_NOT_FOUND` / `PARENT_MEMBER_NOT_FOUND`).',
        '409': 'Email or phone conflict (`USER_EMAIL_EXISTS` / `USER_PHONE_EXISTS`).',
      }),
    },
  },
  {
    method: 'delete',
    path: '/api/v1/parents/{id}/members/{memberId}',
    tag: 'Parents',
    operationId: 'removeParentMember',
    summary: 'Remove a guardian account from a household',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'Cannot remove the last remaining guardian (`422 CANNOT_REMOVE_LAST_PARENT_MEMBER`).',
    ],
    relatedEndpoints: [
      'Prerequisite: Fetch `memberId` from `GET /api/v1/parents/{id}` (`getParentById`).',
    ],
    sideEffects: ['Automatically promotes another remaining member to `isPrimaryContact: true` if the removed member was primary.'],
    pathParamsSchema: parentMemberParamsSchema,
    responses: {
      '200': {
        description: 'Guardian removed; returns updated household and any promoted primary member.',
        schemaRef: 'RemoveParentMemberResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Household or guardian member not found.',
        '422': 'Cannot delete the last guardian in a household (`CANNOT_REMOVE_LAST_PARENT_MEMBER`).',
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // Students
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/students',
    tag: 'Students',
    operationId: 'listStudents',
    summary: 'List students scoped by RLS and role',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, `TEACHER`, or `PARENT`.',
      'Teachers can read all branch students (Teacher Backup Mode) or filter with `onlyMyStudents=true`.',
      'Parents strictly see only their own linked children.',
    ],
    relatedEndpoints: [
      'Next step: Fetch full profile, siblings, and UPT worksheet URL via `GET /api/v1/students/{id}` (`getStudentById`).',
      'Bulk onboarding: Use the `/api/v1/students/sync/*` workflow starting at `POST /api/v1/students/sync/extract` (`extractStudentSyncSource`).',
    ],
    sideEffects: ['Read-only; returns `data: []` when no students match filters.'],
    queryParamsSchema: listStudentsQuerySchema,
    responses: {
      '200': {
        description: 'Paginated students.',
        schemaRef: 'PaginatedStudentsResponseDto',
        links: {
          getStudentById: {
            operationId: 'getStudentById',
            parameters: { id: '$response.body#/data/0/id' },
          },
        },
      },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/students/{id}',
    tag: 'Students',
    operationId: 'getStudentById',
    summary: 'Get student detail with family, siblings, and UPT link',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, `TEACHER`, or `PARENT`.',
      'Parents can only access students linked to their household.',
    ],
    relatedEndpoints: [
      'Prerequisite: Discover IDs via `GET /api/v1/students` (`listStudents`) or `GET /api/v1/parents/me` (`getCurrentParentProfile`).',
      'Next step: Update student via `PATCH /api/v1/students/{id}` (`updateStudent`).',
    ],
    sideEffects: ['Generates a temporary presigned GET URL for `uptWorksheetUrl` when present.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Student UUID.' },
    extraParameters: [
      {
        name: 'includeDeleted',
        in: 'query',
        required: false,
        description: 'Set `true` or `1` to fetch a soft-deleted student record.',
        schema: { type: 'boolean', default: false, example: false },
        example: false,
      },
    ],
    responses: {
      '200': {
        description: 'Full student profile with household, siblings, and signed UPT URL.',
        schemaRef: 'StudentDetailDto',
        links: {
          updateStudent: {
            operationId: 'updateStudent',
            parameters: { id: '$response.body#/id' },
          },
          getParentById: {
            operationId: 'getParentById',
            parameters: { id: '$response.body#/parentId' },
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Student not found or soft-deleted (`STUDENT_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/students',
    tag: 'Students',
    operationId: 'createStudent',
    summary: 'Enroll a new student',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.',
      'Provide exactly one of `parentId` (existing household in same branch) or `newParent` (inline atomic creation).',
      '`formalSchoolGrade` must match `schoolLevel`; `bookLanguage` must be allowed for `schoolLevel`; `isUptExempt: true` forbids `uptTestedAt`.',
      'If `primaryTeacherId` is supplied, the user must be an active `TEACHER` in the same branch.',
    ],
    relatedEndpoints: [
      'Prerequisites: `GET /api/v1/curriculum/grades` (`listCurriculumGrades`), optional `GET /api/v1/parents` (`listParents`), optional `POST /api/v1/storage/upload` (`uploadStorageObject`) for UPT worksheet.',
      'Next step: View full record via `GET /api/v1/students/{id}` (`getStudentById`).',
    ],
    sideEffects: ['Optionally creates `users` + `parents` + `parent_members` atomically when `newParent` is passed.'],
    requestBody: { schemaRef: 'CreateStudentInputDto' },
    responses: {
      '201': {
        description: 'Student enrolled.',
        schemaRef: 'StudentDetailDto',
        links: {
          getStudentById: {
            operationId: 'getStudentById',
            parameters: { id: '$response.body#/id' },
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Referenced parent, grade, or starting book not found.',
        '409': 'NIS already exists (`STUDENT_NIS_EXISTS`) or inline guardian email/phone conflict.',
        '422': 'Domain invariant failed (grade/level mismatch, invalid primary teacher, inactive starting book, or parent branch mismatch).',
      }),
    },
  },
  {
    method: 'patch',
    path: '/api/v1/students/{id}',
    tag: 'Students',
    operationId: 'updateStudent',
    summary: 'Update student profile, teacher, UPT, or grade',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
    ],
    relatedEndpoints: [
      'Prerequisite: Fetch existing profile via `GET /api/v1/students/{id}` (`getStudentById`).',
    ],
    sideEffects: ['Re-validates UPT placement, grade/level alignment, and primary teacher branch membership.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Student UUID.' },
    requestBody: { schemaRef: 'UpdateStudentInputDto' },
    responses: {
      '200': { description: 'Student updated.', schemaRef: 'StudentDetailDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Student not found (`STUDENT_NOT_FOUND`).',
        '409': 'NIS already assigned to another student (`STUDENT_NIS_EXISTS`).',
        '422': 'Domain invariant violation.',
      }),
    },
  },
  {
    method: 'delete',
    path: '/api/v1/students/{id}',
    tag: 'Students',
    operationId: 'deleteStudent',
    summary: 'Soft-delete a student record',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).'],
    relatedEndpoints: [
      'Undo action: Restore via `POST /api/v1/students/{id}/restore` (`restoreStudent`).',
    ],
    sideEffects: ['Sets `deletedAt` timestamp; record remains hidden unless `includeDeleted=true`.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Student UUID.' },
    responses: {
      '204': { description: 'Student soft-deleted.' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Student not found (`STUDENT_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/students/{id}/restore',
    tag: 'Students',
    operationId: 'restoreStudent',
    summary: 'Restore a soft-deleted student record',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'Target student must currently be soft-deleted (`deletedAt IS NOT NULL`).',
    ],
    relatedEndpoints: [
      'Prerequisite: Inspect soft-deleted students via `GET /api/v1/students?includeDeleted=true` (`listStudents`).',
    ],
    sideEffects: ['Clears `deletedAt` so the student reappears in active listings.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Soft-deleted student UUID.' },
    responses: {
      '200': { description: 'Student restored.', schemaRef: 'StudentDetailDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Deleted student not found (`STUDENT_NOT_FOUND`).',
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // Student Sync
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/students/sync/capabilities',
    tag: 'Student Sync',
    operationId: 'getStudentSyncCapabilities',
    summary: 'Check Google Sheets and AI sync capabilities',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.'],
    relatedEndpoints: [
      'Next step: Load saved mapping via `GET /api/v1/students/sync/profile` (`getStudentSyncProfile`).',
    ],
    sideEffects: ['Read-only runtime check of service account credentials and AI assist availability.'],
    responses: {
      '200': {
        description: 'Google Sheets and AI assist status.',
        schemaRef: 'StudentSyncCapabilitiesResponseDto',
      },
      ...stdErrors({ '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/students/sync/profile',
    tag: 'Student Sync',
    operationId: 'getStudentSyncProfile',
    summary: 'Get saved sheet mapping profile and recent sync runs',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.'],
    relatedEndpoints: [
      'Next step: Save or update mapping via `PUT /api/v1/students/sync/profile` (`saveStudentSyncProfile`).',
    ],
    sideEffects: ['Read-only; returns `profile: null` if not configured yet and `recentRuns: []` if no runs exist.'],
    extraParameters: [
      {
        name: 'branchId',
        in: 'query',
        required: false,
        description: 'Optional target branch UUID (for global roles `SUPER_ADMIN` / `OWNER`).',
        schema: { type: 'string', format: 'uuid' },
        example: '11111111-1111-4111-8111-111111111101',
      },
    ],
    responses: {
      '200': {
        description: 'Branch sync profile and recent runs.',
        schemaRef: 'StudentSyncProfileWithRunsResponseDto',
      },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'put',
    path: '/api/v1/students/sync/profile',
    tag: 'Student Sync',
    operationId: 'saveStudentSyncProfile',
    summary: 'Save branch Google Sheet and column mapping profile',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.'],
    relatedEndpoints: [
      'Prerequisite: Discover tabs via `POST /api/v1/students/sync/google-sheet/inspect` (`inspectStudentSyncGoogleSheet`) and map columns via `POST /api/v1/students/sync/ai-suggest-mapping` (`suggestStudentSyncMapping`).',
    ],
    sideEffects: ['Upserts branch sync profile for reuse on future imports.'],
    requestBody: { schemaRef: 'UpsertStudentSyncProfileInputDto' },
    responses: {
      '200': { description: 'Sync profile saved.', schemaRef: 'StudentSyncProfileDto' },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/students/sync/google-sheet/inspect',
    tag: 'Student Sync',
    operationId: 'inspectStudentSyncGoogleSheet',
    summary: 'Inspect Google Sheet metadata and worksheet tabs',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.'],
    relatedEndpoints: [
      'Next step: Extract rows from the chosen tab using `POST /api/v1/students/sync/extract` (`extractStudentSyncSource`).',
    ],
    sideEffects: ['Read-only upstream fetch via Google Service Account or public CSV fallback.'],
    requestBody: { schemaRef: 'GoogleSheetInspectInputDto' },
    responses: {
      '200': {
        description: 'Spreadsheet title, auth mode, and tabs.',
        schemaRef: 'GoogleSheetInspectResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '422': 'Invalid Google Sheet URL or inaccessible spreadsheet.',
        '502': 'Google Sheets upstream error.',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/students/sync/extract',
    tag: 'Student Sync',
    operationId: 'extractStudentSyncSource',
    summary: 'Extract table rows from Sheet, file upload, or paste',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.',
      'Supports either `application/json` (`GOOGLE_SHEET` / `PASTE`) or `multipart/form-data` (`.xlsx` / `.csv` / `.tsv` upload).',
    ],
    relatedEndpoints: [
      'Next step (optional): Refine column mapping via `POST /api/v1/students/sync/ai-suggest-mapping` (`suggestStudentSyncMapping`).',
      'Next step: Run dry-run diff via `POST /api/v1/students/sync/preview` (`previewStudentSync`).',
    ],
    sideEffects: ['In-memory parsing only — writes no database changes.'],
    requestBody: {
      required: true,
      description: 'JSON payload for Google Sheet / pasted text, OR multipart upload for Excel/CSV/TSV files.',
      contentTypes: {
        'application/json': { schemaRef: 'ExtractSyncSourceInputDto' },
        'multipart/form-data': { schemaRef: 'ExtractSyncSourceMultipartInputDto' },
      },
    },
    responses: {
      '200': {
        description: 'Extracted headers, rows, and heuristic column mapping.',
        schemaRef: 'ExtractSyncSourceResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '422': 'Unsupported file type, file too large (`SYNC_FILE_TOO_LARGE`), or invalid source input (`VALIDATION_ERROR`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/students/sync/ai-suggest-mapping',
    tag: 'Student Sync',
    operationId: 'suggestStudentSyncMapping',
    summary: 'Suggest column mapping using AI assist',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.'],
    relatedEndpoints: [
      'Prerequisite: Extract `headers` and sample rows via `POST /api/v1/students/sync/extract` (`extractStudentSyncSource`).',
      'Next step: Pass mapping to `POST /api/v1/students/sync/preview` (`previewStudentSync`).',
    ],
    sideEffects: ['Gracefully falls back to rule-based heuristic mapping when AI assist is unconfigured or unavailable (`usedAi: false`).'],
    requestBody: { schemaRef: 'AiSuggestMappingInputDto' },
    responses: {
      '200': {
        description: 'Suggested canonical column mapping.',
        schemaRef: 'AiSuggestMappingResponseDto',
      },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/students/sync/preview',
    tag: 'Student Sync',
    operationId: 'previewStudentSync',
    summary: 'Simulate student sync diff, auto-fixes, and conflicts',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.'],
    relatedEndpoints: [
      'Prerequisite: `POST /api/v1/students/sync/extract` (`extractStudentSyncSource`).',
      'Next step: Submit approved rows to `POST /api/v1/students/sync/commit` (`commitStudentSync`).',
    ],
    sideEffects: ['Dry-run only — performs zero DB writes; matches existing students by NIS or name + contact and detects sibling households.'],
    requestBody: { schemaRef: 'StudentSyncPreviewInputDto' },
    responses: {
      '200': {
        description: 'Row-by-row diff, auto-fixes, warnings, confirmations, and summary.',
        schemaRef: 'StudentSyncPreviewResponseDto',
      },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403, '422': 'Invalid branch or sync input.' }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/students/sync/commit',
    tag: 'Student Sync',
    operationId: 'commitStudentSync',
    summary: 'Commit approved student sync rows transactionally',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.',
      'Recommended prerequisite: Run `POST /api/v1/students/sync/preview` (`previewStudentSync`) and resolve confirmations/errors first.',
    ],
    relatedEndpoints: [
      'Prerequisite: `POST /api/v1/students/sync/preview` (`previewStudentSync`).',
      'Next step: Verify enrolled students via `GET /api/v1/students` (`listStudents`).',
    ],
    sideEffects: ['Commits each row independently in its own DB transaction, records a `student_sync_runs` audit entry, and updates the profile `lastSyncedAt`.'],
    requestBody: { schemaRef: 'StudentSyncCommitInputDto' },
    responses: {
      '200': {
        description: 'Commit summary and per-row outcomes.',
        schemaRef: 'StudentSyncCommitResponseDto',
        links: {
          listStudents: {
            operationId: 'listStudents',
            description: 'Browse synchronized students.',
          },
        },
      },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403, '422': 'Invalid commit payload or branch context.' }),
    },
  },
];
