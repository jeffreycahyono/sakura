import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import { GlobalAuthGuard } from './common/auth/global-auth.guard';
import { ImpersonationAuditInterceptor } from './common/auth/impersonation-audit.interceptor';
import { RolesGuard } from './common/auth/roles.guard';
import { DatabaseModule } from './common/database/database.module';
import { GlobalHttpExceptionFilter } from './common/errors/http-exception.filter';
import { HealthController } from './common/health/health.controller';
import { AuthModule } from './modules/auth/auth.module';
import { CurriculumModule } from './modules/curriculum/curriculum.module';
import { OrganizationModule } from './modules/organization/organization.module';
import { PushModule } from './modules/push/push.module';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { StorageModule } from './modules/storage/storage.module';
import { StudentsModule } from './modules/students/students.module';
import { WhatsappModule } from './modules/whatsapp/whatsapp.module';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV === 'test' ? 'silent' : (process.env.LOG_LEVEL ?? 'info'),
        transport:
          process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test'
            ? { target: 'pino-pretty', options: { singleLine: true } }
            : undefined,
        redact: [
          'req.headers.authorization',
          'req.headers.cookie',
          'req.body.password',
          'req.body.currentPassword',
          'req.body.newPassword',
          'req.body.code',
          'req.body.token',
          'req.body.idToken',
        ],
      },
    }),
    DatabaseModule,
    StorageModule,
    AuthModule,
    RealtimeModule,
    OrganizationModule,
    CurriculumModule,
    StudentsModule,
    WhatsappModule,
    PushModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: GlobalAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: ImpersonationAuditInterceptor },
    { provide: APP_FILTER, useClass: GlobalHttpExceptionFilter },
  ],
})
export class AppModule {}
