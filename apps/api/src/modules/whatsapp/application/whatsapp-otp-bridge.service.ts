import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  redactMagicLinkMessageForStorage,
  redactOtpMessageForStorage,
  renderWhatsappTemplate,
  SAKURA_FULL_BRANDING,
  toWahaChatId,
} from '@sakura/shared';
import type { WhatsappOtpSender } from '../../auth/domain/auth.repositories';
import { WhatsappSessionNotReadyError } from '../domain/whatsapp.errors';
import { resolveOtpSessionSelection } from '../domain/whatsapp.policies';
import { WAHA_GATEWAY, type WahaGateway } from '../domain/whatsapp.ports';
import { WHATSAPP_REPOSITORY, type WhatsappRepository } from '../domain/whatsapp.repositories';

const FALLBACK_OTP_TEMPLATE =
  `Kode OTP login SAKURA ({{branch_name}}) Anda adalah: *{{otp_code}}*\n\nBerlaku selama {{ttl_minutes}} menit. Demi keamanan, jangan bagikan kode ini kepada siapa pun.\n\n— ${SAKURA_FULL_BRANDING}`;

const FALLBACK_MAGIC_LINK_TEMPLATE =
  `Halo {{parent_name}},\n\nSilakan ketuk tautan aman berikut untuk masuk ke Portal Orang Tua SAKURA ({{branch_name}}) tanpa perlu kode OTP:\n\n{{magic_url}}\n\nTautan berlaku {{ttl_minutes}} menit dan hanya bisa dipakai 1 kali. Demi keamanan, jangan teruskan pesan ini kepada orang lain.\n\n— ${SAKURA_FULL_BRANDING}`;

/**
 * Production OTP delivery bridge backed by multi-branch WAHA sessions.
 * Always redacts the 6-digit OTP code before persisting any audit row in whatsapp_messages.
 */
@Injectable()
export class WhatsappOtpBridgeService implements WhatsappOtpSender {
  private readonly logger = new Logger(WhatsappOtpBridgeService.name);

  constructor(
    @Inject(WHATSAPP_REPOSITORY) private readonly repo: WhatsappRepository,
    @Inject(WAHA_GATEWAY) private readonly waha: WahaGateway,
  ) {}

