import { Inject, Injectable } from '@nestjs/common';
import {
  buildStudentSyncPreview,
  inferColumnMappingHeuristic,
  normalizeNis,
  normalizeSyncPhone,
  normalizeEmail,
  parseDelimitedTable,
  type AiSuggestMappingInput,
  type AiSuggestMappingResponse,
  type ExtractSyncSourceInput,
  type ExtractSyncSourceResponse,
  type GoogleSheetInspectResponse,
  type StudentSyncCapabilitiesResponse,
  type StudentSyncCommitInput,
  type StudentSyncCommitResponse,
  type StudentSyncPreviewInput,
  type StudentSyncPreviewResponse,
  type StudentSyncProfileDto,
  type StudentSyncProfileWithRunsResponse,
  type SyncAiCleanedRowPatch,
  type SyncRowOverride,
  type UpsertStudentSyncProfileInput,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import { ValidationDomainError } from '../../../common/errors/domain.error';
import { BranchNotFoundError } from '../../organization/domain/organization.policies';
import { BRANCH_REPOSITORY, type BranchRepository } from '../../organization/domain/repositories';
import { assertTenantBranchForWrite } from '../domain/students.policies';
import {
  AGY_ASSIST_CLIENT,
  GOOGLE_SHEETS_CLIENT,
  STUDENT_SYNC_REPOSITORY,
  type AgyAssistClient,
  type CommitSyncRowPlan,
  type GoogleSheetsClient,
  type StudentSyncRepository,
} from '../domain/student-sync.ports';
import { MAX_SYNC_ROWS, parseSpreadsheetBuffer } from '../infrastructure/spreadsheet-parser';

@Injectable()
export class StudentSyncService {
  constructor(
    @Inject(STUDENT_SYNC_REPOSITORY) private readonly syncRepo: StudentSyncRepository,
    @Inject(BRANCH_REPOSITORY) private readonly branchRepo: BranchRepository,
    @Inject(GOOGLE_SHEETS_CLIENT) private readonly sheetsClient: GoogleSheetsClient,
    @Inject(AGY_ASSIST_CLIENT) private readonly agyClient: AgyAssistClient,
  ) {}

  private async resolveWritableBranch(actor: ActorContext, requestedBranchId?: string): Promise<string> {
    const branchId = assertTenantBranchForWrite(actor, requestedBranchId ?? null);
    const branch = await this.branchRepo.findById(actor, branchId);
    if (!branch) {
      throw new BranchNotFoundError(branchId);
    }
    return branchId;
  }

  async getCapabilities(): Promise<StudentSyncCapabilitiesResponse> {
    const [googleSheets, agyAssist] = await Promise.all([
      Promise.resolve(this.sheetsClient.getCapabilities()),
      this.agyClient.getCapabilities(),
    ]);
    return { googleSheets, agyAssist };
  }

  async getProfileWithRuns(
    actor: ActorContext,
    requestedBranchId?: string,
  ): Promise<StudentSyncProfileWithRunsResponse> {
    const branchId = await this.resolveWritableBranch(actor, requestedBranchId);
    const [profile, recentRuns] = await Promise.all([
      this.syncRepo.getProfile(actor, branchId),
      this.syncRepo.listRecentRuns(actor, branchId, 10),
    ]);
    return { branchId, profile, recentRuns };
  }

  async saveProfile(
    actor: ActorContext,
    input: UpsertStudentSyncProfileInput,
  ): Promise<StudentSyncProfileDto> {
    const branchId = await this.resolveWritableBranch(actor, input.branchId);
    return this.syncRepo.upsertProfile(actor, branchId, input);
  }

  async inspectGoogleSheet(url: string): Promise<GoogleSheetInspectResponse> {
    return this.sheetsClient.inspectSpreadsheet(url);
  }

  async extractJson(
    actor: ActorContext,
    input: ExtractSyncSourceInput,
  ): Promise<ExtractSyncSourceResponse> {
    await this.resolveWritableBranch(actor, input.branchId);
    const headerRowIndex =
      input.headerRowIndex && input.headerRowIndex >= 1 ? input.headerRowIndex : undefined;

    if (input.sourceType === 'GOOGLE_SHEET') {
      if (!input.googleSheetUrl || input.googleSheetUrl.trim().length === 0) {
        throw new ValidationDomainError('GOOGLE_SHEET_URL_REQUIRED', 'URL Google Sheet wajib diisi.');
      }
      const table = await this.sheetsClient.fetchSheetTable(input.googleSheetUrl, {
        sheetName: input.sheetName,
        gid: input.gid,
        headerRowIndex,
      });
      return {
        sourceType: 'GOOGLE_SHEET',
        sourceLabel: table.selectedSheetName
          ? `${table.title} — ${table.selectedSheetName}`
          : table.title,
        spreadsheetId: table.spreadsheetId,
        sheetNames: table.sheetNames,
        selectedSheetName: table.selectedSheetName,
        headers: table.headers,
        rows: table.rows,
        suggestedMapping: inferColumnMappingHeuristic(table.headers),
        totalExtractedRows: table.rows.length,
        detectedHeaderRowIndex: table.detectedHeaderRowIndex,
      };
    }

    if (!input.rawText || input.rawText.trim().length === 0) {
      throw new ValidationDomainError('EMPTY_PASTE_TEXT', 'Teks tabel yang ditempel tidak boleh kosong.');
    }
    const parsed = parseDelimitedTable(input.rawText, headerRowIndex);
    if (parsed.headers.length === 0) {
      throw new ValidationDomainError('EMPTY_SYNC_TABLE', 'Tidak ada kolom yang ditemukan pada teks.');
    }
    if (parsed.rows.length > MAX_SYNC_ROWS) {
      throw new ValidationDomainError(
        'SYNC_TOO_MANY_ROWS',
        `Jumlah baris (${parsed.rows.length}) melebihi batas maksimal ${MAX_SYNC_ROWS} baris.`,
      );
    }
    return {
      sourceType: 'PASTE',
      sourceLabel: `Tempel Tabel (${parsed.rows.length} baris)`,
      spreadsheetId: null,
      sheetNames: [],
      selectedSheetName: null,
      headers: parsed.headers,
      rows: parsed.rows,
      suggestedMapping: inferColumnMappingHeuristic(parsed.headers),
      totalExtractedRows: parsed.rows.length,
      detectedHeaderRowIndex: parsed.detectedHeaderRowIndex,
    };
  }

  async extractFile(
    actor: ActorContext,
    input: {
      branchId?: string;
      buffer: Buffer;
      filename: string;
      sheetName?: string;
      headerRowIndex?: number;
    },
  ): Promise<ExtractSyncSourceResponse> {
    await this.resolveWritableBranch(actor, input.branchId);
    const parsed = await parseSpreadsheetBuffer({
      buffer: input.buffer,
      filename: input.filename,
      sheetName: input.sheetName,
      headerRowIndex:
        input.headerRowIndex && input.headerRowIndex >= 1 ? input.headerRowIndex : undefined,
    });
    return {
      sourceType: 'FILE_UPLOAD',
      sourceLabel: parsed.selectedSheetName
        ? `${input.filename} — ${parsed.selectedSheetName}`
        : input.filename,
      spreadsheetId: null,
      sheetNames: parsed.sheetNames,
      selectedSheetName: parsed.selectedSheetName,
      headers: parsed.headers,
      rows: parsed.rows,
      suggestedMapping: inferColumnMappingHeuristic(parsed.headers),
      totalExtractedRows: parsed.rows.length,
      detectedHeaderRowIndex: parsed.detectedHeaderRowIndex,
    };
  }

  async suggestMappingWithAi(
    actor: ActorContext,
    input: AiSuggestMappingInput,
  ): Promise<AiSuggestMappingResponse> {
    await this.resolveWritableBranch(actor, input.branchId);
    const heuristic = inferColumnMappingHeuristic(input.headers);
    const aiRes = await this.agyClient.suggestColumnMapping({
      headers: input.headers,
      sampleRows: input.sampleRows.slice(0, 5),
    });

    if (!aiRes.ok) {
      return {
        usedAi: false,
        fallbackReason: aiRes.reason,
        mapping: heuristic,
        notes: 'Menggunakan deteksi kolom otomatis lokal (aturan standar).',
      };
    }

    return {
      usedAi: true,
      fallbackReason: null,
      mapping: { ...heuristic, ...aiRes.mapping },
      notes: aiRes.notes,
    };
  }

  private collectConflictKeys(
    headers: string[],
    rows: string[][],
    columnMapping: StudentSyncPreviewInput['columnMapping'],
    rowOverrides?: Record<number, SyncRowOverride>,
  ) {
    const nises: string[] = [];
    const phones: string[] = [];
    const emails: string[] = [];

    const headerIndex = new Map(headers.map((h, idx) => [h, idx]));
    const readCell = (rowArr: string[], field: keyof typeof columnMapping) => {
      const h = columnMapping[field];
      if (!h) return '';
      const idx = headerIndex.get(h);
      return idx !== undefined ? (rowArr[idx] ?? '').trim() : '';
    };

    for (let i = 0; i < rows.length; i++) {
      const rowArr = rows[i] ?? [];
      const rowNumber = i + 2;
      const nis = normalizeNis(readCell(rowArr, 'nis'));
      if (nis) nises.push(nis);

      const p1 = normalizeSyncPhone(readCell(rowArr, 'parentPhonePrimary'), 'parentPhonePrimary').value;
      if (p1) phones.push(p1);
      const p2 = normalizeSyncPhone(readCell(rowArr, 'parentPhoneSecondary'), 'parentPhoneSecondary').value;
      if (p2) phones.push(p2);

      const rawName = readCell(rowArr, 'parentName');
      if (rawName.includes('@')) {
        const em = normalizeEmail(rawName);
        if (em) emails.push(em);
      }
      const emCol = normalizeEmail(readCell(rowArr, 'parentEmail'));
      if (emCol) emails.push(emCol);

      const ov = rowOverrides?.[rowNumber];
      if (ov?.nis) {
        const oNis = normalizeNis(ov.nis);
        if (oNis) nises.push(oNis);
      }
      if (ov?.parentMembers) {
        for (const m of ov.parentMembers) {
          const normalizedPhone = normalizeSyncPhone(m.phoneWhatsapp, 'parentPhonePrimary').value;
          if (normalizedPhone) phones.push(normalizedPhone);
          if (m.email) emails.push(m.email.toLowerCase());
        }
      }
    }

    return { nises, phones, emails };
  }

  private normalizeRowOverrides(raw?: StudentSyncPreviewInput['rowOverrides']): Record<number, SyncRowOverride> {
    const out: Record<number, SyncRowOverride> = {};
    if (!raw) return out;
    for (const [key, value] of Object.entries(raw)) {
      const num = Number(key);
      if (Number.isInteger(num) && num > 0 && value) {
        out[num] = value as SyncRowOverride;
      }
    }
    return out;
  }

  async preview(
    actor: ActorContext,
    input: StudentSyncPreviewInput,
    now: Date = new Date(),
  ): Promise<StudentSyncPreviewResponse> {
    const branchId = await this.resolveWritableBranch(actor, input.branchId);
    const onlyActiveAndLeave = input.onlyActiveAndLeave ?? true;
    const useAiAssist = input.useAiAssist ?? false;
    const rowOverrides = this.normalizeRowOverrides(input.rowOverrides);

    const conflictKeys = this.collectConflictKeys(
      input.headers,
      input.rows,
      input.columnMapping,
      rowOverrides,
    );

    const [snapshot, externalConflicts] = await Promise.all([
      this.syncRepo.loadBranchSyncSnapshot(actor, branchId),
      this.syncRepo.findExternalConflicts(branchId, conflictKeys),
    ]);

    const initial = buildStudentSyncPreview({
      headers: input.headers,
      rows: input.rows,
      columnMapping: input.columnMapping,
      onlyActiveAndLeave,
      now,
      curriculumGrades: snapshot.curriculumGrades,
      branchTeachers: snapshot.branchTeachers,
      existingStudents: snapshot.existingStudents,
      existingParents: snapshot.existingParents,
      externalConflicts,
      rowOverrides,
    });

    let aiUsed = false;
    let aiCleanedCount = 0;
    let aiFallbackReason: string | null = null;
    let finalPreview = initial;

    if (useAiAssist && initial.dirtyRowNumbersForAi.length > 0) {
      const dirtySet = new Set(initial.dirtyRowNumbersForAi);
      const dirtyPayload = initial.rows
        .filter((r) => dirtySet.has(r.rowNumber))
        .map((r) => ({
          rowNumber: r.rowNumber,
          rawCells: r.rawCells,
          issues: [
            ...r.errors.map((e) => e.code),
            ...r.warnings.map((w) => w.code),
          ],
        }));

      const aiRes = await this.agyClient.cleanAnomalousRows({
        rows: dirtyPayload,
        teachers: snapshot.branchTeachers.map((t) => ({
          fullName: t.fullName,
          nickname: t.nickname,
        })),
        grades: snapshot.curriculumGrades.map((g) => ({
          code: g.code,
          name: g.name,
        })),
      });

      if (aiRes.ok) {
        const cleanedByRow: Record<number, SyncAiCleanedRowPatch> = aiRes.cleanedByRow;
        aiCleanedCount = Object.keys(cleanedByRow).length;
        if (aiCleanedCount > 0) {
          aiUsed = true;
          finalPreview = buildStudentSyncPreview({
            headers: input.headers,
            rows: input.rows,
            columnMapping: input.columnMapping,
            onlyActiveAndLeave,
            now,
            curriculumGrades: snapshot.curriculumGrades,
            branchTeachers: snapshot.branchTeachers,
            existingStudents: snapshot.existingStudents,
            existingParents: snapshot.existingParents,
            externalConflicts,
            rowOverrides,
            aiCleanedByRow: cleanedByRow,
          });
        }
      } else {
        aiFallbackReason = aiRes.reason;
      }
    }

    return {
      branchId,
      rows: finalPreview.rows,
      summary: finalPreview.summary,
      missingInSheet: finalPreview.missingInSheet,
      aiAssist: {
        requested: useAiAssist,
        used: aiUsed,
        cleanedCount: aiCleanedCount,
        fallbackReason: aiFallbackReason,
      },
    };
  }

  async commit(
    actor: ActorContext,
    input: StudentSyncCommitInput,
    now: Date = new Date(),
  ): Promise<StudentSyncCommitResponse> {
    const branchId = await this.resolveWritableBranch(actor, input.branchId);
    const columnMapping = input.columnMapping ?? {};
    const headers = input.headers ?? [];

    // Rebuild authoritative rows from rawCells + overrides OR supplied drafts so server re-validates EVERYTHING
    const applyRows = input.rows;
    const rawMatrix: string[][] = [];
    const effectiveHeaders =
      headers.length > 0
        ? headers
        : [...new Set(applyRows.flatMap((r) => Object.keys(r.rawCells ?? {})))];

    const overridesByNumber: Record<number, SyncRowOverride> = {};
    const decisionByIndex = new Map<number, (typeof applyRows)[number]>();

    // Map incoming rowNumber -> rebuilt matrix row index (i + 2)
    const rowNumberToRebuiltNumber = new Map<number, number>();

    for (let i = 0; i < applyRows.length; i++) {
      const r = applyRows[i]!;
      const rebuiltRowNumber = i + 2;
      rowNumberToRebuiltNumber.set(r.rowNumber, rebuiltRowNumber);
      decisionByIndex.set(rebuiltRowNumber, r);

      const cells = effectiveHeaders.map((h) => (r.rawCells?.[h] ?? '').trim());
      rawMatrix.push(cells);

      const ov: SyncRowOverride = { ...(r.override as SyncRowOverride | undefined) };
      if (r.keepExistingParentContact !== undefined) {
        ov.keepExistingParentContact = r.keepExistingParentContact;
      }
      if (r.decision === 'SKIP') {
        ov.skipRow = true;
      }
      if (r.draft && !r.override) {
        ov.fullName = r.draft.fullName;
        ov.nis = r.draft.nis;
        ov.nickname = r.draft.nickname;
        ov.gender = r.draft.gender;
        ov.birthDate = r.draft.birthDate;
        ov.formalSchoolName = r.draft.formalSchoolName;
        if (r.draft.schoolLevel) ov.schoolLevel = r.draft.schoolLevel;
        if (r.draft.formalSchoolGrade) ov.formalSchoolGrade = r.draft.formalSchoolGrade;
        if (r.draft.activeSakamotoGradeId) ov.activeSakamotoGradeId = r.draft.activeSakamotoGradeId;
        if (r.draft.bookLanguage) ov.bookLanguage = r.draft.bookLanguage;
        ov.classType = r.draft.classType;
        ov.status = r.draft.status;
        ov.joinedDate = r.draft.joinedDate;
        ov.primaryTeacherId = r.draft.primaryTeacherId;
        ov.existingParentId = r.draft.existingParentId;
        ov.householdFamilyLabel = r.draft.householdFamilyLabel;
        ov.phoneSecondary = r.draft.phoneSecondary;
        ov.address = r.draft.address;
        ov.notes = r.draft.notes;
        ov.parentMembers = r.draft.parentMembers;
      }
      overridesByNumber[rebuiltRowNumber] = ov;
    }

    const conflictKeys = this.collectConflictKeys(
      effectiveHeaders,
      rawMatrix,
      columnMapping,
      overridesByNumber,
    );
    const [snapshot, externalConflicts] = await Promise.all([
      this.syncRepo.loadBranchSyncSnapshot(actor, branchId),
      this.syncRepo.findExternalConflicts(branchId, conflictKeys),
    ]);

    const verified = buildStudentSyncPreview({
      headers: effectiveHeaders,
      rows: rawMatrix,
      columnMapping,
      onlyActiveAndLeave: input.onlyActiveAndLeave ?? true,
      now,
      curriculumGrades: snapshot.curriculumGrades,
      branchTeachers: snapshot.branchTeachers,
      existingStudents: snapshot.existingStudents,
      existingParents: snapshot.existingParents,
      externalConflicts,
      rowOverrides: overridesByNumber,
    });

    const plan: CommitSyncRowPlan[] = verified.rows.map((vRow) => {
      const incoming = decisionByIndex.get(vRow.rowNumber)!;
      const originalRowNumber = incoming.rowNumber;
      const confirmedSet = new Set(incoming.confirmedCodes ?? []);

      if (incoming.decision === 'SKIP' || vRow.status === 'FILTERED_OUT') {
        return {
          rowNumber: originalRowNumber,
          action: 'SKIP',
          matchedStudentId: vRow.matchedStudentId,
          parentResolution: vRow.parentResolution,
          draft: vRow.draft,
          confirmedCodes: [],
          keepExistingParentContact: Boolean(incoming.keepExistingParentContact),
          restoreSoftDeleted: false,
          autoFixCount: 0,
          warningsConfirmedCount: 0,
        };
      }

      if (vRow.errors.length > 0) {
        return {
          rowNumber: originalRowNumber,
          action: 'SKIP',
          matchedStudentId: vRow.matchedStudentId,
          parentResolution: vRow.parentResolution,
          draft: vRow.draft,
          confirmedCodes: [],
          keepExistingParentContact: Boolean(incoming.keepExistingParentContact),
          restoreSoftDeleted: false,
          autoFixCount: vRow.autoFixes.length,
          warningsConfirmedCount: 0,
          errorMessage: `Baris gagal validasi server: ${vRow.errors.map((e) => e.message).join(' ')}`,
        };
      }

      const missingConfirmations = vRow.confirmations.filter((c) => !confirmedSet.has(c.code));
      if (missingConfirmations.length > 0) {
        return {
          rowNumber: originalRowNumber,
          action: 'SKIP',
          matchedStudentId: vRow.matchedStudentId,
          parentResolution: vRow.parentResolution,
          draft: vRow.draft,
          confirmedCodes: [],
          keepExistingParentContact: Boolean(incoming.keepExistingParentContact),
          restoreSoftDeleted: false,
          autoFixCount: vRow.autoFixes.length,
          warningsConfirmedCount: 0,
          errorMessage: `Diperlukan konfirmasi eksplisit: ${missingConfirmations.map((c) => c.code).join(', ')}.`,
        };
      }

      // Translate anchorRowNumber back to originalRowNumber if grouped in batch
      let adjustedParentResolution = vRow.parentResolution;
      if (
        vRow.parentResolution.mode === 'GROUP_WITH_BATCH_ROW' &&
        vRow.parentResolution.anchorRowNumber
      ) {
        const anchorIncoming = decisionByIndex.get(vRow.parentResolution.anchorRowNumber);
        adjustedParentResolution = {
          ...vRow.parentResolution,
          anchorRowNumber: anchorIncoming?.rowNumber ?? vRow.parentResolution.anchorRowNumber,
        };
      }

      return {
        rowNumber: originalRowNumber,
        action: vRow.action,
        matchedStudentId: vRow.matchedStudentId,
        parentResolution: adjustedParentResolution,
        draft: vRow.draft,
        confirmedCodes: [...confirmedSet],
        keepExistingParentContact: Boolean(incoming.keepExistingParentContact),
        restoreSoftDeleted: vRow.confirmations.some(
          (c) => c.code === 'RESTORE_SOFT_DELETED_STUDENT' && confirmedSet.has(c.code),
        ),
        autoFixCount: vRow.autoFixes.length,
        warningsConfirmedCount: vRow.confirmations.length,
      };
    });

    const commitRes = await this.syncRepo.commitSyncPlan(
      actor,
      branchId,
      {
        profileId: input.profileId ?? null,
        sourceType: input.sourceType,
        sourceLabel: input.sourceLabel ?? 'Sinkronisasi Siswa',
        usedAiAssist: input.usedAiAssist ?? false,
      },
      plan,
    );

    return {
      ...commitRes,
      branchId,
    };
  }
}
