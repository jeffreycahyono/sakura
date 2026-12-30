import 'reflect-metadata';
import path from 'node:path';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { createDbClient, runSakuraMigrations } from '@sakura/db';
import {
  branchWithCountsSchema,
  presignedUrlResponseSchema,
  uploadStorageResponseSchema,
} from '@sakura/shared';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.factory';

const TEST_MIGRATION_URL =
  process.env.TEST_DATABASE_MIGRATION_URL ??
  'postgresql://postgres:postgres@localhost:5432/sakura_test';
const TEST_APP_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://sakura_app:sakura_app_password@localhost:5432/sakura_test';

// Valid minimal 1x1 PNG
const PNG_BYTES = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

function buildMultipartPayload(fields: Record<string, string>, file: { filename: string; contentType: string; content: Buffer }) {
  const boundary = '----SakuraTestBoundary7MA4YWxkTrZu0gW';
  const parts: Buffer[] = [];

  for (const [key, value] of Object.entries(fields)) {
    parts.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${value}\r\n`,
      ),
    );
  }

  parts.push(
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${file.filename}"\r\nContent-Type: ${file.contentType}\r\n\r\n`,
    ),
  );
  parts.push(file.content);
  parts.push(Buffer.from(`\r\n--${boundary}--\r\n`));

  return {
    headers: {
      'content-type': `multipart/form-data; boundary=${boundary}`,
    },
    payload: Buffer.concat(parts),
  };
}

