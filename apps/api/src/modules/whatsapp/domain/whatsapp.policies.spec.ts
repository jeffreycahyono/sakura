import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  assertWhatsappBranchAccess,
  resolveOtpSessionSelection,
  verifyWahaHmacSignature,
} from './whatsapp.policies';

describe('WhatsApp backend policies', () => {
  describe('verifyWahaHmacSignature', () => {
    const secret = 'super-secret-waha-key';
    const rawBody = JSON.stringify({ event: 'message', session: 'sakura-tki' });
    const validSig = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');

    it('accepts a valid SHA-512 HMAC signature', () => {
      expect(verifyWahaHmacSignature(rawBody, validSig, secret)).toBe(true);
      expect(verifyWahaHmacSignature(Buffer.from(rawBody), validSig.toUpperCase(), secret)).toBe(
        true,
      );
    });

    it('rejects missing, invalid, or tampered signatures', () => {
      expect(verifyWahaHmacSignature(rawBody, undefined, secret)).toBe(false);
      expect(verifyWahaHmacSignature(rawBody, 'deadbeef', secret)).toBe(false);
      expect(verifyWahaHmacSignature(`${rawBody} `, validSig, secret)).toBe(false);
    });
  });

  describe('assertWhatsappBranchAccess', () => {
    it('allows SUPER_ADMIN and OWNER across branches', () => {
      expect(() =>
        assertWhatsappBranchAccess({ userId: '1', role: 'SUPER_ADMIN', branchId: null }, 'b-1'),
      ).not.toThrow();
      expect(() =>
        assertWhatsappBranchAccess({ userId: '2', role: 'OWNER', branchId: null }, 'b-2'),
      ).not.toThrow();
    });

    it('restricts BRANCH_ADMIN to own branch and blocks TEACHER/PARENT', () => {
      expect(() =>
        assertWhatsappBranchAccess({ userId: '3', role: 'BRANCH_ADMIN', branchId: 'b-1' }, 'b-1'),
      ).not.toThrow();
      expect(() =>
        assertWhatsappBranchAccess({ userId: '3', role: 'BRANCH_ADMIN', branchId: 'b-1' }, 'b-2'),
      ).toThrow();
      expect(() =>
        assertWhatsappBranchAccess({ userId: '4', role: 'TEACHER', branchId: 'b-1' }, 'b-1'),
      ).toThrow();
      expect(() =>
        assertWhatsappBranchAccess({ userId: '5', role: 'PARENT', branchId: 'b-1' }, 'b-1'),
      ).toThrow();
    });
  });

  describe('resolveOtpSessionSelection', () => {
    it('prefers branch WORKING session over fallback', () => {
      const selected = resolveOtpSessionSelection(
        { id: 's-1', branchId: 'b-1', sessionName: 'sakura-tki', status: 'WORKING' },
        'sakura-fallback',
      );
      expect(selected).toEqual({
        sessionName: 'sakura-tki',
        usedFallback: false,
        branchSessionId: 's-1',
      });
    });

    it('uses fallback when branch session is disconnected or missing', () => {
      const selected = resolveOtpSessionSelection(
        { id: 's-1', branchId: 'b-1', sessionName: 'sakura-tki', status: 'FAILED' },
        'sakura-fallback',
      );
      expect(selected).toEqual({
        sessionName: 'sakura-fallback',
        usedFallback: true,
        branchSessionId: 's-1',
      });

      expect(
        resolveOtpSessionSelection(
          { id: 's-1', branchId: 'b-1', sessionName: 'sakura-tki', status: 'STOPPED' },
          null,
        ),
      ).toBeNull();
    });
  });
});
