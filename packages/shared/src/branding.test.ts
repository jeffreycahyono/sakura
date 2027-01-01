import { describe, expect, it } from 'vitest';
import {
  SAKURA_ACRONYM_EXPANSION,
  SAKURA_FULL_BRANDING,
  SAKURA_ORGANIZATION,
  SAKURA_SHORT_NAME,
} from './branding.js';

describe('SAKURA branding constants', () => {
  it('defines the canonical full SAKURA branding string for public, parent, admin, and chat templates', () => {
    expect(SAKURA_SHORT_NAME).toBe('SAKURA');
    expect(SAKURA_ACRONYM_EXPANSION).toBe(
      'Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi',
    );
    expect(SAKURA_ORGANIZATION).toBe('Sakamoto Center');
    expect(SAKURA_FULL_BRANDING).toBe(
      'SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center',
    );
  });
});
