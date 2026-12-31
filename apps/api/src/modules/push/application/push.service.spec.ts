import { describe, expect, it, vi } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import type { PushRepository, WebPushSender } from '../domain/push.ports';
import { PushService } from './push.service';

describe('PushService', () => {
  const actor: ActorContext = {
    userId: '00000000-0000-4000-8000-000000000007',
    role: 'PARENT',
    branchId: '11111111-1111-4111-8111-111111111111',
    impersonatedByUserId: null,
    impersonation: null,
    sessionId: 'sess-1',
  };

  function makeMocks() {
    const repo: PushRepository = {
      upsert: vi.fn().mockResolvedValue(undefined),
      removeByEndpoint: vi.fn().mockResolvedValue(undefined),
      deactivateByEndpoint: vi.fn().mockResolvedValue(undefined),
      listActiveForUser: vi.fn().mockResolvedValue([
        {
          id: 'sub-1',
          userId: actor.userId!,
          branchId: actor.branchId,
          endpoint: 'https://push.example.com/1',
          p256dh: 'p'.repeat(32),
          auth: 'a'.repeat(16),
        },
        {
          id: 'sub-2',
          userId: actor.userId!,
          branchId: actor.branchId,
          endpoint: 'https://push.example.com/gone',
          p256dh: 'p'.repeat(32),
          auth: 'a'.repeat(16),
        },
      ]),
      countActiveForUser: vi.fn().mockResolvedValue(2),
    };

    const sender: WebPushSender = {
      isEnabled: vi.fn().mockReturnValue(true),
      getPublicKey: vi.fn().mockReturnValue('public-vapid-key'),
      sendNotification: vi
        .fn()
        .mockResolvedValueOnce({ ok: true })
        .mockResolvedValueOnce({ ok: false, gone: true }),
    };

    return { service: new PushService(repo, sender), repo, sender };
  }

  it('returns vapid key state and manages subscriptions', async () => {
    const { service, repo } = makeMocks();
    expect(service.getVapidPublicKey()).toEqual({ enabled: true, publicKey: 'public-vapid-key' });

    const status = await service.subscribe(
      actor,
      {
        endpoint: 'https://push.example.com/1',
        keys: { p256dh: 'p'.repeat(32), auth: 'a'.repeat(16) },
        deviceLabel: 'Android Chrome',
      },
      'Mozilla/5.0',
    );
    expect(repo.upsert).toHaveBeenCalledTimes(1);
    expect(status).toEqual({ subscribed: true, count: 2 });
  });

  it('sends test notification and auto-deactivates expired (410 Gone) endpoints', async () => {
    const { service, repo } = makeMocks();
    const res = await service.sendTestNotification(actor);
    expect(res).toEqual({ sent: 1, failed: 1 });
    expect(repo.deactivateByEndpoint).toHaveBeenCalledWith(actor, 'https://push.example.com/gone');
  });

  it('returns sent=0 failed=0 gracefully when VAPID is disabled', async () => {
    const { service, sender } = makeMocks();
    vi.mocked(sender.isEnabled).mockReturnValue(false);
    expect(await service.sendTestNotification(actor)).toEqual({ sent: 0, failed: 0 });
  });
});
