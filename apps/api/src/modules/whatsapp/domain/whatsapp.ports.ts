import type { WaSessionStatus } from '@sakura/shared';

export const WAHA_GATEWAY = Symbol('WAHA_GATEWAY');
export const WA_RATE_LIMITER = Symbol('WA_RATE_LIMITER');

export interface WahaSessionInfo {
  name: string;
  status: WaSessionStatus;
  me?: {
    id?: string;
    pushName?: string;
  } | null;
  engine?: string;
}

export interface WahaWebhookConfig {
  url: string;
  events: string[];
  hmacKey?: string | null;
}

export interface WahaQrResult {
  qrDataUrl: string | null;
  rawValue: string | null;
}

export interface WahaSendTextResult {
  wahaMessageId: string | null;
}

export interface WahaChatSummary {
  id: string;
  name?: string | null;
  lastMessageTimestamp?: number | null;
}

export interface WahaChatMessage {
  id: string;
  from: string;
  to?: string;
  fromMe: boolean;
  body: string;
  timestamp: number;
  hasMedia: boolean;
  ack?: number | null;
  pushName?: string | null;
  mediaMimeType?: string | null;
  mediaCaption?: string | null;
  altPhoneJid?: string | null;
}

export interface WahaGateway {
  isConfigured(): boolean;
  getBaseUrl(): string | null;
  checkHealth(): Promise<boolean>;
  listSessions(): Promise<WahaSessionInfo[]>;
  getSession(sessionName: string): Promise<WahaSessionInfo | null>;
  createOrUpdateSession(params: {
    sessionName: string;
    engine?: string;
    webhook?: WahaWebhookConfig | null;
  }): Promise<WahaSessionInfo>;
  startSession(sessionName: string): Promise<WahaSessionInfo>;
  stopSession(sessionName: string): Promise<WahaSessionInfo>;
  restartSession(sessionName: string): Promise<WahaSessionInfo>;
  logoutSession(sessionName: string): Promise<WahaSessionInfo>;
  getQrCode(sessionName: string): Promise<WahaQrResult>;
  requestPairingCode(sessionName: string, phoneNumberDigits: string): Promise<string>;
  sendText(params: {
    sessionName: string;
    chatId: string;
    text: string;
  }): Promise<WahaSendTextResult>;
  sendSeen(params: { sessionName: string; chatId: string }): Promise<void>;
  resolveLidToPhone(sessionName: string, lid: string): Promise<string | null>;
  getRecentChats(sessionName: string, limit?: number): Promise<WahaChatSummary[]>;
  getChatMessages(
    sessionName: string,
    chatId: string,
    limit?: number,
  ): Promise<WahaChatMessage[]>;
}

export interface WaRateLimiter {
  consume(sessionName: string, maxPerMinute?: number): Promise<boolean>;
}