  async sendOtp(params: {
    phoneWhatsapp: string;
    code: string;
    branchId: string | null;
    branchCode: string | null;
  }): Promise<void> {
    if (!this.waha.isConfigured()) {
      if (process.env.NODE_ENV !== 'production') {
        this.logger.log(
          `[DEV-WA-OTP] Would send OTP to masked phone ending ${params.phoneWhatsapp.slice(-4)} (branch=${params.branchCode ?? 'default'})`,
        );
      }
      return;
    }

    const branchSession = params.branchId
      ? await this.repo.findSessionByBranchIdSystem(params.branchId)
      : null;
    const fallbackSession = process.env.WAHA_FALLBACK_SESSION?.trim() || null;

    const selected = resolveOtpSessionSelection(branchSession, fallbackSession);
    if (!selected) {
      // Allow legacy single-session branch-<code> convention only if DB session has never been created
      if (!branchSession && params.branchCode) {
        const legacyName = `branch-${params.branchCode.toLowerCase()}`;
        await this.waha.sendText({
          sessionName: legacyName,
          chatId: toWahaChatId(params.phoneWhatsapp),
          text: renderWhatsappTemplate(FALLBACK_OTP_TEMPLATE, {
            branch_name: params.branchCode,
            otp_code: params.code,
            ttl_minutes: '5',
          }).rendered,
        });
        return;
      }
      throw new WhatsappSessionNotReadyError(
        branchSession?.sessionName ?? params.branchCode ?? 'default',
        branchSession?.status ?? 'NOT_CREATED',
      );
    }

    if (selected.usedFallback) {
      this.logger.warn(
        `Branch WAHA session unavailable for branch=${params.branchCode ?? params.branchId}; using fallback session "${selected.sessionName}" for OTP`,
      );
    }

    const template = await this.repo.findTemplateByCodeSystem('WA_OTP_LOGIN', params.branchId);
    const branchLabel = branchSession?.branchName ?? params.branchCode ?? 'SAKURA';
    const rendered = renderWhatsappTemplate(template?.body ?? FALLBACK_OTP_TEMPLATE, {
      branch_name: branchLabel,
      otp_code: params.code,
      ttl_minutes: '5',
    }).rendered;

    const chatId = toWahaChatId(params.phoneWhatsapp);
    const sendRes = await this.waha.sendText({
      sessionName: selected.sessionName,
      chatId,
      text: rendered,
    });

    // Persist redacted OTP audit row (never stores plaintext digits!)
    if (branchSession) {
      const matched = await this.repo.matchParentByPhoneSystem(
        params.phoneWhatsapp,
        branchSession.branchId,
      );
      const redactedText = redactOtpMessageForStorage(branchSession.branchName);
      const conversation = await this.repo.upsertConversationSystem({
        branchId: branchSession.branchId,
        sessionId: branchSession.id,
        remoteJid: chatId,
        contactPhone: params.phoneWhatsapp,
        matchedUserId: matched?.userId ?? null,
        matchedParentId: matched?.parentId ?? null,
        isRegisteredParent: Boolean(matched),
        lastMessagePreview: redactedText,
        lastMessageDirection: 'OUTBOUND',
        lastMessageAt: new Date(),
        incrementUnread: false,
      });

      await this.repo.insertMessageSystem({
        branchId: branchSession.branchId,
        conversationId: conversation.id,
        sessionId: branchSession.id,
        wahaMessageId: sendRes.wahaMessageId,
        direction: 'OUTBOUND',
        messageKind: 'OTP',
        templateId: template?.id ?? null,
        body: redactedText,
        deliveryStatus: 'SENT',
        ackLevel: 1,
      });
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
    if (!this.waha.isConfigured()) {
      if (process.env.NODE_ENV !== 'production') {
        this.logger.log(
          `[DEV-WA-MAGIC] Would send signed login link to masked phone ending ${params.phoneWhatsapp.slice(-4)} (branch=${params.branchCode ?? 'default'})`,
        );
      }
      return;
    }

    const branchSession = params.branchId
      ? await this.repo.findSessionByBranchIdSystem(params.branchId)
      : null;
    const fallbackSession = process.env.WAHA_FALLBACK_SESSION?.trim() || null;

    const selected = resolveOtpSessionSelection(branchSession, fallbackSession);
    if (!selected) {
      throw new WhatsappSessionNotReadyError(
        branchSession?.sessionName ?? params.branchCode ?? 'default',
        branchSession?.status ?? 'NOT_CREATED',
      );
    }

    if (selected.usedFallback) {
      this.logger.warn(
        `Branch WAHA session unavailable for branch=${params.branchCode ?? params.branchId}; using fallback session "${selected.sessionName}" for magic login link`,
      );
    }

    const template = await this.repo.findTemplateByCodeSystem(
      'WA_MAGIC_LOGIN_LINK',
      params.branchId,
    );
    const branchLabel = branchSession?.branchName ?? params.branchCode ?? 'SAKURA';
    const rendered = renderWhatsappTemplate(template?.body ?? FALLBACK_MAGIC_LINK_TEMPLATE, {
      parent_name: params.parentName,
      branch_name: branchLabel,
      magic_url: params.magicUrl,
      ttl_minutes: String(params.ttlMinutes),
    }).rendered;

    const chatId = toWahaChatId(params.phoneWhatsapp);
    const sendRes = await this.waha.sendText({
      sessionName: selected.sessionName,
      chatId,
      text: rendered,
    });

    // Persist redacted audit row (never stores plaintext magic URL/token!)
    if (branchSession) {
      const matched = await this.repo.matchParentByPhoneSystem(
        params.phoneWhatsapp,
        branchSession.branchId,
      );
      const redactedText = redactMagicLinkMessageForStorage(branchSession.branchName);
      const conversation = await this.repo.upsertConversationSystem({
        branchId: branchSession.branchId,
        sessionId: branchSession.id,
        remoteJid: chatId,
        contactPhone: params.phoneWhatsapp,
        matchedUserId: matched?.userId ?? null,
        matchedParentId: matched?.parentId ?? null,
        isRegisteredParent: Boolean(matched),
        lastMessagePreview: redactedText,
        lastMessageDirection: 'OUTBOUND',
        lastMessageAt: new Date(),
        incrementUnread: false,
      });

      await this.repo.insertMessageSystem({
        branchId: branchSession.branchId,
        conversationId: conversation.id,
        sessionId: branchSession.id,
        wahaMessageId: sendRes.wahaMessageId,
        direction: 'OUTBOUND',
        messageKind: 'MAGIC_LINK',
        templateId: template?.id ?? null,
        body: redactedText,
        deliveryStatus: 'SENT',
        ackLevel: 1,
      });
    }
  }
}
