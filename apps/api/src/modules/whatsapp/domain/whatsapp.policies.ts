import crypto from 'node:crypto';
import type { WaSessionStatus } from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import { ForbiddenDomainError } from '../../../common/errors/domain.error';

/**
 * Verifies WAHA webhook HMAC-SHA512 signature against exact raw request bytes.
 */
export function verifyWahaHmacSignature(
  rawBody: Buffer | string,
  signatureHeader: string | undefined | null,
  secret: string,
): boolean {
  if (!secret || !signatureHeader) {
    return false;
  }
  const cleanHeader = signatureHeader.trim().toLowerCase();
  if (!cleanHeader) {
    return false;
  }

  const expectedHex = crypto
    .createHmac('sha512', secret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'hex');
  let providedBuf: Buffer;
  try {
    providedBuf = Buffer.from(cleanHeader, 'hex');
  } catch {
    return false;
  }

  if (expectedBuf.length === 0 || expectedBuf.length !== providedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

/**
 * Enforces multi-branch RBAC for WhatsApp resources (only SUPER_ADMIN, OWNER, BRANCH_ADMIN).
 */
export function assertWhatsappBranchAccess(actor: ActorContext, targetBranchId: string): void {
  if (actor.role === 'SUPER_ADMIN' || actor.role === 'OWNER') {
    return;
  }
  if (actor.role === 'BRANCH_ADMIN' && actor.branchId === targetBranchId) {
    return;
  }
  throw new ForbiddenDomainError(
    'WA_BRANCH_FORBIDDEN',
    'Anda tidak memiliki akses untuk mengelola WhatsApp cabang ini.',
  );
}

export function isGlobalWhatsappRole(actor: ActorContext): boolean {
  return actor.role === 'SUPER_ADMIN' || actor.role === 'OWNER';
}

export interface OtpSessionCandidate {
  sessionName: string;
  status: WaSessionStatus;
  branchId: string;
}

export interface OtpSessionSelection {
  sessionName: string;
  usedFallback: boolean;
  branchSessionId: string | null;
}

/**
 * Selects the WAHA session used for sending a parent login OTP:
 * prefers the branch's own WORKING session; falls back to WAHA_FALLBACK_SESSION when configured.
 */
export function resolveOtpSessionSelection(
  branchSession: (OtpSessionCandidate & { id: string }) | null,
  fallbackSessionName: string | null | undefined,
): OtpSessionSelection | null {
  if (branchSession && branchSession.status === 'WORKING') {
    return {
      sessionName: branchSession.sessionName,
      usedFallback: false,
      branchSessionId: branchSession.id,
    };
  }
  const fallback = fallbackSessionName?.trim();
  if (fallback) {
    return {
      sessionName: fallback,
      usedFallback: true,
      branchSessionId: branchSession?.id ?? null,
    };
  }
  return null;
}
