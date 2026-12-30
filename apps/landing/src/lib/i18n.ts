import type { Locale } from './site-config';

export type PageKey = 'home' | 'privacy' | 'terms';

export interface AlternateLink {
  readonly hrefLang: 'id' | 'en' | 'x-default';
  readonly href: string;
}

const ROUTE_MAP: Record<PageKey, Record<Locale, string>> = {
  home: {
    id: '/',
    en: '/en',
  },
  privacy: {
    en: '/privacy',
    id: '/id/privacy',
  },
  terms: {
    en: '/terms',
    id: '/id/terms',
  },
};

export function getRoutePath(page: PageKey, locale: Locale): string {
  return ROUTE_MAP[page][locale];
}

export function getAlternateLinks(page: PageKey, siteUrl: string): AlternateLink[] {
  const base = siteUrl.replace(/\/+$/, '');
  if (page === 'home') {
    const idHref = `${base}${ROUTE_MAP.home.id}`;
    const enHref = `${base}${ROUTE_MAP.home.en}`;
    return [
      { hrefLang: 'id', href: idHref },
      { hrefLang: 'en', href: enHref },
      { hrefLang: 'x-default', href: idHref },
    ];
  }

  const enHref = `${base}${ROUTE_MAP[page].en}`;
  const idHref = `${base}${ROUTE_MAP[page].id}`;
  return [
    { hrefLang: 'en', href: enHref },
    { hrefLang: 'id', href: idHref },
    { hrefLang: 'x-default', href: enHref },
  ];
}
