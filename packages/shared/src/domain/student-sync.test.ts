import { describe, expect, it } from 'vitest';
import {
  buildStudentSyncPreview,
  cleanOptionalPlaceholder,
  columnIndexToLetter,
  detectHeaderRowIndex,
  formatHeadersWithColumnLetters,
  inferColumnMappingHeuristic,
  matchBranchTeacher,
  normalizeSyncBookLanguage,
  normalizeSyncClassType,
  normalizeSyncDate,
  normalizeSyncGender,
  normalizeSyncGrade,
  normalizeSyncParentContacts,
  normalizeSyncPhone,
  normalizeSyncStatus,
  parseDelimitedTable,
  parseGoogleSheetUrl,
} from './student-sync.js';

const NOW = new Date('2026-12-31T03:00:00.000Z'); // 2026-12-31 10:00 WIB

const SAMPLE_GRADES = [
  { id: '00000000-0000-4000-8000-000000000000', code: 'TK', name: 'TK', schoolLevel: 'TK' as const, gradeOrder: 0 },
  { id: '00000000-0000-4000-8000-000000000001', code: 'SD_G1', name: 'Grade 1', schoolLevel: 'SD' as const, gradeOrder: 1 },
  { id: '00000000-0000-4000-8000-000000000002', code: 'SD_G2', name: 'Grade 2', schoolLevel: 'SD' as const, gradeOrder: 2 },
  { id: '00000000-0000-4000-8000-000000000003', code: 'SD_G3', name: 'Grade 3', schoolLevel: 'SD' as const, gradeOrder: 3 },
  { id: '00000000-0000-4000-8000-000000000004', code: 'SD_G4', name: 'Grade 4', schoolLevel: 'SD' as const, gradeOrder: 4 },
  { id: '00000000-0000-4000-8000-000000000005', code: 'SD_G5', name: 'Grade 5', schoolLevel: 'SD' as const, gradeOrder: 5 },
  { id: '00000000-0000-4000-8000-000000000006', code: 'SD_G6', name: 'Grade 6', schoolLevel: 'SD' as const, gradeOrder: 6 },
  { id: '00000000-0000-4000-8000-000000000007', code: 'SMP_G7', name: 'Grade 7', schoolLevel: 'SMP' as const, gradeOrder: 7 },
];

const SAMPLE_TEACHERS = [
  { id: '10000000-0000-4000-8000-000000000001', fullName: 'Marlinne', nickname: 'Ms. Marlinne', isActive: true },
  { id: '10000000-0000-4000-8000-000000000002', fullName: 'Anindya', nickname: 'Ms. Anindya', isActive: true },
  { id: '10000000-0000-4000-8000-000000000003', fullName: 'Shofi', nickname: 'Ms. Shofi', isActive: true },
];

