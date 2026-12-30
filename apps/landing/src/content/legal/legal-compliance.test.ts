import { describe, expect, it } from 'vitest';
import { getPrivacyPolicy, getTermsOfService } from './index';

function flattenText(
  sections: ReadonlyArray<{
    readonly heading: string;
    readonly paragraphs: readonly string[];
    readonly bullets?: readonly string[];
  }>,
) {
  return sections
    .map((s) => [s.heading, ...s.paragraphs, ...(s.bullets ?? [])].join(' '))
    .join(' ');
}

describe('Google OAuth Consent Verification legal compliance', () => {
  it('English Privacy Policy (/privacy) includes all required Google OAuth clauses', () => {
    const doc = getPrivacyPolicy('en');
    const text = flattenText(doc.sections);

    expect(doc.title).toBe('Privacy Policy');
    expect(text).toContain('SAKURA — Sakamoto Center');
    expect(text).toContain('https://www.sakuracenter.id');
    expect(text).toContain('parent.sakuracenter.id');
    expect(text).toContain('admin.sakuracenter.id');
    expect(text).toContain('openid');
    expect(text).toContain('https://www.googleapis.com/auth/userinfo.email');
    expect(text).toContain('https://www.googleapis.com/auth/userinfo.profile');
    expect(text).toContain('Google API Services User Data Policy');
    expect(text).toContain('Limited Use');
    expect(text).toContain('https://myaccount.google.com/permissions');
    expect(text).toContain('admin@sakuracenter.id');
    expect(text).toContain('UU PDP');
    expect(text.toLowerCase()).toContain('children');
    expect(text.toLowerCase()).toContain('never sell');
  });

  it('Indonesian Privacy Policy (/id/privacy) mirrors required disclosures and contact details', () => {
    const doc = getPrivacyPolicy('id');
    const text = flattenText(doc.sections);

    expect(doc.title).toBe('Kebijakan Privasi');
    expect(text).toContain('SAKURA — Sakamoto Center');
    expect(text).toContain('parent.sakuracenter.id');
    expect(text).toContain('admin.sakuracenter.id');
    expect(text).toContain('https://www.googleapis.com/auth/userinfo.email');
    expect(text).toContain('Google API Services User Data Policy');
    expect(text).toContain('Limited Use');
    expect(text).toContain('https://myaccount.google.com/permissions');
    expect(text).toContain('admin@sakuracenter.id');
    expect(text).toContain('UU PDP');
  });

  it('Terms of Service (EN & ID) cover scope, invite-only access, IP, and contact', () => {
    for (const locale of ['en', 'id'] as const) {
      const doc = getTermsOfService(locale);
      const text = flattenText(doc.sections);

      expect(text).toContain('SAKURA — Sakamoto Center');
      expect(text).toContain('sakuracenter.id');
      expect(text).toContain('parent.sakuracenter.id');
      expect(text).toContain('admin.sakuracenter.id');
      expect(text).toContain('admin@sakuracenter.id');
      expect(text.toLowerCase()).toContain('invite-only');
      expect(text).toContain('/privacy');
    }
  });
});
