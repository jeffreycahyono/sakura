import type {
  ContentObject,
  OpenAPIObject,
  OperationObject,
  ParameterObject,
  ResponseObject,
} from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import { buildComponentSchemas } from './schemas';
import type { HttpMethod, OpenApiOperationSpec, OpenApiResponseSpec } from './types';
import { zodToOpenApiParameters } from './zod-to-openapi';

const HTTP_METHODS: readonly HttpMethod[] = [
  'get',
  'post',
  'put',
  'patch',
  'delete',
  'options',
  'head',
];

function formatStructuredDescription(spec: OpenApiOperationSpec): string {
  const sections: string[] = [];

  sections.push(
    '#### Prerequisites & Dependencies',
    ...spec.prerequisites.map((item) => `- ${item}`),
  );

  sections.push(
    '',
    '#### Related Endpoints & Workflow Sequence',
    ...spec.relatedEndpoints.map((item) => `- ${item}`),
  );

  sections.push(
    '',
    '#### Side Effects & Edge Cases',
    ...spec.sideEffects.map((item) => `- ${item}`),
  );

  return sections.join('\n');
}

function buildResponseObject(spec: OpenApiResponseSpec): ResponseObject {
  const response: ResponseObject = {
    description: spec.description,
  };

  if (spec.schemaRef) {
    const contentType = spec.contentType ?? 'application/json';
    const refSchema = { $ref: `#/components/schemas/${spec.schemaRef}` };
    const mediaSchema = spec.isArray
      ? { type: 'array' as const, items: refSchema }
      : refSchema;
    response.content = {
      [contentType]: {
        schema: mediaSchema,
        ...(spec.example !== undefined ? { example: spec.example } : {}),
      },
    };
  }

  if (spec.links && Object.keys(spec.links).length > 0) {
    response.links = spec.links;
  }

  return response;
}

function buildParameters(spec: OpenApiOperationSpec): ParameterObject[] {
  const params: ParameterObject[] = [];

  if (spec.pathParamsSchema) {
    params.push(
      ...zodToOpenApiParameters(spec.pathParamsSchema, 'path', spec.paramDescriptions),
    );
  }
  if (spec.queryParamsSchema) {
    params.push(
      ...zodToOpenApiParameters(spec.queryParamsSchema, 'query', spec.paramDescriptions),
    );
  }
  if (spec.extraParameters) {
    params.push(...spec.extraParameters);
  }

  return params;
}

function buildOperationObject(spec: OpenApiOperationSpec): OperationObject {
  const parameters = buildParameters(spec);
  const responses: Record<string, ResponseObject> = {};

  for (const [statusCode, respSpec] of Object.entries(spec.responses)) {
    responses[statusCode] = buildResponseObject(respSpec);
  }

  const operation: OperationObject = {
    tags: [spec.tag],
    operationId: spec.operationId,
    summary: spec.summary,
    description: formatStructuredDescription(spec),
    ...(spec.deprecated ? { deprecated: true } : {}),
    ...(spec.security !== undefined ? { security: spec.security } : {}),
    ...(parameters.length > 0 ? { parameters } : {}),
    responses,
  };

  if (spec.requestBody) {
    if (spec.requestBody.contentTypes) {
      const content: ContentObject = {};
      for (const [mime, cfg] of Object.entries(spec.requestBody.contentTypes)) {
        content[mime] = {
          schema: { $ref: `#/components/schemas/${cfg.schemaRef}` },
          ...(cfg.example !== undefined ? { example: cfg.example } : {}),
        };
      }
      operation.requestBody = {
        required: spec.requestBody.required ?? true,
        ...(spec.requestBody.description ? { description: spec.requestBody.description } : {}),
        content,
      };
    } else if (spec.requestBody.schemaRef) {
      const mime = spec.requestBody.contentType ?? 'application/json';
      operation.requestBody = {
        required: spec.requestBody.required ?? true,
        ...(spec.requestBody.description ? { description: spec.requestBody.description } : {}),
        content: {
          [mime]: {
            schema: { $ref: `#/components/schemas/${spec.requestBody.schemaRef}` },
            ...(spec.requestBody.example !== undefined
              ? { example: spec.requestBody.example }
              : {}),
          },
        },
      };
    }
  }

  return operation;
}

