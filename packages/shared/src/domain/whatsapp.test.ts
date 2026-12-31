import { describe, expect, it } from 'vitest';
import {
  buildDefaultWahaSessionName,
  buildMessagePreview,
  extractTemplateVariables,
  mapWahaAckToDeliveryStatus,
  mapWahaStatusToSessionStatus,
  parseWahaJid,
  redactMagicLinkMessageForStorage,
  redactOtpMessageForStorage,
  renderWhatsappTemplate,
  shouldProcessWebhookChat,
  toWahaChatId,
} from './whatsapp.js';

describe('WhatsApp pure domain helpers', () => {
  describe('buildDefaultWahaSessionName', () => {
    it('builds namespaced lowercase session name from branch code', () => {
      expect(buildDefaultWahaSessionName('TKI')).toBe('sakura-tki');
      expect(buildDefaultWahaSessionName('KBP', 'sakura')).toBe('sakura-kbp');
    });

    it('sanitizes unsafe characters and caps length at 64', () => {
      expect(buildDefaultWahaSessionName('Bandung / Timur!', 'my app')).toBe(
        'my-app-bandung-timur',
      );
      expect(buildDefaultWahaSessionName('A'.repeat(100), 'sakura').length).toBeLessThanOrEqual(64);
    });
  });

  describe('toWahaChatId', () => {
    it('converts E.164 phone number to WAHA @c.us chat id', () => {
      expect(toWahaChatId('+6281234567890')).toBe('6281234567890@c.us');
      expect(toWahaChatId('081234567890')).toBe('6281234567890@c.us');
    });
  });

  describe('parseWahaJid', () => {
    it('parses @c.us and @s.whatsapp.net phone JIDs into E.164', () => {
      expect(parseWahaJid('6281234567890@c.us')).toEqual({
        kind: 'PHONE',
        raw: '6281234567890@c.us',
        phoneE164: '+6281234567890',
      });
      expect(parseWahaJid('6281234567890:12@s.whatsapp.net')).toEqual({
        kind: 'PHONE',
        raw: '6281234567890:12@s.whatsapp.net',
        phoneE164: '+6281234567890',
      });
    });

    it('detects @lid, @g.us, status@broadcast, and unknown JIDs', () => {
      expect(parseWahaJid('123456789012345@lid')).toEqual({
        kind: 'LID',
        raw: '123456789012345@lid',
        phoneE164: null,
      });
      expect(parseWahaJid('120363000000000000@g.us').kind).toBe('GROUP');
      expect(parseWahaJid('status@broadcast').kind).toBe('BROADCAST');
      expect(parseWahaJid('weird-id').kind).toBe('UNKNOWN');
    });
  });

  describe('shouldProcessWebhookChat', () => {
    it('allows direct user chats (@c.us, @s.whatsapp.net, @lid) and blocks groups/broadcasts/newsletters', () => {
      expect(shouldProcessWebhookChat('6281234567890@c.us')).toBe(true);
      expect(shouldProcessWebhookChat('123456789012345@lid')).toBe(true);
      expect(shouldProcessWebhookChat('120363000000000000@g.us')).toBe(false);
      expect(shouldProcessWebhookChat('status@broadcast')).toBe(false);
      expect(shouldProcessWebhookChat('120363000000000000@newsletter')).toBe(false);
      expect(shouldProcessWebhookChat('')).toBe(false);
      expect(shouldProcessWebhookChat(null)).toBe(false);
    });
  });

  describe('template variables and rendering', () => {
    it('extracts unique variable tokens in order of appearance', () => {
      expect(
        extractTemplateVariables(
          'Halo {{parent_name}}, anak Anda {{student_names}} di {{branch_name}}. Terima kasih {{parent_name}}!',
        ),
      ).toEqual(['parent_name', 'student_names', 'branch_name']);
    });

    it('renders variables and reports missing ones cleanly', () => {
      const result = renderWhatsappTemplate(
        'Halo {{parent_name}}, silakan login di {{portal_url}} (cabang {{branch_name}}).',
        {
          parent_name: 'Ibu Sari',
          portal_url: 'https://portal.sakamoto.id',
        },
      );

      expect(result.rendered).toBe(
        'Halo Ibu Sari, silakan login di https://portal.sakamoto.id (cabang {{branch_name}}).',
      );
      expect(result.missingVariables).toEqual(['branch_name']);
    });
  });

  describe('OTP and magic link redaction', () => {
    it('never leaks numeric OTP digits in stored placeholder text', () => {
      const redacted = redactOtpMessageForStorage('Sakamoto TKI');
      expect(redacted).not.toMatch(/\d{6}/);
      expect(redacted.toLowerCase()).toContain('otp');
      expect(redacted).toContain('Sakamoto TKI');
    });

    it('redacts magic link messages without leaking tokens or URLs', () => {
      const redacted = redactMagicLinkMessageForStorage('Sakamoto KBP');
      expect(redacted).not.toContain('http');
      expect(redacted).not.toContain('token=');
      expect(redacted).toContain('Sakamoto KBP');
      expect(redacted).toContain('10 menit');

      const fallback = redactMagicLinkMessageForStorage(null);
      expect(fallback).toBe('Tautan masuk sekali pakai SAKURA telah dikirim (berlaku 10 menit).');
    });
  });

  describe('WAHA status and ack mappers', () => {
    it('maps WAHA session status strings safely', () => {
      expect(mapWahaStatusToSessionStatus('WORKING')).toBe('WORKING');
      expect(mapWahaStatusToSessionStatus('scan_qr_code')).toBe('SCAN_QR_CODE');
      expect(mapWahaStatusToSessionStatus('STARTING')).toBe('STARTING');
      expect(mapWahaStatusToSessionStatus('STOPPED')).toBe('STOPPED');
      expect(mapWahaStatusToSessionStatus('FAILED')).toBe('FAILED');
      expect(mapWahaStatusToSessionStatus('UNKNOWN')).toBe('FAILED');
      expect(mapWahaStatusToSessionStatus(null)).toBe('NOT_CREATED');
    });

    it('maps WAHA ack levels to delivery statuses', () => {
      expect(mapWahaAckToDeliveryStatus(-1)).toBe('FAILED');
      expect(mapWahaAckToDeliveryStatus(0)).toBe('QUEUED');
      expect(mapWahaAckToDeliveryStatus(1)).toBe('SENT');
      expect(mapWahaAckToDeliveryStatus(2)).toBe('DELIVERED');
      expect(mapWahaAckToDeliveryStatus(3)).toBe('READ');
      expect(mapWahaAckToDeliveryStatus(4)).toBe('READ');
    });
  });

  describe('buildMessagePreview', () => {
    it('truncates long messages and handles media-only messages', () => {
      expect(buildMessagePreview('a'.repeat(200), false, 20)).toBe(`${'a'.repeat(19)}…`);
      expect(buildMessagePreview('', true)).toBe('[Lampiran media]');
      expect(buildMessagePreview('   Halo Ibu   ', false)).toBe('Halo Ibu');
    });
  });
});
