import { describe, expect, it } from 'vitest';
import { computeNextVersion } from '../../scripts/release.mjs';

describe('landing release semver helper', () => {
  it('bumps patch, minor, and major versions', () => {
    expect(computeNextVersion('0.1.0', 'patch')).toBe('0.1.1');
    expect(computeNextVersion('0.1.0', 'minor')).toBe('0.2.0');
    expect(computeNextVersion('0.1.0', 'major')).toBe('1.0.0');
    expect(computeNextVersion('1.2.3', 'patch')).toBe('1.2.4');
  });

  it('accepts an explicit semver string', () => {
    expect(computeNextVersion('0.1.0', '1.0.0')).toBe('1.0.0');
  });

  it('rejects invalid current or target versions', () => {
    expect(() => computeNextVersion('bad', 'patch')).toThrow();
    expect(() => computeNextVersion('0.1.0', 'invalid')).toThrow();
  });
});
