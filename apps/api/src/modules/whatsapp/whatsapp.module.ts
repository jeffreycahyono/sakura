import { Inject, Module, type OnModuleInit } from '@nestjs/common';
import { WHATSAPP_OTP_SENDER, type WhatsappOtpSender } from '../auth/domain/auth.repositories';
import { WahaOtpSender } from '../auth/infrastructure/whatsapp-otp-sender';
import { NotificationsService } from './application/notifications.service';
import { WhatsappMessagingService } from './application/whatsapp-messaging.service';
import { WhatsappOtpBridgeService } from './application/whatsapp-otp-bridge.service';
import { WhatsappSessionService } from './application/whatsapp-session.service';
import { WhatsappTemplateService } from './application/whatsapp-template.service';
import { WhatsappWebhookService } from './application/whatsapp-webhook.service';
import { WA_RATE_LIMITER, WAHA_GATEWAY } from './domain/whatsapp.ports';
import { NOTIFICATIONS_REPOSITORY, WHATSAPP_REPOSITORY } from './domain/whatsapp.repositories';
import { DrizzleNotificationsRepository } from './infrastructure/drizzle-notifications.repository';
import { DrizzleWhatsappRepository } from './infrastructure/drizzle-whatsapp.repository';
import { ValkeyWaRateLimiter } from './infrastructure/valkey-wa-rate-limiter';
import { WahaHttpGateway } from './infrastructure/waha-http.gateway';
import { NotificationsController } from './presentation/notifications.controller';
import { WhatsappMessagesController } from './presentation/whatsapp-messages.controller';
import { WhatsappSessionsController } from './presentation/whatsapp-sessions.controller';
import { WhatsappTemplatesController } from './presentation/whatsapp-templates.controller';
import { WhatsappWebhooksController } from './presentation/whatsapp-webhooks.controller';

@Module({
  controllers: [
    WhatsappSessionsController,
    WhatsappTemplatesController,
    WhatsappMessagesController,
    WhatsappWebhooksController,
    NotificationsController,
  ],
  providers: [
    { provide: WHATSAPP_REPOSITORY, useClass: DrizzleWhatsappRepository },
    { provide: NOTIFICATIONS_REPOSITORY, useClass: DrizzleNotificationsRepository },
    { provide: WAHA_GATEWAY, useClass: WahaHttpGateway },
    { provide: WA_RATE_LIMITER, useClass: ValkeyWaRateLimiter },
    WhatsappSessionService,
    WhatsappTemplateService,
    WhatsappMessagingService,
    WhatsappWebhookService,
    WhatsappOtpBridgeService,
    NotificationsService,
  ],
  exports: [
    WHATSAPP_REPOSITORY,
    NOTIFICATIONS_REPOSITORY,
    WAHA_GATEWAY,
    WhatsappSessionService,
    WhatsappMessagingService,
    WhatsappOtpBridgeService,
    NotificationsService,
  ],
})
export class WhatsappModule implements OnModuleInit {
  constructor(
    @Inject(WHATSAPP_OTP_SENDER) private readonly otpSender: WhatsappOtpSender,
    @Inject(WhatsappOtpBridgeService) private readonly otpBridge: WhatsappOtpBridgeService,
  ) {}

  onModuleInit(): void {
    if (this.otpSender instanceof WahaOtpSender) {
      this.otpSender.registerBridge(this.otpBridge);
    }
  }
}
