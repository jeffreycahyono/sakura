import { Injectable } from '@nestjs/common';
import {
  PARENT_RELATIONSHIPS,
  SCHOOL_LEVELS,
  BOOK_LANGUAGES,
  CLASS_TYPES,
  STUDENT_GENDERS,
  STUDENT_STATUSES,
  SYNC_CANONICAL_FIELDS,
  type StudentSyncColumnMapping,
  type SyncAiCleanedRowPatch,
} from '@sakura/shared';
import { z } from 'zod';
import type { AgyAssistCapabilities, AgyAssistClient } from '../domain/student-sync.ports';

export interface AgyAssistAdapterOptions {
  serverUrl?: string;
  apiKey?: string;
  model?: string;
  effort?: string;
  timeout?: string;
  fetchImpl?: typeof fetch;
}

const MAPPING_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['mapping', 'notes'],
  properties: {
    mapping: {
      type: 'object',
      additionalProperties: false,
      properties: Object.fromEntries(
        SYNC_CANONICAL_FIELDS.map((field) => [field, { type: ['string', 'null'] }]),
      ),
    },
    notes: { type: ['string', 'null'] },
  },
};

const CLEAN_ROWS_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['cleanedRows'],
  properties: {
    cleanedRows: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['rowNumber', 'explanation'],
        properties: {
          rowNumber: { type: 'integer' },
          fullName: { type: ['string', 'null'] },
          nickname: { type: ['string', 'null'] },
          gender: { type: ['string', 'null'], enum: [...STUDENT_GENDERS, null] },
          birthDate: { type: ['string', 'null'] },
          formalSchoolGrade: { type: ['string', 'null'] },
          bookLanguage: { type: ['string', 'null'], enum: [...BOOK_LANGUAGES, null] },
          classType: { type: ['string', 'null'], enum: [...CLASS_TYPES, null] },
          status: { type: ['string', 'null'], enum: [...STUDENT_STATUSES, null] },
          joinedDate: { type: ['string', 'null'] },
          primaryTeacherName: { type: ['string', 'null'] },
          address: { type: ['string', 'null'] },
          phoneSecondary: { type: ['string', 'null'] },
          parentMembers: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              required: ['fullName'],
              properties: {
                fullName: { type: 'string' },
                phoneWhatsapp: { type: ['string', 'null'] },
                email: { type: ['string', 'null'] },
                relationship: { type: 'string', enum: [...PARENT_RELATIONSHIPS] },
              },
            },
          },
          explanation: { type: ['string', 'null'] },
        },
      },
    },
  },
};

const aiMappingResponseSchema = z.object({
  mapping: z.record(z.enum(SYNC_CANONICAL_FIELDS), z.string().nullable().optional()),
  notes: z.string().nullable().optional(),
});

const aiCleanRowsResponseSchema = z.object({
  cleanedRows: z.array(
    z.object({
      rowNumber: z.number().int().positive(),
      fullName: z.string().nullable().optional(),
      nickname: z.string().nullable().optional(),
      gender: z.enum(STUDENT_GENDERS).nullable().optional(),
      birthDate: z.string().nullable().optional(),
      formalSchoolGrade: z.string().nullable().optional(),
      bookLanguage: z.enum(BOOK_LANGUAGES).nullable().optional(),
      classType: z.enum(CLASS_TYPES).nullable().optional(),
      status: z.enum(STUDENT_STATUSES).nullable().optional(),
      joinedDate: z.string().nullable().optional(),
      primaryTeacherName: z.string().nullable().optional(),
      address: z.string().nullable().optional(),
      phoneSecondary: z.string().nullable().optional(),
      parentMembers: z
        .array(
          z.object({
            fullName: z.string().min(1),
            phoneWhatsapp: z.string().nullable().optional(),
            email: z.string().nullable().optional(),
            relationship: z.enum(PARENT_RELATIONSHIPS).optional(),
          }),
        )
        .optional(),
      explanation: z.string().nullable().optional(),
    }),
  ),
});

const AI_BATCH_SIZE = 20;

@Injectable()
export class AgyAssistAdapter implements AgyAssistClient {
  private readonly serverUrl: string;
  private readonly apiKey: string;
  private readonly model: string;
  private readonly effort: string;
  private readonly timeout: string;
  private readonly fetchFn: typeof fetch;

