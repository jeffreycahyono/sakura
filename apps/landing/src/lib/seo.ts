import type { SiteConfig } from './site-config';

export function buildCanonicalUrl(siteUrl: string, path: string): string {
  const cleanBase = siteUrl.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
}

export interface OrganizationJsonLd {
  readonly '@context': 'https://schema.org';
  readonly '@type': 'EducationalOrganization';
  readonly name: string;
  readonly alternateName: string;
  readonly url: string;
  readonly logo: string;
  readonly email: string;
  readonly description: string;
  readonly areaServed: readonly string[];
}

export function buildOrganizationJsonLd(config: SiteConfig): OrganizationJsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: config.appName,
    alternateName: config.fullNameId,
    url: config.siteUrl,
    logo: buildCanonicalUrl(config.siteUrl, config.logoPath),
    email: config.supportEmail,
    description: config.fullNameEn,
    areaServed: ['Bandung', 'Bandung Barat', 'Indonesia'],
  };
}
