import { Injectable, Logger } from '@nestjs/common';
import { SAKURA_FULL_BRANDING } from '@sakura/shared';
import type { WhatsappOtpSender } from '../domain/auth.repositories';

/**
 * Default WAHA-ready OTP sender with optional production bridge registration
 * (registered by WhatsappModule on startup to avoid circular module imports).
 */
@Injectable()
export class WahaOtpSender implements WhatsappOtpSender {
  private readonly logger = new Logger(WahaOtpSender.name);
  private bridge: WhatsappOtpSender | null = null;

  registerBridge(bridge: WhatsappOtpSender): void {
    this.bridge = bridge;
  }

  async sendOtp(params: {
    phoneWhatsapp: string;
    code: string;
    branchId: string | null;
    branchCode: string | null;
  }): Promise<void> {
    if (this.bridge) {
      await this.bridge.sendOtp(params);
      return;
    }

    const wahaBaseUrl = process.env.WAHA_BASE_URL?.trim();
    const wahaApiKey = process.env.WAHA_API_KEY?.trim();

    if (!wahaBaseUrl || !wahaApiKey) {
      if (process.env.NODE_ENV !== 'production') {
        this.logger.log(
          `[DEV-WA-OTP] Would send OTP to masked phone ending ${params.phoneWhatsapp.slice(-4)} (branch=${params.branchCode ?? 'default'})`,
        );
      }
      return;
    }

    const prefix = process.env.WAHA_SESSION_PREFIX?.trim() || 'sakura';
    const session = params.branchCode ? `${prefix}-${params.branchCode.toLowerCase()}` : 'default';
    const chatId = `${params.phoneWhatsapp.replace(/^\+/, '')}@c.us`;

    const response = await fetch(`${wahaBaseUrl.replace(/\/+$/, '')}/api/sendText`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': wahaApiKey,
      },
      body: JSON.stringify({
        session,
        chatId,
        text: `Kode OTP login SAKURA Anda adalah: ${params.code}. Berlaku selama 5 menit. Jangan bagikan kode ini kepada siapa pun.\n\n— ${SAKURA_FULL_BRANDING}`,
      }),
    });

    if (!response.ok) {
      throw new Error(`WAHA OTP delivery failed with status ${response.status}`);
    }
  }

  async sendMagicLoginLink(params: {
    phoneWhatsapp: string;
    parentName: string;
    magicUrl: string;
    ttlMinutes: number;
    branchId: string | null;
    branchCode: string | null;
  }): Promise<void> {
    if (this.bridge) {
      await this.bridge.sendMagicLoginLink(params);
      return;
    }

    const wahaBaseUrl = process.env.WAHA_BASE_URL?.trim();
    const wahaApiKey = process.env.WAHA_API_KEY?.trim();

    if (!wahaBaseUrl || !wahaApiKey) {
      if (process.env.NODE_ENV !== 'production') {
        this.logger.log(
          `[DEV-WA-MAGIC] Would send signed login link to masked phone ending ${params.phoneWhatsapp.slice(-4)} (branch=${params.branchCode ?? 'default'})`,
        );
      }
      return;
    }

    const prefix = process.env.WAHA_SESSION_PREFIX?.trim() || 'sakura';
    const session = params.branchCode ? `${prefix}-${params.branchCode.toLowerCase()}` : 'default';
    const chatId = `${params.phoneWhatsapp.replace(/^\+/, '')}@c.us`;

    const response = await fetch(`${wahaBaseUrl.replace(/\/+$/, '')}/api/sendText`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': wahaApiKey,
      },
      body: JSON.stringify({
        session,
        chatId,
        text: `Halo ${params.parentName},\n\nSilakan ketuk tautan aman berikut untuk masuk ke Portal Orang Tua SAKURA:\n\n${params.magicUrl}\n\nTautan berlaku ${params.ttlMinutes} menit dan hanya bisa dipakai 1 kali.\n\n— ${SAKURA_FULL_BRANDING}`,
      }),
    });

    if (!response.ok) {
      throw new Error(`WAHA magic link delivery failed with status ${response.status}`);
    }
  }
}
