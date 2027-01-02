import multipart from '@fastify/multipart';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { SwaggerModule } from '@nestjs/swagger';
import { MAX_STORAGE_UPLOAD_BYTES } from '@sakura/shared';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import {
  parseCorsOrigins,
  shouldEnableSwagger,
  shouldTrustProxy,
} from './common/config/runtime-config';
import { createOpenApiDocument } from './common/openapi';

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
    const document = createOpenApiDocument(app);
    SwaggerModule.setup('docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        displayOperationId: true,
        docExpansion: 'list',
        filter: true,
        tagsSorter: 'alpha',
      },
    });
  }

  return app;
}