/**
 * Pure helper: fixes OR semantics for OpenAPI global security (`[{ cookieAuth: [] }, { bearerAuth: [] }]`),
 * injects all reusable Zod-derived `components.schemas`, and enriches every endpoint with structured
 * docs, parameters, examples, error schemas, and OpenAPI links.
 */
export function enrichOpenApiDocument(
  document: OpenAPIObject,
  specs: readonly OpenApiOperationSpec[],
): OpenAPIObject {
  const nextDoc: OpenAPIObject = {
    ...document,
    security: [{ cookieAuth: [] }, { bearerAuth: [] }],
    components: {
      ...document.components,
      schemas: {
        ...buildComponentSchemas(),
      },
    },
    paths: {},
  };

  // Preserve NestJS-discovered paths as baseline; replace wildcard /api/auth/* with clean spec.
  const specMap = new Map<string, OpenApiOperationSpec>();
  for (const spec of specs) {
    specMap.set(`${spec.method} ${spec.path}`, spec);
  }

  // First apply all specs directly so ordering is clean and deterministic.
  for (const spec of specs) {
    const existingItem = nextDoc.paths[spec.path] ?? {};
    nextDoc.paths[spec.path] = {
      ...existingItem,
      [spec.method]: buildOperationObject(spec),
    };
  }

  // Keep any unexpected routes emitted by NestJS that aren't in `specs` so the validator catches them.
  for (const [pathKey, pathItem] of Object.entries(document.paths)) {
    if (!pathItem) continue;
    // Better Auth wildcard route is represented once under /api/auth/{path} in our curated specs.
    if (pathKey.startsWith('/api/auth/')) continue;

    for (const method of HTTP_METHODS) {
      const op = pathItem[method];
      if (!op) continue;
      if (!specMap.has(`${method} ${pathKey}`)) {
        const existingItem = nextDoc.paths[pathKey] ?? {};
        nextDoc.paths[pathKey] = {
          ...existingItem,
          [method]: op,
        };
      }
    }
  }

  return nextDoc;
}

export interface OpenApiValidationReport {
  valid: boolean;
  operationCount: number;
  schemaCount: number;
  linkCount: number;
  errors: string[];
}

function collectRefs(node: unknown, out: string[]): void {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) collectRefs(item, out);
    return;
  }
  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    if (key === '$ref' && typeof value === 'string') {
      out.push(value);
    } else {
      collectRefs(value, out);
    }
  }
}

/**
 * Pure structural validator ensuring zero missing docs, duplicate operationIds,
 * broken `$ref` pointers, or broken OpenAPI `links` / description `operationId` references.
 */