describe('student-sync pure domain', () => {
  describe('parseGoogleSheetUrl', () => {
    it('extracts spreadsheetId and gid from full Google Sheets URLs', () => {
      const res = parseGoogleSheetUrl(
        'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567/edit#gid=987654',
      );
      expect(res).toEqual({
        spreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567',
        gid: '987654',
      });

      const resQuery = parseGoogleSheetUrl(
        'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567/edit?gid=42&usp=sharing',
      );
      expect(resQuery).toEqual({
        spreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567',
        gid: '42',
      });
    });

    it('accepts raw spreadsheet IDs and rejects non-Google URLs', () => {
      expect(parseGoogleSheetUrl('1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567')).toEqual({
        spreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567',
        gid: null,
      });
      expect(parseGoogleSheetUrl('https://evil.example.com/spreadsheets/d/1AbCdEfGhIjKlMnOp')).toBeNull();
      expect(parseGoogleSheetUrl('not-a-sheet')).toBeNull();
    });
  });

  describe('parseDelimitedTable', () => {
    it('strips UTF-8 BOM, auto-detects tab delimiter, handles quotes, and appends column letters', () => {
      const raw = '\uFEFFNo\tNIS\tNama\tAlamat\n1\tSS01\t"Rara, Jr"\t"Jl. Manglid\nNo 26"\n\t\t\t\n2\tSS02\tGeorge\tBandung\n';
      const parsed = parseDelimitedTable(raw);
      expect(parsed.delimiter).toBe('\t');
      expect(parsed.detectedHeaderRowIndex).toBe(1);
      expect(parsed.headers).toEqual(['No [A]', 'NIS [B]', 'Nama [C]', 'Alamat [D]']);
      expect(parsed.rows).toHaveLength(2);
      expect(parsed.rows[0]?.[2]).toBe('Rara, Jr');
      expect(parsed.rows[0]?.[3]).toBe('Jl. Manglid\nNo 26');
    });

    it('auto-detects header row even when preceded by 6 title/summary rows and formats column letters', () => {
      const matrix = [
        ['LAPORAN HARIAN DAN BULAN GURU - SAKAMOTO TKI'],
        ['Cabang: Taman Kopo Indah', '', 'Periode: Desember 2026'],
        ['Total Siswa Aktif: 45'],
        [''],
        ['Catatan: Jangan ubah rumus'],
        ['No', 'NIS', 'Nama', 'Nama Pendek', 'Tingkat', 'Tipe Kelas', 'Versi Buku', 'Guru', 'Status'],
        ['1', 'SS01', 'Leandra', 'Rara', 'Grade 4', 'Reguler', 'B.Indonesia', 'Ms. Marlinne', 'Aktif'],
        ['2', 'SS02', 'George', 'George', 'Grade 3', 'Reguler', 'B.Indonesia', 'Ms. Marlinne', 'Aktif'],
      ];
      expect(detectHeaderRowIndex(matrix)).toBe(6);
      expect(columnIndexToLetter(0)).toBe('A');
      expect(columnIndexToLetter(5)).toBe('F');
      expect(columnIndexToLetter(26)).toBe('AA');
      expect(formatHeadersWithColumnLetters(['No', '', 'Tipe Kelas'])).toEqual([
        'No [A]',
        'Kolom [B]',
        'Tipe Kelas [C]',
      ]);
    });

    it('auto-detects header row in parseDelimitedTable when headerRowIndex is omitted or 0', () => {
      const raw = [
        'Laporan Siswa TKI,,,,,,',
        'Cabang Kopo,,,,,,',
        ',,,,,,',
        'No,NIS,Nama,Tingkat,Guru,Tipe Kelas,Status',
        '1,SS01,Selina,Grade 4,Ms. Marlinne,Reguler,Aktif',
      ].join('\n');
      const parsed = parseDelimitedTable(raw, 0);
      expect(parsed.detectedHeaderRowIndex).toBe(4);
      expect(parsed.headers[5]).toBe('Tipe Kelas [F]');
      expect(parsed.rows).toHaveLength(1);
    });

    it('auto-detects comma delimiter and respects explicit headerRowIndex', () => {
      const raw = 'Laporan Siswa TKI,,,\nNo,NIS,Nama,Tingkat\n1,SS01,Selina,Grade 4';
      const parsed = parseDelimitedTable(raw, 2);
      expect(parsed.delimiter).toBe(',');
      expect(parsed.detectedHeaderRowIndex).toBe(2);
      expect(parsed.headers).toEqual(['No [A]', 'NIS [B]', 'Nama [C]', 'Tingkat [D]']);
      expect(parsed.rows).toEqual([['1', 'SS01', 'Selina', 'Grade 4']]);
    });
  });

  describe('inferColumnMappingHeuristic', () => {
    it('maps TKI siswa.tsv headers accurately', () => {
      const headers = [
        'No',
        'NIS',
        'Nama',
        'Nama Pendek',
        'L/P',
        'Tingkat',
        'Tipe Kelas',
        'Versi Buku',
        'Guru',
        'Status',
        'Bulan Masuk',
        'Periode',
        'Tanggal Lahir',
        'Nama Orang Tua',
        'No Tlp Orang Tua',
        'No Tlp Orang Tua 2',
        'Alamat',
      ];
      const mapping = inferColumnMappingHeuristic(headers);
      expect(mapping.nis).toBe('NIS');
      expect(mapping.fullName).toBe('Nama');
      expect(mapping.nickname).toBe('Nama Pendek');
      expect(mapping.gender).toBe('L/P');
      expect(mapping.grade).toBe('Tingkat');
      expect(mapping.classType).toBe('Tipe Kelas');
      expect(mapping.bookLanguage).toBe('Versi Buku');
      expect(mapping.teacher).toBe('Guru');
      expect(mapping.status).toBe('Status');
      expect(mapping.joinedDate).toBe('Bulan Masuk');
      expect(mapping.birthDate).toBe('Tanggal Lahir');
      expect(mapping.parentName).toBe('Nama Orang Tua');
      expect(mapping.parentPhonePrimary).toBe('No Tlp Orang Tua');
      expect(mapping.parentPhoneSecondary).toBe('No Tlp Orang Tua 2');
      expect(mapping.address).toBe('Alamat');
    });

    it('maps alternative English KBP headers and strips [A]/[F] column letter suffixes', () => {
      const headers = ['Student ID [A]', 'Student Name [B]', 'Level [C]', 'Teacher Name [D]', 'Parent WA [E]', 'Tipe Kelas [F]'];
      const mapping = inferColumnMappingHeuristic(headers);
      expect(mapping.nis).toBe('Student ID [A]');
      expect(mapping.fullName).toBe('Student Name [B]');
      expect(mapping.grade).toBe('Level [C]');
      expect(mapping.teacher).toBe('Teacher Name [D]');
      expect(mapping.parentPhonePrimary).toBe('Parent WA [E]');
      expect(mapping.classType).toBe('Tipe Kelas [F]');
    });
  });

  describe('field normalizers & auto-fix', () => {
    it('clears placeholder values', () => {
      for (const p of ['-', '--', '0', 'N/A', '#N/A', 'null', 'none']) {
        const res = cleanOptionalPlaceholder(p, 'address');
        expect(res.value).toBeNull();
        expect(res.autoFixes[0]?.code).toBe('EMPTY_PLACEHOLDER_CLEARED');
      }
      expect(cleanOptionalPlaceholder('Jl. Bojong Raya', 'address').value).toBe('Jl. Bojong Raya');
    });

    it('strips formula prefix, extracts role hint, and normalizes phone to E.164', () => {
      const formulaPhone = normalizeSyncPhone('=+62 822-9522-9358', 'parentPhoneSecondary');
      expect(formulaPhone.value).toBe('+6282295229358');
      expect(formulaPhone.autoFixes.some((f) => f.code === 'PHONE_FORMULA_STRIPPED')).toBe(true);

      const rolePhone = normalizeSyncPhone('087822000078 (papi)', 'parentPhoneSecondary');
      expect(rolePhone.value).toBe('+6287822000078');
      expect(rolePhone.relationshipHint).toBe('FATHER');
      expect(rolePhone.autoFixes.some((f) => f.code === 'SECONDARY_PHONE_ROLE_PARSED')).toBe(true);

      const invalid = normalizeSyncPhone('abc', 'parentPhonePrimary');
      expect(invalid.value).toBeNull();
      expect(invalid.errors[0]?.code).toBe('INVALID_PHONE_FORMAT');
    });

    it('normalizes grade, language, class type, status, gender, and dates', () => {
      expect(normalizeSyncGrade('Grade 4').value).toEqual({
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 4',
        gradeCode: 'SD_G4',
      });
      expect(normalizeSyncGrade('G-3').value?.gradeCode).toBe('SD_G3');
      expect(normalizeSyncGrade('TK A').value?.gradeCode).toBe('TK');
      expect(normalizeSyncGrade('SMP 1').value?.gradeCode).toBe('SMP_G7');
      expect(normalizeSyncGrade('SD 99').errors[0]?.code).toBe('INVALID_OR_MISSING_GRADE');

      expect(normalizeSyncBookLanguage('B.Inggris', 'SD').value).toBe('EN');
      expect(normalizeSyncBookLanguage('B.Indonesia', 'SD').value).toBe('ID');
      expect(normalizeSyncBookLanguage('Bilingual', 'TK').value).toBe('BILINGUAL');
      expect(normalizeSyncBookLanguage('Bilingual', 'SD').errors[0]?.code).toBe(
        'INVALID_BOOK_LANGUAGE_FOR_LEVEL',
      );

      expect(normalizeSyncClassType('Reguler').value).toBe('REGULAR');
      expect(normalizeSyncClassType('HH').value).toBe('HAPPY_HOUR');

      expect(normalizeSyncStatus('Aktif').value).toBe('ACTIVE');
      expect(normalizeSyncStatus('Cuti').value).toBe('ON_LEAVE');
      expect(normalizeSyncStatus('Tidak Aktif').value).toBe('INACTIVE');
      expect(normalizeSyncStatus('Lulus').value).toBe('GRADUATED');

      expect(normalizeSyncGender('Laki-laki').value).toBe('L');
      expect(normalizeSyncGender('P').value).toBe('P');

      expect(normalizeSyncDate('16-Mar-2017', 'BIRTH_DATE', NOW).value).toBe('2017-03-16');
      expect(normalizeSyncDate('2-Feb-2017', 'BIRTH_DATE', NOW).value).toBe('2017-02-02');
      expect(normalizeSyncDate('September 2024', 'JOINED_DATE', NOW).value).toBe('2024-09-01');
      expect(normalizeSyncDate('20-Aug-1987', 'BIRTH_DATE', NOW).confirmations[0]?.code).toBe(
        'SUSPICIOUS_BIRTH_DATE_CONFIRM',
      );
      expect(normalizeSyncDate('2029-01-01', 'BIRTH_DATE', NOW).errors[0]?.code).toBe(
        'INVALID_BIRTH_DATE',
      );
    });

    it('normalizes parent contacts with email-in-name, role-labeled secondary phone, and dual names', () => {
      const emailInName = normalizeSyncParentContacts({
        parentNameRaw: 'novita.esther@gmail.com',
        parentEmailRaw: '',
        primaryPhoneRaw: '087822000079',
        secondaryPhoneRaw: '087822000078 (papi)',
        studentNickname: 'Selina',
      });
      expect(emailInName.members).toHaveLength(2);
      expect(emailInName.members[0]).toMatchObject({
        fullName: 'Novita Esther',
        email: 'novita.esther@gmail.com',
        phoneWhatsapp: '+6287822000079',
        isPrimaryContact: true,
      });
      expect(emailInName.members[1]).toMatchObject({
        fullName: 'Ayah Selina',
        phoneWhatsapp: '+6287822000078',
        relationship: 'FATHER',
        isPrimaryContact: false,
      });
      expect(emailInName.autoFixes.some((f) => f.code === 'EMAIL_EXTRACTED_FROM_PARENT_NAME')).toBe(
        true,
      );
      expect(emailInName.warnings.some((w) => w.code === 'PARENT_NAME_INFERRED_FROM_EMAIL')).toBe(
        true,
      );

      const dual = normalizeSyncParentContacts({
        parentNameRaw: 'Suryanti / Kalimin',
        parentEmailRaw: '',
        primaryPhoneRaw: '085278932322',
        secondaryPhoneRaw: '082170566789',
        studentNickname: 'Whitney',
      });
      expect(dual.members).toHaveLength(2);
      expect(dual.members[0]?.fullName).toBe('Suryanti');
      expect(dual.members[1]?.fullName).toBe('Kalimin');
      expect(dual.members[1]?.phoneWhatsapp).toBe('+6282170566789');
      expect(dual.autoFixes.some((f) => f.code === 'DUAL_PARENT_SPLIT')).toBe(true);
    });

    it('matches branch teacher ignoring Ms./punctuation', () => {
      expect(matchBranchTeacher('Ms Marlinne', SAMPLE_TEACHERS).teacherId).toBe(
        SAMPLE_TEACHERS[0]?.id,
      );
      expect(matchBranchTeacher('Unknown Teacher', SAMPLE_TEACHERS).warnings[0]?.code).toBe(
        'TEACHER_NOT_FOUND_IN_BRANCH',
      );
    });
  });

  describe('buildStudentSyncPreview (end-to-end siswa.tsv edge cases)', () => {
    const tsvHeaders = [
      'No',
      'NIS',
      'Nama',
      'Nama Pendek',
      'L/P',
      'Tingkat',
      'Tipe Kelas',
      'Versi Buku',
      'Guru',
      'Status',
      'Bulan Masuk',
      'Tanggal Lahir',
      'Nama Orang Tua',
      'No Tlp Orang Tua',
      'No Tlp Orang Tua 2',
      'Alamat',
    ];
    const mapping = inferColumnMappingHeuristic(tsvHeaders);

    it('handles sibling grouping, auto-fix, non-fixable missing WA, suspicious DOB, and status filter', () => {
      const rows = [
        ['1', 'SS070280001', 'Adeeva Rania', 'Adeeva', 'P', 'Grade 2', 'Reguler', 'B.Inggris', '', 'Tidak Aktif', 'September 2024', '', 'Inda', '081322363463', '-', 'TKI II'],
        ['2', 'SS070280002', 'Leandra Mathilda Kaurrany', 'Rara', 'P', 'Grade 4', 'Reguler', 'B.Indonesia', 'Ms. Marlinne', 'Aktif', 'September 2024', '16-Mar-2017', 'Angelia', '08111660976', '-', 'Cibolerang'],
        ['3', 'SS070280003', 'George mulasimadhi', 'George', 'L', 'Grade 3', 'Reguler', 'B.Indonesia', 'Ms. Marlinne', 'Aktif', 'September 2024', '15-Jul-2017', '', '', '', ''],
        ['4', 'SS070280004', 'Selina Amadea Chendana', 'Selina', 'P', 'Grade 4', 'Reguler', 'B.Indonesia', 'Ms. Anindya', 'Aktif', 'September 2024', '21-Jan-2017', 'novita.esther@gmail.com', '087822000079', '087822000078 (papi)', 'TKI 3'],
        ['5', 'SS070280007', 'Jill Leanore Lugiman', 'Jill', 'P', 'Grade 6', 'Reguler', 'B.Inggris', 'Ms. Shofi', 'Aktif', 'September 2024', '20-Aug-1987', 'Esteria_yulianti@hotmail.com', '081223800707', '', 'TKI 5'],
        ['6', 'SS070280022', 'Maxwell Andrian', 'Maxwell', 'L', 'Grade 6', 'Reguler', 'B.Indonesia', 'Ms. Shofi', 'Aktif', 'November 2024', '12-Feb-2015', 'Merry', '08122222923', '08112232923', 'TKI 3 B3'],
        ['7', 'SS070280023', 'Michelle Clairine Andrian', 'Michelle', 'P', 'Grade 2', 'Reguler', 'B.Indonesia', 'Ms. Shofi', 'Aktif', 'November 2024', '1-Aug-2018', 'Merry', '08122222923', '08112232923', 'TKI 3 B3'],
      ];

      const preview = buildStudentSyncPreview({
        headers: tsvHeaders,
        rows,
        columnMapping: mapping,
        onlyActiveAndLeave: true,
        now: NOW,
        curriculumGrades: SAMPLE_GRADES,
        branchTeachers: SAMPLE_TEACHERS,
        existingStudents: [],
        existingParents: [],
        externalConflicts: {
          nises: new Set(),
          phones: new Map(),
          emails: new Map(),
        },
      });

      const byNis = new Map(preview.rows.map((r) => [r.draft.nis ?? r.rawCells.NIS, r]));

      // Row 1 filtered out
      expect(byNis.get('SS070280001')?.status).toBe('FILTERED_OUT');
      // Row 2 ready create with UPT exempt auto-fix
      expect(byNis.get('SS070280002')?.status).toBe('READY_CREATE');
      expect(byNis.get('SS070280002')?.draft.isUptExempt).toBe(true);
      // Row 3 (George) missing parent phone -> non-fixable manual error
      expect(byNis.get('SS070280003')?.status).toBe('NEEDS_MANUAL_FIX');
      expect(
        byNis.get('SS070280003')?.errors.some((e) => e.code === 'MISSING_PRIMARY_PARENT_PHONE'),
      ).toBe(true);
      // Row 4 (Selina) auto-extracted email + 2 parent members
      expect(byNis.get('SS070280004')?.draft.parentMembers).toHaveLength(2);
      expect(
        byNis.get('SS070280004')?.autoFixes.some((f) => f.code === 'EMAIL_EXTRACTED_FROM_PARENT_NAME'),
      ).toBe(true);
      // Row 5 (Jill) suspicious birth date 1987 -> confirmation required
      expect(byNis.get('SS070280007')?.status).toBe('NEEDS_CONFIRMATION');
      expect(
        byNis.get('SS070280007')?.confirmations.some(
          (c) => c.code === 'SUSPICIOUS_BIRTH_DATE_CONFIRM',
        ),
      ).toBe(true);
      // Rows 6 & 7 (Maxwell & Michelle) auto-grouped as siblings in one household
      const maxwell = byNis.get('SS070280022')!;
      const michelle = byNis.get('SS070280023')!;
      expect(maxwell.parentResolution.mode).toBe('CREATE_NEW_HOUSEHOLD');
      expect(michelle.parentResolution.mode).toBe('GROUP_WITH_BATCH_ROW');
      expect(michelle.parentResolution.anchorRowNumber).toBe(maxwell.rowNumber);
      expect(michelle.parentResolution.siblingNames).toContain('Maxwell Andrian');
    });

    it('enforces non-destructive merge and active parent login contact change confirmation', () => {
      const existingParentId = '20000000-0000-4000-8000-000000000001';
      const existingStudentId = '30000000-0000-4000-8000-000000000001';

      const preview = buildStudentSyncPreview({
        headers: tsvHeaders,
        rows: [
          ['1', 'SS070280002', 'Leandra Mathilda Kaurrany', '', 'P', 'Grade 4', 'Reguler', 'B.Indonesia', 'Ms. Marlinne', 'Aktif', 'September 2024', '16-Mar-2017', 'Angelia', '081999999999', '', ''],
        ],
        columnMapping: mapping,
        onlyActiveAndLeave: true,
        now: NOW,
        curriculumGrades: SAMPLE_GRADES,
        branchTeachers: SAMPLE_TEACHERS,
        existingStudents: [
          {
            id: existingStudentId,
            parentId: existingParentId,
            nis: 'SS070280002',
            fullName: 'Leandra Mathilda Kaurrany',
            nickname: 'Rara',
            gender: 'P',
            birthDate: '2017-03-16',
            formalSchoolName: 'SD Kristen',
            schoolLevel: 'SD',
            formalSchoolGrade: 'Grade 4',
            activeSakamotoGradeId: SAMPLE_GRADES[4]!.id,
            activeSakamotoGradeCode: 'SD_G4',
            bookLanguage: 'ID',
            classType: 'REGULAR',
            status: 'ACTIVE',
            joinedDate: '2024-09-01',
            primaryTeacherId: SAMPLE_TEACHERS[0]!.id,
            deletedAt: null,
          },
        ],
        existingParents: [
          {
            id: existingParentId,
            familyLabel: 'Keluarga Kaurrany',
            phoneSecondary: null,
            address: 'Komplek Cibolerang',
            notes: null,
            members: [
              {
                id: '40000000-0000-4000-8000-000000000001',
                userId: '50000000-0000-4000-8000-000000000001',
                fullName: 'Angelia',
                phoneWhatsapp: '+628111660976',
                email: 'angelia@gmail.com',
                relationship: 'MOTHER',
                isPrimaryContact: true,
                receiveWaNotifications: true,
                lastLoginAt: '2026-12-20T01:00:00.000Z',
              },
            ],
            studentNames: ['Leandra Mathilda Kaurrany'],
          },
        ],
        externalConflicts: {
          nises: new Set(),
          phones: new Map(),
          emails: new Map(),
        },
      });

      const row = preview.rows[0]!;
      expect(row.action).toBe('UPDATE');
      expect(row.status).toBe('NEEDS_CONFIRMATION');
      // Blank nickname & address preserved (non-destructive merge)
      expect(row.draft.nickname).toBe('Rara');
      expect(row.draft.address).toBe('Komplek Cibolerang');
      expect(row.draft.parentMembers[0]?.email).toBe('angelia@gmail.com');
      expect(row.warnings.some((w) => w.code === 'EMPTY_SHEET_FIELDS_PRESERVED')).toBe(true);
      // Active logged-in parent phone change requires confirmation
      expect(
        row.confirmations.some((c) => c.code === 'ACTIVE_PARENT_LOGIN_CONTACT_CHANGE'),
      ).toBe(true);
    });

    it('detects duplicate NIS in batch, cross-branch conflicts, and RB-REG-04 grade downgrade', () => {
      const preview = buildStudentSyncPreview({
        headers: tsvHeaders,
        rows: [
          ['1', 'SS070280999', 'Anak Satu', '', 'L', 'Grade 4', 'Reguler', 'B.Indonesia', 'Ms. Marlinne', 'Aktif', 'September 2024', '2016-01-01', 'Budi', '081200000001', '', ''],
          ['2', 'SS070280999', 'Anak Dua', '', 'P', 'Grade 4', 'Reguler', 'B.Indonesia', 'Ms. Marlinne', 'Aktif', 'September 2024', '2016-02-02', 'Siti', '081200000002', '', ''],
          ['3', 'SSKBP00001', 'Anak Cross', '', 'L', 'Grade 2', 'Reguler', 'B.Indonesia', 'Ms. Marlinne', 'Aktif', 'September 2024', '2018-02-02', 'Rina', '081200000003', '', ''],
        ],
        columnMapping: mapping,
        onlyActiveAndLeave: true,
        now: NOW,
        curriculumGrades: SAMPLE_GRADES,
        branchTeachers: SAMPLE_TEACHERS,
        existingStudents: [],
        existingParents: [],
        externalConflicts: {
          nises: new Set(['SSKBP00001']),
          phones: new Map([['+6281200000003', 'OTHER_BRANCH_PARENT']]),
          emails: new Map(),
        },
        rowOverrides: {
          3: { activeSakamotoGradeId: SAMPLE_GRADES[2]!.id }, // Grade 4 -> SD_G2 downgrade!
        },
      });

      expect(preview.rows[1]?.errors.some((e) => e.code === 'DUPLICATE_NIS_IN_BATCH')).toBe(true);
      expect(preview.rows[1]?.errors.some((e) => e.code === 'GRADE_DOWNGRADE_FORBIDDEN')).toBe(true);
      expect(preview.rows[2]?.errors.some((e) => e.code === 'NIS_BELONGS_TO_OTHER_BRANCH')).toBe(true);
      expect(
        preview.rows[2]?.errors.some(
          (e) => e.code === 'PARENT_CONTACT_BELONGS_TO_OTHER_BRANCH_OR_STAFF',
        ),
      ).toBe(true);
    });

    it('normalizes local phone in rowOverrides to E.164 for sibling linking and flags invalid override phone/email', () => {
      const existingParentId = '20000000-0000-4000-8000-000000000099';
      const preview = buildStudentSyncPreview({
        headers: tsvHeaders,
        rows: [
          ['1', 'SS070281001', 'Adik Baru', '', 'P', 'Grade 2', 'Reguler', 'B.Indonesia', 'Ms. Marlinne', 'Aktif', 'September 2024', '2018-05-01', '', '', '', ''],
          ['2', 'SS070281002', 'Siswa Edit Salah', '', 'L', 'Grade 3', 'Reguler', 'B.Indonesia', 'Ms. Marlinne', 'Aktif', 'September 2024', '2017-05-01', '', '', '', ''],
        ],
        columnMapping: mapping,
        onlyActiveAndLeave: true,
        now: NOW,
        curriculumGrades: SAMPLE_GRADES,
        branchTeachers: SAMPLE_TEACHERS,
        existingStudents: [],
        existingParents: [
          {
            id: existingParentId,
            familyLabel: 'Keluarga Kakak',
            phoneSecondary: null,
            address: null,
            notes: null,
            members: [
              {
                id: '40000000-0000-4000-8000-000000000099',
                userId: '50000000-0000-4000-8000-000000000099',
                fullName: 'Ibu Kakak',
                phoneWhatsapp: '+6281234567890',
                email: null,
                relationship: 'MOTHER',
                isPrimaryContact: true,
                receiveWaNotifications: true,
                lastLoginAt: null,
              },
            ],
            studentNames: ['Kakak Pertama'],
          },
        ],
        externalConflicts: {
          nises: new Set(),
          phones: new Map(),
          emails: new Map(),
        },
        rowOverrides: {
          2: {
            parentMembers: [
              {
                fullName: 'Ibu Kakak',
                phoneWhatsapp: '0812-3456-7890',
                email: null,
                relationship: 'MOTHER',
                isPrimaryContact: true,
                receiveWaNotifications: true,
              },
            ],
          },
          3: {
            phoneSecondary: 'not-a-phone',
            parentMembers: [
              {
                fullName: 'Bapak Salah',
                phoneWhatsapp: 'abc',
                email: 'bukan-email',
                relationship: 'FATHER',
                isPrimaryContact: true,
                receiveWaNotifications: true,
              },
            ],
          },
        },
      });

      const siblingRow = preview.rows[0]!;
      expect(siblingRow.status).toBe('READY_CREATE');
      expect(siblingRow.draft.parentMembers[0]?.phoneWhatsapp).toBe('+6281234567890');
      expect(siblingRow.parentResolution.mode).toBe('LINK_EXISTING_HOUSEHOLD');
      expect(siblingRow.parentResolution.parentId).toBe(existingParentId);

      const invalidRow = preview.rows[1]!;
      expect(invalidRow.status).toBe('NEEDS_MANUAL_FIX');
      expect(invalidRow.errors.some((e) => e.code === 'INVALID_PHONE_FORMAT')).toBe(true);
      expect(invalidRow.errors.some((e) => e.code === 'INVALID_PARENT_EMAIL')).toBe(true);
      expect(invalidRow.warnings.some((w) => w.code === 'INVALID_PHONE_FORMAT')).toBe(true);
    });

    it('detects active/on-leave students existing only in SAKURA (missingInSheet) without false positives', () => {
      const parentId = '20000000-0000-4000-8000-000000000055';
      const preview = buildStudentSyncPreview({
        headers: tsvHeaders,
        rows: [
          ['1', 'SS070280002', 'Leandra', '', 'P', 'Grade 4', 'Reguler', 'B.Indonesia', 'Ms. Marlinne', 'Aktif', 'September 2024', '2017-03-16', 'Angelia', '08111660976', '', ''],
          ['2', 'SS070280099', 'Siswa Nonaktif di Sheet', '', 'P', 'Grade 3', 'Reguler', 'B.Indonesia', 'Ms. Marlinne', 'Tidak Aktif', 'September 2024', '2018-03-16', 'Angelia', '08111660976', '', ''],
        ],
        columnMapping: mapping,
        onlyActiveAndLeave: true,
        now: NOW,
        curriculumGrades: SAMPLE_GRADES,
        branchTeachers: SAMPLE_TEACHERS,
        existingStudents: [
          {
            id: '30000000-0000-4000-8000-000000000001',
            parentId,
            nis: 'SS070280002',
            fullName: 'Leandra',
            nickname: null,
            gender: 'P',
            birthDate: '2017-03-16',
            formalSchoolName: null,
            schoolLevel: 'SD',
            formalSchoolGrade: 'Grade 4',
            activeSakamotoGradeId: SAMPLE_GRADES[4]!.id,
            activeSakamotoGradeCode: 'SD_G4',
            bookLanguage: 'ID',
            classType: 'REGULAR',
            status: 'ACTIVE',
            joinedDate: '2024-09-01',
            primaryTeacherId: SAMPLE_TEACHERS[0]!.id,
            deletedAt: null,
          },
          {
            id: '30000000-0000-4000-8000-000000000002',
            parentId,
            nis: 'SS070280099',
            fullName: 'Siswa Nonaktif di Sheet',
            nickname: null,
            gender: 'P',
            birthDate: '2018-03-16',
            formalSchoolName: null,
            schoolLevel: 'SD',
            formalSchoolGrade: 'Grade 3',
            activeSakamotoGradeId: SAMPLE_GRADES[3]!.id,
            activeSakamotoGradeCode: 'SD_G3',
            bookLanguage: 'ID',
            classType: 'REGULAR',
            status: 'ACTIVE',
            joinedDate: '2024-09-01',
            primaryTeacherId: SAMPLE_TEACHERS[0]!.id,
            deletedAt: null,
          },
          {
            id: '30000000-0000-4000-8000-000000000003',
            parentId,
            nis: 'SS070280777',
            fullName: 'Siswa Hanya Di Sakura',
            nickname: 'Hani',
            gender: 'P',
            birthDate: '2016-05-05',
            formalSchoolName: null,
            schoolLevel: 'SD',
            formalSchoolGrade: 'Grade 5',
            activeSakamotoGradeId: SAMPLE_GRADES[5]!.id,
            activeSakamotoGradeCode: 'SD_G5',
            bookLanguage: 'ID',
            classType: 'REGULAR',
            status: 'ON_LEAVE',
            joinedDate: '2024-09-01',
            primaryTeacherId: SAMPLE_TEACHERS[0]!.id,
            deletedAt: null,
          },
          {
            id: '30000000-0000-4000-8000-000000000004',
            parentId,
            nis: 'SS070280888',
            fullName: 'Sudah Tidak Aktif',
            nickname: null,
            gender: 'L',
            birthDate: '2015-01-01',
            formalSchoolName: null,
            schoolLevel: 'SD',
            formalSchoolGrade: 'Grade 6',
            activeSakamotoGradeId: SAMPLE_GRADES[6]!.id,
            activeSakamotoGradeCode: 'SD_G6',
            bookLanguage: 'ID',
            classType: 'REGULAR',
            status: 'INACTIVE',
            joinedDate: '2024-09-01',
            primaryTeacherId: null,
            deletedAt: null,
          },
        ],
        existingParents: [
          {
            id: parentId,
            familyLabel: 'Keluarga Angelia',
            phoneSecondary: null,
            address: null,
            notes: null,
            members: [
              {
                id: '40000000-0000-4000-8000-000000000055',
                userId: '50000000-0000-4000-8000-000000000055',
                fullName: 'Angelia',
                phoneWhatsapp: '+628111660976',
                email: null,
                relationship: 'MOTHER',
                isPrimaryContact: true,
                receiveWaNotifications: true,
                lastLoginAt: null,
              },
            ],
            studentNames: ['Leandra', 'Siswa Hanya Di Sakura'],
          },
        ],
        externalConflicts: { nises: new Set(), phones: new Map(), emails: new Map() },
      });

      expect(preview.summary.missingInSheetCount).toBe(1);
      expect(preview.missingInSheet).toHaveLength(1);
      expect(preview.missingInSheet[0]).toMatchObject({
        nis: 'SS070280777',
        fullName: 'Siswa Hanya Di Sakura',
        status: 'ON_LEAVE',
        primaryTeacherLabel: 'Ms. Marlinne',
        parentName: 'Angelia',
        parentPhoneWhatsapp: '+628111660976',
      });
    });
  });
});
