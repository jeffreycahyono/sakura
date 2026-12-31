import { describe, expect, it, vi } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import type { BranchRepository } from '../../organization/domain/repositories';
import type {
  AgyAssistClient,
  GoogleSheetsClient,
  StudentSyncRepository,
} from '../domain/student-sync.ports';
import { StudentSyncService } from './student-sync.service';

const BRANCH_ID = '11111111-1111-4111-8111-111111111111';
const GRADE_G4_ID = '44444444-4444-4444-8444-444444444444';

const ADMIN_ACTOR: ActorContext = {
  userId: '22222222-2222-4222-8222-222222222222',
  role: 'BRANCH_ADMIN',
  branchId: BRANCH_ID,
  impersonatedByUserId: null,
};

function makeMocks() {
  const repo: StudentSyncRepository = {
    getProfile: vi.fn().mockResolvedValue(null),
    upsertProfile: vi.fn(),
    listRecentRuns: vi.fn().mockResolvedValue([]),
    loadBranchSyncSnapshot: vi.fn().mockResolvedValue({
      curriculumGrades: [
        { id: GRADE_G4_ID, code: 'SD_G4', name: 'Grade 4', schoolLevel: 'SD', gradeOrder: 4 },
      ],
      branchTeachers: [],
      existingStudents: [],
      existingParents: [],
    }),
    findExternalConflicts: vi.fn().mockResolvedValue({
      nises: new Set(),
      phones: new Map(),
      emails: new Map(),
    }),
    commitSyncPlan: vi.fn().mockImplementation(async (_actor, _branchId, _meta, rows) => ({
      runId: '99999999-9999-4999-8999-999999999999',
      createdCount: rows.filter((r: { action: string }) => r.action === 'CREATE').length,
      updatedCount: rows.filter((r: { action: string }) => r.action === 'UPDATE').length,
      householdsCreatedCount: rows.filter((r: { action: string }) => r.action === 'CREATE').length,
      siblingsLinkedCount: 0,
      unchangedCount: 0,
      skippedCount: rows.filter((r: { action: string }) => r.action === 'SKIP').length,
      failedCount: rows.filter((r: { errorMessage?: string }) => Boolean(r.errorMessage)).length,
      autoFixedCount: 0,
      warningsConfirmedCount: 0,
      results: [],
    })),
  };

  const sheets: GoogleSheetsClient = {
    getCapabilities: vi.fn().mockReturnValue({
      serviceAccountConfigured: false,
      serviceAccountEmail: null,
      publicLinkFallbackEnabled: true,
    }),
    inspectSpreadsheet: vi.fn(),
    fetchSheetTable: vi.fn(),
  };

  const agy: AgyAssistClient = {
    getCapabilities: vi.fn().mockResolvedValue({ configured: true, healthy: true, defaultModel: 'flash' }),
    suggestColumnMapping: vi.fn().mockResolvedValue({
      ok: true,
      mapping: { fullName: 'Nama Anak', grade: 'Kelas' },
      notes: 'ok',
    }),
    cleanAnomalousRows: vi.fn().mockResolvedValue({
      ok: true,
      cleanedByRow: {
        2: {
          parentMembers: [
            {
              fullName: 'Novita Esther',
              phoneWhatsapp: '+6287822000079',
              email: 'novita.esther@gmail.com',
              relationship: 'MOTHER',
            },
          ],
          explanation: 'Email dipindahkan ke field email.',
        },
      },
    }),
  };

  const branchRepo = {
    findById: vi.fn().mockResolvedValue({ id: BRANCH_ID, code: 'TKI', name: 'TKI' }),
  } as unknown as BranchRepository;

  const service = new StudentSyncService(repo, branchRepo, sheets, agy);
  return { service, repo, sheets, agy, branchRepo };
}

