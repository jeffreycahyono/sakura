import type { WaDeliveryStatus, WaSessionStatus } from '../enums.js';
import { normalizeWhatsappPhone } from './organization.js';

export type WahaJidKind = 'PHONE' | 'LID' | 'GROUP' | 'BROADCAST' | 'UNKNOWN';

export interface ParsedWahaJid {
  kind: WahaJidKind;
  raw: string;
  phoneE164: string | null;
}

export interface RenderedWhatsappTemplate {
  rendered: string;
  missingVariables: string[];
}

function sanitizeSegment(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Generates a namespaced, WAHA-safe session name for a branch (e.g. "TKI" -> "sakura-tki").
 */
export function buildDefaultWahaSessionName(branchCode: string, prefix = 'sakura'): string {
  const safePrefix = sanitizeSegment(prefix) || 'sakura';
  const safeCode = sanitizeSegment(branchCode) || 'branch';
  const combined = `${safePrefix}-${safeCode}`;
  return combined.slice(0, 64).replace(/-+$/g, '');
}

/**
 * Converts a phone string (E.164 or local Indonesian 08...) into a WAHA @c.us chat ID.
 */
export function toWahaChatId(phone: string): string {
  const normalized = normalizeWhatsappPhone(phone) ?? phone.trim();
  const digits = normalized.replace(/\D/g, '');
  return `${digits}@c.us`;
}

/**
 * Parses a WhatsApp / WAHA JID and extracts an E.164 phone number when available.
 */
export function parseWahaJid(jid: string | null | undefined): ParsedWahaJid {
  const raw = (jid ?? '').trim();
  if (!raw) {
    return { kind: 'UNKNOWN', raw: '', phoneE164: null };
  }

  const lower = raw.toLowerCase();
  if (lower === 'status@broadcast' || lower.endsWith('@broadcast') || lower.endsWith('@newsletter')) {
    return { kind: 'BROADCAST', raw, phoneE164: null };
  }
  if (lower.endsWith('@g.us')) {
    return { kind: 'GROUP', raw, phoneE164: null };
  }
  if (lower.endsWith('@lid')) {
    return { kind: 'LID', raw, phoneE164: null };
  }
  if (lower.endsWith('@c.us') || lower.endsWith('@s.whatsapp.net')) {
    const userPart = raw.split('@')[0] ?? '';
    const withoutDevice = userPart.split(':')[0] ?? '';
    const digits = withoutDevice.replace(/\D/g, '');
    if (digits.length >= 7 && digits.length <= 16) {
      return { kind: 'PHONE', raw, phoneE164: `+${digits}` };
    }
    return { kind: 'UNKNOWN', raw, phoneE164: null };
  }

  return { kind: 'UNKNOWN', raw, phoneE164: null };
}

/**
 * Returns true only for direct individual chats (phone JID or @lid), filtering out
 * group chats, status broadcasts, and newsletters.
 */
export function shouldProcessWebhookChat(jid: string | null | undefined): boolean {
  const parsed = parseWahaJid(jid);
  return parsed.kind === 'PHONE' || parsed.kind === 'LID';
}

const TEMPLATE_VAR_REGEX = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;

/**
 * Extracts unique `{{variable}}` names from a WhatsApp template body in appearance order.
 */
export function extractTemplateVariables(body: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  TEMPLATE_VAR_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TEMPLATE_VAR_REGEX.exec(body)) !== null) {
    const key = match[1];
    if (key && !seen.has(key)) {
      seen.add(key);
      found.push(key);
    }
  }
  return found;
}

/**
 * Interpolates `{{variable}}` placeholders safely without throwing or stripping unknown tokens.
 */
export function renderWhatsappTemplate(
  body: string,
  variables: Record<string, string | null | undefined>,
): RenderedWhatsappTemplate {
  const missingSet = new Set<string>();
  TEMPLATE_VAR_REGEX.lastIndex = 0;
  const rendered = body.replace(TEMPLATE_VAR_REGEX, (fullMatch, key: string) => {
    const value = variables[key];
    if (value === undefined || value === null || value.trim().length === 0) {
      missingSet.add(key);
      return fullMatch;
    }
    return value;
  });

  return {
    rendered,
    missingVariables: Array.from(missingSet),
  };
}

/**
 * Produces a safe, redacted message body for storing OTP delivery audit rows in PostgreSQL.
 * Never includes the plaintext 6-digit OTP code.
 */
export function redactOtpMessageForStorage(branchName?: string | null): string {
  const label = branchName && branchName.trim().length > 0 ? ` (${branchName.trim()})` : '';
  return `Kode OTP login SAKURA${label} telah dikirim (berlaku 5 menit).`;
}

/**
 * Produces a safe, redacted message body for storing signed login link audit rows in PostgreSQL.
 * Never includes the raw token or clickable magic URL.
 */
export function redactMagicLinkMessageForStorage(branchName?: string | null): string {
  const label = branchName && branchName.trim().length > 0 ? ` (${branchName.trim()})` : '';
  return `Tautan masuk sekali pakai SAKURA${label} telah dikirim (berlaku 10 menit).`;
}

export function mapWahaStatusToSessionStatus(raw: string | null | undefined): WaSessionStatus {
  if (!raw) return 'NOT_CREATED';
  switch (raw.trim().toUpperCase()) {
    case 'WORKING':
      return 'WORKING';
    case 'SCAN_QR_CODE':
      return 'SCAN_QR_CODE';
    case 'STARTING':
      return 'STARTING';
    case 'STOPPED':
      return 'STOPPED';
    case 'NOT_CREATED':
      return 'NOT_CREATED';
    case 'FAILED':
    default:
      return 'FAILED';
  }
}

export function mapWahaAckToDeliveryStatus(ack: number | null | undefined): WaDeliveryStatus {
  if (ack === null || ack === undefined) return 'SENT';
  if (ack < 0) return 'FAILED';
  if (ack === 0) return 'QUEUED';
  if (ack === 1) return 'SENT';
  if (ack === 2) return 'DELIVERED';
  return 'READ';
}

export function buildMessagePreview(
  text: string | null | undefined,
  hasMedia: boolean,
  maxLen = 140,
): string {
  const normalized = (text ?? '').replace(/\s+/g, ' ').trim();
  if (!normalized) {
    return hasMedia ? '[Lampiran media]' : '';
  }
  if (normalized.length <= maxLen) {
    return normalized;
  }
  return `${normalized.slice(0, Math.max(1, maxLen - 1))}…`;
}

export function normalizeTemplateCode(code: string): string {
  return code
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
}
