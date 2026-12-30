import { describe, expect, it } from 'vitest';
import {
  buildWorkspaceGraph,
  parsePnpmWorkspacePatterns,
  topoSortWorkspaces,
} from '../src/workspace-graph.js';
import type { WorkspacePackageJson } from '../src/types.js';

function makeRaw(
  relDir: string,
  pkg: Partial<WorkspacePackageJson> & Pick<WorkspacePackageJson, 'name'>,
) {
  return {
    relDir,
    absDir: `/repo/${relDir}`,
    pkg: {
      version: '0.1.0',
      ...pkg,
    },
  };
}

describe('parsePnpmWorkspacePatterns', () => {
  it('parses quoted and unquoted workspace globs and ignores comments', () => {
    const yaml = `
packages:
  # apps and shared packages
  - "apps/*"
  - 'packages/*'
  - tools/release
allowBuilds:
  esbuild: true
  workerd: true
`;
    expect(parsePnpmWorkspacePatterns(yaml)).toEqual([
      'apps/*',
      'packages/*',
      'tools/release',
    ]);
  });

  it('returns empty array when packages section is missing', () => {
    expect(parsePnpmWorkspacePatterns('allowBuilds:\n  esbuild: true\n')).toEqual([]);
  });
});

describe('buildWorkspaceGraph', () => {
  it('derives slug and default tagPrefix, honoring sakuraRelease overrides', () => {
    const workspaces = buildWorkspaceGraph([
      makeRaw('apps/landing', {
        name: '@sakura/landing',
        version: '0.2.0',
        dependencies: { '@sakura/ui': 'workspace:*', astro: '^7.0.0' },
      }),
      makeRaw('packages/ui', {
        name: '@sakura/ui',
        dependencies: { '@sakura/shared': 'workspace:*' },
        peerDependencies: { react: '^19.0.0' },
      }),
      makeRaw('packages/shared', {
        name: '@sakura/shared',
        sakuraRelease: { tagPrefix: 'core-v' },
      }),
      makeRaw('apps/sandbox', {
        name: '@sakura/sandbox',
        sakuraRelease: { enabled: false },
      }),
    ]);

    const byName = new Map(workspaces.map((ws) => [ws.name, ws]));
    expect(byName.get('@sakura/landing')).toMatchObject({
      slug: 'landing',
      tagPrefix: 'landing-v',
      enabled: true,
      version: '0.2.0',
      internalDeps: ['@sakura/ui'],
    });
    expect(byName.get('@sakura/ui')?.internalDeps).toEqual(['@sakura/shared']);
    expect(byName.get('@sakura/shared')?.tagPrefix).toBe('core-v');
    expect(byName.get('@sakura/sandbox')?.enabled).toBe(false);
  });

  it('throws on duplicate tagPrefix across enabled workspaces', () => {
    expect(() =>
      buildWorkspaceGraph([
        makeRaw('apps/web', { name: '@sakura/web', sakuraRelease: { tagPrefix: 'app-v' } }),
        makeRaw('packages/web', { name: '@sakura/pkg-web', sakuraRelease: { tagPrefix: 'app-v' } }),
      ]),
    ).toThrow(/duplicate tag prefix/i);
  });

  it('allows disabled workspace to share tagPrefix with enabled workspace', () => {
    expect(() =>
      buildWorkspaceGraph([
        makeRaw('apps/web', { name: '@sakura/web', sakuraRelease: { tagPrefix: 'web-v' } }),
        makeRaw('packages/web', {
          name: '@sakura/old-web',
          sakuraRelease: { tagPrefix: 'web-v', enabled: false },
        }),
      ]),
    ).not.toThrow();
  });

  it('captures internal dependencies from peerDependencies and optionalDependencies', () => {
    const workspaces = buildWorkspaceGraph([
      makeRaw('packages/shared', { name: '@sakura/shared' }),
      makeRaw('packages/ui', { name: '@sakura/ui' }),
      makeRaw('apps/app', {
        name: '@sakura/app',
        peerDependencies: { '@sakura/shared': 'workspace:*' },
        optionalDependencies: { '@sakura/ui': 'workspace:*' },
        devDependencies: { vitest: '^3.0.0' },
      }),
    ]);

    const app = workspaces.find((ws) => ws.name === '@sakura/app');
    expect(app?.internalDeps).toEqual(['@sakura/shared', '@sakura/ui']);
  });
});

describe('topoSortWorkspaces', () => {
  it('orders internal dependencies before dependents deterministically', () => {
    const workspaces = buildWorkspaceGraph([
      makeRaw('apps/admin-web', {
        name: '@sakura/admin-web',
        dependencies: {
          '@sakura/api-client': 'workspace:*',
          '@sakura/shared': 'workspace:*',
          '@sakura/ui': 'workspace:*',
        },
      }),
      makeRaw('apps/api', {
        name: '@sakura/api',
        dependencies: {
          '@sakura/db': 'workspace:*',
          '@sakura/shared': 'workspace:*',
        },
      }),
      makeRaw('apps/landing', {
        name: '@sakura/landing',
        dependencies: { '@sakura/ui': 'workspace:*' },
      }),
      makeRaw('apps/docs', { name: '@sakura/docs' }),
      makeRaw('packages/api-client', {
        name: '@sakura/api-client',
        dependencies: { '@sakura/shared': 'workspace:*' },
      }),
      makeRaw('packages/db', {
        name: '@sakura/db',
        dependencies: { '@sakura/shared': 'workspace:*' },
      }),
      makeRaw('packages/ui', {
        name: '@sakura/ui',
        dependencies: { '@sakura/shared': 'workspace:*' },
      }),
      makeRaw('packages/shared', { name: '@sakura/shared' }),
    ]);

    const sorted = topoSortWorkspaces(workspaces);
    const indexOf = (name: string) => sorted.findIndex((ws) => ws.name === name);

    expect(sorted).toHaveLength(workspaces.length);
    expect(indexOf('@sakura/shared')).toBeLessThan(indexOf('@sakura/db'));
    expect(indexOf('@sakura/shared')).toBeLessThan(indexOf('@sakura/ui'));
    expect(indexOf('@sakura/shared')).toBeLessThan(indexOf('@sakura/api-client'));
    expect(indexOf('@sakura/db')).toBeLessThan(indexOf('@sakura/api'));
    expect(indexOf('@sakura/ui')).toBeLessThan(indexOf('@sakura/landing'));
    expect(indexOf('@sakura/ui')).toBeLessThan(indexOf('@sakura/admin-web'));
    expect(indexOf('@sakura/api-client')).toBeLessThan(indexOf('@sakura/admin-web'));
  });

  it('throws a descriptive error on cyclic internal dependencies', () => {
    const workspaces = buildWorkspaceGraph([
      makeRaw('packages/a', {
        name: '@sakura/a',
        dependencies: { '@sakura/b': 'workspace:*' },
      }),
      makeRaw('packages/b', {
        name: '@sakura/b',
        dependencies: { '@sakura/a': 'workspace:*' },
      }),
    ]);

    expect(() => topoSortWorkspaces(workspaces)).toThrow(/cycl/i);
  });
});
