import type {
  LinkObject,
  ParameterObject,
  SchemaObject,
  SecurityRequirementObject,
} from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import type { ZodTypeAny } from 'zod';

export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete' | 'options' | 'head';

export interface OpenApiLinkSpec extends LinkObject {
  /** Target operationId that must exist in the final OpenAPI document. */
  operationId: string;
}

export interface OpenApiResponseSpec {
  description: string;
  /** Name of a registered schema in `components.schemas`. */
  schemaRef?: string;
  /** Inline array wrapper referencing a registered schema in `components.schemas`. */
  isArray?: boolean;
  /** Optional custom content type (defaults to `application/json`). */
  contentType?: string;
  /** Optional realistic response example payload. */
  example?: unknown;
  /** OpenAPI 3.0 links connecting response fields to downstream operation parameters. */
  links?: Record<string, OpenApiLinkSpec>;
}

export interface OpenApiRequestBodySpec {
  description?: string;
  /** Name of a registered schema in `components.schemas`. */
  schemaRef?: string;
  /** Multiple media types (e.g. JSON + multipart/form-data on `/students/sync/extract`). */
  contentTypes?: Record<string, { schemaRef: string; example?: unknown }>;
  required?: boolean;
  contentType?: string;
  example?: unknown;
}

export interface OpenApiOperationSpec {
  /** HTTP method in lowercase. */
  method: HttpMethod;
  /** Exact OpenAPI path template using `{param}` syntax (e.g. `/api/v1/branches/{id}`). */
  path: string;
  /** Single primary tag matching a registered root tag. */
  tag: string;
  /** Unique camelCase operationId referenced across descriptions and links. */
  operationId: string;
  /** Concise, action-oriented summary. */
  summary: string;
  /** Required auth, RBAC roles, impersonation constraints, custom headers, or resource states. */
  prerequisites: string[];
  /** Related endpoints referenced with method/path and `operationId`. */
  relatedEndpoints: string[];
  /** Side effects, background jobs, cookies, real-time events, rate limits, idempotency, edge cases. */
  sideEffects: string[];
  /** Override global security (use `[]` for public endpoints or custom scheme array). */
  security?: SecurityRequirementObject[];
  /** Zod object schema for path parameters (derived DRY-ly from `@sakura/shared`). */
  pathParamsSchema?: ZodTypeAny;
  /** Optional parameter descriptions keyed by parameter name. */
  paramDescriptions?: Record<string, string>;
  /** Zod object schema for query parameters (derived DRY-ly from `@sakura/shared`). */
  queryParamsSchema?: ZodTypeAny;
  /** Additional manual parameters (e.g. custom headers or single query param not in a Zod object). */
  extraParameters?: ParameterObject[];
  /** Request body configuration referencing a reusable input schema. */
  requestBody?: OpenApiRequestBodySpec;
  /** Explicit response definitions keyed by HTTP status code string (e.g. `'200'`, `'409'`). */
  responses: Record<string, OpenApiResponseSpec>;
  /** Mark endpoint deprecated if applicable. */
  deprecated?: boolean;
}

export interface NamedSchemaDefinition {
  /** Component schema name under `#/components/schemas/<name>`. */
  name: string;
  /** Source Zod schema (single source of truth). */
  zodSchema?: ZodTypeAny;
  /** Direct OpenAPI schema object when no Zod schema exists (e.g. multipart upload or health). */
  schema?: SchemaObject;
  /** Optional description for the component schema. */
  description?: string;
  /** Optional per-field realistic example overrides for this schema. */
  fieldExamples?: Record<string, unknown>;
  /** Optional whole-schema example override. */
  example?: unknown;
  /** Treat this schema as an input model (affects `password` format / example defaults). */
  kind?: 'input' | 'output' | 'shared';
}
