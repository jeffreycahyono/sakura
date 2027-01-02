import type {
  ParameterObject,
  SchemaObject,
} from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import type { ZodTypeAny } from 'zod';
import { getFieldExample } from './examples';

interface ZodCheck {
  kind: string;
  value?: number | string | boolean;
  inclusive?: boolean;
  regex?: RegExp;
}

interface ZodDefLike {
  typeName: string;
  checks?: ZodCheck[];
  coerce?: boolean;
  values?: readonly string[];
  value?: unknown;
  shape?: () => Record<string, ZodTypeAny>;
  type?: ZodTypeAny;
  innerType?: ZodTypeAny;
  schema?: ZodTypeAny;
  defaultValue?: () => unknown;
  options?: ZodTypeAny[];
  valueType?: ZodTypeAny;
  keyType?: ZodTypeAny;
  description?: string;
  exactLength?: { value: number };
  minLength?: { value: number };
  maxLength?: { value: number };
  effect?: { type: string };
}

function getDef(schema: ZodTypeAny): ZodDefLike {
  return (schema as unknown as { _def: ZodDefLike })._def;
}

function unwrapMetadata(schema: ZodTypeAny): {
  core: ZodTypeAny;
  isOptional: boolean;
  isNullable: boolean;
  hasDefault: boolean;
  defaultValue?: unknown;
  description?: string;
} {
  let current = schema;
  let isOptional = false;
  let isNullable = false;
  let hasDefault = false;
  let defaultValue: unknown = undefined;
  let description: string | undefined;

  // Guard against unexpected circular definitions
  for (let depth = 0; depth < 16; depth += 1) {
    const def = getDef(current);
    if (!description && def.description) {
      description = def.description;
    }

    switch (def.typeName) {
      case 'ZodOptional':
        isOptional = true;
        if (!def.innerType) return { core: current, isOptional, isNullable, hasDefault, defaultValue, description };
        current = def.innerType;
        break;
      case 'ZodNullable':
        isNullable = true;
        if (!def.innerType) return { core: current, isOptional, isNullable, hasDefault, defaultValue, description };
        current = def.innerType;
        break;
      case 'ZodDefault':
        hasDefault = true;
        isOptional = true;
        defaultValue = def.defaultValue ? def.defaultValue() : undefined;
        if (!def.innerType) return { core: current, isOptional, isNullable, hasDefault, defaultValue, description };
        current = def.innerType;
        break;
      case 'ZodEffects':
        if (!def.schema) return { core: current, isOptional, isNullable, hasDefault, defaultValue, description };
        current = def.schema;
        break;
      case 'ZodCatch':
      case 'ZodReadonly':
      case 'ZodBranded':
        if (!def.innerType && !def.type) {
          return { core: current, isOptional, isNullable, hasDefault, defaultValue, description };
        }
        current = (def.innerType ?? def.type)!;
        break;
      default:
        return { core: current, isOptional, isNullable, hasDefault, defaultValue, description };
    }
  }

  return { core: current, isOptional, isNullable, hasDefault, defaultValue, description };
}

function applyStringChecks(target: SchemaObject, checks: ZodCheck[] | undefined): void {
  if (!checks) return;
  for (const check of checks) {
    switch (check.kind) {
      case 'min':
        if (typeof check.value === 'number') target.minLength = check.value;
        break;
      case 'max':
        if (typeof check.value === 'number') target.maxLength = check.value;
        break;
      case 'length':
        if (typeof check.value === 'number') {
          target.minLength = check.value;
          target.maxLength = check.value;
        }
        break;
      case 'email':
        target.format = 'email';
        break;
      case 'uuid':
        target.format = 'uuid';
        break;
      case 'url':
        target.format = 'uri';
        break;
      case 'datetime':
        target.format = 'date-time';
        break;
      case 'date':
        target.format = 'date';
        break;
      case 'regex':
        if (check.regex instanceof RegExp) {
          target.pattern = check.regex.source;
          if (check.regex.source === '^(\\d{4})-(\\d{2})-(\\d{2})$') {
            target.format = 'date';
          }
        }
        break;
      default:
        break;
    }
  }
}

