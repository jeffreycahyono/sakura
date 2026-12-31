import crypto from 'node:crypto';
import { Injectable } from '@nestjs/common';
import {
  detectHeaderRowIndex,
  formatHeadersWithColumnLetters,
  parseDelimitedTable,
  parseGoogleSheetUrl,
} from '@sakura/shared';
import { ValidationDomainError } from '../../../common/errors/domain.error';
import type {
  GoogleSheetInspectResult,
  GoogleSheetsCapabilities,
  GoogleSheetsClient,
  GoogleSheetTableResult,
} from '../domain/student-sync.ports';
import { MAX_SYNC_ROWS } from './spreadsheet-parser';

export interface GoogleSheetsAdapterOptions {
  serviceAccountEmail?: string;
  serviceAccountPrivateKey?: string;
  serviceAccountJson?: string;
  fetchImpl?: typeof fetch;
}

interface ParsedServiceAccount {
  email: string;
  privateKey: string;
}

function base64UrlEncode(value: string | Buffer): string {
  return Buffer.from(value)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function parseServiceAccountCredentials(options: GoogleSheetsAdapterOptions): ParsedServiceAccount | null {
  const rawJson = (options.serviceAccountJson ?? process.env.GOOGLE_SERVICE_ACCOUNT_JSON ?? '').trim();
  if (rawJson.length > 0) {
    try {
      const decoded = rawJson.startsWith('{')
        ? rawJson
        : Buffer.from(rawJson, 'base64').toString('utf8');
      const parsed = JSON.parse(decoded) as { client_email?: string; private_key?: string };
      if (parsed.client_email && parsed.private_key) {
        return {
          email: parsed.client_email.trim(),
          privateKey: parsed.private_key.replace(/\\n/g, '\n'),
        };
      }
    } catch {
      return null;
    }
  }

  const email = (options.serviceAccountEmail ?? process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ?? '').trim();
  const privateKey = (
    options.serviceAccountPrivateKey ?? process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY ?? ''
  ).replace(/\\n/g, '\n');

  if (email.length > 0 && privateKey.includes('PRIVATE KEY')) {
    return { email, privateKey };
  }
  return null;
}

function quoteSheetName(sheetName: string): string {
  return `'${sheetName.replace(/'/g, "''")}'`;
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

@Injectable()
export class GoogleSheetsAdapter implements GoogleSheetsClient {
  private readonly credentials: ParsedServiceAccount | null;
  private readonly fetchFn: typeof fetch;
  private cachedToken: { token: string; expiresAtMs: number } | null = null;

  constructor(options: GoogleSheetsAdapterOptions = {}) {
    this.credentials = parseServiceAccountCredentials(options);
    this.fetchFn = options.fetchImpl ?? fetch;
  }

  getCapabilities(): GoogleSheetsCapabilities {
    return {
      serviceAccountConfigured: Boolean(this.credentials),
      serviceAccountEmail: this.credentials?.email ?? null,
      publicLinkFallbackEnabled: true,
    };
  }

  private async getAccessToken(): Promise<string> {
    if (!this.credentials) {
      throw new ValidationDomainError(
        'GOOGLE_SA_NOT_CONFIGURED',
        'Kredensial Service Account Google Sheets belum dikonfigurasi.',
      );
    }

    const nowMs = Date.now();
    if (this.cachedToken && this.cachedToken.expiresAtMs - 60_000 > nowMs) {
      return this.cachedToken.token;
    }

    const iat = Math.floor(nowMs / 1000);
    const exp = iat + 3600;
    const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const claim = base64UrlEncode(
      JSON.stringify({
        iss: this.credentials.email,
        scope: 'https://www.googleapis.com/auth/spreadsheets.readonly',
        aud: 'https://oauth2.googleapis.com/token',
        iat,
        exp,
      }),
    );

    const unsigned = `${header}.${claim}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(unsigned);
    signer.end();
    const signature = base64UrlEncode(signer.sign(this.credentials.privateKey));
    const assertion = `${unsigned}.${signature}`;

    const res = await this.fetchFn('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }).toString(),
    });

    if (!res.ok) {
      throw new ValidationDomainError(
        'GOOGLE_AUTH_FAILED',
        `Gagal autentikasi Service Account Google Sheets (HTTP ${res.status}).`,
      );
    }

    const body = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!body.access_token) {
      throw new ValidationDomainError(
        'GOOGLE_AUTH_FAILED',
        'Token akses Google Sheets tidak diterima dari OAuth2 endpoint.',
      );
    }

    this.cachedToken = {
      token: body.access_token,
      expiresAtMs: nowMs + (body.expires_in ?? 3600) * 1000,
    };
    return body.access_token;
  }

  private mapHttpError(
    status: number,
    authMode: 'SERVICE_ACCOUNT' | 'PUBLIC_CSV',
    errorBodyText?: string,
  ): never {
    if (status === 404) {
      throw new ValidationDomainError(
        'GOOGLE_SHEET_NOT_FOUND',
        'Google Sheet tidak ditemukan. Periksa kembali URL atau ID spreadsheet.',
      );
    }
    if (status === 401 || status === 403) {
      if (errorBodyText && errorBodyText.includes('SERVICE_DISABLED')) {
        throw new ValidationDomainError(
          'GOOGLE_SHEETS_API_DISABLED',
          'Google Sheets API belum diaktifkan di project Google Cloud. Buka APIs & Services → Library → Google Sheets API → Enable, lalu tunggu 1–2 menit.',
        );
      }
      if (authMode === 'SERVICE_ACCOUNT' && this.credentials) {
        throw new ValidationDomainError(
          'GOOGLE_SHEET_ACCESS_DENIED',
          `Akses ke Google Sheet ditolak. Pastikan sheet sudah di-share (Viewer) ke ${this.credentials.email}.`,
        );
      }
      throw new ValidationDomainError(
        'GOOGLE_SHEET_ACCESS_DENIED',
        'Akses ke Google Sheet ditolak. Pastikan izin berbagi disetel ke "Anyone with the link can view" atau konfigurasi Service Account.',
      );
    }
    throw new ValidationDomainError(
      'GOOGLE_SHEET_FETCH_FAILED',
      `Gagal membaca Google Sheet (HTTP ${status}).`,
    );
  }

  private buildPublicCsvUrl(spreadsheetId: string, gid?: string | null): string {
    const base = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/gviz/tq?tqx=out:csv`;
    return gid ? `${base}&gid=${encodeURIComponent(gid)}` : base;
  }

  async inspectSpreadsheet(urlOrId: string): Promise<GoogleSheetInspectResult> {
    const parsed = parseGoogleSheetUrl(urlOrId);
    if (!parsed) {
      throw new ValidationDomainError(
        'INVALID_GOOGLE_SHEET_URL',
        'URL atau ID Google Sheet tidak valid. Gunakan link https://docs.google.com/spreadsheets/d/...',
      );
    }

    if (this.credentials) {
      const token = await this.getAccessToken();
      const metaUrl =
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(parsed.spreadsheetId)}` +
        '?fields=properties.title,sheets.properties(sheetId,title,gridProperties)';
      const res = await this.fetchFn(metaUrl, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        this.mapHttpError(res.status, 'SERVICE_ACCOUNT', errText);
      }

      const data = (await res.json()) as {
        properties?: { title?: string };
        sheets?: Array<{
          properties?: {
            sheetId?: number;
            title?: string;
            gridProperties?: { rowCount?: number; columnCount?: number };
          };
        }>;
      };

      const sheets = (data.sheets ?? []).map((s) => ({
        sheetId: String(s.properties?.sheetId ?? 0),
        title: s.properties?.title ?? 'Sheet1',
        rowCount: s.properties?.gridProperties?.rowCount ?? null,
        columnCount: s.properties?.gridProperties?.columnCount ?? null,
      }));

      return {
        spreadsheetId: parsed.spreadsheetId,
        title: data.properties?.title ?? 'Google Sheet',
        authMode: 'SERVICE_ACCOUNT',
        defaultGid: parsed.gid ?? sheets[0]?.sheetId ?? null,
        sheets,
      };
    }

    // Fallback: public/link-shared CSV probe
    const csvUrl = this.buildPublicCsvUrl(parsed.spreadsheetId, parsed.gid);
    const res = await this.fetchFn(csvUrl, { method: 'GET' });
    if (!res.ok) {
      this.mapHttpError(res.status, 'PUBLIC_CSV');
    }
    const contentType = res.headers.get('content-type') ?? '';
    const text = await res.text();
    if (contentType.includes('text/html') || text.trimStart().startsWith('<!DOCTYPE html')) {
      this.mapHttpError(403, 'PUBLIC_CSV');
    }
    const table = parseDelimitedTable(text, 1);

    return {
      spreadsheetId: parsed.spreadsheetId,
      title: `Google Sheet (${parsed.spreadsheetId.slice(0, 8)}...)`,
      authMode: 'PUBLIC_CSV',
      defaultGid: parsed.gid ?? '0',
      sheets: [
        {
          sheetId: parsed.gid ?? '0',
          title: parsed.gid ? `Tab #${parsed.gid}` : 'Tab Aktif',
          rowCount: table.rows.length,
          columnCount: table.headers.length,
        },
      ],
    };
  }

  async fetchSheetTable(
    urlOrId: string,
    options: { sheetName?: string; gid?: string; headerRowIndex?: number } = {},
  ): Promise<GoogleSheetTableResult> {
    const parsed = parseGoogleSheetUrl(urlOrId);
    if (!parsed) {
      throw new ValidationDomainError(
        'INVALID_GOOGLE_SHEET_URL',
        'URL atau ID Google Sheet tidak valid.',
      );
    }

    const requestedHeaderRowIndex = options.headerRowIndex;
    const effectiveGid = options.gid ?? parsed.gid;

    if (this.credentials) {
      const meta = await this.inspectSpreadsheet(urlOrId);
      const sheetNames = meta.sheets.map((s) => s.title);
      const targetSheet =
        (options.sheetName ? meta.sheets.find((s) => s.title === options.sheetName) : undefined) ??
        (effectiveGid ? meta.sheets.find((s) => s.sheetId === effectiveGid) : undefined) ??
        meta.sheets[0];

      if (!targetSheet) {
        throw new ValidationDomainError('SHEET_NOT_FOUND', 'Tab Google Sheet tidak ditemukan.');
      }

      const token = await this.getAccessToken();
      const range = encodeURIComponent(`${quoteSheetName(targetSheet.title)}!A1:AZ2050`);
      const valuesUrl =
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(parsed.spreadsheetId)}` +
        `/values/${range}?valueRenderOption=FORMATTED_VALUE`;

      const res = await this.fetchFn(valuesUrl, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        this.mapHttpError(res.status, 'SERVICE_ACCOUNT', errText);
      }

      const payload = (await res.json()) as { values?: string[][] };
      const rawValues = payload.values ?? [];
      if (rawValues.length === 0) {
        throw new ValidationDomainError('EMPTY_SYNC_TABLE', 'Google Sheet kosong atau tidak memiliki data.');
      }

      const detectedHeaderRowIndex =
        requestedHeaderRowIndex && requestedHeaderRowIndex >= 1
          ? Math.min(requestedHeaderRowIndex, rawValues.length)
          : detectHeaderRowIndex(rawValues);

      const headerRow = rawValues[detectedHeaderRowIndex - 1] ?? [];
      const dataRows = rawValues.slice(detectedHeaderRowIndex);
      const maxCols = Math.max(
        headerRow.length,
        ...dataRows.map((r) => r.length),
      );
      const paddedHeaders = Array.from({ length: maxCols }, (_, i) => headerRow[i] ?? '');
      const headers = formatHeadersWithColumnLetters(paddedHeaders);
      const rows = dataRows
        .filter((r) => r.some((cell) => (cell ?? '').trim().length > 0))
        .map((r) => headers.map((_, idx) => (r[idx] ?? '').trim()));

      if (rows.length > MAX_SYNC_ROWS) {
        throw new ValidationDomainError(
          'SYNC_TOO_MANY_ROWS',
          `Jumlah baris (${rows.length}) melebihi batas maksimal ${MAX_SYNC_ROWS} baris per sinkronisasi.`,
        );
      }

      return {
        spreadsheetId: parsed.spreadsheetId,
        title: meta.title,
        sheetNames,
        selectedSheetName: targetSheet.title,
        headers,
        rows,
        detectedHeaderRowIndex,
      };
    }

    // Public CSV fallback
    const csvUrl = this.buildPublicCsvUrl(parsed.spreadsheetId, effectiveGid);
    const res = await this.fetchFn(csvUrl, { method: 'GET' });
    if (!res.ok) {
      this.mapHttpError(res.status, 'PUBLIC_CSV');
    }
    const contentType = res.headers.get('content-type') ?? '';
    const text = await res.text();
    if (contentType.includes('text/html') || text.trimStart().startsWith('<!DOCTYPE html')) {
      this.mapHttpError(403, 'PUBLIC_CSV');
    }

    const table = parseDelimitedTable(
      text,
      requestedHeaderRowIndex && requestedHeaderRowIndex >= 1 ? requestedHeaderRowIndex : undefined,
    );
    if (table.rows.length > MAX_SYNC_ROWS) {
      throw new ValidationDomainError(
        'SYNC_TOO_MANY_ROWS',
        `Jumlah baris (${table.rows.length}) melebihi batas maksimal ${MAX_SYNC_ROWS} baris per sinkronisasi.`,
      );
    }

    return {
      spreadsheetId: parsed.spreadsheetId,
      title: `Google Sheet (${parsed.spreadsheetId.slice(0, 8)}...)`,
      sheetNames: effectiveGid ? [`Tab #${effectiveGid}`] : ['Tab Aktif'],
      selectedSheetName: effectiveGid ? `Tab #${effectiveGid}` : 'Tab Aktif',
      headers: table.headers,
      rows: table.rows,
      detectedHeaderRowIndex: table.detectedHeaderRowIndex,
    };
  }
}