  constructor(options: AgyAssistAdapterOptions = {}) {
    this.serverUrl = (options.serverUrl ?? process.env.AGY_SERVER_URL ?? '').trim().replace(/\/+$/, '');
    this.apiKey = (options.apiKey ?? process.env.AGY_SERVER_API_KEY ?? '').trim();
    this.model = (options.model ?? process.env.AGY_SYNC_MODEL ?? '').trim();
    this.effort = (options.effort ?? process.env.AGY_SYNC_EFFORT ?? 'low').trim();
    this.timeout = (options.timeout ?? process.env.AGY_SYNC_TIMEOUT ?? '90s').trim();
    this.fetchFn = options.fetchImpl ?? fetch;
  }

  private authHeaders(extra: Record<string, string> = {}): Record<string, string> {
    return this.apiKey ? { Authorization: `Bearer ${this.apiKey}`, ...extra } : extra;
  }

  async getCapabilities(): Promise<AgyAssistCapabilities> {
    if (!this.serverUrl) {
      return { configured: false, healthy: false, defaultModel: null };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    try {
      const res = await this.fetchFn(`${this.serverUrl}/health`, {
        method: 'GET',
        signal: controller.signal,
      });
      if (!res.ok) {
        return { configured: true, healthy: false, defaultModel: null };
      }
      const data = (await res.json()) as { status?: string; default_model?: string };
      return {
        configured: true,
        healthy: data.status === 'ok' || data.status === 'degraded',
        defaultModel: data.default_model ?? (this.model || null),
      };
    } catch {
      return { configured: true, healthy: false, defaultModel: null };
    } finally {
      clearTimeout(timer);
    }
  }

  private async runStructuredQuery(
    prompt: string,
    jsonSchema: Record<string, unknown>,
    effortOverride?: string,
  ): Promise<{ ok: true; structuredOutput: unknown } | { ok: false; reason: string }> {
    if (!this.serverUrl) {
      return { ok: false, reason: 'AGY_SERVER_URL belum dikonfigurasi.' };
    }

    const payload: Record<string, unknown> = {
      prompt,
      effort: effortOverride ?? this.effort,
      timeout: this.timeout,
      disable_slash_commands: true,
      json_schema: jsonSchema,
    };
    if (this.model) {
      payload.model = this.model;
    }

    try {
      const res = await this.fetchFn(`${this.serverUrl}/query`, {
        method: 'POST',
        headers: this.authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });

      const raw = (await res.json().catch(() => ({}))) as {
        status?: string;
        error?: string;
        structured_output?: unknown;
      };

      if (!res.ok || raw.status === 'ERROR') {
        return {
          ok: false,
          reason: raw.error || `Layanan AI mengembalikan HTTP ${res.status}.`,
        };
      }

      if (raw.structured_output === undefined || raw.structured_output === null) {
        return { ok: false, reason: 'Layanan AI tidak mengembalikan hasil terstruktur.' };
      }

      return { ok: true, structuredOutput: raw.structured_output };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menghubungi layanan Asisten AI.';
      return { ok: false, reason: msg };
    }
  }

  async suggestColumnMapping(input: {
    headers: string[];
    sampleRows: string[][];
  }): Promise<
    | { ok: true; mapping: StudentSyncColumnMapping; notes: string | null }
    | { ok: false; reason: string }
  > {
    const prompt = [
      'You are a data-mapping assistant for SAKURA (Sakamoto Math Center student roster sync).',
      'Return strictly JSON matching the schema for column mapping.',
      'Canonical fields: ' + SYNC_CANONICAL_FIELDS.join(', '),
      'Map each canonical field to the EXACT header string from the provided headers array, or null if absent.',
      'Do NOT invent header names. Write notes concisely in Indonesian.',
      `Headers: ${JSON.stringify(input.headers)}`,
      `Sample rows (up to 5): ${JSON.stringify(input.sampleRows.slice(0, 5))}`,
    ].join('\n');

    const result = await this.runStructuredQuery(prompt, MAPPING_JSON_SCHEMA, 'low');
    if (!result.ok) return result;

    const parsed = aiMappingResponseSchema.safeParse(result.structuredOutput);
    if (!parsed.success) {
      return { ok: false, reason: 'Format structured_output pemetaan kolom dari AI tidak valid.' };
    }

    const headerSet = new Set(input.headers);
    const filtered: StudentSyncColumnMapping = {};
    for (const [k, v] of Object.entries(parsed.data.mapping)) {
      if (v && headerSet.has(v)) {
        filtered[k as keyof StudentSyncColumnMapping] = v;
      }
    }

    return {
      ok: true,
      mapping: filtered,
      notes: parsed.data.notes ?? null,
    };
  }

  async cleanAnomalousRows(input: {
    rows: Array<{ rowNumber: number; rawCells: Record<string, string>; issues: string[] }>;
    teachers: Array<{ fullName: string; nickname: string | null }>;
    grades: Array<{ code: string; name: string }>;
  }): Promise<
    | { ok: true; cleanedByRow: Record<number, SyncAiCleanedRowPatch> }
    | { ok: false; reason: string }
  > {
    if (input.rows.length === 0) {
      return { ok: true, cleanedByRow: {} };
    }

    const cleanedByRow: Record<number, SyncAiCleanedRowPatch> = {};
    for (let i = 0; i < input.rows.length; i += AI_BATCH_SIZE) {
      const chunk = input.rows.slice(i, i + AI_BATCH_SIZE);
      const prompt = [
        'You are a careful data-cleaning assistant for SAKURA (Sakamoto Math Center, Indonesia).',
        'Clean ONLY clearly parseable ambiguities in the following dirty spreadsheet rows. NEVER fabricate missing phone numbers or birth dates.',
        'Rules:',
        '- If parent name cell contains an email (e.g. novita.esther@gmail.com), put email in `email` and derive human-readable name in `fullName`.',
        '- If parent name cell has two names (e.g. Suryanti / Kalimin) and two phones exist, split into 2 parentMembers.',
        '- If secondary phone contains a role note like `(papi)`/`(ayah)`/`(ibu)`, normalize phone to E.164 (+62...) and set relationship (`FATHER`/`MOTHER`/`GUARDIAN`).',
        `- Match school levels (${SCHOOL_LEVELS.join(', ')}) and formalSchoolGrade ("TK" or "Grade 1".."Grade 9").`,
        `- Known branch teachers: ${JSON.stringify(input.teachers)}.`,
        `- Known curriculum grades: ${JSON.stringify(input.grades)}.`,
        '- Dates must be YYYY-MM-DD when known; otherwise null.',
        '- Write explanation concisely in Indonesian.',
        `Dirty rows: ${JSON.stringify(chunk)}`,
      ].join('\n');

      const res = await this.runStructuredQuery(prompt, CLEAN_ROWS_JSON_SCHEMA, 'medium');
      if (!res.ok) {
        if (Object.keys(cleanedByRow).length === 0) return res;
        break;
      }

      const parsed = aiCleanRowsResponseSchema.safeParse(res.structuredOutput);
      if (!parsed.success) {
        if (Object.keys(cleanedByRow).length === 0) {
          return { ok: false, reason: 'Format structured_output pembersihan baris dari AI tidak valid.' };
        }
        break;
      }

      for (const item of parsed.data.cleanedRows) {
        cleanedByRow[item.rowNumber] = {
          fullName: item.fullName ?? null,
          nickname: item.nickname ?? null,
          gender: item.gender ?? null,
          birthDate: item.birthDate ?? null,
          formalSchoolGrade: item.formalSchoolGrade ?? null,
          bookLanguage: item.bookLanguage ?? null,
          classType: item.classType ?? null,
          status: item.status ?? null,
          joinedDate: item.joinedDate ?? null,
          primaryTeacherName: item.primaryTeacherName ?? null,
          address: item.address ?? null,
          phoneSecondary: item.phoneSecondary ?? null,
          parentMembers: item.parentMembers?.map((m) => ({
            fullName: m.fullName,
            phoneWhatsapp: m.phoneWhatsapp ?? null,
            email: m.email ?? null,
            relationship: m.relationship ?? 'GUARDIAN',
          })),
          explanation: item.explanation ?? null,
        };
      }
    }

    return { ok: true, cleanedByRow };
  }
}
