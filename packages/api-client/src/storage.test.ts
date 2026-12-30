import { describe, expect, it, vi } from 'vitest';
import { createSakuraApiClient } from './organization.js';

const sampleObject = {
  id: '33333333-3333-4333-8333-333333333333',
  branchId: '11111111-1111-4111-8111-111111111111',
  uploadedByUserId: '22222222-2222-4222-8222-222222222222',
  category: 'BRANCH_LOGO' as const,
  bucket: 'sakura',
  objectKey: 'dev/branches/11111111-1111-4111-8111-111111111111/logo/33333333-3333-4333-8333-333333333333.png',
  originalFilename: 'logo.png',
  contentType: 'image/png',
  sizeBytes: 128,
  sha256: 'a'.repeat(64),
  status: 'UPLOADED' as const,
  createdAt: '2026-12-29T16:00:00.000Z',
  deletedAt: null,
  signedUrl: 'https://s3.ap-southeast-1.idrivee2.com/sakura/logo.png?sig=1',
  expiresInSeconds: 900,
};

describe('storage API client', () => {
  it('uploads FormData without setting JSON Content-Type header', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(sampleObject), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const api = createSakuraApiClient({
      baseUrl: 'http://localhost:4000',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    const blob = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' });
    const result = await api.storage.upload({
      file: blob,
      filename: 'logo.png',
      category: 'BRANCH_LOGO',
      branchId: '11111111-1111-4111-8111-111111111111',
    });

    expect(result.objectKey).toBe(sampleObject.objectKey);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://localhost:4000/api/v1/storage/upload');
    expect(init.method).toBe('POST');
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.headers as Record<string, string>)['Content-Type']).toBeUndefined();
  });

  it('fetches presigned URL with download query param and deletes object', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            objectId: sampleObject.id,
            objectKey: sampleObject.objectKey,
            url: sampleObject.signedUrl,
            expiresInSeconds: 900,
            contentType: 'image/png',
            originalFilename: 'logo.png',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    const api = createSakuraApiClient({
      baseUrl: 'http://localhost:4000',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    const urlRes = await api.storage.getSignedUrl(sampleObject.id, { download: true });
    expect(urlRes.url).toBe(sampleObject.signedUrl);
    expect((fetchMock.mock.calls[0] as [string])[0]).toBe(
      `http://localhost:4000/api/v1/storage/objects/${sampleObject.id}/url?download=true`,
    );

    await api.storage.delete(sampleObject.id);
    expect((fetchMock.mock.calls[1] as [string, RequestInit])[1].method).toBe('DELETE');
  });
});