export function validateOpenApiDocument(document: OpenAPIObject): OpenApiValidationReport {
  const errors: string[] = [];
  const operationIds = new Set<string>();
  const schemas = document.components?.schemas ?? {};
  const registeredTags = new Set((document.tags ?? []).map((t) => t.name));
  let operationCount = 0;
  let linkCount = 0;

  if (!document.info?.title) errors.push('Missing root info.title');
  if (!document.info?.version) errors.push('Missing root info.version');
  if (!document.info?.description) errors.push('Missing root info.description');
  if (!document.servers || document.servers.length === 0) errors.push('Missing root servers list');
  if (!document.components?.securitySchemes || Object.keys(document.components.securitySchemes).length === 0) {
    errors.push('Missing components.securitySchemes');
  }

  const pendingLinkChecks: Array<{ from: string; targetOpId: string }> = [];
  const pendingBacktickOpRefs: Array<{ from: string; opId: string }> = [];

  for (const [pathKey, pathItem] of Object.entries(document.paths)) {
    if (!pathItem) continue;
    for (const method of HTTP_METHODS) {
      const op = pathItem[method];
      if (!op) continue;
      operationCount += 1;
      const loc = `${method.toUpperCase()} ${pathKey}`;

      if (!op.tags || op.tags.length === 0) {
        errors.push(`${loc}: missing tag`);
      } else {
        for (const t of op.tags) {
          if (!registeredTags.has(t)) {
            errors.push(`${loc}: unregistered tag "${t}"`);
          }
        }
      }

      if (!op.operationId) {
        errors.push(`${loc}: missing operationId`);
      } else {
        if (!/^[a-z][a-zA-Z0-9]*$/.test(op.operationId)) {
          errors.push(`${loc}: operationId "${op.operationId}" is not camelCase`);
        }
        if (operationIds.has(op.operationId)) {
          errors.push(`${loc}: duplicate operationId "${op.operationId}"`);
        }
        operationIds.add(op.operationId);
      }

      if (!op.summary || op.summary.trim().length < 3) {
        errors.push(`${loc}: missing or overly short summary`);
      }

      if (
        !op.description ||
        !op.description.includes('Prerequisites & Dependencies') ||
        !op.description.includes('Related Endpoints & Workflow Sequence') ||
        !op.description.includes('Side Effects & Edge Cases')
      ) {
        errors.push(`${loc}: missing structured description sections`);
      } else {
        // Verify cross-referenced operationIds written as `(`operationId`)` inside Related Endpoints & Prerequisites
        const refMatches = op.description.matchAll(/\(`([a-z][a-zA-Z0-9]+)`\)/g);
        for (const match of refMatches) {
          const candidate = match[1];
          if (candidate) {
            pendingBacktickOpRefs.push({ from: loc, opId: candidate });
          }
        }
      }

      // Check path params declared in path template exist in parameters
      const templateParams = [...pathKey.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]!);
      const declaredPathParams = new Set(
        (op.parameters ?? [])
          .filter((p): p is ParameterObject => !('$ref' in p) && p.in === 'path')
          .map((p) => p.name),
      );
      for (const tpl of templateParams) {
        if (!declaredPathParams.has(tpl)) {
          errors.push(`${loc}: missing path parameter "${tpl}"`);
        }
      }

      // Validate responses & links
      const responseCodes = Object.keys(op.responses ?? {});
      if (responseCodes.length === 0) {
        errors.push(`${loc}: no responses defined`);
      }
      for (const [status, resp] of Object.entries(op.responses ?? {})) {
        if (!resp || '$ref' in resp) continue;
        if (resp.links) {
          for (const [linkName, link] of Object.entries(resp.links)) {
            if (!link || '$ref' in link) continue;
            linkCount += 1;
            if (link.operationId) {
              pendingLinkChecks.push({
                from: `${loc} [${status}] link "${linkName}"`,
                targetOpId: link.operationId,
              });
            }
          }
        }
      }
    }
  }

  for (const check of pendingLinkChecks) {
    if (!operationIds.has(check.targetOpId)) {
      errors.push(`${check.from}: broken target operationId "${check.targetOpId}"`);
    }
  }

  for (const ref of pendingBacktickOpRefs) {
    if (!operationIds.has(ref.opId)) {
      errors.push(`${ref.from}: description references unknown operationId "${ref.opId}"`);
    }
  }

  // Validate all $ref targets resolve inside components.schemas
  const refs: string[] = [];
  collectRefs(document, refs);
  for (const ref of refs) {
    if (ref.startsWith('#/components/schemas/')) {
      const schemaName = ref.slice('#/components/schemas/'.length);
      if (!Object.prototype.hasOwnProperty.call(schemas, schemaName)) {
        errors.push(`Broken $ref: "${ref}"`);
      }
    } else {
      errors.push(`Unexpected external or unsupported $ref: "${ref}"`);
    }
  }

  // Check schema properties do not use placeholder `"string"` examples
  for (const [schemaName, schemaObj] of Object.entries(schemas)) {
    if (!schemaObj || '$ref' in schemaObj || !schemaObj.properties) continue;
    for (const [propName, propVal] of Object.entries(schemaObj.properties)) {
      if (!propVal || '$ref' in propVal) continue;
      if (propVal.example === 'string') {
        errors.push(`Schema "${schemaName}.${propName}" uses placeholder example "string"`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    operationCount,
    schemaCount: Object.keys(schemas).length,
    linkCount,
    errors,
  };
}
