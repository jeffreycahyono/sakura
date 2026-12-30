import { Injectable, Logger } from '@nestjs/common';
import type { WhatsappOtpSender } from '../domain/auth.repositories';

/**
 * Default WAHA-ready OTP sender.
 * When WAHA_BASE_URL is configured (with WAHA_API_KEY), dispatches via the branch's
 * WAHA session (`branch-<code>` or `default`). In local dev/test without WAHA, logs a
 * non-production debug notice without exposing secrets in production logs.
 */
@Injectable()
export class WahaOtpSender implements WhatsappOtpSender {
  private readonly logger = new Logger(WahaOtpSender.name);

  async sendOtp(params: {
    phoneWhatsapp: string;
    code: string;
    branchCode: string | null;
  }): Promise<void> {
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

    const session = params.branchCode ? `branch-${params.branchCode.toLowerCase()}` : 'default';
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
        text: `Kode OTP login SAKURA Anda adalah: ${params.code}. Berlaku selama 5 menit. Jangan bagikan kode ini kepada siapa pun.`,
      }),
    });

    if (!response.ok) {
      throw new Error(`WAHA OTP delivery failed with status ${response.status}`);
    }
  }
}