describe('StudentSyncService', () => {
  it('merges AI-cleaned anomalous rows back through deterministic validation', async () => {
    const { service, agy } = makeMocks();
    const preview = await service.preview(ADMIN_ACTOR, {
      headers: ['Nama', 'Tingkat', 'Nama Orang Tua', 'No Tlp Orang Tua'],
      rows: [['Selina', 'Grade 4', 'novita.esther@gmail.com', '087822000079']],
      columnMapping: {
        fullName: 'Nama',
        grade: 'Tingkat',
        parentName: 'Nama Orang Tua',
        parentPhonePrimary: 'No Tlp Orang Tua',
      },
      onlyActiveAndLeave: true,
      useAiAssist: true,
    });

    expect(agy.cleanAnomalousRows).toHaveBeenCalledTimes(1);
    expect(preview.aiAssist.used).toBe(true);
    expect(preview.rows[0]?.aiCleaned).toBe(true);
    expect(preview.rows[0]?.warnings.some((w) => w.code === 'AI_ASSIST_APPLIED')).toBe(true);
  });

  it('re-validates server-side on commit and blocks unconfirmed warnings or error rows', async () => {
    const { service, repo } = makeMocks();
    await service.commit(ADMIN_ACTOR, {
      sourceType: 'PASTE',
      sourceLabel: 'Test paste',
      usedAiAssist: false,
      onlyActiveAndLeave: true,
      headers: ['Nama', 'Tingkat', 'Tanggal Lahir', 'Nama Orang Tua', 'No Tlp Orang Tua'],
      columnMapping: {
        fullName: 'Nama',
        grade: 'Tingkat',
        birthDate: 'Tanggal Lahir',
        parentName: 'Nama Orang Tua',
        parentPhonePrimary: 'No Tlp Orang Tua',
      },
      rows: [
        {
          rowNumber: 2,
          decision: 'APPLY',
          confirmedCodes: [], // missing SUSPICIOUS_BIRTH_DATE_CONFIRM!
          rawCells: {
            Nama: 'Jill',
            Tingkat: 'Grade 4',
            'Tanggal Lahir': '1987-08-20',
            'Nama Orang Tua': 'Esteria',
            'No Tlp Orang Tua': '081223800707',
          },
        },
        {
          rowNumber: 3,
          decision: 'APPLY',
          confirmedCodes: [],
          rawCells: {
            Nama: 'George',
            Tingkat: 'Grade 4',
            'Tanggal Lahir': '2017-07-15',
            'Nama Orang Tua': '',
            'No Tlp Orang Tua': '', // non-fixable missing phone!
          },
        },
      ],
    });

    const passedRows = vi.mocked(repo.commitSyncPlan).mock.calls[0]?.[3] ?? [];
    expect(passedRows[0]?.errorMessage).toContain('konfirmasi');
    expect(passedRows[1]?.errorMessage).toContain('validasi');
  });

  it('preserves AI-cleaned draft values alongside rawCells during server-side commit re-validation', async () => {
    const { service, repo } = makeMocks();
    await service.commit(ADMIN_ACTOR, {
      sourceType: 'PASTE',
      sourceLabel: 'AI cleaned batch',
      usedAiAssist: true,
      headers: ['Nama', 'Tingkat', 'Nama Orang Tua', 'No Tlp Orang Tua'],
      columnMapping: {
        fullName: 'Nama',
        grade: 'Tingkat',
        parentName: 'Nama Orang Tua',
        parentPhonePrimary: 'No Tlp Orang Tua',
      },
      onlyActiveAndLeave: true,
      rows: [
        {
          rowNumber: 2,
          decision: 'APPLY',
          confirmedCodes: [],
          rawCells: {
            Nama: 'Selina',
            Tingkat: 'Grade 4',
            'Nama Orang Tua': 'novita.esther@gmail.com',
            'No Tlp Orang Tua': '087822000079',
          },
          draft: {
            nis: null,
            fullName: 'Selina',
            nickname: null,
            gender: null,
            birthDate: null,
            formalSchoolName: null,
            schoolLevel: 'SD',
            formalSchoolGrade: 'Grade 4',
            activeSakamotoGradeId: GRADE_G4_ID,
            activeSakamotoGradeCode: 'SD_G4',
            bookLanguage: 'ID',
            classType: 'REGULAR',
            status: 'ACTIVE',
            joinedDate: null,
            primaryTeacherId: null,
            primaryTeacherLabel: null,
            isUptExempt: true,
            uptNotes: 'Migrasi data siswa cabang',
            existingParentId: null,
            householdFamilyLabel: null,
            phoneSecondary: null,
            address: null,
            notes: null,
            parentMembers: [
              {
                fullName: 'Novita Esther AI',
                phoneWhatsapp: '0878-2200-0079',
                email: 'novita.esther@gmail.com',
                relationship: 'MOTHER',
                isPrimaryContact: true,
                receiveWaNotifications: true,
              },
            ],
          },
        },
      ],
    });

    const passedRows = vi.mocked(repo.commitSyncPlan).mock.calls[0]?.[3] ?? [];
    expect(passedRows[0]?.errorMessage).toBeUndefined();
    expect(passedRows[0]?.action).toBe('CREATE');
    expect(passedRows[0]?.draft.parentMembers[0]?.fullName).toBe('Novita Esther AI');
    expect(passedRows[0]?.draft.parentMembers[0]?.phoneWhatsapp).toBe('+6287822000079');
  });

  it('forbids BRANCH_ADMIN from previewing or syncing another branch', async () => {
    const { service } = makeMocks();
    await expect(
      service.preview(ADMIN_ACTOR, {
        branchId: '99999999-9999-4999-8999-999999999999',
        headers: ['Nama'],
        rows: [['Rara']],
        columnMapping: { fullName: 'Nama' },
      }),
    ).rejects.toThrow();
  });
});
