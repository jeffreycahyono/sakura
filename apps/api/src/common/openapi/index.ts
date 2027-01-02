import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';
import { enrichOpenApiDocument, validateOpenApiDocument } from './enrich-document';
import { buildOpenApiConfig } from './openapi-config';
import { CORE_OPERATIONS } from './operations/core.operations';
import { CURRICULUM_OPERATIONS } from './operations/curriculum.operations';
import { ORG_OPERATIONS } from './operations/org.operations';
import { PLATFORM_OPERATIONS } from './operations/platform.operations';
import { STUDENTS_OPERATIONS } from './operations/students.operations';
import { WHATSAPP_OPERATIONS } from './operations/whatsapp.operations';
import type { OpenApiOperationSpec } from './types';

export const ALL_OPERATION_SPECS: readonly OpenApiOperationSpec[] = [
  ...CORE_OPERATIONS,
  ...ORG_OPERATIONS,
  ...CURRICULUM_OPERATIONS,
  ...STUDENTS_OPERATIONS,
  ...PLATFORM_OPERATIONS,
  ...WHATSAPP_OPERATIONS,
];

export function createOpenApiDocument(app: NestFastifyApplication): OpenAPIObject {
  const baseConfig = buildOpenApiConfig();
  const rawDocument = SwaggerModule.createDocument(app, baseConfig);
  return enrichOpenApiDocument(rawDocument, ALL_OPERATION_SPECS);
}

export {
  buildOpenApiConfig,
  enrichOpenApiDocument,
  validateOpenApiDocument,
};
export { buildComponentSchemas, SCHEMA_DEFINITIONS } from './schemas';
export { zodToOpenApiParameters, zodToOpenApiSchema } from './zod-to-openapi';
export type { OpenApiValidationReport } from './enrich-document';
