import { describe, expect, it } from 'vitest';
import {
  buildFollowUpCsv,
  collectUniqueConfirmationCodes,
  filterPreviewRows,
  getSyncFieldLabel,
  getSyncRowStatusMeta,
} from './sync-view-models';

describe('sync-view-models', () => {
  it('returns clear Indonesian labels & badge variants for statuses and fields', () => {
    expect(getSyncRowStatusMeta('READY_CREATE').label).toBe('Baru');
    expect(getSyncRowStatusMeta('NEEDS_MANUAL_FIX').variant).toBe('destructive');
    expect(getSyncRowStatusMeta('NEEDS_CONFIRMATION').variant).toBe('warning');
    expect(getSyncFieldLabel('parentPhonePrimary')).toContain('WhatsApp');
  });

  it('filters preview rows by status tab and search query', () => {
    const rows = [
      {
        rowNumber: 2,
        status: 'READY_CREATE' as const,
        draft: { fullName: 'Leandra Mathilda', nis: 'SS01', parentMembers: [] },
        rawCells: {},
        autoFixes: [],
        errors: [],
        warnings: [],
        confirmations: [],
        changes: [],
        action: 'CREATE' as const,
        matchedStudentId: null,
        matchMethod: null,
        parentResolution: { mode: 'CREATE_NEW_HOUSEHOLD' as const, siblingNames: [] },
        aiCleaned: false,
      },
      {
        rowNumber: 3,
        status: 'NEEDS_MANUAL_FIX' as const,
        draft: { fullName: 'George M', nis: 'SS02', parentMembers: [] },
        rawCells: {},
        autoFixes: [],
        errors: [{ field: 'parentPhonePrimary', code: 'MISSING', severity: 'ERROR' as const, message: 'WA kosong' }],
        warnings: [],
        confirmations: [],
        changes: [],
        action: 'CREATE' as const,
        matchedStudentId: null,
        matchMethod: null,
        parentResolution: { mode: 'CREATE_NEW_HOUSEHOLD' as const, siblingNames: [] },
        aiCleaned: false,
      },
    ];

    expect(filterPreviewRows(rows as never, 'NEEDS_MANUAL_FIX', '')).toHaveLength(1);
    expect(filterPreviewRows(rows as never, 'ALL', 'leandra')).toHaveLength(1);
    expect(filterPreviewRows(rows as never, 'AUTO_FIXED', '')).toHaveLength(0);
  });

  it('collects unique confirmation codes across rows and builds safe CSV for follow-up', () => {
    const grouped = collectUniqueConfirmationCodes([
      {
        rowNumber: 2,
        confirmations: [
          { code: 'SUSPICIOUS_BIRTH_DATE_CONFIRM', field: 'birthDate', severity: 'HIGH', message: 'Usia janggal' },
        ],
      },
      {
        rowNumber: 3,
        confirmations: [
          { code: 'SUSPICIOUS_BIRTH_DATE_CONFIRM', field: 'birthDate', severity: 'HIGH', message: 'Usia janggal' },
        ],
      },
    ] as never);
    expect(grouped).toHaveLength(1);
    expect(grouped[0]?.count).toBe(2);

    const csv = buildFollowUpCsv([
      {
        rowNumber: 3,
        studentName: 'George, M',
        nis: 'SS02',
        outcome: 'FAILED',
        studentId: null,
        parentId: null,
        errorMessage: 'WA "wajib" diisi',
      },
    ]);
    expect(csv).toContain('"George, M"');
    expect(csv).toContain('"WA ""wajib"" diisi"');
  });
});
