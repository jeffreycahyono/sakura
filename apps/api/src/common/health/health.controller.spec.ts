import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HealthController } from './health.controller';

const apiPkg = JSON.parse(
  readFileSync(resolve(__dirname, '../../../package.json'), 'utf8'),
) as { version: string };

describe('HealthController', () => {
  it('returns status ok and the current @sakura/api package version on live()', () => {
    const controller = new HealthController(
      {} as never,
      {} as never,
    );

    expect(controller.live()).toEqual({
      status: 'ok',
      version: apiPkg.version,
    });
  });
});
