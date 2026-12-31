import { describe, expect, it } from 'vitest';
import type { AuthUserSummary } from '@sakura/shared';
import {
  detectInstallState,
  extractFriendlyError,
  formatPhoneDisplay,
  getGreetingKeyByHour,
  shouldPromptGoogleLink,
  urlBase64ToUint8Array,
} from './parent-view-models';

const baseParent: AuthUserSummary = {
  id: '00000000-0000-4000-8000-000000000007',
  role: 'PARENT',
  branchId: '11111111-1111-4111-8111-111111111111',
  branchCode: 'TKI',
  branchName: 'Sakamoto Kopo TKI',
  email: null,
  phoneWhatsapp: '+6281234567890',
  fullName: 'Ibu Sari',
  nickname: 'Sari',
  image: null,
  isActive: true,
  hasGoogleLinked: false,
};

describe('parent-view-models', () => {
  it('selects warm Indonesian greeting buckets by hour of day', () => {
    expect(getGreetingKeyByHour(5)).toBe('morning');
    expect(getGreetingKeyByHour(10)).toBe('morning');
    expect(getGreetingKeyByHour(11)).toBe('afternoon');
    expect(getGreetingKeyByHour(14)).toBe('afternoon');
    expect(getGreetingKeyByHour(15)).toBe('evening');
    expect(getGreetingKeyByHour(17)).toBe('evening');
    expect(getGreetingKeyByHour(19)).toBe('night');
    expect(getGreetingKeyByHour(2)).toBe('night');
  });

  it('formats E.164 Indonesian phone numbers into friendly grouped format', () => {
    expect(formatPhoneDisplay('+6281234567890')).toBe('0812-3456-7890');
    expect(formatPhoneDisplay('+62812345678901')).toBe('0812-3456-78901');
    expect(formatPhoneDisplay(null)).toBe('—');
  });

  it('extracts friendly human-readable errors without stack traces', () => {
    expect(extractFriendlyError(new Error('Koneksi terputus'), 'Fallback')).toBe(
      'Koneksi terputus',
    );
    expect(extractFriendlyError({ message: 'Kode salah' }, 'Fallback')).toBe('Kode salah');
    expect(extractFriendlyError(null, 'Fallback')).toBe('Fallback');
  });

  describe('shouldPromptGoogleLink', () => {
    const now = Date.parse('2026-12-31T08:00:00Z');

    it('returns true for non-impersonated unlinked PARENT when Google is enabled and not snoozed', () => {
      expect(
        shouldPromptGoogleLink({
          user: baseParent,
          isImpersonating: false,
          googleEnabled: true,
          snoozeUntilMs: null,
          nowMs: now,
        }),
      ).toBe(true);
    });

    it('returns false when impersonating, already linked, Google disabled, staff role, or snoozed', () => {
      expect(
        shouldPromptGoogleLink({
          user: baseParent,
          isImpersonating: true,
          googleEnabled: true,
          snoozeUntilMs: null,
          nowMs: now,
        }),
      ).toBe(false);
      expect(
        shouldPromptGoogleLink({
          user: { ...baseParent, hasGoogleLinked: true, email: 'sari@gmail.com' },
          isImpersonating: false,
          googleEnabled: true,
          snoozeUntilMs: null,
          nowMs: now,
        }),
      ).toBe(false);
      expect(
        shouldPromptGoogleLink({
          user: baseParent,
          isImpersonating: false,
          googleEnabled: false,
          snoozeUntilMs: null,
          nowMs: now,
        }),
      ).toBe(false);
      expect(
        shouldPromptGoogleLink({
          user: { ...baseParent, role: 'BRANCH_ADMIN' },
          isImpersonating: false,
          googleEnabled: true,
          snoozeUntilMs: null,
          nowMs: now,
        }),
      ).toBe(false);
      expect(
        shouldPromptGoogleLink({
          user: baseParent,
          isImpersonating: false,
          googleEnabled: true,
          snoozeUntilMs: now + 60_000,
          nowMs: now,
        }),
      ).toBe(false);
    });
  });

  describe('detectInstallState', () => {
    it('detects installed, native prompt, iOS Safari, and unsupported states cleanly', () => {
      expect(
        detectInstallState({
          userAgent: 'Mozilla/5.0 (Linux; Android 14)',
          isStandalone: true,
          hasDeferredPrompt: false,
        }),
      ).toBe('installed');

      expect(
        detectInstallState({
          userAgent: 'Mozilla/5.0 (Linux; Android 14)',
          isStandalone: false,
          hasDeferredPrompt: true,
        }),
      ).toBe('native');

      expect(
        detectInstallState({
          userAgent:
            'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
          isStandalone: false,
          hasDeferredPrompt: false,
        }),
      ).toBe('ios_safari');

      expect(
        detectInstallState({
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Firefox/128.0',
          isStandalone: false,
          hasDeferredPrompt: false,
        }),
      ).toBe('unsupported');
    });
  });

  it('converts URL-safe base64 VAPID public key to Uint8Array backed by ArrayBuffer', () => {
    const bytes = urlBase64ToUint8Array('AQIDBA');
    expect(Array.from(bytes)).toEqual([1, 2, 3, 4]);
    expect(bytes.buffer).toBeInstanceOf(ArrayBuffer);
  });
});
