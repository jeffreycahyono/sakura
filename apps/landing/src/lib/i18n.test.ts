import { describe, expect, it } from 'vitest';
import { getAlternateLinks, getRoutePath } from './i18n';

describe('i18n route helpers', () => {
  it('maps home routes to / (id) and /en (en)', () => {
    expect(getRoutePath('home', 'id')).toBe('/');
    expect(getRoutePath('home', 'en')).toBe('/en');
  });

  it('maps legal routes to English default (/privacy, /terms) and Indonesian (/id/privacy, /id/terms)', () => {
    expect(getRoutePath('privacy', 'en')).toBe('/privacy');
    expect(getRoutePath('privacy', 'id')).toBe('/id/privacy');
    expect(getRoutePath('terms', 'en')).toBe('/terms');
    expect(getRoutePath('terms', 'id')).toBe('/id/terms');
  });

  it('generates hreflang alternate links pointing to www.sakuracenter.id', () => {
    const alternates = getAlternateLinks('privacy', 'https://www.sakuracenter.id');
    expect(alternates).toEqual([
      { hrefLang: 'en', href: 'https://www.sakuracenter.id/privacy' },
      { hrefLang: 'id', href: 'https://www.sakuracenter.id/id/privacy' },
      { hrefLang: 'x-default', href: 'https://www.sakuracenter.id/privacy' },
    ]);
  });

  it('generates hreflang alternate links for home pointing x-default to /', () => {
    const alternates = getAlternateLinks('home', 'https://www.sakuracenter.id');
    expect(alternates).toEqual([
      { hrefLang: 'id', href: 'https://www.sakuracenter.id/' },
      { hrefLang: 'en', href: 'https://www.sakuracenter.id/en' },
      { hrefLang: 'x-default', href: 'https://www.sakuracenter.id/' },
    ]);
  });
});
