import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { OpenAPIObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import { createBranchSchema, listUsersQuerySchema, waOtpVerifySchema } from '@sakura/shared';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  ALL_OPERATION_SPECS,
  buildComponentSchemas,
  buildOpenApiConfig,
  enrichOpenApiDocument,
  validateOpenApiDocument,
  zodToOpenApiParameters,
  zodToOpenApiSchema,
} from './index';

const CONTROLLER_FILES = [
  'common/health/health.controller.ts',
  'modules/auth/presentation/audit.controller.ts',
  'modules/auth/presentation/auth.controller.ts',
  'modules/auth/presentation/impersonation.controller.ts',
  'modules/curriculum/presentation/book-topics.controller.ts',
  'modules/curriculum/presentation/books.controller.ts',
  'modules/curriculum/presentation/curriculum-grades.controller.ts',
  'modules/organization/presentation/branches.controller.ts',
  'modules/organization/presentation/rooms.controller.ts',
  'modules/organization/presentation/users.controller.ts',
  'modules/push/presentation/push.controller.ts',
  'modules/storage/presentation/storage.controller.ts',
  'modules/students/presentation/parents.controller.ts',
  'modules/students/presentation/student-sync.controller.ts',
  'modules/students/presentation/students.controller.ts',
  'modules/whatsapp/presentation/notifications.controller.ts',
  'modules/whatsapp/presentation/whatsapp-messages.controller.ts',
  'modules/whatsapp/presentation/whatsapp-sessions.controller.ts',
  'modules/whatsapp/presentation/whatsapp-templates.controller.ts',
  'modules/whatsapp/presentation/whatsapp-webhooks.controller.ts',
];

function joinRoutePath(prefix: string, subPath: string): string {
  const cleanPrefix = prefix.replace(/^\/+|\/+$/g, '');
  const cleanSub = subPath.replace(/^\/+|\/+$/g, '');
  const combined = [cleanPrefix, cleanSub].filter(Boolean).join('/');
  const withBraces = combined.replace(/:([a-zA-Z0-9_]+)/g, '{$1}');
  return `/${withBraces}`;
}

