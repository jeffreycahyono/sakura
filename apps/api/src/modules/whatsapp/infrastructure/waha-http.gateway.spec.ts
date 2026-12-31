import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WahaUpstreamError } from '../domain/whatsapp.errors';
import { WahaHttpGateway } from './waha-http.gateway';

describe('WahaHttpGateway (NOWEB store & error handling regression)', () => {
  const prevUrl = process.env.WAHA_BASE_URL;
  const prevKey = process.env.WAHA_API_KEY;

  beforeEach(() => {
    process.env.WAHA_BASE_URL = 'http://localhost:4444';
    process.env.WAHA_API_KEY = 'test-key';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (prevUrl === undefined) delete process.env.WAHA_BASE_URL;
    else process.env.WAHA_BASE_URL = prevUrl;
    if (prevKey === undefined) delete process.env.WAHA_API_KEY;
    else process.env.WAHA_API_KEY = prevKey;
  });

  it('enables NOWEB store (enabled + fullSync) when creating or updating a session', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ name: 'sakura-tki', status: 'WORKING' }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const gateway = new WahaHttpGateway();
    await gateway.createOrUpdateSession({
      sessionName: 'sakura-tki',
      webhook: {
        url: 'http://host.docker.internal:14000/api/v1/whatsapp/webhooks/waha',
        events: ['session.status', 'message'],
        hmacKey: 'secret',
      },
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const body = JSON.parse(String(fetchSpy.mock.calls[0]![1]?.body));
    expect(body.config.noweb).toEqual({
      store: {
        enabled: true,
        fullSync: true,
      },
    });
  });

  it('enables NOWEB store on PUT update when session already exists (409/422)', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('exists', { status: 422 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ name: 'sakura-tki', status: 'WORKING' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    const gateway = new WahaHttpGateway();
    await gateway.createOrUpdateSession({
      sessionName: 'sakura-tki',
      webhook: {
        url: 'http://host.docker.internal:14000/api/v1/whatsapp/webhooks/waha',
        events: ['session.status', 'message'],
      },
    });

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    const putBody = JSON.parse(String(fetchSpy.mock.calls[1]![1]?.body));
    expect(putBody.config.noweb).toEqual({
      store: {
        enabled: true,
        fullSync: true,
      },
    });
  });

  it('surfaces WAHA NOWEB store 400 message clearly in getRecentChats', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          message:
            'Enable NOWEB store "config.noweb.store.enabled=True" and "config.noweb.store.full_sync=True" when starting a new session.',
          error: 'Bad Request',
          statusCode: 400,
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const gateway = new WahaHttpGateway();
    await expect(gateway.getRecentChats('sakura-tki')).rejects.toSatisfy((err: unknown) => {
      return (
        err instanceof WahaUpstreamError &&
        err.message.toLowerCase().includes('noweb') &&
        err.message.toLowerCase().includes('store')
      );
    });
  });
});
