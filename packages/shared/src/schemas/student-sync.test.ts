import { describe, expect, it } from 'vitest';
import {
  aiSuggestMappingInputSchema,
  extractSyncSourceInputSchema,
  googleSheetInspectInputSchema,
  studentSyncCommitInputSchema,
  studentSyncPreviewInputSchema,
  upsertStudentSyncProfileSchema,
} from './student-sync.js';

describe('student-sync schemas', () => {
  it('validates Google Sheet inspect URL input', () => {
    const ok = googleSheetInspectInputSchema.safeParse({
      url: 'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567/edit#gid=0',
    });
    expect(ok.success).toBe(true);

    const bad = googleSheetInspectInputSchema.safeParse({ url: '' });
    expect(bad.success).toBe(false);
  });

  it('validates profile upsert schema with default mapping', () => {
    const parsed = upsertStudentSyncProfileSchema.parse({
      sourceType: 'GOOGLE_SHEET',
      googleSheetUrl: 'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567/edit',
      googleSheetName: 'Data Siswa',
      headerRowIndex: 1,
      columnMapping: { fullName: 'Nama', grade: 'Tingkat' },
      onlyActiveAndLeave: true,
    });
    expect(parsed.name).toBe('Default');
    expect(parsed.onlyActiveAndLeave).toBe(true);
  });

  it('validates extract, AI mapping, preview, and commit payloads', () => {
    expect(
      extractSyncSourceInputSchema.safeParse({ sourceType: 'PASTE', rawText: 'Nama\tTingkat\nRara\tGrade 4' })
        .success,
    ).toBe(true);

    expect(
      aiSuggestMappingInputSchema.safeParse({
        headers: ['Nama', 'Tingkat'],
        sampleRows: [['Rara', 'Grade 4']],
      }).success,
    ).toBe(true);

    expect(
      studentSyncPreviewInputSchema.safeParse({
        headers: ['Nama'],
        rows: [['Rara']],
        columnMapping: { fullName: 'Nama' },
      }).success,
    ).toBe(true);

    expect(
      studentSyncCommitInputSchema.safeParse({
        sourceType: 'PASTE',
        sourceLabel: 'Paste manual',
        usedAiAssist: false,
        rows: [
          {
            rowNumber: 2,
            decision: 'SKIP',
            confirmedCodes: [],
          },
        ],
      }).success,
    ).toBe(true);
  });
});
