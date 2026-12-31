import { describe, expect, it } from 'vitest';
import {
  createWhatsappTemplateSchema,
  requestPairingCodeSchema,
  sendWhatsappMessageSchema,
} from './whatsapp.js';

describe('WhatsApp Zod schemas', () => {
  it('validates pairing code phone normalization', () => {
    const parsed = requestPairingCodeSchema.parse({ phoneWhatsapp: '081234567890' });
    expect(parsed.phoneWhatsapp).toBe('+6281234567890');
  });

  it('normalizes template code to uppercase snake format', () => {
    const parsed = createWhatsappTemplateSchema.parse({
      code: 'parent invite id',
      name: 'Undangan Portal Orang Tua',
      category: 'ONBOARDING',
      language: 'ID',
      body: 'Halo {{parent_name}}, silakan login di {{portal_url}}',
    });
    expect(parsed.code).toBe('PARENT_INVITE_ID');
  });

  it('enforces send message recipient and content rules', () => {
    expect(() =>
      sendWhatsappMessageSchema.parse({
        mode: 'CUSTOM',
        customText: 'Halo',
      }),
    ).toThrow();

    expect(() =>
      sendWhatsappMessageSchema.parse({
        mode: 'TEMPLATE',
        conversationId: '11111111-1111-4111-8111-111111111111',
      }),
    ).toThrow();

    const ok = sendWhatsappMessageSchema.parse({
      mode: 'CUSTOM',
      phoneWhatsapp: '081234567890',
      branchId: '11111111-1111-4111-8111-111111111111',
      customText: 'Halo Ibu, jadwal hari ini dikonfirmasi.',
    });
    expect(ok.phoneWhatsapp).toBe('+6281234567890');
  });
});
