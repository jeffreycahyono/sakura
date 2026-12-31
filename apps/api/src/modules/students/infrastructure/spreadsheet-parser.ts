import {
  detectHeaderRowIndex,
  formatHeadersWithColumnLetters,
  parseDelimitedTable,
} from '@sakura/shared';
import ExcelJS from 'exceljs';
import { ValidationDomainError } from '../../../common/errors/domain.error';

export const MAX_SYNC_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_SYNC_ROWS = 2000;

export interface ParsedSpreadsheetResult {
  sheetNames: string[];
  selectedSheetName: string | null;
  headers: string[];
  rows: string[][];
  detectedHeaderRowIndex: number;
}

function formatExcelDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function extractCellValue(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return formatExcelDate(value);
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);

  if (typeof value === 'object') {
    if ('result' in value && value.result !== undefined && value.result !== null) {
      return extractCellValue(value.result as ExcelJS.CellValue);
    }
    if ('richText' in value && Array.isArray(value.richText)) {
      return value.richText.map((part) => part.text ?? '').join('').trim();
    }
    if ('text' in value && value.text !== undefined && value.text !== null) {
      return extractCellValue(value.text as ExcelJS.CellValue);
    }
    if ('hyperlink' in value && typeof value.hyperlink === 'string') {
      return value.hyperlink.trim();
    }
  }
  return '';
}

function buildUniqueHeaders(rawHeaders: string[]): string[] {
  const seen = new Map<string, number>();
  return rawHeaders.map((h, idx) => {
    const base = h.trim() || `Kolom ${idx + 1}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base} (${count + 1})`;
  });
}

export async function parseSpreadsheetBuffer(input: {
  buffer: Buffer;
  filename: string;
  sheetName?: string;
  headerRowIndex?: number;
}): Promise<ParsedSpreadsheetResult> {
  const { buffer, filename, sheetName, headerRowIndex } = input;
  if (buffer.byteLength === 0) {
    throw new ValidationDomainError('EMPTY_SYNC_FILE', 'File unggahan kosong.');
  }
  if (buffer.byteLength > MAX_SYNC_UPLOAD_BYTES) {
    throw new ValidationDomainError(
      'SYNC_FILE_TOO_LARGE',
      `Ukuran file melebihi batas maksimal ${Math.round(MAX_SYNC_UPLOAD_BYTES / (1024 * 1024))} MB.`,
    );
  }

  const lowerName = filename.toLowerCase();
  if (lowerName.endsWith('.csv') || lowerName.endsWith('.tsv') || lowerName.endsWith('.txt')) {
    const parsed = parseDelimitedTable(
      buffer.toString('utf8'),
      headerRowIndex && headerRowIndex >= 1 ? headerRowIndex : undefined,
    );
    if (parsed.headers.length === 0) {
      throw new ValidationDomainError('EMPTY_SYNC_TABLE', 'Tidak ada header kolom yang ditemukan.');
    }
    if (parsed.rows.length > MAX_SYNC_ROWS) {
      throw new ValidationDomainError(
        'SYNC_TOO_MANY_ROWS',
        `Jumlah baris (${parsed.rows.length}) melebihi batas maksimal ${MAX_SYNC_ROWS} baris per sinkronisasi.`,
      );
    }
    return {
      sheetNames: [],
      selectedSheetName: null,
      headers: parsed.headers,
      rows: parsed.rows,
      detectedHeaderRowIndex: parsed.detectedHeaderRowIndex,
    };
  }

  if (lowerName.endsWith('.xlsx')) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as unknown as ExcelJS.Buffer);

    const sheetNames = workbook.worksheets.map((ws) => ws.name);
    if (sheetNames.length === 0) {
      throw new ValidationDomainError('EMPTY_WORKBOOK', 'File Excel tidak memiliki sheet.');
    }

    const selectedSheet = sheetName
      ? workbook.getWorksheet(sheetName)
      : workbook.worksheets[0];
    if (!selectedSheet) {
      throw new ValidationDomainError(
        'SHEET_NOT_FOUND',
        `Tab sheet "${sheetName}" tidak ditemukan di file Excel.`,
      );
    }

    const rawRowsByNumber: Array<{ rowNumber: number; cells: string[] }> = [];
    let maxCol = 0;

    selectedSheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      const cells: string[] = [];
      const colCount = row.cellCount;
      if (colCount > maxCol) maxCol = colCount;
      for (let c = 1; c <= colCount; c++) {
        cells.push(extractCellValue(row.getCell(c).value));
      }
      rawRowsByNumber.push({ rowNumber, cells });
    });

    if (rawRowsByNumber.length === 0) {
      throw new ValidationDomainError('EMPTY_SYNC_TABLE', 'Sheet Excel tidak memiliki data.');
    }

    const lastRowNum = rawRowsByNumber[rawRowsByNumber.length - 1]!.rowNumber;
    const denseMatrix: string[][] = Array.from({ length: lastRowNum }, () => []);
    for (const entry of rawRowsByNumber) {
      denseMatrix[entry.rowNumber - 1] = entry.cells;
    }

    const detectedHeaderRowIndex =
      headerRowIndex && headerRowIndex >= 1
        ? Math.min(headerRowIndex, denseMatrix.length)
        : detectHeaderRowIndex(denseMatrix);

    const headerRow = denseMatrix[detectedHeaderRowIndex - 1] ?? [];
    const dataMatrix = denseMatrix.slice(detectedHeaderRowIndex);
    const paddedHeader = Array.from({ length: maxCol }, (_, i) => headerRow[i] ?? '');
    // Trim trailing completely empty headers
    let effectiveLen = paddedHeader.length;
    while (
      effectiveLen > 0 &&
      (paddedHeader[effectiveLen - 1] ?? '').trim() === '' &&
      dataMatrix.every((r) => (r[effectiveLen - 1] ?? '').trim() === '')
    ) {
      effectiveLen--;
    }

    const headers = formatHeadersWithColumnLetters(paddedHeader.slice(0, effectiveLen));
    const rows = dataMatrix
      .filter((r) => r.some((cell) => (cell ?? '').trim().length > 0))
      .map((r) => headers.map((_, idx) => (r[idx] ?? '').trim()));

    if (rows.length > MAX_SYNC_ROWS) {
      throw new ValidationDomainError(
        'SYNC_TOO_MANY_ROWS',
        `Jumlah baris (${rows.length}) melebihi batas maksimal ${MAX_SYNC_ROWS} baris per sinkronisasi.`,
      );
    }

    return {
      sheetNames,
      selectedSheetName: selectedSheet.name,
      headers,
      rows,
      detectedHeaderRowIndex,
    };
  }

  throw new ValidationDomainError(
    'UNSUPPORTED_SYNC_FILE_TYPE',
    'Format file tidak didukung. Gunakan .xlsx, .csv, atau .tsv.',
  );
}