describe('Storage API & PostgreSQL RLS Integration', () => {
  let app: NestFastifyApplication;
  let adminPool: ReturnType<typeof createDbClient>['pool'];
  let adminDb: ReturnType<typeof createDbClient>['db'];

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.AUTH_MODE = 'disabled';
    process.env.STORAGE_DRIVER = 'memory';
    process.env.DATABASE_URL = TEST_APP_URL;

    const adminClient = createDbClient(TEST_MIGRATION_URL);
    adminDb = adminClient.db;
    adminPool = adminClient.pool;

    const migrationsFolder = path.resolve(__dirname, '../../../packages/db/drizzle');
    await runSakuraMigrations(adminPool, migrationsFolder);

    app = await createApp();
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  beforeEach(async () => {
    await adminDb.execute(
      sql`TRUNCATE TABLE storage_objects, security_audit_logs, impersonation_audit_logs, auth_sessions, auth_accounts, auth_verifications, rooms, users, branches RESTART IDENTITY CASCADE`,
    );
  });

  afterAll(async () => {
    if (app) await app.close();
    if (adminPool) await adminPool.end();
  });

  async function seedBranch(code: string, name: string): Promise<string> {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/branches',
      payload: { code, name },
    });
    expect(res.statusCode).toBe(201);
    return branchWithCountsSchema.parse(res.json()).id;
  }

  it('uploads a PNG logo, attaches canonical key to branch, resolves signed URL, and deletes cleanly', async () => {
    const tkiId = await seedBranch('TKI', 'Sakamoto TKI');

    const mp = buildMultipartPayload(
      { category: 'BRANCH_LOGO', branchId: tkiId },
      { filename: 'tki-logo.png', contentType: 'image/png', content: PNG_BYTES },
    );
    const uploadRes = await app.inject({
      method: 'POST',
      url: '/api/v1/storage/upload',
      headers: mp.headers,
      payload: mp.payload,
    });
    expect(uploadRes.statusCode).toBe(201);
    const uploaded = uploadStorageResponseSchema.parse(uploadRes.json());
    expect(uploaded.category).toBe('BRANCH_LOGO');
    expect(uploaded.objectKey).toContain(`/branches/${tkiId}/logo/`);
    expect(uploaded.signedUrl).toContain('https://memory-s3.local/');

    const patchRes = await app.inject({
      method: 'PATCH',
      url: `/api/v1/branches/${tkiId}`,
      payload: { logoUrl: uploaded.objectKey },
    });
    expect(patchRes.statusCode).toBe(200);
    const patched = branchWithCountsSchema.parse(patchRes.json());
    expect(patched.logoUrl).toBe(uploaded.objectKey);
    expect(patched.logoSignedUrl).toContain(uploaded.objectKey);

    const urlRes = await app.inject({
      method: 'GET',
      url: `/api/v1/storage/objects/${uploaded.id}/url?download=true`,
    });
    expect(urlRes.statusCode).toBe(200);
    const signed = presignedUrlResponseSchema.parse(urlRes.json());
    expect(signed.url).toContain('download=tki-logo.png');

    const delRes = await app.inject({
      method: 'DELETE',
      url: `/api/v1/storage/objects/${uploaded.id}`,
    });
    expect(delRes.statusCode).toBe(204);

    const afterDelRes = await app.inject({
      method: 'GET',
      url: `/api/v1/storage/objects/${uploaded.id}/url`,
    });
    expect(afterDelRes.statusCode).toBe(404);
  });

  it('rejects spoofed magic bytes, arbitrary external URLs, and wrong category references', async () => {
    const tkiId = await seedBranch('TKI', 'Sakamoto TKI');

    const spoofed = buildMultipartPayload(
      { category: 'BRANCH_LOGO', branchId: tkiId },
      {
        filename: 'fake.png',
        contentType: 'image/png',
        content: Buffer.from('this is plain text, not a png'),
      },
    );
    const spoofRes = await app.inject({
      method: 'POST',
      url: '/api/v1/storage/upload',
      headers: spoofed.headers,
      payload: spoofed.payload,
    });
    expect(spoofRes.statusCode).toBe(422);

    const extUrlRes = await app.inject({
      method: 'PATCH',
      url: `/api/v1/branches/${tkiId}`,
      payload: { logoUrl: 'https://evil.example/logo.png' },
    });
    expect(extUrlRes.statusCode).toBe(400);

    const sigMp = buildMultipartPayload(
      { category: 'TEACHER_SIGNATURE', branchId: tkiId },
      { filename: 'teacher.png', contentType: 'image/png', content: PNG_BYTES },
    );
    const sigRes = await app.inject({
      method: 'POST',
      url: '/api/v1/storage/upload',
      headers: sigMp.headers,
      payload: sigMp.payload,
    });
    expect(sigRes.statusCode).toBe(201);
    const sigUploaded = uploadStorageResponseSchema.parse(sigRes.json());

    const wrongCatRes = await app.inject({
      method: 'PATCH',
      url: `/api/v1/branches/${tkiId}`,
      payload: { logoUrl: sigUploaded.objectKey },
    });
    expect(wrongCatRes.statusCode).toBe(422);
  });

  it('enforces PostgreSQL RLS cross-branch isolation on storage_objects', async () => {
    const tkiId = await seedBranch('TKI', 'Sakamoto TKI');
    const kbpId = await seedBranch('KBP', 'Sakamoto KBP');

    const kbpUpload = buildMultipartPayload(
      { category: 'DIRECTOR_SIGNATURE', branchId: kbpId },
      { filename: 'kbp-dir.png', contentType: 'image/png', content: PNG_BYTES },
    );
    const upRes = await app.inject({
      method: 'POST',
      url: '/api/v1/storage/upload',
      headers: kbpUpload.headers,
      payload: kbpUpload.payload,
    });
    expect(upRes.statusCode).toBe(201);
    const kbpObject = uploadStorageResponseSchema.parse(upRes.json());

    // TKI BRANCH_ADMIN must NOT be able to read or delete KBP's storage object
    const tkiReadKbp = await app.inject({
      method: 'GET',
      url: `/api/v1/storage/objects/${kbpObject.id}/url`,
      headers: {
        'x-dev-role': 'BRANCH_ADMIN',
        'x-dev-branch-id': tkiId,
      },
    });
    expect(tkiReadKbp.statusCode).toBe(404);

    const tkiDeleteKbp = await app.inject({
      method: 'DELETE',
      url: `/api/v1/storage/objects/${kbpObject.id}`,
      headers: {
        'x-dev-role': 'BRANCH_ADMIN',
        'x-dev-branch-id': tkiId,
      },
    });
    expect(tkiDeleteKbp.statusCode).toBe(404);

    // KBP BRANCH_ADMIN CAN read its own branch's object
    const kbpReadOwn = await app.inject({
      method: 'GET',
      url: `/api/v1/storage/objects/${kbpObject.id}/url`,
      headers: {
        'x-dev-role': 'BRANCH_ADMIN',
        'x-dev-branch-id': kbpId,
      },
    });
    expect(kbpReadOwn.statusCode).toBe(200);
  });
});
