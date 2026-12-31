import { Injectable, Logger } from '@nestjs/common';
import { mapWahaStatusToSessionStatus, parseWahaJid } from '@sakura/shared';
import { WahaNotConfiguredError, WahaUpstreamError } from '../domain/whatsapp.errors';
import type {
  WahaChatMessage,
  WahaChatSummary,
  WahaGateway,
  WahaQrResult,
  WahaSendTextResult,
  WahaSessionInfo,
  WahaWebhookConfig,
} from '../domain/whatsapp.ports';

interface WahaRawSession {
  name?: string;
  status?: string;
  me?: { id?: string; pushName?: string } | null;
  engine?: { engine?: string } | string;
}

@Injectable()
export class WahaHttpGateway implements WahaGateway {
  private readonly logger = new Logger(WahaHttpGateway.name);

  getBaseUrl(): string | null {
    const raw = process.env.WAHA_BASE_URL?.trim();
    return raw ? raw.replace(/\/+$/, '') : null;
  }

  private getApiKey(): string | null {
    const raw = process.env.WAHA_API_KEY?.trim();
    return raw ? raw : null;
  }

  isConfigured(): boolean {
    return Boolean(this.getBaseUrl() && this.getApiKey());
  }

  private requireConfig(): { baseUrl: string; apiKey: string } {
    const baseUrl = this.getBaseUrl();
    const apiKey = this.getApiKey();
    if (!baseUrl || !apiKey) {
      throw new WahaNotConfiguredError();
    }
    return { baseUrl, apiKey };
  }

  private buildHeaders(apiKey: string, extra?: Record<string, string>): Record<string, string> {
    return {
      'X-Api-Key': apiKey,
      ...extra,
    };
  }

  private mapSession(raw: WahaRawSession, fallbackName: string): WahaSessionInfo {
    const engineName =
      typeof raw.engine === 'string' ? raw.engine : (raw.engine?.engine ?? 'WEBJS');
    return {
      name: raw.name ?? fallbackName,
      status: mapWahaStatusToSessionStatus(raw.status),
      me: raw.me ?? null,
      engine: engineName,
    };
  }

