import { describe, expect, it } from 'vitest';
import { buildCanonicalUrl, buildOrganizationJsonLd } from './seo';
import { SITE_CONFIG } from './site-config';

describe('seo helpers', () => {
  it('builds canonical URLs cleanly without duplicate slashes', () => {
    expect(buildCanonicalUrl('https://www.sakuracenter.id', '/')).toBe(
      'https://www.sakuracenter.id/',
    );
    expect(buildCanonicalUrl('https://www.sakuracenter.id/', '/privacy')).toBe(
      'https://www.sakuracenter.id/privacy',
    );
    expect(buildCanonicalUrl('https://www.sakuracenter.id', 'id/terms')).toBe(
      'https://www.sakuracenter.id/id/terms',
    );
  });

  it('builds valid schema.org EducationalOrganization JSON-LD using www.sakuracenter.id', () => {
    const jsonLd = buildOrganizationJsonLd(SITE_CONFIG);
    expect(jsonLd['@context']).toBe('https://schema.org');
    expect(jsonLd['@type']).toBe('EducationalOrganization');
    expect(jsonLd.name).toBe('SAKURA — Sakamoto Center');
    expect(jsonLd.url).toBe('https://www.sakuracenter.id');
    expect(jsonLd.email).toBe('admin@sakuracenter.id');
    expect(jsonLd.logo).toBe('https://www.sakuracenter.id/sakura-logo-512.png');
  });
});