function extractControllerRoutes(relativePath: string): string[] {
  const fullPath = resolve(__dirname, '../..', relativePath);
  const src = readFileSync(fullPath, 'utf8');
  const ctrlMatch = src.match(/@Controller\((?:'([^']*)'|"([^"]*)")?\)/);
  const prefix = ctrlMatch?.[1] ?? ctrlMatch?.[2] ?? '';
  const routes: string[] = [];

  const routeRegex = /@(Get|Post|Put|Patch|Delete)\((?:'([^']*)'|"([^"]*)")?\)/g;
  for (const match of src.matchAll(routeRegex)) {
    const method = match[1]!.toLowerCase();
    const subPath = match[2] ?? match[3] ?? '';
    routes.push(`${method} ${joinRoutePath(prefix, subPath)}`);
  }

  return routes;
}

describe('zodToOpenApiSchema', () => {
  it('extracts string validation rules, patterns, and defaults from preprocessed Zod schemas', () => {
    const branchOpenApi = zodToOpenApiSchema(createBranchSchema, {
      schemaName: 'CreateBranchInputDto',
      kind: 'input',
    });

    expect(branchOpenApi.type).toBe('object');
    expect(branchOpenApi.required).toEqual(expect.arrayContaining(['code', 'name']));
    expect(branchOpenApi.properties?.code).toMatchObject({
      type: 'string',
      minLength: 2,
      maxLength: 20,
      pattern: '^[A-Z0-9_-]+$',
      example: 'TKI',
    });
    expect(branchOpenApi.properties?.defaultMaxSlotCapacity).toMatchObject({
      type: 'integer',
      minimum: 1,
      maximum: 50,
      default: 5,
    });
  });

  it('extracts exact OTP regex and phone format constraints', () => {
    const otpSchema = zodToOpenApiSchema(waOtpVerifySchema, {
      schemaName: 'WaOtpVerifyInputDto',
      kind: 'input',
    });

    expect(otpSchema.required).toEqual(['phoneWhatsapp', 'code']);
    expect(otpSchema.properties?.code).toMatchObject({
      type: 'string',
      pattern: '^\\d{6}$',
      example: '482910',
    });
  });

  it('converts query schemas into required/optional OpenAPI query parameters', () => {
    const params = zodToOpenApiParameters(listUsersQuerySchema, 'query');
    const byName = new Map(params.map((p) => [p.name, p]));

    expect(byName.get('page')).toMatchObject({
      in: 'query',
      required: false,
      schema: { type: 'integer', minimum: 1, default: 1 },
    });
    expect(byName.get('pageSize')).toMatchObject({
      in: 'query',
      required: false,
      schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
    });
    expect(byName.get('branchId')).toMatchObject({
      in: 'query',
      required: false,
      schema: { type: 'string', format: 'uuid' },
    });
    expect(byName.get('role')?.schema).toMatchObject({
      type: 'string',
      enum: ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT'],
    });
  });

  it('marks input password fields with format password', () => {
    const schema = zodToOpenApiSchema(z.object({ password: z.string().min(8).max(128) }), {
      kind: 'input',
    });
    expect(schema.properties?.password).toMatchObject({
      type: 'string',
      format: 'password',
      minLength: 8,
      maxLength: 128,
    });
  });
});

describe('SAKURA OpenAPI Specification', () => {
  const pkg = JSON.parse(readFileSync(resolve(__dirname, '../../../package.json'), 'utf8')) as {
    version: string;
  };

  function buildEnrichedDocument(): OpenAPIObject {
    const config = buildOpenApiConfig();
    const baseline: OpenAPIObject = {
      ...config,
      openapi: '3.0.0',
      paths: {},
      components: {
        ...config.components,
        schemas: {},
      },
    };
    return enrichOpenApiDocument(baseline, ALL_OPERATION_SPECS);
  }

  it('configures root metadata, dynamic version, servers, and security schemes', () => {
    const doc = buildEnrichedDocument();

    expect(doc.info.title).toBe('SAKURA API');
    expect(doc.info.version).toBe(pkg.version);
    expect(doc.info.description).toContain('Asia/Jakarta');
    expect(doc.servers?.length).toBeGreaterThanOrEqual(2);
    expect(doc.components?.securitySchemes).toHaveProperty('cookieAuth');
    expect(doc.components?.securitySchemes).toHaveProperty('bearerAuth');
    expect(doc.components?.securitySchemes).toHaveProperty('wahaWebhookHmac');
    // OR semantics between cookie and bearer auth
    expect(doc.security).toEqual([{ cookieAuth: [] }, { bearerAuth: [] }]);
  });

  it('passes strict structural validation with zero errors, broken refs, or broken links', () => {
    const doc = buildEnrichedDocument();
    const report = validateOpenApiDocument(doc);

    expect(report.errors).toEqual([]);
    expect(report.valid).toBe(true);
    expect(report.operationCount).toBe(ALL_OPERATION_SPECS.length);
    expect(report.schemaCount).toBeGreaterThan(50);
    expect(report.linkCount).toBeGreaterThan(15);
  });

  it('marks public endpoints as unauthenticated and WAHA webhook with HMAC scheme', () => {
    const doc = buildEnrichedDocument();

    expect(doc.paths['/health/live']?.get?.security).toEqual([]);
    expect(doc.paths['/health/ready']?.get?.security).toEqual([]);
    expect(doc.paths['/api/v1/auth/public-config']?.get?.security).toEqual([]);
    expect(doc.paths['/api/v1/auth/wa-otp/request']?.post?.security).toEqual([]);
    expect(doc.paths['/api/v1/auth/wa-otp/verify']?.post?.security).toEqual([]);
    expect(doc.paths['/api/v1/auth/wa-magic/verify']?.post?.security).toEqual([]);
    expect(doc.paths['/api/v1/whatsapp/webhooks/waha']?.post?.security).toEqual([
      { wahaWebhookHmac: [] },
    ]);
    // Protected endpoints inherit global security (undefined override)
    expect(doc.paths['/api/v1/branches']?.get?.security).toBeUndefined();
    expect(doc.paths['/api/v1/students']?.get?.security).toBeUndefined();
  });

  it('keeps component schemas reusable with separated input/output models and non-nullable arrays', () => {
    const schemas = buildComponentSchemas();

    expect(schemas).toHaveProperty('CreateBranchInputDto');
    expect(schemas).toHaveProperty('BranchWithCountsDto');
    expect(schemas).toHaveProperty('CreateStudentInputDto');
    expect(schemas).toHaveProperty('StudentDetailDto');
    expect(schemas).toHaveProperty('ApiErrorResponseDto');

    // Empty lists are always typed as non-nullable arrays inside paginated responses
    const paginatedStudents = schemas.PaginatedStudentsResponseDto;
    expect(paginatedStudents?.properties?.data).toMatchObject({ type: 'array' });
    expect(paginatedStudents?.properties?.data && !('$ref' in paginatedStudents.properties.data) ? paginatedStudents.properties.data.nullable : undefined).toBeUndefined();
  });

  it('covers 100% of live NestJS controller routes with zero drift', () => {
    const controllerRoutes = new Set(CONTROLLER_FILES.flatMap(extractControllerRoutes));
    const specRoutes = new Set(
      ALL_OPERATION_SPECS.filter((s) => !s.path.startsWith('/api/auth/')).map(
        (s) => `${s.method} ${s.path}`,
      ),
    );

    const missingInSpecs = [...controllerRoutes].filter((r) => !specRoutes.has(r)).sort();
    const extraInSpecs = [...specRoutes].filter((r) => !controllerRoutes.has(r)).sort();

    expect(missingInSpecs).toEqual([]);
    expect(extraInSpecs).toEqual([]);
  });
});
