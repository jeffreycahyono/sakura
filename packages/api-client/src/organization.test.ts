import { describe, expect, it, vi } from 'vitest';
import { ApiClientError, createSakuraApiClient } from './index.js';

const mockBranch = {
  id: '11111111-1111-4111-8111-111111111111',
  code: 'TKI',
  name: 'Sakamoto Center JMC Kopo TKI',
  legalEntityName: 'CV Kreatif Tangkas Logika',
  bankName: 'BCA',
  bankAccountNumber: '5151386688',
  bankAccountHolder: 'CV Kreatif Tangkas Logika',
  address: 'Taman Kopo Indah, Bandung',
  phoneWhatsapp: '+6281122334401',
  logoUrl: null,
  directorName: 'Vanny',
  directorSignatureUrl: null,
  defaultMaxSlotCapacity: 5,
  showEhbNumericScore: true,
  restrictTop3Predicates: false,
  isActive: true,
  createdAt: '2026-12-19T00:00:00.000Z',
  updatedAt: '2026-12-19T00:00:00.000Z',
  activeStaffCount: 2,
  activeRoomsCount: 5,
};

describe('createSakuraApiClient', () => {
  it('serializes query params and parses validated branch responses', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([mockBranch]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const api = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl: fetchMock });
    const branches = await api.branches.list({ search: 'tki', isActive: true });

    expect(branches).toHaveLength(1);
    expect(branches[0]?.code).toBe('TKI');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const calledUrl = String(fetchMock.mock.calls[0]?.[0]);
    expect(calledUrl).toContain('http://localhost:4000/api/v1/branches?');
    expect(calledUrl).toContain('search=tki');
    expect(calledUrl).toContain('isActive=true');
  });

  it('maps API error envelope into ApiClientError', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          code: 'BRANCH_CODE_EXISTS',
          message: "Kode cabang 'TKI' sudah digunakan.",
          requestId: 'req-123',
        }),
        { status: 409, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const api = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl: fetchMock });
    await expect(
      api.branches.create({ code: 'TKI', name: 'Duplicate' }),
    ).rejects.toMatchObject({
      name: 'ApiClientError',
      status: 409,
      code: 'BRANCH_CODE_EXISTS',
      requestId: 'req-123',
    } satisfies Partial<ApiClientError>);
  });

  it('handles 204 No Content on room deletion', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    const api = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl: fetchMock });
    await expect(api.rooms.delete('22222222-2222-4222-8222-222222222222')).resolves.toBeUndefined();
  });
});
