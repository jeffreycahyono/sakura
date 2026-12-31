import type {
  StudentSyncColumnMapping,
  StudentSyncProfileDto,
  StudentSyncRunDto,
  SyncAiCleanedRowPatch,
  SyncCurriculumGradeRef,
  SyncExistingParentRef,
  SyncExistingStudentRef,
  SyncExternalConflicts,
  SyncSourceType,
  SyncStudentDraft,
  SyncParentResolution,
  SyncTeacherRef,
  UpsertStudentSyncProfileInput,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';

export const STUDENT_SYNC_REPOSITORY = Symbol('STUDENT_SYNC_REPOSITORY');
export const GOOGLE_SHEETS_CLIENT = Symbol('GOOGLE_SHEETS_CLIENT');
export const AGY_ASSIST_CLIENT = Symbol('AGY_ASSIST_CLIENT');

export interface BranchSyncSnapshot {
  curriculumGrades: SyncCurriculumGradeRef[];
  branchTeachers: SyncTeacherRef[];
  existingStudents: SyncExistingStudentRef[];
  existingParents: SyncExistingParentRef[];
}

export interface CommitSyncRowPlan {
  rowNumber: number;
  action: 'CREATE' | 'UPDATE' | 'UNCHANGED' | 'SKIP';
  matchedStudentId: string | null;
  parentResolution: SyncParentResolution;
  draft: SyncStudentDraft;
  confirmedCodes: string[];
  keepExistingParentContact: boolean;
  restoreSoftDeleted: boolean;
  autoFixCount: number;
  warningsConfirmedCount: number;
  errorMessage?: string;
}

export interface CommitSyncPlanResult {
  runId: string;
  createdCount: number;
  updatedCount: number;
  householdsCreatedCount: number;
  siblingsLinkedCount: number;
  unchangedCount: number;
  skippedCount: number;
  failedCount: number;
  autoFixedCount: number;
  warningsConfirmedCount: number;
  results: Array<{
    rowNumber: number;
    studentName: string;
    nis: string | null;
    outcome: 'CREATED' | 'UPDATED' | 'UNCHANGED' | 'SKIPPED' | 'FAILED';
    studentId: string | null;
    parentId: string | null;
    errorMessage: string | null;
  }>;
}

export interface StudentSyncRepository {
  getProfile(actor: ActorContext, branchId: string): Promise<StudentSyncProfileDto | null>;
  upsertProfile(
    actor: ActorContext,
    branchId: string,
    input: UpsertStudentSyncProfileInput,
  ): Promise<StudentSyncProfileDto>;
  listRecentRuns(actor: ActorContext, branchId: string, limit?: number): Promise<StudentSyncRunDto[]>;
  loadBranchSyncSnapshot(actor: ActorContext, branchId: string): Promise<BranchSyncSnapshot>;
  findExternalConflicts(
    branchId: string,
    input: { nises: string[]; phones: string[]; emails: string[] },
  ): Promise<SyncExternalConflicts>;
  commitSyncPlan(
    actor: ActorContext,
    branchId: string,
    meta: {
      profileId: string | null;
      sourceType: SyncSourceType;
      sourceLabel: string;
      usedAiAssist: boolean;
    },
    rows: CommitSyncRowPlan[],
  ): Promise<CommitSyncPlanResult>;
}

export interface GoogleSheetsCapabilities {
  serviceAccountConfigured: boolean;
  serviceAccountEmail: string | null;
  publicLinkFallbackEnabled: boolean;
}

export interface GoogleSheetInspectResult {
  spreadsheetId: string;
  title: string;
  authMode: 'SERVICE_ACCOUNT' | 'PUBLIC_CSV';
  defaultGid: string | null;
  sheets: Array<{
    sheetId: string;
    title: string;
    rowCount: number | null;
    columnCount: number | null;
  }>;
}

export interface GoogleSheetTableResult {
  spreadsheetId: string;
  title: string;
  sheetNames: string[];
  selectedSheetName: string | null;
  headers: string[];
  rows: string[][];
  detectedHeaderRowIndex: number;
}

export interface GoogleSheetsClient {
  getCapabilities(): GoogleSheetsCapabilities;
  inspectSpreadsheet(urlOrId: string): Promise<GoogleSheetInspectResult>;
  fetchSheetTable(
    urlOrId: string,
    options?: { sheetName?: string; gid?: string; headerRowIndex?: number },
  ): Promise<GoogleSheetTableResult>;
}

export interface AgyAssistCapabilities {
  configured: boolean;
  healthy: boolean;
  defaultModel: string | null;
}

export interface AgyAssistClient {
  getCapabilities(): Promise<AgyAssistCapabilities>;
  suggestColumnMapping(input: {
    headers: string[];
    sampleRows: string[][];
  }): Promise<
    | { ok: true; mapping: StudentSyncColumnMapping; notes: string | null }
    | { ok: false; reason: string }
  >;
  cleanAnomalousRows(input: {
    rows: Array<{ rowNumber: number; rawCells: Record<string, string>; issues: string[] }>;
    teachers: Array<{ fullName: string; nickname: string | null }>;
    grades: Array<{ code: string; name: string }>;
  }): Promise<
    | { ok: true; cleanedByRow: Record<number, SyncAiCleanedRowPatch> }
    | { ok: false; reason: string }
  >;
}
