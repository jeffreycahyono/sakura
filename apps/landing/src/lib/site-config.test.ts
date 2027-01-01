import { describe, expect, it } from 'vitest';
import { SITE_CONFIG } from './site-config';

describe('SITE_CONFIG', () => {
  it('uses www.sakuracenter.id as canonical siteUrl under the sakuracenter.id apex domain', () => {
    expect(SITE_CONFIG.domain).toBe('sakuracenter.id');
    expect(SITE_CONFIG.siteUrl).toBe('https://www.sakuracenter.id');
    expect(SITE_CONFIG.portals.parent.url).toBe('https://parent.sakuracenter.id');
    expect(SITE_CONFIG.portals.admin.url).toBe('https://admin.sakuracenter.id');
    expect(SITE_CONFIG.apiUrl).toBe('https://api.sakuracenter.id');
  });

  it('uses admin@sakuracenter.id as the official support and privacy email', () => {
    expect(SITE_CONFIG.supportEmail).toBe('admin@sakuracenter.id');
    expect(SITE_CONFIG.privacyEmail).toBe('admin@sakuracenter.id');
  });

  it('declares only non-sensitive Google OAuth scopes matching Better Auth configuration', () => {
    expect(SITE_CONFIG.googleOAuth.scopes).toEqual([
      'openid',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
    ]);
    expect(SITE_CONFIG.googleOAuth.revocationUrl).toBe('https://myaccount.google.com/permissions');
    expect(SITE_CONFIG.googleOAuth.policyUrl).toBe(
      'https://developers.google.com/terms/api-services-user-data-policy',
    );
  });

  it('lists both TKI and KBP branches with verified addresses, phones, WhatsApp, Maps, and RB operating hours', () => {
    expect(SITE_CONFIG.branches).toHaveLength(2);

    const [tki, kbp] = SITE_CONFIG.branches;
    expect(tki?.code).toBe('TKI');
    expect(tki?.legalEntity).toBe('CV Kreatif Tangkas Logika');
    expect(tki?.address).toContain('Taman Kopo Indah 3 Blok E No.28');
    expect(tki?.phoneDisplay).toBe('0852-18888979');
    expect(tki?.whatsappNumber).toBe('628112331899');
    expect(tki?.mapsUrl).toContain('https://www.google.com/maps/search/');

    expect(kbp?.code).toBe('KBP');
    expect(kbp?.address).toContain('Jl. Wangsa Niaga Kulon No.7');
    expect(kbp?.phoneDisplay).toBe('0811-2079-899');
    expect(kbp?.whatsappNumber).toBe('628112079899');
    expect(kbp?.mapsUrl).toContain('https://www.google.com/maps/search/');

    expect(SITE_CONFIG.operatingHours.weekdays).toContain('11:00');
    expect(SITE_CONFIG.operatingHours.weekdays).toContain('18:00');
    expect(SITE_CONFIG.operatingHours.weekdayBreak).toContain('12:00');
    expect(SITE_CONFIG.operatingHours.saturday).toContain('09:00');
    expect(SITE_CONFIG.operatingHours.saturday).toContain('14:00');
  });

  it('references the official Sakamoto Indonesia parent brand website', () => {
    expect(SITE_CONFIG.parentBrandUrl).toBe('https://sakamoto.id');
  });

  it('exposes the canonical full SAKURA branding string', () => {
    expect(SITE_CONFIG.fullBranding).toBe(
      'SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center',
    );
  });
});
