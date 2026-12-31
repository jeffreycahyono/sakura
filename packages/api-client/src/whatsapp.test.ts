import { describe, expect, it, vi } from 'vitest';
import { createSakuraApiClient } from './index.js';

describe('WhatsApp & Notifications API client', () => {
  it('calls sessions list endpoint and parses response', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          wahaConfigured: true,
          wahaReachable: true,
          wahaBaseUrl: 'http://localhost:4444',
          webhookPublicUrlConfigured: false,
          webhookSecretConfigured: true,
          sessions: [],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    const api = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl: fetchMock });
    const res = await api.whatsapp.sessions.list();
    expect(res.wahaBaseUrl).toBe('http://localhost:4444');
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:4000/api/v1/whatsapp/sessions',
      expect.objectContaining({ method: 'GET', credentials: 'include' }),
    );
  });

  it('calls notifications unread-count endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ unreadCount: 3 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    const api = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl: fetchMock });
    const res = await api.notifications.unreadCount();
    expect(res.unreadCount).toBe(3);
  });
});
