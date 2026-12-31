import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StudentSyncPage } from './student-sync-page';

const BRANCH_ID = '11111111-1111-4111-8111-111111111111';
const USER_ID = '22222222-2222-4222-8222-222222222222';
const GRADE_ID = '44444444-4444-4444-8444-444444444444';

vi.mock('../../auth/auth-context', () => ({
  useAuth: () => ({
    effectiveUser: { id: USER_ID, role: 'BRANCH_ADMIN', branchId: BRANCH_ID, branchCode: 'TKI' },
  }),
}));

const capabilitiesFn = vi.fn();
const getProfileFn = vi.fn();
const extractJsonFn = vi.fn();
const previewFn = vi.fn();
const saveProfileFn = vi.fn();
const commitFn = vi.fn();
const updateStudentFn = vi.fn();

vi.mock('../../../lib/api', () => ({
  sakuraApi: {
    branches: { list: vi.fn().mockResolvedValue([]) },
    curriculum: {
      listGrades: vi.fn().mockResolvedValue([
        { id: '44444444-4444-4444-8444-444444444444', code: 'SD_G4', name: 'Grade 4', schoolLevel: 'SD', gradeOrder: 4 },
      ]),
    },
    users: { list: vi.fn().mockResolvedValue({ data: [], meta: { page: 1, pageSize: 100, total: 0, totalPages: 0 } }) },
    parents: { list: vi.fn().mockResolvedValue({ data: [], meta: { page: 1, pageSize: 100, total: 0, totalPages: 0 } }) },
    students: {
      update: (...args: unknown[]) => updateStudentFn(...args),
    },
    studentSync: {
      capabilities: (...args: unknown[]) => capabilitiesFn(...args),
      getProfile: (...args: unknown[]) => getProfileFn(...args),
      saveProfile: (...args: unknown[]) => saveProfileFn(...args),
      inspectGoogleSheet: vi.fn(),
      extractJson: (...args: unknown[]) => extractJsonFn(...args),
      extractFile: vi.fn(),
      aiSuggestMapping: vi.fn(),
      preview: (...args: unknown[]) => previewFn(...args),
      commit: (...args: unknown[]) => commitFn(...args),
    },
  },
}));

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <StudentSyncPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('StudentSyncPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    capabilitiesFn.mockResolvedValue({
      googleSheets: {
        serviceAccountConfigured: true,
        serviceAccountEmail: 'sakura-sync@test.iam.gserviceaccount.com',
        publicLinkFallbackEnabled: true,
      },
      agyAssist: { configured: true, healthy: true, defaultModel: 'gemini-flash' },
    });
    getProfileFn.mockResolvedValue({
      branchId: BRANCH_ID,
      profile: {
        id: '55555555-5555-4555-8555-555555555555',
        branchId: BRANCH_ID,
        name: 'Default',
        sourceType: 'GOOGLE_SHEET',
        googleSheetUrl: 'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567/edit',
        googleSpreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567',
        googleSheetName: 'Siswa',
        googleSheetGid: '0',
        headerRowIndex: 1,
        columnMapping: { fullName: 'Nama', grade: 'Tingkat' },
        onlyActiveAndLeave: true,
        lastSyncedAt: '2026-12-30T03:00:00.000Z',
        updatedAt: '2026-12-30T03:00:00.000Z',
      },
      recentRuns: [],
    });
  });

  it('shows live capability badges, saved Google Sheet quick-sync card, and advances to Step 3 preview', async () => {
    extractJsonFn.mockResolvedValue({
      sourceType: 'GOOGLE_SHEET',
      sourceLabel: 'Master TKI — Siswa',
      spreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567',
      sheetNames: ['Siswa'],
      selectedSheetName: 'Siswa',
      headers: ['NIS', 'Nama', 'Tingkat', 'No Tlp Orang Tua'],
      rows: [['SS01', 'Rara', 'Grade 4', '08111660976']],
      suggestedMapping: { nis: 'NIS', fullName: 'Nama', grade: 'Tingkat', parentPhonePrimary: 'No Tlp Orang Tua' },
      totalExtractedRows: 1,
    });
    previewFn.mockResolvedValue({
      branchId: BRANCH_ID,
      rows: [
        {
          rowNumber: 2,
          rawCells: { NIS: 'SS01', Nama: 'Rara', Tingkat: 'Grade 4' },
          status: 'READY_CREATE',
          action: 'CREATE',
          matchedStudentId: null,
          matchMethod: null,
          parentResolution: { mode: 'CREATE_NEW_HOUSEHOLD', siblingNames: [] },
          draft: {
            nis: 'SS01',
            fullName: 'Rara',
            nickname: null,
            gender: null,
            birthDate: null,
            formalSchoolName: null,
            schoolLevel: 'SD',
            formalSchoolGrade: 'Grade 4',
            activeSakamotoGradeId: GRADE_ID,
            activeSakamotoGradeCode: 'SD_G4',
            bookLanguage: 'ID',
            classType: 'REGULAR',
            status: 'ACTIVE',
            joinedDate: null,
            primaryTeacherId: null,
            primaryTeacherLabel: null,
            isUptExempt: true,
            uptNotes: 'Migrasi',
            existingParentId: null,
            householdFamilyLabel: null,
            phoneSecondary: null,
            address: null,
            notes: null,
            parentMembers: [
              { fullName: 'Angelia', phoneWhatsapp: '+628111660976', email: null, relationship: 'MOTHER', isPrimaryContact: true, receiveWaNotifications: true },
            ],
          },
          autoFixes: [],
          errors: [],
          warnings: [],
          confirmations: [],
          changes: [],
          aiCleaned: false,
        },
      ],
      summary: {
        totalRows: 1,
        readyCreate: 1,
        readyUpdate: 0,
        needsConfirmation: 0,
        needsManualFix: 0,
        unchanged: 0,
        filteredOut: 0,
        autoFixedRows: 0,
        totalAutoFixes: 0,
        siblingGroupedRows: 0,
        aiCleanedRows: 0,
        missingInSheetCount: 0,
      },
      missingInSheet: [],
      aiAssist: { requested: false, used: false, cleanedCount: 0, fallbackReason: null },
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getByText(/Google Sheets SA Aktif/i)).toBeInTheDocument();
      expect(screen.getByText(/Asisten AI Siap/i)).toBeInTheDocument();
      expect(screen.getByText(/Google Sheet Cabang Tersimpan/i)).toBeInTheDocument();
      expect(screen.queryByText(/agy-cli-srv/i)).not.toBeInTheDocument();
      expect(screen.getByRole('switch', { name: /Gunakan bantuan AI/i })).toBeChecked();
    });

    fireEvent.click(screen.getByRole('button', { name: /Tarik & Pratinjau Sekarang/i }));

    await waitFor(() => {
      expect(screen.getAllByText('Rara').length).toBeGreaterThan(0);
      expect(screen.getByRole('button', { name: /Terapkan Sinkronisasi \(1\)/i })).toBeInTheDocument();
    });
  });

  it('handles NEEDS_MANUAL_FIX inline edit, NEEDS_CONFIRMATION toggle, and commit to Step 4', async () => {
    extractJsonFn.mockResolvedValue({
      sourceType: 'GOOGLE_SHEET',
      sourceLabel: 'Master TKI — Siswa',
      spreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567',
      sheetNames: ['Siswa'],
      selectedSheetName: 'Siswa',
      headers: ['NIS', 'Nama', 'Tingkat', 'Tanggal Lahir', 'No Tlp Orang Tua'],
      rows: [
        ['SS02', 'George', 'Grade 4', '2017-07-15', ''],
        ['SS03', 'Jill', 'Grade 4', '1987-08-20', '081223800707'],
      ],
      suggestedMapping: {
        nis: 'NIS',
        fullName: 'Nama',
        grade: 'Tingkat',
        birthDate: 'Tanggal Lahir',
        parentPhonePrimary: 'No Tlp Orang Tua',
      },
      totalExtractedRows: 2,
    });
    previewFn.mockResolvedValue({
      branchId: BRANCH_ID,
      rows: [
        {
          rowNumber: 2,
          rawCells: { NIS: 'SS02', Nama: 'George', Tingkat: 'Grade 4', 'Tanggal Lahir': '2017-07-15', 'No Tlp Orang Tua': '' },
          status: 'NEEDS_MANUAL_FIX',
          action: 'CREATE',
          matchedStudentId: null,
          matchMethod: null,
          parentResolution: { mode: 'CREATE_NEW_HOUSEHOLD', siblingNames: [] },
          draft: {
            nis: 'SS02',
            fullName: 'George',
            nickname: null,
            gender: null,
            birthDate: '2017-07-15',
            formalSchoolName: null,
            schoolLevel: 'SD',
            formalSchoolGrade: 'Grade 4',
            activeSakamotoGradeId: GRADE_ID,
            activeSakamotoGradeCode: 'SD_G4',
            bookLanguage: 'ID',
            classType: 'REGULAR',
            status: 'ACTIVE',
            joinedDate: null,
            primaryTeacherId: null,
            primaryTeacherLabel: null,
            isUptExempt: true,
            uptNotes: 'Migrasi',
            existingParentId: null,
            householdFamilyLabel: null,
            phoneSecondary: null,
            address: null,
            notes: null,
            parentMembers: [
              { fullName: 'Bapak George', phoneWhatsapp: null, email: null, relationship: 'FATHER', isPrimaryContact: true, receiveWaNotifications: true },
            ],
          },
          autoFixes: [],
          errors: [
            { field: 'parentPhonePrimary', code: 'MISSING_PRIMARY_PARENT_PHONE', severity: 'ERROR', message: 'Nomor WA utama orang tua wajib diisi.' },
          ],
          warnings: [],
          confirmations: [],
          changes: [],
          aiCleaned: false,
        },
        {
          rowNumber: 3,
          rawCells: { NIS: 'SS03', Nama: 'Jill', Tingkat: 'Grade 4', 'Tanggal Lahir': '1987-08-20', 'No Tlp Orang Tua': '081223800707' },
          status: 'NEEDS_CONFIRMATION',
          action: 'CREATE',
          matchedStudentId: null,
          matchMethod: null,
          parentResolution: { mode: 'CREATE_NEW_HOUSEHOLD', siblingNames: [] },
          draft: {
            nis: 'SS03',
            fullName: 'Jill',
            nickname: null,
            gender: null,
            birthDate: '1987-08-20',
            formalSchoolName: null,
            schoolLevel: 'SD',
            formalSchoolGrade: 'Grade 4',
            activeSakamotoGradeId: GRADE_ID,
            activeSakamotoGradeCode: 'SD_G4',
            bookLanguage: 'ID',
            classType: 'REGULAR',
            status: 'ACTIVE',
            joinedDate: null,
            primaryTeacherId: null,
            primaryTeacherLabel: null,
            isUptExempt: true,
            uptNotes: 'Migrasi',
            existingParentId: null,
            householdFamilyLabel: null,
            phoneSecondary: null,
            address: null,
            notes: null,
            parentMembers: [
              { fullName: 'Esteria', phoneWhatsapp: '+6281223800707', email: null, relationship: 'MOTHER', isPrimaryContact: true, receiveWaNotifications: true },
            ],
          },
          autoFixes: [],
          errors: [],
          warnings: [],
          confirmations: [
            { code: 'SUSPICIOUS_BIRTH_DATE_CONFIRM', field: 'birthDate', severity: 'HIGH', message: 'Usia siswa tampak tidak wajar.' },
          ],
          changes: [],
          aiCleaned: false,
        },
      ],
      summary: {
        totalRows: 2,
        readyCreate: 0,
        readyUpdate: 0,
        needsConfirmation: 1,
        needsManualFix: 1,
        unchanged: 0,
        filteredOut: 0,
        autoFixedRows: 0,
        totalAutoFixes: 0,
        siblingGroupedRows: 0,
        aiCleanedRows: 0,
        missingInSheetCount: 0,
      },
      missingInSheet: [],
      aiAssist: { requested: false, used: false, cleanedCount: 0, fallbackReason: null },
    });
    commitFn.mockResolvedValue({
      runId: '99999999-9999-4999-8999-999999999999',
      branchId: BRANCH_ID,
      createdCount: 1,
      updatedCount: 0,
      householdsCreatedCount: 1,
      siblingsLinkedCount: 0,
      unchangedCount: 0,
      skippedCount: 1,
      failedCount: 0,
      autoFixedCount: 0,
      warningsConfirmedCount: 1,
      results: [],
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Tarik & Pratinjau Sekarang/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Tarik & Pratinjau Sekarang/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Terapkan Sinkronisasi \(0\)/i })).toBeDisabled();
    });

    // Check confirmation checkbox on Jill (desktop + mobile render; click first)
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]!);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Terapkan Sinkronisasi \(1\)/i })).toBeEnabled();
    });

    // Open inline fix dialog for George, edit phone, and save & revalidate
    const fixButtons = screen.getAllByRole('button', { name: /^Perbaiki$/i });
    fireEvent.click(fixButtons[0]!);

    const phoneInput = await screen.findByLabelText(/No\. WhatsApp Utama/i);
    fireEvent.change(phoneInput, { target: { value: '081234567899' } });
    fireEvent.click(screen.getByRole('button', { name: /Simpan & Validasi Ulang/i }));

    await waitFor(() => {
      const lastCall = previewFn.mock.calls.at(-1)?.[0] as {
        rowOverrides?: Record<string, { parentMembers?: Array<{ phoneWhatsapp: string }> }>;
      };
      expect(lastCall?.rowOverrides?.['2']?.parentMembers?.[0]?.phoneWhatsapp).toBe('081234567899');
    });

    // Commit and advance to Step 4
    fireEvent.click(screen.getByRole('button', { name: /Terapkan Sinkronisasi \(1\)/i }));

    await waitFor(() => {
      expect(commitFn).toHaveBeenCalledTimes(1);
      expect(screen.getByText(/Sinkronisasi Selesai/i)).toBeInTheDocument();
    });
  }, 15000);

  it('shows Hanya di SAKURA students panel and lets admin manually deactivate after confirmation', async () => {
    const missingId = '66666666-6666-4666-8666-666666666666';
    updateStudentFn.mockResolvedValue({ id: missingId, status: 'INACTIVE' });
    extractJsonFn.mockResolvedValue({
      sourceType: 'GOOGLE_SHEET',
      sourceLabel: 'Master TKI — Siswa',
      spreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567',
      sheetNames: ['Siswa'],
      selectedSheetName: 'Siswa',
      headers: ['NIS [A]', 'Nama [B]', 'Tingkat [C]'],
      rows: [],
      suggestedMapping: { nis: 'NIS [A]', fullName: 'Nama [B]', grade: 'Tingkat [C]' },
      totalExtractedRows: 0,
      detectedHeaderRowIndex: 1,
    });
    previewFn.mockResolvedValue({
      branchId: BRANCH_ID,
      rows: [],
      summary: {
        totalRows: 0,
        readyCreate: 0,
        readyUpdate: 0,
        needsConfirmation: 0,
        needsManualFix: 0,
        unchanged: 0,
        filteredOut: 0,
        autoFixedRows: 0,
        totalAutoFixes: 0,
        siblingGroupedRows: 0,
        aiCleanedRows: 0,
        missingInSheetCount: 1,
      },
      missingInSheet: [
        {
          id: missingId,
          nis: 'SS070280777',
          fullName: 'Siswa Hanya Di Sakura',
          nickname: 'Hani',
          formalSchoolGrade: 'Grade 5',
          activeSakamotoGradeCode: 'SD_G5',
          primaryTeacherLabel: 'Ms. Marlinne',
          status: 'ACTIVE',
          parentName: 'Ibu Hani',
          parentPhoneWhatsapp: '+6281234567890',
        },
      ],
      aiAssist: { requested: false, used: false, cleanedCount: 0, fallbackReason: null },
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Tarik & Pratinjau Sekarang/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Tarik & Pratinjau Sekarang/i }));

    await waitFor(() => {
      expect(screen.getByText(/1 siswa Aktif\/Cuti/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Lihat Daftar \(1\)/i }));

    await waitFor(() => {
      expect(screen.getAllByText('Siswa Hanya Di Sakura').length).toBeGreaterThan(0);
    });

    const deactivateBtns = screen.getAllByRole('button', { name: /^Tandai Tidak Aktif$/i });
    fireEvent.click(deactivateBtns[0]!);

    const confirmBtn = await screen.findByRole('button', { name: /Ya, Tandai Tidak Aktif/i });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(updateStudentFn).toHaveBeenCalledWith(missingId, { status: 'INACTIVE' });
      expect(screen.getByText(/Semua siswa Aktif\/Cuti sudah cocok dengan sheet/i)).toBeInTheDocument();
    });
  }, 15000);
});
