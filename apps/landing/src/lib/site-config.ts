export type Locale = 'id' | 'en';

export interface BranchInfo {
  readonly code: 'TKI' | 'KBP';
  readonly name: string;
  readonly shortName: string;
  readonly address: string;
  readonly area: string;
  readonly phoneDisplay: string;
  readonly phoneHref: string;
  readonly whatsappNumber: string;
  readonly whatsappDisplay: string;
  readonly mapsUrl: string;
  readonly legalEntity: string | null;
  readonly description: Record<Locale, string>;
}

export interface SiteConfig {
  readonly appName: string;
  readonly appShortName: string;
  readonly fullBranding: string;
  readonly fullNameId: string;
  readonly fullNameEn: string;
  readonly organization: string;
  readonly parentBrandUrl: string;
  readonly domain: string;
  readonly siteUrl: string;
  readonly apiUrl: string;
  readonly supportEmail: string;
  readonly privacyEmail: string;
  readonly logoPath: string;
  readonly portals: {
    readonly parent: {
      readonly url: string;
      readonly host: string;
    };
    readonly admin: {
      readonly url: string;
      readonly host: string;
    };
  };
  readonly googleOAuth: {
    readonly scopes: readonly string[];
    readonly revocationUrl: string;
    readonly policyUrl: string;
  };
  readonly operatingHours: {
    readonly weekdays: string;
    readonly weekdayBreak: string;
    readonly saturday: string;
    readonly timezone: string;
  };
  readonly branches: readonly BranchInfo[];
  readonly legalEffectiveDate: string;
}

export const SITE_CONFIG: SiteConfig = {
  appName: 'SAKURA — Sakamoto Center',
  appShortName: 'SAKURA',
  fullBranding:
    'SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center',
  fullNameId: 'Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi',
  fullNameEn: 'Administration, Curriculum, Assessment, Reporting & Attendance System',
  organization: 'Sakamoto Center',
  parentBrandUrl: 'https://sakamoto.id',
  domain: 'sakuracenter.id',
  siteUrl: 'https://www.sakuracenter.id',
  apiUrl: 'https://api.sakuracenter.id',
  supportEmail: 'admin@sakuracenter.id',
  privacyEmail: 'admin@sakuracenter.id',
  logoPath: '/sakura-logo-512.png',
  portals: {
    parent: {
      url: 'https://parent.sakuracenter.id',
      host: 'parent.sakuracenter.id',
    },
    admin: {
      url: 'https://admin.sakuracenter.id',
      host: 'admin.sakuracenter.id',
    },
  },
  googleOAuth: {
    scopes: [
      'openid',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
    ],
    revocationUrl: 'https://myaccount.google.com/permissions',
    policyUrl: 'https://developers.google.com/terms/api-services-user-data-policy',
  },
  operatingHours: {
    weekdays: '11:00–12:00 & 13:00–18:00 WIB',
    weekdayBreak: '12:00–13:00 WIB',
    saturday: '09:00–14:00 WIB',
    timezone: 'Asia/Jakarta (WIB)',
  },
  branches: [
    {
      code: 'TKI',
      name: 'Sakamoto Center JMC Kopo TKI',
      shortName: 'JMC Kopo TKI',
      address: 'Taman Kopo Indah 3 Blok E No.28, Bandung, Jawa Barat',
      area: 'Taman Kopo Indah, Bandung',
      phoneDisplay: '0852-18888979',
      phoneHref: 'tel:+6285218888979',
      whatsappNumber: '628112331899',
      whatsappDisplay: '+62 811-2331-899',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Sakamoto+Taman+Kopo+Indah+3+Blok+E+No.28+Bandung',
      legalEntity: 'CV Kreatif Tangkas Logika',
      description: {
        id: 'Cabang utama dengan layanan jenjang TK, SD (Kelas 1–6), dan SMP (Kelas 7–9).',
        en: 'Main branch serving Kindergarten (TK), Elementary (Grades 1–6), and Junior High (Grades 7–9).',
      },
    },
    {
      code: 'KBP',
      name: 'Sakamoto Center Kota Baru Parahyangan',
      shortName: 'Kota Baru Parahyangan (KBP)',
      address: 'Jl. Wangsa Niaga Kulon No.7, Kota Baru Parahyangan, Padalarang, Jawa Barat',
      area: 'Kota Baru Parahyangan, Bandung Barat',
      phoneDisplay: '0811-2079-899',
      phoneHref: 'tel:+628112079899',
      whatsappNumber: '628112079899',
      whatsappDisplay: '+62 811-2079-899',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Sakamoto+Jl.+Wangsa+Niaga+Kulon+No.7+Kota+Baru+Parahyangan+Padalarang',
      legalEntity: null,
      description: {
        id: 'Cabang Bandung Barat dengan sistem pencatatan terisolasi dan standar kurikulum Sakamoto pusat.',
        en: 'West Bandung branch with isolated branch records and official Sakamoto curriculum standards.',
      },
    },
  ],
  legalEffectiveDate: '2026-12-29',
} as const;
