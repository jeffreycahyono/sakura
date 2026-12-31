import { describe, expect, it, vi } from 'vitest';
import { createSakuraApiClient } from './index.js';

describe('push API client', () => {
  it('calls vapid key, status, subscribe, unsubscribe, and test endpoints', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ enabled: true, publicKey: 'vapid-pub' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ subscribed: true, count: 1 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ subscribed: true, count: 1 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ subscribed: false, count: 0 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ sent: 1, failed: 0 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    const api = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl: fetchMock });

    expect((await api.push.getVapidPublicKey()).enabled).toBe(true);
    expect((await api.push.getStatus()).subscribed).toBe(true);
    expect(
      (
        await api.push.subscribe({
          endpoint: 'https://push.example.com/1',
          keys: { p256dh: 'p'.repeat(32), auth: 'a'.repeat(16) },
          deviceLabel: 'Android Chrome',
        })
      ).count,
    ).toBe(1);
    expect((await api.push.unsubscribe({ endpoint: 'https://push.example.com/1' })).count).toBe(0);
    expect((await api.push.sendTest()).sent).toBe(1);

    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      'http://localhost:4000/api/v1/push/vapid-public-key',
    );
    expect(fetchMock.mock.calls[3]?.[1]).toMatchObject({ method: 'DELETE' });
  });
});
