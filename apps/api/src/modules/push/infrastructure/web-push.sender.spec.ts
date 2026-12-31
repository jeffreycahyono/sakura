import { afterEach, describe, expect, it } from 'vitest';
import * as webpush from 'web-push';
import { VapidWebPushSender } from './web-push.sender';

describe('VapidWebPushSender', () => {
  const prevPub = process.env.VAPID_PUBLIC_KEY;
  const prevPriv = process.env.VAPID_PRIVATE_KEY;
  const prevSubj = process.env.VAPID_SUBJECT;

  afterEach(() => {
    if (prevPub === undefined) delete process.env.VAPID_PUBLIC_KEY;
    else process.env.VAPID_PUBLIC_KEY = prevPub;
    if (prevPriv === undefined) delete process.env.VAPID_PRIVATE_KEY;
    else process.env.VAPID_PRIVATE_KEY = prevPriv;
    if (prevSubj === undefined) delete process.env.VAPID_SUBJECT;
    else process.env.VAPID_SUBJECT = prevSubj;
  });

  it('initializes web-push cleanly when valid VAPID keys are configured', () => {
    const keys = webpush.generateVAPIDKeys();
    process.env.VAPID_PUBLIC_KEY = keys.publicKey;
    process.env.VAPID_PRIVATE_KEY = keys.privateKey;
    process.env.VAPID_SUBJECT = 'mailto:admin@sakuracenter.id';

    const sender = new VapidWebPushSender();
    expect(sender.isEnabled()).toBe(true);
    expect(sender.getPublicKey()).toBe(keys.publicKey);
  });

  it('stays disabled gracefully when VAPID keys are unset', () => {
    delete process.env.VAPID_PUBLIC_KEY;
    delete process.env.VAPID_PRIVATE_KEY;

    const sender = new VapidWebPushSender();
    expect(sender.isEnabled()).toBe(false);
    expect(sender.getPublicKey()).toBeNull();
  });
});
