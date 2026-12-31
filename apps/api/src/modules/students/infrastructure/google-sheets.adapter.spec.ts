import crypto from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { GoogleSheetsAdapter } from './google-sheets.adapter';

function createTestRsaKey(): string {
  const { privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' },
  });
  return privateKey;
}

describe('GoogleSheetsAdapter', () => {
  const sheetUrl =
    'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567/edit#gid=12345';

  it('falls back to public CSV export when Service Account is not configured', async () => {
    const mockFetch = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response('NIS,Nama,Tingkat\nSS01,Rara,Grade 4\n', {
          status: 200,
          headers: { 'content-type': 'text/csv; charset=utf-8' },
        }),
      ),
    );

    const adapter = new GoogleSheetsAdapter({ fetchImpl: mockFetch as unknown as typeof fetch });
    expect(adapter.getCapabilities().serviceAccountConfigured).toBe(false);

    const inspect = await adapter.inspectSpreadsheet(sheetUrl);
    expect(inspect.authMode).toBe('PUBLIC_CSV');
    expect(inspect.spreadsheetId).toBe('1AbCdEfGhIjKlMnOpQrStUvWxYz_1234567');

    const table = await adapter.fetchSheetTable(sheetUrl, { gid: '12345' });
    expect(table.headers).toEqual(['NIS [A]', 'Nama [B]', 'Tingkat [C]']);
    expect(table.detectedHeaderRowIndex).toBe(1);
    expect(table.rows).toEqual([['SS01', 'Rara', 'Grade 4']]);
  });

  it('uses RS256 Service Account JWT + Sheets API v4 when credentials are provided', async () => {
    const privateKey = createTestRsaKey();
    const mockFetch = vi.fn().mockImplementation((url: string) => {
      if (url.includes('oauth2.googleapis.com/token')) {
        return Promise.resolve(
          new Response(JSON.stringify({ access_token: 'sa-token-123', expires_in: 3600 }), {
            status: 200,
          }),
        );
      }
      if (url.includes('/values/')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              values: [
                ['NIS', 'Nama', 'Tingkat'],
                ['SS01', 'Rara', 'Grade 4'],
              ],
            }),
            { status: 200 },
          ),
        );
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            properties: { title: 'Master Siswa TKI' },
            sheets: [
              {
                properties: {
                  sheetId: 12345,
                  title: 'Data Siswa',
                  gridProperties: { rowCount: 200, columnCount: 17 },
                },
              },
            ],
          }),
          { status: 200 },
        ),
      );
    });

    const adapter = new GoogleSheetsAdapter({
      serviceAccountEmail: 'sakura-sync@test.iam.gserviceaccount.com',
      serviceAccountPrivateKey: privateKey,
      fetchImpl: mockFetch as unknown as typeof fetch,
    });

    expect(adapter.getCapabilities()).toMatchObject({
      serviceAccountConfigured: true,
      serviceAccountEmail: 'sakura-sync@test.iam.gserviceaccount.com',
    });

    const inspect = await adapter.inspectSpreadsheet(sheetUrl);
    expect(inspect.authMode).toBe('SERVICE_ACCOUNT');
    expect(inspect.title).toBe('Master Siswa TKI');
    expect(inspect.sheets[0]?.title).toBe('Data Siswa');

    const table = await adapter.fetchSheetTable(sheetUrl, { sheetName: 'Data Siswa' });
    expect(table.headers).toEqual(['NIS [A]', 'Nama [B]', 'Tingkat [C]']);
    expect(table.detectedHeaderRowIndex).toBe(1);
    expect(table.rows).toEqual([['SS01', 'Rara', 'Grade 4']]);
  });

  it('maps 403 access denied to clear Indonesian message mentioning Service Account email', async () => {
    const mockFetch = vi.fn().mockImplementation((url: string) => {
      if (url.includes('oauth2.googleapis.com/token')) {
        return Promise.resolve(
          new Response(JSON.stringify({ access_token: 'sa-token-123', expires_in: 3600 }), {
            status: 200,
          }),
        );
      }
      return Promise.resolve(new Response('Forbidden', { status: 403 }));
    });

    const adapter = new GoogleSheetsAdapter({
      serviceAccountEmail: 'sakura-sync@test.iam.gserviceaccount.com',
      serviceAccountPrivateKey: createTestRsaKey(),
      fetchImpl: mockFetch as unknown as typeof fetch,
    });

    await expect(adapter.inspectSpreadsheet(sheetUrl)).rejects.toThrow(
      /sakura-sync@test\.iam\.gserviceaccount\.com/,
    );
  });

  it('rejects non-Google Sheets URLs', async () => {
    const adapter = new GoogleSheetsAdapter({ fetchImpl: vi.fn() as unknown as typeof fetch });
    await expect(adapter.inspectSpreadsheet('https://example.com/sheet')).rejects.toThrow();
  });
});