function applyNumberChecks(target: SchemaObject, checks: ZodCheck[] | undefined): void {
  if (!checks) return;
  for (const check of checks) {
    switch (check.kind) {
      case 'int':
        target.type = 'integer';
        break;
      case 'min':
        if (typeof check.value === 'number') {
          if (check.inclusive === false) {
            if (target.type === 'integer') {
              target.minimum = check.value + 1;
            } else {
              target.minimum = check.value;
              target.exclusiveMinimum = true;
            }
          } else {
            target.minimum = check.value;
          }
        }
        break;
      case 'max':
        if (typeof check.value === 'number') {
          if (check.inclusive === false) {
            if (target.type === 'integer') {
              target.maximum = check.value - 1;
            } else {
              target.maximum = check.value;
              target.exclusiveMaximum = true;
            }
          } else {
            target.maximum = check.value;
          }
        }
        break;
      case 'multipleOf':
        if (typeof check.value === 'number') {
          target.multipleOf = check.value;
        }
        break;
      default:
        break;
    }
  }
}

export interface ConvertZodOptions {
  schemaName?: string;
  fieldName?: string;
  fieldExamples?: Record<string, unknown>;
  /** When true, attaches realistic examples to leaf properties. Defaults to true. */
  withExamples?: boolean;
  /** Distinguish input password fields for `format: 'password'`. */
  kind?: 'input' | 'output' | 'shared';
}

function maybeAttachExample(
  schemaObj: SchemaObject,
  opts: ConvertZodOptions,
): SchemaObject {
  if (opts.withExamples === false || !opts.fieldName) {
    return schemaObj;
  }

  const override = opts.fieldExamples?.[opts.fieldName];
  if (override !== undefined) {
    schemaObj.example = override;
    return schemaObj;
  }

  const fallback = getFieldExample(opts.fieldName, schemaObj, opts.schemaName);
  if (fallback !== undefined) {
    schemaObj.example = fallback;
  }

  return schemaObj;
}

/**
 * Pure converter: transforms a Zod v3 schema into an OpenAPI 3.0.3 `SchemaObject`.
 * Unwraps `preprocess`, `transform`, `superRefine`, `optional`, `nullable`, and `default`
 * so validation rules declared once in `@sakura/shared` flow directly into Swagger.
 */
