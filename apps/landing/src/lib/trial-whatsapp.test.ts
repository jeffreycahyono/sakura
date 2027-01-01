import { describe, expect, it } from 'vitest';
import { buildTrialWhatsAppUrl, normalizeWhatsappNumber } from './trial-whatsapp';

describe('trial-whatsapp helper', () => {
  it('normalizes phone numbers to digits only for wa.me links', () => {
    expect(normalizeWhatsappNumber('+62 811-2331-899')).toBe('628112331899');
    expect(normalizeWhatsappNumber('628112079899')).toBe('628112079899');
  });

  it('builds an Indonesian pre-filled WhatsApp trial registration URL for TKI', () => {
    const url = buildTrialWhatsAppUrl(
      {
        name: 'Sakamoto Center JMC Kopo TKI',
        whatsappNumber: '628112331899',
      },
      {
        parentName: 'Ibu Sari',
        studentName: 'Budi',
        level: 'SD',
        parentPhone: '081234567890',
      },
      'id',
    );

    expect(url).toContain('https://wa.me/628112331899?text=');
    const decoded = decodeURIComponent(url.split('?text=')[1] ?? '');
    expect(decoded).toContain('Sakamoto Center JMC Kopo TKI');
    expect(decoded).toContain('Ibu Sari');
    expect(decoded).toContain('Budi');
    expect(decoded).toContain('SD');
    expect(decoded).toContain('081234567890');
    expect(decoded).toContain(
      'SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center',
    );
  });

  it('builds an English pre-filled WhatsApp trial registration URL for KBP', () => {
    const url = buildTrialWhatsAppUrl(
      {
        name: 'Sakamoto Center Kota Baru Parahyangan',
        whatsappNumber: '628112079899',
      },
      {
        parentName: 'Mr. Kevin',
        studentName: 'Claire',
        level: 'TK',
        parentPhone: '+628199887766',
      },
      'en',
    );

    expect(url).toContain('https://wa.me/628112079899?text=');
    const decoded = decodeURIComponent(url.split('?text=')[1] ?? '');
    expect(decoded).toContain('Free Trial');
    expect(decoded).toContain('Sakamoto Center Kota Baru Parahyangan');
    expect(decoded).toContain('Mr. Kevin');
    expect(decoded).toContain('Claire');
    expect(decoded).toContain('TK');
  });

  it('trims whitespace and rejects empty required fields', () => {
    expect(() =>
      buildTrialWhatsAppUrl(
        { name: 'TKI', whatsappNumber: '628112331899' },
        { parentName: '  ', studentName: 'Budi', level: 'SD', parentPhone: '081234567890' },
        'id',
      ),
    ).toThrow();
  });
});
