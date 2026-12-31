import type {
  StudentSyncCommitResponse,
  SyncCanonicalField,
  SyncPreviewRow,
  SyncRowStatus,
} from '@sakura/shared';

export type SyncPreviewFilter =
  | 'ALL'
  | 'READY_CREATE'
  | 'READY_UPDATE'
  | 'NEEDS_CONFIRMATION'
  | 'NEEDS_MANUAL_FIX'
  | 'AUTO_FIXED'
  | 'SIBLING'
  | 'UNCHANGED'
  | 'FILTERED_OUT';

export interface SyncFieldDescriptor {
  key: SyncCanonicalField;
  label: string;
  required: boolean;
  group: 'STUDENT' | 'ACADEMIC' | 'PARENT';
  hint: string;
}

export const SYNC_FIELD_DESCRIPTORS: readonly SyncFieldDescriptor[] = [
  { key: 'fullName', label: 'Nama Lengkap Siswa', required: true, group: 'STUDENT', hint: 'Wajib untuk semua siswa' },
  { key: 'nis', label: 'NIS Sakamoto', required: false, group: 'STUDENT', hint: 'Kunci pencocokan utama (prioritas 1)' },
  { key: 'nickname', label: 'Nama Panggilan', required: false, group: 'STUDENT', hint: 'Nama singkat di kelas' },
  { key: 'gender', label: 'Jenis Kelamin (L/P)', required: false, group: 'STUDENT', hint: 'Otomatis dinormalisasi ke L / P' },
  { key: 'birthDate', label: 'Tanggal Lahir', required: false, group: 'STUDENT', hint: 'Format bebas (DD-Mon-YYYY / YYYY-MM-DD)' },
  { key: 'formalSchoolName', label: 'Asal Sekolah', required: false, group: 'STUDENT', hint: 'Opsional' },
  { key: 'grade', label: 'Kelas / Tingkat Sekolah', required: true, group: 'ACADEMIC', hint: 'TK, Grade 1–9, G-4, SMP 1, dll.' },
  { key: 'sakamotoGrade', label: 'Tingkat Sakamoto (Opsional)', required: false, group: 'ACADEMIC', hint: 'Kosongkan bila sama dengan kelas formal' },
  { key: 'bookLanguage', label: 'Versi Bahasa Buku', required: false, group: 'ACADEMIC', hint: 'ID, EN, atau BILINGUAL (khusus TK)' },
  { key: 'classType', label: 'Tipe Kelas', required: false, group: 'ACADEMIC', hint: 'Reguler / Happy Hour' },
  { key: 'teacher', label: 'Guru Pembimbing Utama', required: false, group: 'ACADEMIC', hint: 'Dicocokkan dengan nama / sapaan guru cabang' },
  { key: 'status', label: 'Status Siswa', required: false, group: 'ACADEMIC', hint: 'Aktif / Cuti / Tidak Aktif / Lulus' },
  { key: 'joinedDate', label: 'Bulan / Tanggal Masuk', required: false, group: 'ACADEMIC', hint: 'Contoh: September 2024' },
  { key: 'parentName', label: 'Nama Orang Tua / Wali', required: false, group: 'PARENT', hint: 'Wajib untuk siswa baru (kecuali sibling)' },
  { key: 'parentPhonePrimary', label: 'No. WhatsApp Utama', required: false, group: 'PARENT', hint: 'Kunci pengelompokan kakak-beradik (sibling)' },
  { key: 'parentPhoneSecondary', label: 'No. WhatsApp Kedua', required: false, group: 'PARENT', hint: 'Mendukung catatan peran seperti (papi)' },
  { key: 'parentEmail', label: 'Email Orang Tua', required: false, group: 'PARENT', hint: 'Untuk login Google OAuth2' },
  { key: 'address', label: 'Alamat Keluarga', required: false, group: 'PARENT', hint: 'Opsional' },
  { key: 'notes', label: 'Catatan Internal', required: false, group: 'PARENT', hint: 'Tidak ditampilkan ke orang tua' },
];

export function getSyncFieldLabel(key: string): string {
  const hit = SYNC_FIELD_DESCRIPTORS.find((f) => f.key === key);
  return hit ? hit.label : key;
}

export function getSyncRowStatusMeta(status: SyncRowStatus): {
  label: string;
  variant: 'success' | 'primary' | 'warning' | 'destructive' | 'neutral' | 'outline';
} {
  switch (status) {
    case 'READY_CREATE':
      return { label: 'Baru', variant: 'success' };
    case 'READY_UPDATE':
      return { label: 'Perbarui', variant: 'primary' };
    case 'NEEDS_CONFIRMATION':
      return { label: 'Perlu Konfirmasi', variant: 'warning' };
    case 'NEEDS_MANUAL_FIX':
      return { label: 'Perlu Diperbaiki', variant: 'destructive' };
    case 'UNCHANGED':
      return { label: 'Tidak Berubah', variant: 'neutral' };
    case 'FILTERED_OUT':
      return { label: 'Disaring', variant: 'outline' };
  }
}

export function filterPreviewRows(
  rows: readonly SyncPreviewRow[],
  filter: SyncPreviewFilter,
  search: string,
): SyncPreviewRow[] {
  const q = search.trim().toLowerCase();
  return rows.filter((row) => {
    if (filter === 'AUTO_FIXED') {
      if (row.autoFixes.length === 0) return false;
    } else if (filter === 'SIBLING') {
      if (
        row.parentResolution.mode !== 'GROUP_WITH_BATCH_ROW' &&
        row.parentResolution.mode !== 'LINK_EXISTING_HOUSEHOLD'
      ) {
        return false;
      }
    } else if (filter !== 'ALL' && row.status !== filter) {
      return false;
    }

    if (!q) return true;
    const haystack = [
      row.draft.fullName,
      row.draft.nickname ?? '',
      row.draft.nis ?? '',
      row.draft.parentMembers.map((m) => `${m.fullName} ${m.phoneWhatsapp ?? ''} ${m.email ?? ''}`).join(' '),
      row.draft.primaryTeacherLabel ?? '',
      String(row.rowNumber),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function collectUniqueConfirmationCodes(
  rows: readonly Pick<SyncPreviewRow, 'rowNumber' | 'confirmations'>[],
): Array<{ code: string; severity: 'HIGH' | 'MEDIUM'; sampleMessage: string; count: number }> {
  const map = new Map<
    string,
    { code: string; severity: 'HIGH' | 'MEDIUM'; sampleMessage: string; count: number }
  >();
  for (const row of rows) {
    for (const conf of row.confirmations) {
      const existing = map.get(conf.code);
      if (existing) {
        existing.count += 1;
        if (conf.severity === 'HIGH') existing.severity = 'HIGH';
      } else {
        map.set(conf.code, {
          code: conf.code,
          severity: conf.severity,
          sampleMessage: conf.message,
          count: 1,
        });
      }
    }
  }
  return [...map.values()].sort((a, b) => (a.severity === b.severity ? b.count - a.count : a.severity === 'HIGH' ? -1 : 1));
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildFollowUpCsv(results: StudentSyncCommitResponse['results']): string {
  const headers = ['Baris', 'NIS', 'Nama Siswa', 'Hasil', 'Keterangan'];
  const lines = [headers.join(',')];
  for (const item of results) {
    lines.push(
      [
        escapeCsvCell(item.rowNumber),
        escapeCsvCell(item.nis ?? ''),
        escapeCsvCell(item.studentName),
        escapeCsvCell(item.outcome),
        escapeCsvCell(item.errorMessage ?? ''),
      ].join(','),
    );
  }
  return `\uFEFF${lines.join('\r\n')}`;
}
