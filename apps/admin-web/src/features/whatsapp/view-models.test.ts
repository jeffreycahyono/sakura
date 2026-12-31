import { describe, expect, it } from 'vitest';
import {
  formatWibDateTime,
  formatWibTime,
  getConversationDisplayName,
  getDeliveryStatusMeta,
  getSessionStatusMeta,
} from './view-models';

describe('WhatsApp admin-web view-models', () => {
  it('formats timestamps in Asia/Jakarta 24-hour WIB format', () => {
    const dt = formatWibDateTime('2026-12-31T05:30:00.000Z');
    expect(dt).toContain('12:30');
    expect(dt).toContain('WIB');
    expect(formatWibTime('2026-12-31T10:05:00.000Z')).toBe('17:05 WIB');
    expect(formatWibDateTime(null)).toBe('—');
  });

  it('maps session and delivery statuses to user-friendly labels and variants', () => {
    expect(getSessionStatusMeta('WORKING').variant).toBe('success');
    expect(getSessionStatusMeta('SCAN_QR_CODE').variant).toBe('warning');
    expect(getSessionStatusMeta('FAILED').variant).toBe('destructive');
    expect(getDeliveryStatusMeta('READ')).toEqual({
      label: 'Dibaca',
      tick: '✓✓',
      isError: false,
      isRead: true,
    });
    expect(getDeliveryStatusMeta('FAILED').isError).toBe(true);
  });

  it('prefers matched parent name over push name and raw JID', () => {
    const base = {
      id: '1',
      branchId: 'b',
      branchCode: 'TKI',
      branchName: 'TKI',
      sessionId: 's',
      remoteJid: '62812@c.us',
      remoteLid: null,
      contactPhone: '+62812',
      contactPushName: 'Push Name',
      matchedUserId: null,
      matchedUserName: null,
      matchedParentId: null,
      matchedParentDisplayName: null,
      isRegisteredParent: false,
      receiveWaNotifications: null,
      lastMessagePreview: null,
      lastMessageDirection: null,
      lastMessageAt: null,
      unreadCount: 0,
      status: 'OPEN' as const,
      createdAt: '',
      updatedAt: '',
    };

    expect(getConversationDisplayName(base)).toBe('Push Name');
    expect(getConversationDisplayName({ ...base, matchedUserName: 'Ibu Sari' })).toBe('Ibu Sari');
    expect(getConversationDisplayName({ ...base, contactPushName: null })).toBe('+62812');
  });
});
