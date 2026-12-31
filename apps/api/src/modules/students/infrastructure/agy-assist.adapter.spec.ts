import { describe, expect, it, vi } from 'vitest';
import { AgyAssistAdapter } from './agy-assist.adapter';

describe('AgyAssistAdapter', () => {
  it('reports configured=false when serverUrl is empty', async () => {
    const adapter = new AgyAssistAdapter({ serverUrl: '' });
    const caps = await adapter.getCapabilities();
    expect(caps).toEqual({ configured: false, healthy: false, defaultModel: null });
  });

  it('probes /health and sends Bearer auth + json_schema + disable_slash_commands without raw Gemini params', async () => {
    const mockFetch = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
      if (url.endsWith('/health')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({ status: 'ok', default_model: 'gemini-3.8-flash-medium' }),
            { status: 200 },
          ),
        );
      }
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      expect(body.temperature).toBeUndefined();
      expect(body.topK).toBeUndefined();
      expect(body.disable_slash_commands).toBe(true);
      expect(body.json_schema).toBeDefined();
      expect((init?.headers as Record<string, string>)?.Authorization).toBe('Bearer secret-key');

      if (String(body.prompt).includes('column mapping')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              status: 'SUCCESS',
              structured_output: {
                mapping: { fullName: 'Nama Anak', grade: 'Kelas', parentPhonePrimary: 'WA Ortu' },
                notes: 'Format KBP terdeteksi.',
              },
            }),
            { status: 200 },
          ),
        );
      }

      return Promise.resolve(
        new Response(
          JSON.stringify({
            status: 'SUCCESS',
            structured_output: {
              cleanedRows: [
                {
                  rowNumber: 5,
                  parentMembers: [
                    {
                      fullName: 'Novita Esther',
                      phoneWhatsapp: '+6287822000079',
                      email: 'novita.esther@gmail.com',
                      relationship: 'MOTHER',
                    },
                  ],
                  explanation: 'Email dipindahkan dari kolom nama wali.',
                },
              ],
            },
          }),
          { status: 200 },
        ),
      );
    });

    const adapter = new AgyAssistAdapter({
      serverUrl: 'http://agy-cli-srv:8080',
      apiKey: 'secret-key',
      effort: 'low',
      timeout: '90s',
      fetchImpl: mockFetch as unknown as typeof fetch,
    });

    expect(await adapter.getCapabilities()).toEqual({
      configured: true,
      healthy: true,
      defaultModel: 'gemini-3.8-flash-medium',
    });

    const mappingRes = await adapter.suggestColumnMapping({
      headers: ['Nama Anak', 'Kelas', 'WA Ortu'],
      sampleRows: [['Rara', 'G4', '081234567890']],
    });
    expect(mappingRes.ok).toBe(true);
    if (mappingRes.ok) {
      expect(mappingRes.mapping.fullName).toBe('Nama Anak');
    }

    const cleanRes = await adapter.cleanAnomalousRows({
      rows: [
        {
          rowNumber: 5,
          rawCells: { 'Nama Orang Tua': 'novita.esther@gmail.com', 'No Tlp Orang Tua': '087822000079' },
          issues: ['EMAIL_IN_PARENT_NAME'],
        },
      ],
      teachers: [{ fullName: 'Marlinne', nickname: 'Ms. Marlinne' }],
      grades: [{ code: 'SD_G4', name: 'Grade 4' }],
    });
    expect(cleanRes.ok).toBe(true);
    if (cleanRes.ok) {
      expect(cleanRes.cleanedByRow[5]?.parentMembers?.[0]?.email).toBe('novita.esther@gmail.com');
    }
  });

  it('gracefully returns ok=false when agy-cli-srv returns 502 or network error', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'ERROR', error: 'quota exceeded' }), { status: 502 }),
    );
    const adapter = new AgyAssistAdapter({
      serverUrl: 'http://agy-cli-srv:8080',
      fetchImpl: mockFetch as unknown as typeof fetch,
    });

    const res = await adapter.suggestColumnMapping({ headers: ['Nama'], sampleRows: [['Rara']] });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.reason).toContain('quota exceeded');
    }
  });
});
