import { Module } from '@nestjs/common';
import { PushService } from './application/push.service';
import { PUSH_REPOSITORY, WEB_PUSH_SENDER } from './domain/push.ports';
import { DrizzlePushRepository } from './infrastructure/drizzle-push.repository';
import { VapidWebPushSender } from './infrastructure/web-push.sender';
import { PushController } from './presentation/push.controller';

@Module({
  controllers: [PushController],
  providers: [
    { provide: PUSH_REPOSITORY, useClass: DrizzlePushRepository },
    { provide: WEB_PUSH_SENDER, useClass: VapidWebPushSender },
    PushService,
  ],
  exports: [PushService],
})
export class PushModule {}
