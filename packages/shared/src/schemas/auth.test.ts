import { describe, expect, it } from 'vitest';
import {
  authMeResponseSchema,
  changePasswordSchema,
  googleLinkIdTokenSchema,
  loginWithPasswordSchema,
  publicAuthConfigResponseSchema,
  pushSubscriptionDeleteSchema,
  pushSubscriptionInputSchema,
  pushSubscriptionStatusResponseSchema,
  pushTestResponseSchema,
  startImpersonationSchema,
  vapidPublicKeyResponseSchema,
  waMagicVerifySchema,
  waOtpRequestSchema,
  waOtpVerifySchema,
} from './auth.js';

describe('auth Zod schemas', () => {
  it('normalizes email on loginWithPasswordSchema', () => {
    const parsed = loginWithPasswordSchema.parse({
      email: '  JeffreyCahyono@Gmail.COM  ',
      password: 'Password123!',
    });
    expect(parsed.email).toBe('jeffreycahyono@gmail.com');
  });

  it('rejects empty password or invalid email on loginWithPasswordSchema', () => {
    expect(loginWithPasswordSchema.safeParse({ email: 'bad', password: 'abc' }).success).toBe(false);
    expect(loginWithPasswordSchema.safeParse({ email: 'a@b.com', password: '' }).success).toBe(false);
  });

  it('enforces minimum length on changePasswordSchema', () => {
    expect(changePasswordSchema.safeParse({ currentPassword: 'old', newPassword: 'short' }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ currentPassword: 'old', newPassword: 'NewStrongPassword1!' }).success).toBe(true);
  });

  it('normalizes WhatsApp phone and validates 6-digit OTP', () => {
    const req = waOtpRequestSchema.parse({ phoneWhatsapp: '0812-3456-7890' });
    expect(req.phoneWhatsapp).toBe('+6281234567890');

    const ver = waOtpVerifySchema.parse({ phoneWhatsapp: '081234567890', code: '123456' });
    expect(ver.code).toBe('123456');

    expect(waOtpVerifySchema.safeParse({ phoneWhatsapp: '081234567890', code: '12ab' }).success).toBe(false);
  });

  it('validates startImpersonationSchema and trims blank reason to null', () => {
    const parsed = startImpersonationSchema.parse({
      targetUserId: '11111111-1111-4111-8111-111111111111',
      reason: '   ',
    });
    expect(parsed.reason).toBeNull();
  });

  it('parses authMeResponseSchema with dual identity and capabilities', () => {
    const user = {
      id: '11111111-1111-4111-8111-111111111111',
      role: 'SUPER_ADMIN',
      branchId: null,
      branchCode: null,
      branchName: null,
      email: 'jeffreycahyono@gmail.com',
      phoneWhatsapp: null,
      fullName: 'Jeffrey Cahyono',
      nickname: 'Jeffrey',
      image: null,
      isActive: true,
    };
    const parsed = authMeResponseSchema.parse({
      realUser: user,
      effectiveUser: user,
      impersonation: null,
      capabilities: {
        canImpersonate: true,
        allowedImpersonationRoles: ['OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT'],
        impersonationBranchScoped: false,
        assignableStaffRoles: ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER'],
      },
    });
    expect(parsed.capabilities.canImpersonate).toBe(true);
    expect(parsed.realUser.hasGoogleLinked).toBe(false);
  });

  it('validates WA magic link, Google ID token, public auth config, and push schemas', () => {
    expect(waMagicVerifySchema.parse({ token: 'a'.repeat(32) }).token).toBe('a'.repeat(32));
    expect(waMagicVerifySchema.safeParse({ token: 'short' }).success).toBe(false);

    expect(googleLinkIdTokenSchema.parse({ idToken: 'x'.repeat(40) }).idToken).toBe('x'.repeat(40));
    expect(googleLinkIdTokenSchema.safeParse({ idToken: 'tiny' }).success).toBe(false);

    const cfg = publicAuthConfigResponseSchema.parse({
      googleEnabled: true,
      googleClientId: '123.apps.googleusercontent.com',
      branches: [
        {
          id: '11111111-1111-4111-8111-111111111111',
          code: 'TKI',
          name: 'Sakamoto Kopo TKI',
          whatsappPhone: '+6281234567890',
        },
      ],
    });
    expect(cfg.branches).toHaveLength(1);

    expect(vapidPublicKeyResponseSchema.parse({ enabled: false, publicKey: null }).enabled).toBe(
      false,
    );

    const sub = pushSubscriptionInputSchema.parse({
      endpoint: 'https://fcm.googleapis.com/fcm/send/abc123',
      keys: {
        p256dh: 'p'.repeat(32),
        auth: 'a'.repeat(16),
      },
      deviceLabel: 'Chrome Android',
    });
    expect(sub.deviceLabel).toBe('Chrome Android');
    expect(pushSubscriptionDeleteSchema.safeParse({ endpoint: 'not-a-url' }).success).toBe(false);
    expect(pushSubscriptionStatusResponseSchema.parse({ subscribed: true, count: 2 }).count).toBe(
      2,
    );
    expect(pushTestResponseSchema.parse({ sent: 1, failed: 0 }).sent).toBe(1);
  });
});