  private async fetchWithTimeout(
    url: string,
    init: RequestInit,
    timeoutMs = 15_000,
  ): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } catch (err) {
      throw new WahaUpstreamError(
        `Tidak dapat terhubung ke WAHA (${err instanceof Error ? err.message : 'network error'}). Pastikan tunnel localhost:4444 aktif.`,
      );
    } finally {
      clearTimeout(timer);
    }
  }

  async checkHealth(): Promise<boolean> {
    if (!this.isConfigured()) return false;
    const { baseUrl, apiKey } = this.requireConfig();
    try {
      const res = await this.fetchWithTimeout(
        `${baseUrl}/api/sessions`,
        {
          method: 'GET',
          headers: this.buildHeaders(apiKey),
        },
        5_000,
      );
      return res.ok;
    } catch {
      return false;
    }
  }

  async listSessions(): Promise<WahaSessionInfo[]> {
    const { baseUrl, apiKey } = this.requireConfig();
    const res = await this.fetchWithTimeout(`${baseUrl}/api/sessions?all=true`, {
      method: 'GET',
      headers: this.buildHeaders(apiKey),
    });
    if (!res.ok) {
      throw new WahaUpstreamError(`Gagal memuat daftar sesi dari WAHA (status ${res.status}).`);
    }
    const data = (await res.json()) as WahaRawSession[];
    return Array.isArray(data) ? data.map((item) => this.mapSession(item, 'unknown')) : [];
  }

  async getSession(sessionName: string): Promise<WahaSessionInfo | null> {
    const { baseUrl, apiKey } = this.requireConfig();
    const res = await this.fetchWithTimeout(
      `${baseUrl}/api/sessions/${encodeURIComponent(sessionName)}`,
      {
        method: 'GET',
        headers: this.buildHeaders(apiKey),
      },
    );
    if (res.status === 404) return null;
    if (!res.ok) {
      throw new WahaUpstreamError(`Gagal mengambil status sesi ${sessionName} (${res.status}).`);
    }
    const data = (await res.json()) as WahaRawSession;
    return this.mapSession(data, sessionName);
  }

  async createOrUpdateSession(params: {
    sessionName: string;
    engine?: string;
    webhook?: WahaWebhookConfig | null;
  }): Promise<WahaSessionInfo> {
    const { baseUrl, apiKey } = this.requireConfig();
    const webhooks = params.webhook
      ? [
          {
            url: params.webhook.url,
            events: params.webhook.events,
            ...(params.webhook.hmacKey ? { hmac: { key: params.webhook.hmacKey } } : {}),
          },
        ]
      : [];

    const sessionConfig = {
      webhooks,
      noweb: {
        store: {
          enabled: true,
          fullSync: true,
        },
      },
    };

    const payload = {
      name: params.sessionName,
      start: true,
      config: sessionConfig,
      ...(params.engine ? { engine: params.engine } : {}),
    };

    const createRes = await this.fetchWithTimeout(`${baseUrl}/api/sessions`, {
      method: 'POST',
      headers: this.buildHeaders(apiKey, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });

    if (createRes.ok) {
      return this.mapSession((await createRes.json()) as WahaRawSession, params.sessionName);
    }

    // Session may already exist — update its webhook/config instead.
    if (createRes.status === 409 || createRes.status === 422) {
      const updateRes = await this.fetchWithTimeout(
        `${baseUrl}/api/sessions/${encodeURIComponent(params.sessionName)}`,
        {
          method: 'PUT',
          headers: this.buildHeaders(apiKey, { 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            name: params.sessionName,
            config: sessionConfig,
          }),
        },
      );
      if (!updateRes.ok) {
        const text = await updateRes.text().catch(() => '');
        throw new WahaUpstreamError(
          `Gagal memperbarui sesi WAHA "${params.sessionName}" (${updateRes.status}).`,
          text.slice(0, 300),
        );
      }
      return this.mapSession((await updateRes.json()) as WahaRawSession, params.sessionName);
    }

    const errText = await createRes.text().catch(() => '');
    throw new WahaUpstreamError(
      `Gagal membuat sesi WAHA "${params.sessionName}" (${createRes.status}).`,
      errText.slice(0, 300),
    );
  }

  private async sessionAction(
    sessionName: string,
    action: 'start' | 'stop' | 'restart' | 'logout',
  ): Promise<WahaSessionInfo> {
    const { baseUrl, apiKey } = this.requireConfig();
    const res = await this.fetchWithTimeout(
      `${baseUrl}/api/sessions/${encodeURIComponent(sessionName)}/${action}`,
      {
        method: 'POST',
        headers: this.buildHeaders(apiKey),
      },
    );
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new WahaUpstreamError(
        `Aksi "${action}" pada sesi "${sessionName}" gagal (${res.status}).`,
        text.slice(0, 300),
      );
    }
    const contentType = res.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const body = (await res.json()) as WahaRawSession;
      return this.mapSession(body, sessionName);
    }
    return { name: sessionName, status: action === 'stop' ? 'STOPPED' : 'STARTING' };
  }

  startSession(sessionName: string): Promise<WahaSessionInfo> {
    return this.sessionAction(sessionName, 'start');
  }

  stopSession(sessionName: string): Promise<WahaSessionInfo> {
    return this.sessionAction(sessionName, 'stop');
  }

  restartSession(sessionName: string): Promise<WahaSessionInfo> {
    return this.sessionAction(sessionName, 'restart');
  }

  logoutSession(sessionName: string): Promise<WahaSessionInfo> {
    return this.sessionAction(sessionName, 'logout');
  }

  async getQrCode(sessionName: string): Promise<WahaQrResult> {
    const { baseUrl, apiKey } = this.requireConfig();
    const res = await this.fetchWithTimeout(
      `${baseUrl}/api/${encodeURIComponent(sessionName)}/auth/qr?format=image`,
      {
        method: 'GET',
        headers: this.buildHeaders(apiKey, { Accept: 'image/png, application/json' }),
      },
    );

    if (res.status === 404 || res.status === 422) {
      return { qrDataUrl: null, rawValue: null };
    }
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new WahaUpstreamError(
        `Gagal mengambil QR code sesi "${sessionName}" (${res.status}).`,
        text.slice(0, 300),
      );
    }

    const contentType = (res.headers.get('content-type') ?? '').toLowerCase();
    if (contentType.startsWith('image/')) {
      const buf = Buffer.from(await res.arrayBuffer());
      const mime = contentType.split(';')[0] || 'image/png';
      return {
        qrDataUrl: `data:${mime};base64,${buf.toString('base64')}`,
        rawValue: null,
      };
    }

    const json = (await res.json()) as {
      mimetype?: string;
      data?: string;
      value?: string;
    };
    if (json.data) {
      const mime = json.mimetype || 'image/png';
      return {
        qrDataUrl: json.data.startsWith('data:') ? json.data : `data:${mime};base64,${json.data}`,
        rawValue: json.value ?? null,
      };
    }
    return { qrDataUrl: null, rawValue: json.value ?? null };
  }

  async requestPairingCode(sessionName: string, phoneNumberDigits: string): Promise<string> {
    const { baseUrl, apiKey } = this.requireConfig();
    const cleanDigits = phoneNumberDigits.replace(/\D/g, '');
    const res = await this.fetchWithTimeout(
      `${baseUrl}/api/${encodeURIComponent(sessionName)}/auth/request-code`,
      {
        method: 'POST',
        headers: this.buildHeaders(apiKey, { 'Content-Type': 'application/json' }),
        body: JSON.stringify({ phoneNumber: cleanDigits }),
      },
    );
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new WahaUpstreamError(
        `Gagal meminta pairing code untuk sesi "${sessionName}" (${res.status}).`,
        text.slice(0, 300),
      );
    }
    const data = (await res.json()) as { code?: string };
    if (!data.code) {
      throw new WahaUpstreamError('WAHA tidak mengembalikan pairing code.');
    }
    return data.code;
  }

  async sendText(params: {
    sessionName: string;
    chatId: string;
    text: string;
  }): Promise<WahaSendTextResult> {
    const { baseUrl, apiKey } = this.requireConfig();
    const res = await this.fetchWithTimeout(`${baseUrl}/api/sendText`, {
      method: 'POST',
      headers: this.buildHeaders(apiKey, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        session: params.sessionName,
        chatId: params.chatId,
        text: params.text,
      }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new WahaUpstreamError(
        `Gagal mengirim pesan WhatsApp melalui sesi "${params.sessionName}" (${res.status}).`,
        text.slice(0, 300),
      );
    }
    const data = (await res.json()) as {
      id?: string | { _serialized?: string };
      key?: { id?: string };
    };
    const rawId =
      typeof data.id === 'string'
        ? data.id
        : (data.id?._serialized ?? data.key?.id ?? null);
    return { wahaMessageId: rawId };
  }

  async sendSeen(params: { sessionName: string; chatId: string }): Promise<void> {
    if (!this.isConfigured()) return;
    const { baseUrl, apiKey } = this.requireConfig();
    try {
      const res = await this.fetchWithTimeout(`${baseUrl}/api/sendSeen`, {
        method: 'POST',
        headers: this.buildHeaders(apiKey, { 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          session: params.sessionName,
          chatId: params.chatId,
        }),
      });
      if (!res.ok) {
        this.logger.warn(`sendSeen failed for ${params.sessionName}/${params.chatId}: ${res.status}`);
      }
    } catch (err) {
      this.logger.warn(`sendSeen error: ${err instanceof Error ? err.message : 'unknown'}`);
    }
  }

  async resolveLidToPhone(sessionName: string, lid: string): Promise<string | null> {
    if (!this.isConfigured() || !lid) return null;
    const { baseUrl, apiKey } = this.requireConfig();
    try {
      const res = await this.fetchWithTimeout(
        `${baseUrl}/api/${encodeURIComponent(sessionName)}/lids/${encodeURIComponent(lid)}`,
        {
          method: 'GET',
          headers: this.buildHeaders(apiKey),
        },
        5_000,
      );
      if (!res.ok) return null;
      const data = (await res.json()) as { pn?: string | null; phoneNumber?: string | null };
      const candidate = data.pn ?? data.phoneNumber ?? null;
      if (!candidate) return null;
      const parsed = parseWahaJid(candidate);
      if (parsed.phoneE164) return parsed.phoneE164;
      const digits = candidate.replace(/\D/g, '');
      return digits.length >= 7 && digits.length <= 16 ? `+${digits}` : null;
    } catch {
      return null;
    }
  }

  async getRecentChats(sessionName: string, limit = 20): Promise<WahaChatSummary[]> {
    const { baseUrl, apiKey } = this.requireConfig();
    const res = await this.fetchWithTimeout(
      `${baseUrl}/api/${encodeURIComponent(sessionName)}/chats?limit=${limit}&sortBy=conversationTimestamp&sortOrder=desc`,
      {
        method: 'GET',
        headers: this.buildHeaders(apiKey),
      },
    );
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      let upstreamMessage = errText.slice(0, 300);
      try {
        const parsed = JSON.parse(errText) as { message?: string };
        if (parsed.message) upstreamMessage = parsed.message;
      } catch {
        // Keep raw snippet
      }

      if (/noweb/i.test(upstreamMessage) && /store/i.test(upstreamMessage)) {
        throw new WahaUpstreamError(
          'WAHA NOWEB store belum aktif pada sesi ini. Klik "Sync Webhook" (atau Restart sesi) untuk mengaktifkan config.noweb.store (enabled & fullSync), lalu coba sinkronkan pesan lagi.',
          upstreamMessage,
        );
      }

      throw new WahaUpstreamError(
        `Gagal memuat daftar chat dari WAHA (${res.status})${upstreamMessage ? `: ${upstreamMessage}` : '.'}`,
        upstreamMessage,
      );
    }
    const data = (await res.json()) as Array<{
      id?: string | { _serialized?: string };
      name?: string;
      conversationTimestamp?: number;
    }>;
    if (!Array.isArray(data)) return [];
    return data
      .map((chat) => ({
        id: typeof chat.id === 'string' ? chat.id : (chat.id?._serialized ?? ''),
        name: chat.name ?? null,
        lastMessageTimestamp: chat.conversationTimestamp ?? null,
      }))
      .filter((c) => Boolean(c.id));
  }

  async getChatMessages(
    sessionName: string,
    chatId: string,
    limit = 20,
  ): Promise<WahaChatMessage[]> {
    const { baseUrl, apiKey } = this.requireConfig();
    const res = await this.fetchWithTimeout(
      `${baseUrl}/api/${encodeURIComponent(sessionName)}/chats/${encodeURIComponent(chatId)}/messages?limit=${limit}`,
      {
        method: 'GET',
        headers: this.buildHeaders(apiKey),
      },
    );
    if (!res.ok) {
      return [];
    }
    const data = (await res.json()) as Array<{
      id?: string | { _serialized?: string };
      from?: string;
      to?: string;
      fromMe?: boolean;
      body?: string;
      timestamp?: number;
      hasMedia?: boolean;
      ack?: number;
      _data?: {
        notifyName?: string;
        pushName?: string;
        mimetype?: string;
        caption?: string;
        key?: {
          senderPn?: string;
          remoteJidAlt?: string;
        };
      };
    }>;
    if (!Array.isArray(data)) return [];
    return data
      .map((msg) => ({
        id: typeof msg.id === 'string' ? msg.id : (msg.id?._serialized ?? ''),
        from: msg.from ?? chatId,
        to: msg.to,
        fromMe: Boolean(msg.fromMe),
        body: msg.body ?? '',
        timestamp: msg.timestamp ?? Math.floor(Date.now() / 1000),
        hasMedia: Boolean(msg.hasMedia),
        ack: typeof msg.ack === 'number' ? msg.ack : null,
        pushName: msg._data?.notifyName ?? msg._data?.pushName ?? null,
        mediaMimeType: msg._data?.mimetype ?? null,
        mediaCaption: msg._data?.caption ?? null,
        altPhoneJid: msg._data?.key?.senderPn ?? msg._data?.key?.remoteJidAlt ?? null,
      }))
      .filter((m) => Boolean(m.id));
  }
}
