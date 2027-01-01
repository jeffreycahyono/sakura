import { describe, expect, it, vi } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import type { GoogleSheetsClient } from '../../students/domain/student-sync.ports';
import { CurriculumDomainRuleError } from '../domain/curriculum.policies';
import type {
  BookRepository,
  CurriculumGradeEntity,
  CurriculumGradeRepository,
} from '../domain/curriculum.repositories';
import { CurriculumImportService } from './curriculum-import.service';

const OWNER_ACTOR: ActorContext = {
  userId: '11111111-1111-4111-8111-111111111111',
  role: 'OWNER',
  branchId: null,
  impersonatedByUserId: null,
};

const GRADES: CurriculumGradeEntity[] = [
  {
    id: '22222222-2222-4222-8222-222222222222',
    code: 'SD_G4',
    name: 'Grade 4',
    schoolLevel: 'SD',
    gradeOrder: 4,
    coverColorName: 'Kuning',
    coverColorHex: '#EAB308',
    targetBooksPerYear: 15,
    hasOfficialCertificate: true,
    minCouponsForCert: 8,
    minRegularBooksForCert: 10,
    minStarBooksForCert: 1,
    createdAt: new Date('2026-01-01T00:00:00Z'),
  },
];

describe('CurriculumImportService', () => {
  it('previews Google Sheet sync with auto-fix notes for corrupted date codes', async () => {
    const bookRepo = {
      findByCodes: vi.fn().mockResolvedValue([]),
      upsertBatchFromCatalog: vi.fn(),
    } as unknown as BookRepository;
    const gradeRepo = {
      findAll: vi.fn().mockResolvedValue(GRADES),
    } as unknown as CurriculumGradeRepository;
    const googleSheetsClient = {
      fetchSheetTable: vi
        .fn()
        .mockResolvedValueOnce({
          spreadsheetId: 'sheet-1',
          title: 'Sakamoto Master',
          sheetNames: ['MASTER BUKU', 'MASTER MATERI'],
          selectedSheetName: 'MASTER BUKU',
          headers: ['Tingkat', 'Bahasa', 'Urutan', 'Kode Buku', 'Nama / Kepanjangan Buku', 'Jenis Buku', 'Total Halaman', 'Keterangan'],
          rows: [['Grade 4', 'Inggris', '12', '46357.0', 'DECIMALS-01', 'Reguler', '36', '']],
          detectedHeaderRowIndex: 3,
        })
        .mockResolvedValueOnce({
          spreadsheetId: 'sheet-1',
          title: 'Sakamoto Master',
          sheetNames: ['MASTER BUKU', 'MASTER MATERI'],
          selectedSheetName: 'MASTER MATERI',
          headers: ['Tingkat', 'Bahasa', 'Kode Buku', 'Urutan Materi', 'Judul Materi', 'Mulai', 'Selesai', 'Jenis', 'Catatan'],
          rows: [['Grade 4', 'English', '46357.0', '1', 'Decimals', '1', '36', 'Materi', '']],
          detectedHeaderRowIndex: 3,
        }),
    } as unknown as GoogleSheetsClient;

    const service = new CurriculumImportService(bookRepo, gradeRepo, googleSheetsClient);
    const preview = await service.previewGoogleSheet(OWNER_ACTOR, {
      spreadsheetUrlOrId: 'sheet-1',
      booksSheetName: 'MASTER BUKU',
      topicsSheetName: 'MASTER MATERI',
      applyAutoFixes: true,
      replaceExistingTopics: true,
    });

    expect(preview.createCount).toBe(1);
    expect(preview.errors).toEqual([]);
    expect(preview.items[0]?.bookCode).toBe('DEC-01');
    expect(preview.autoFixes.some((f) => f.field === 'bookCode' && f.fixedValue === 'DEC-01')).toBe(
      true,
    );
  });

  it('rejects commit when orphan topics exist', async () => {
    const bookRepo = {
      upsertBatchFromCatalog: vi.fn(),
    } as unknown as BookRepository;
    const gradeRepo = {
      findAll: vi.fn().mockResolvedValue(GRADES),
    } as unknown as CurriculumGradeRepository;

    const service = new CurriculumImportService(bookRepo, gradeRepo);
    await expect(
      service.commitTsv(OWNER_ACTOR, {
        booksTsv: 'Tingkat\tBahasa\tUrutan\tKode Buku\tNama\tJenis\tTotal Halaman\nGrade 4\tIndonesia\t1\tWHN-34\tWhole Numbers\tReguler\t36',
        topicsTsv: 'Tingkat\tBahasa\tKode Buku\tUrutan Materi\tJudul Materi\tMulai\tSelesai\tJenis\nGrade 4\tEnglish\tWHN-34\t1\tNumbers\t1\t36\tMateri',
        applyAutoFixes: true,
        replaceExistingTopics: true,
      }),
    ).rejects.toBeInstanceOf(CurriculumDomainRuleError);
  });
});
