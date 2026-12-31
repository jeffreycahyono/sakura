import ExcelJS from 'exceljs';
import { describe, expect, it } from 'vitest';
import { parseSpreadsheetBuffer } from './spreadsheet-parser';

describe('spreadsheet-parser', () => {
  it('parses CSV and TSV buffers cleanly with column letter suffixes', async () => {
    const tsv = Buffer.from('NIS\tNama\tTingkat\nSS01\tRara\tGrade 4\nSS02\tGeorge\tGrade 3', 'utf8');
    const result = await parseSpreadsheetBuffer({
      buffer: tsv,
      filename: 'siswa.tsv',
      headerRowIndex: 1,
    });
    expect(result.headers).toEqual(['NIS [A]', 'Nama [B]', 'Tingkat [C]']);
    expect(result.detectedHeaderRowIndex).toBe(1);
    expect(result.rows).toHaveLength(2);
    expect(result.selectedSheetName).toBeNull();
  });

  it('parses multi-sheet XLSX workbooks including dates, formulas, and auto-detected header row', async () => {
    const wb = new ExcelJS.Workbook();
    const sheet1 = wb.addWorksheet('Siswa TKI');
    sheet1.addRow(['LAPORAN SISWA SAKAMOTO TKI']);
    sheet1.addRow(['Periode: Desember 2026']);
    sheet1.addRow([]);
    sheet1.addRow(['NIS', 'Nama', 'Tanggal Lahir', 'No WA', 'Tipe Kelas']);
    sheet1.addRow([
      'SS01',
      'Rara',
      new Date(Date.UTC(2017, 2, 16)),
      { formula: '="+628111660976"', result: '+628111660976' },
      'Reguler',
    ]);
    const sheet2 = wb.addWorksheet('Arsip');
    sheet2.addRow(['NIS', 'Nama']);
    sheet2.addRow(['SS99', 'Lama']);

    const arrBuf = await wb.xlsx.writeBuffer();
    const result = await parseSpreadsheetBuffer({
      buffer: Buffer.from(arrBuf),
      filename: 'data-tki.xlsx',
      sheetName: 'Siswa TKI',
    });

    expect(result.sheetNames).toEqual(['Siswa TKI', 'Arsip']);
    expect(result.selectedSheetName).toBe('Siswa TKI');
    expect(result.detectedHeaderRowIndex).toBe(4);
    expect(result.headers).toEqual([
      'NIS [A]',
      'Nama [B]',
      'Tanggal Lahir [C]',
      'No WA [D]',
      'Tipe Kelas [E]',
    ]);
    expect(result.rows[0]?.[2]).toBe('2017-03-16');
    expect(result.rows[0]?.[3]).toBe('+628111660976');
  });

  it('rejects unsupported extensions and oversized buffers', async () => {
    await expect(
      parseSpreadsheetBuffer({ buffer: Buffer.from('x'), filename: 'notes.pdf' }),
    ).rejects.toThrow();

    await expect(
      parseSpreadsheetBuffer({
        buffer: Buffer.alloc(6 * 1024 * 1024),
        filename: 'big.csv',
      }),
    ).rejects.toThrow();
  });
});