export function zodToOpenApiSchema(
  zodSchema: ZodTypeAny,
  options: ConvertZodOptions = {},
): SchemaObject {
  const { core, isNullable, hasDefault, defaultValue, description } = unwrapMetadata(zodSchema);
  const def = getDef(core);

  let out: SchemaObject;

  switch (def.typeName) {
    case 'ZodString': {
      out = { type: 'string' };
      applyStringChecks(out, def.checks);
      if (
        options.kind === 'input' &&
        options.fieldName &&
        /password/i.test(options.fieldName)
      ) {
        out.format = 'password';
      }
      break;
    }

    case 'ZodNumber': {
      out = { type: 'number' };
      applyNumberChecks(out, def.checks);
      break;
    }

    case 'ZodBoolean': {
      out = { type: 'boolean' };
      break;
    }

    case 'ZodDate': {
      out = { type: 'string', format: 'date-time' };
      break;
    }

    case 'ZodEnum': {
      out = {
        type: 'string',
        enum: def.values ? [...def.values] : [],
      };
      break;
    }

    case 'ZodNativeEnum': {
      const enumObj = def.values as unknown as Record<string, string | number> | undefined;
      const values = enumObj ? Object.values(enumObj) : [];
      out = {
        type: typeof values[0] === 'number' ? 'number' : 'string',
        enum: values,
      };
      break;
    }

    case 'ZodLiteral': {
      const literalVal = def.value;
      const literalType =
        typeof literalVal === 'boolean'
          ? 'boolean'
          : typeof literalVal === 'number'
            ? Number.isInteger(literalVal)
              ? 'integer'
              : 'number'
            : 'string';
      out = { type: literalType, enum: [literalVal] };
      break;
    }

    case 'ZodArray': {
      const itemSchema = def.type
        ? zodToOpenApiSchema(def.type, {
            schemaName: options.schemaName,
            fieldName: options.fieldName ? `${options.fieldName}Item` : undefined,
            fieldExamples: options.fieldExamples,
            withExamples: false,
            kind: options.kind,
          })
        : { type: 'string' };
      out = {
        type: 'array',
        items: itemSchema,
      };
      if (def.minLength) out.minItems = def.minLength.value;
      if (def.maxLength) out.maxItems = def.maxLength.value;
      if (def.exactLength) {
        out.minItems = def.exactLength.value;
        out.maxItems = def.exactLength.value;
      }
      break;
    }

    case 'ZodObject': {
      const shape = def.shape ? def.shape() : {};
      const properties: Record<string, SchemaObject> = {};
      const required: string[] = [];

      for (const [key, propSchema] of Object.entries(shape)) {
        const meta = unwrapMetadata(propSchema);
        if (!meta.isOptional) {
          required.push(key);
        }
        properties[key] = zodToOpenApiSchema(propSchema, {
          schemaName: options.schemaName,
          fieldName: key,
          fieldExamples: options.fieldExamples,
          withExamples: options.withExamples,
          kind: options.kind,
        });
      }

      out = {
        type: 'object',
        properties,
        ...(required.length > 0 ? { required } : {}),
      };
      break;
    }

    case 'ZodRecord': {
      const valSchema = def.valueType
        ? zodToOpenApiSchema(def.valueType, {
            schemaName: options.schemaName,
            withExamples: false,
            kind: options.kind,
          })
        : { nullable: true };
      out = {
        type: 'object',
        additionalProperties: valSchema,
      };
      break;
    }

    case 'ZodUnion':
    case 'ZodDiscriminatedUnion': {
      const unionOptions = def.options ?? [];
      out = {
        oneOf: unionOptions.map((opt) =>
          zodToOpenApiSchema(opt, {
            schemaName: options.schemaName,
            withExamples: options.withExamples,
            kind: options.kind,
          }),
        ),
      };
      break;
    }

    case 'ZodUnknown':
    case 'ZodAny': {
      out = {
        type: 'object',
        additionalProperties: true,
        nullable: true,
      };
      break;
    }

    default: {
      out = { type: 'string' };
      break;
    }
  }

  if (description) {
    out.description = description;
  }
  if (isNullable) {
    out.nullable = true;
  }
  if (hasDefault && defaultValue !== undefined) {
    out.default = defaultValue;
  }

  return maybeAttachExample(out, options);
}

/**
 * Extracts OpenAPI path or query parameter definitions directly from a Zod object schema.
 */
export function zodToOpenApiParameters(
  zodSchema: ZodTypeAny,
  location: 'path' | 'query',
  paramDescriptions: Record<string, string> = {},
  schemaName?: string,
): ParameterObject[] {
  const { core } = unwrapMetadata(zodSchema);
  const def = getDef(core);
  if (def.typeName !== 'ZodObject' || !def.shape) {
    return [];
  }

  const shape = def.shape();
  const params: ParameterObject[] = [];

  for (const [name, propSchema] of Object.entries(shape)) {
    const meta = unwrapMetadata(propSchema);
    const schemaObj = zodToOpenApiSchema(propSchema, {
      schemaName,
      fieldName: name,
      withExamples: true,
      kind: 'input',
    });
    const example = schemaObj.example;
    const description =
      paramDescriptions[name] ?? meta.description ?? buildDefaultParamDescription(name, schemaObj);

    params.push({
      name,
      in: location,
      required: location === 'path' ? true : !meta.isOptional,
      ...(description ? { description } : {}),
      schema: schemaObj,
      ...(example !== undefined ? { example } : {}),
    });
  }

  return params;
}

function buildDefaultParamDescription(name: string, schema: SchemaObject): string | undefined {
  if (name === 'id' || name.endsWith('Id')) {
    return `UUID identifier for \`${name}\`.`;
  }
  if (name === 'page') return '1-based page number.';
  if (name === 'pageSize') return 'Maximum number of records per page.';
  if (name === 'search') return 'Case-insensitive search keyword.';
  if (name === 'isActive') return 'Filter by active status (`true` or `false`).';
  if (name === 'activeOnly') return 'Return only active records when `true`.';
  if (name === 'unreadOnly') return 'Return only unread notifications when `true`.';
  if (name === 'includeDeleted') return 'Include soft-deleted records when `true`.';
  if (schema.enum && schema.enum.length > 0) {
    return `Allowed values: ${schema.enum.map((v) => `\`${String(v)}\``).join(', ')}.`;
  }
  return undefined;
}
