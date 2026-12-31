import multipart from '@fastify/multipart';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { MAX_STORAGE_UPLOAD_BYTES } from '@sakura/shared';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import {
  parseCorsOrigins,
  shouldEnableSwagger,
  shouldTrustProxy,
} from './common/config/runtime-config';

export async function createApp(): Promise<NestFastifyApplication> {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      logger: false,
      requestIdHeader: 'x-request-id',
      trustProxy: shouldTrustProxy(process.env),
    }),
    { bufferLogs: true, rawBody: true },
  );

  app.useLogger(app.get(Logger));

  await app.register(multipart as unknown as Parameters<typeof app.register>[0], {
    limits: {
      fileSize: MAX_STORAGE_UPLOAD_BYTES,
      files: 1,
      fields: 10,
    },
  });

  app.enableCors({
    origin: parseCorsOrigins(process.env.CORS_ORIGIN),
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-request-id',
      'x-dev-role',
      'x-dev-branch-id',
      'x-dev-user-id',
    ],
    credentials: true,
  });

  if (shouldEnableSwagger(process.env)) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('SAKURA API')
      .setDescription(
        'REST API SAKURA — Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi Sakamoto Center (5-Role RBAC, Better Auth, RLS & Impersonation)',
      )
      .setVersion('0.2.0')
      .addCookieAuth('sakura.session_token')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('docs', app, document);
  }

  return app;
}
