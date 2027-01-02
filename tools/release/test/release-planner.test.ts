import { describe, expect, it } from 'vitest';
import {
  buildGitHubOutputs,
  computeNextSemver,
  filterCommitsForWorkspace,
  formatReleaseCommitMessage,
  formatReleaseSummaryMarkdown,
  formatWorkspaceReleaseNotes,
  maxBumpType,
  planMonorepoReleases,
  prependChangelog,
} from '../src/release-planner.js';
import { buildWorkspaceGraph } from '../src/workspace-graph.js';
import type {
  BumpType,
  GitCommit,
  WorkspaceBaseline,
  WorkspacePackageJson,
} from '../src/types.js';

function makeCommit(
  hash: string,
  subject: string,
  files: string[],
  body = '',
): GitCommit {
  return {
    hash,
    shortHash: hash.slice(0, 7),
    subject,
    body,
    message: body ? `${subject}\n\n${body}` : subject,
    authorName: 'Test User',
    authorEmail: 'test@example.com',
    authorDate: '2026-12-30T10:00:00Z',
    files,
  };
}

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

function createSampleWorkspaces() {
  return buildWorkspaceGraph([
    makeRaw('packages/shared', { name: '@sakura/shared' }),
    makeRaw('packages/db', {
      name: '@sakura/db',
      dependencies: { '@sakura/shared': 'workspace:*' },
    }),
    makeRaw('packages/ui', {
      name: '@sakura/ui',
      dependencies: { '@sakura/shared': 'workspace:*' },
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
      version: '0.2.0',
      dependencies: { '@sakura/ui': 'workspace:*' },
    }),
    makeRaw('apps/admin-web', {
      name: '@sakura/admin-web',
      dependencies: {
        '@sakura/shared': 'workspace:*',
        '@sakura/ui': 'workspace:*',
      },
    }),
    makeRaw('apps/docs', { name: '@sakura/docs' }),
  ]);
}

describe('computeNextSemver', () => {
  it('increments patch, minor, and major from pre-1.0 and 1.x versions', () => {
    expect(computeNextSemver('0.1.0', 'patch')).toBe('0.1.1');
    expect(computeNextSemver('0.1.0', 'minor')).toBe('0.2.0');
    expect(computeNextSemver('0.1.0', 'major')).toBe('1.0.0');
    expect(computeNextSemver('0.2.0', 'patch')).toBe('0.2.1');
    expect(computeNextSemver('1.4.2', 'minor')).toBe('1.5.0');
  });

  it('throws on invalid semver strings', () => {
    expect(() => computeNextSemver('not-semver', 'patch')).toThrow();
  });
});

describe('maxBumpType', () => {
  it('follows precedence major > minor > patch > null', () => {
    expect(maxBumpType(null, null)).toBeNull();
    expect(maxBumpType('patch', null)).toBe('patch');
    expect(maxBumpType(null, 'patch')).toBe('patch');
    expect(maxBumpType('patch', 'minor')).toBe('minor');
    expect(maxBumpType('minor', 'patch')).toBe('minor');
    expect(maxBumpType('minor', 'major')).toBe('major');
    expect(maxBumpType('major', 'patch')).toBe('major');
  });
});

describe('filterCommitsForWorkspace', () => {
  it('matches only paths strictly inside relDir and ignores release commits', () => {
    const commits = [
      makeCommit('aaaaaaa', 'feat(api): add endpoint', ['apps/api/src/index.ts']),
      makeCommit('bbbbbbb', 'feat(api-v2): other app', ['apps/api-v2/src/index.ts']),
      makeCommit('ccccccc', 'fix: nested file', ['apps\\api\\src\\win.ts']),
      makeCommit('ddddddd', 'chore(release): release api-v0.2.0 [skip ci]', [
        'apps/api/package.json',
      ]),
      makeCommit('eeeeeee', 'docs: update root readme', ['README.md']),
    ];

    const filtered = filterCommitsForWorkspace(commits, 'apps/api');
    expect(filtered.map((c) => c.hash)).toEqual(['aaaaaaa', 'ccccccc']);
  });
});

describe('planMonorepoReleases', () => {
  it('bumps only the workspace with a direct feat commit', () => {
    const workspaces = createSampleWorkspaces();
    const apiCommit = makeCommit('1111111', 'feat(api): add health endpoint', [
      'apps/api/src/health.ts',
    ]);
    const baselines = new Map<string, WorkspaceBaseline>(
      workspaces.map((ws) => [
        ws.name,
        {
          baseVersion: ws.version,
          baseTag: ws.slug === 'landing' ? 'landing-v0.2.0' : null,
          baseCommitSha: '0000000',
          commits: ws.name === '@sakura/api' ? [apiCommit] : [],
        },
      ]),
    );
    const directBumps = new Map<string, BumpType | null>([['@sakura/api', 'minor']]);
    const directCommits = new Map<string, GitCommit[]>([['@sakura/api', [apiCommit]]]);

    const releases = planMonorepoReleases({
      workspaces,
      baselines,
      directBumps,
      directCommits,
    });

    expect(releases).toHaveLength(1);
    expect(releases[0]).toMatchObject({
      workspace: { name: '@sakura/api' },
      baseVersion: '0.1.0',
      nextVersion: '0.2.0',
      nextTag: 'api-v0.2.0',
      bump: 'minor',
      directBump: 'minor',
      dependencyBumps: [],
    });
  });

  it('bumps multiple workspaces independently when a single commit touches both', () => {
    const workspaces = createSampleWorkspaces();
    const sharedCommit = makeCommit('2222222', 'feat: disable password login', [
      'apps/api/src/auth.ts',
      'apps/admin-web/src/login.tsx',
      'apps/docs/src/auth.md',
    ]);
    const baselines = new Map<string, WorkspaceBaseline>(
      workspaces.map((ws) => [
        ws.name,
        {
          baseVersion: ws.version,
          baseTag: null,
          baseCommitSha: '0000000',
          commits: [],
        },
      ]),
    );
    const directBumps = new Map<string, BumpType | null>([
      ['@sakura/api', 'minor'],
      ['@sakura/admin-web', 'minor'],
      ['@sakura/docs', 'minor'],
    ]);
    const directCommits = new Map<string, GitCommit[]>([
      ['@sakura/api', [sharedCommit]],
      ['@sakura/admin-web', [sharedCommit]],
      ['@sakura/docs', [sharedCommit]],
    ]);

    const releases = planMonorepoReleases({
      workspaces,
      baselines,
      directBumps,
      directCommits,
    });

    expect(releases.map((r) => r.nextTag).sort()).toEqual([
      'admin-web-v0.2.0',
      'api-v0.2.0',
      'docs-v0.2.0',
    ]);
  });

  it('cascades patch bumps transitively from shared packages to dependents', () => {
    const workspaces = createSampleWorkspaces();
    const sharedFix = makeCommit('3333333', 'fix(shared): fix date helper', [
      'packages/shared/src/date.ts',
    ]);
    const baselines = new Map<string, WorkspaceBaseline>(
      workspaces.map((ws) => [
        ws.name,
        {
          baseVersion: ws.version,
          baseTag: ws.slug === 'landing' ? 'landing-v0.2.0' : null,
          baseCommitSha: '0000000',
          commits: [],
        },
      ]),
    );
    const directBumps = new Map<string, BumpType | null>([['@sakura/shared', 'patch']]);
    const directCommits = new Map<string, GitCommit[]>([['@sakura/shared', [sharedFix]]]);

    const releases = planMonorepoReleases({
      workspaces,
      baselines,
      directBumps,
      directCommits,
    });

    const byTag = new Map(releases.map((r) => [r.workspace.slug, r]));
    expect(byTag.has('docs')).toBe(false);
    expect(byTag.get('shared')?.nextTag).toBe('shared-v0.1.1');
    expect(byTag.get('db')?.nextTag).toBe('db-v0.1.1');
    expect(byTag.get('ui')?.nextTag).toBe('ui-v0.1.1');
    expect(byTag.get('landing')?.nextTag).toBe('landing-v0.2.1');
    expect(byTag.get('landing')?.directBump).toBeNull();
    expect(byTag.get('landing')?.dependencyBumps.map((d) => d.name)).toEqual(['@sakura/ui']);
    expect(byTag.get('admin-web')?.nextTag).toBe('admin-web-v0.1.1');
    expect(byTag.get('admin-web')?.dependencyBumps.map((d) => d.name)).toEqual([
      '@sakura/shared',
      '@sakura/ui',
    ]);
    expect(byTag.get('api')?.nextTag).toBe('api-v0.1.1');
  });

  it('keeps the higher direct minor bump when a dependency also gets a patch bump', () => {
    const workspaces = createSampleWorkspaces();
    const dbFix = makeCommit('4444444', 'fix(db): default uuid', ['packages/db/src/auth.ts']);
    const apiFeat = makeCommit('5555555', 'feat(api): oauth login', ['apps/api/src/oauth.ts']);
    const baselines = new Map<string, WorkspaceBaseline>(
      workspaces.map((ws) => [
        ws.name,
        {
          baseVersion: ws.version,
          baseTag: null,
          baseCommitSha: '0000000',
          commits: [],
        },
      ]),
    );
    const directBumps = new Map<string, BumpType | null>([
      ['@sakura/db', 'patch'],
      ['@sakura/api', 'minor'],
    ]);
    const directCommits = new Map<string, GitCommit[]>([
      ['@sakura/db', [dbFix]],
      ['@sakura/api', [apiFeat]],
    ]);

    const releases = planMonorepoReleases({
      workspaces,
      baselines,
      directBumps,
      directCommits,
    });

    const api = releases.find((r) => r.workspace.slug === 'api');
    expect(api).toMatchObject({
      bump: 'minor',
      directBump: 'minor',
      nextTag: 'api-v0.2.0',
    });
    expect(api?.dependencyBumps.map((d) => d.tag)).toEqual(['db-v0.1.1']);
  });

  it('produces no releases for chore/docs/refactor commits without breaking changes', () => {
    const workspaces = createSampleWorkspaces();
    const baselines = new Map<string, WorkspaceBaseline>(
      workspaces.map((ws) => [
        ws.name,
        { baseVersion: ws.version, baseTag: null, baseCommitSha: '0000000', commits: [] },
      ]),
    );
    const releases = planMonorepoReleases({
      workspaces,
      baselines,
      directBumps: new Map(),
      directCommits: new Map(),
    });
    expect(releases).toEqual([]);
  });
});

describe('formatting helpers', () => {
  it('formats release notes for cascade-only and combined releases', () => {
    const workspaces = createSampleWorkspaces();
    const landing = workspaces.find((ws) => ws.slug === 'landing')!;
    const cascadeOnly = {
      workspace: landing,
      baseVersion: '0.2.0',
      baseTag: 'landing-v0.2.0',
      nextVersion: '0.2.1',
      nextTag: 'landing-v0.2.1',
      bump: 'patch' as const,
      directBump: null,
      directCommits: [],
      dependencyBumps: [
        {
          name: '@sakura/ui',
          slug: 'ui',
          fromVersion: '0.1.0',
          toVersion: '0.2.0',
          tag: 'ui-v0.2.0',
          bump: 'minor' as const,
        },
      ],
    };

    const notes = formatWorkspaceReleaseNotes(cascadeOnly, '', '2026-12-30');
    expect(notes).toContain('## 0.2.1 (2026-12-30)');
    expect(notes).toContain('### Internal Workspace Dependencies');
    expect(notes).toContain('`@sakura/ui`');
    expect(notes).toContain('`0.1.0` → `0.2.0`');

    const combined = formatWorkspaceReleaseNotes(
      cascadeOnly,
      '## 0.2.1 (2026-12-30)\n\n### Bug Fixes\n\n* fix header',
      '2026-12-30',
    );
    expect(combined).toContain('### Bug Fixes');
    expect(combined).toContain('### Internal Workspace Dependencies');
  });

  it('prepends changelog sections safely without losing history or duplicating', () => {
    const first = prependChangelog(null, '## 0.1.1 (2026-12-30)\n\n* fix A');
    expect(first).toBe('# Changelog\n\n## 0.1.1 (2026-12-30)\n\n* fix A\n');

    const second = prependChangelog(first, '## 0.2.0 (2026-12-31)\n\n* feat B');
    expect(second).toBe(
      '# Changelog\n\n## 0.2.0 (2026-12-31)\n\n* feat B\n\n## 0.1.1 (2026-12-30)\n\n* fix A\n',
    );

    const deduped = prependChangelog(second, '## 0.2.0 (2026-12-31)\n\n* feat B');
    expect(deduped).toBe(second);
  });

  it('formats single and multi-workspace release commit messages without [skip ci]', () => {
    const workspaces = createSampleWorkspaces();
    const api = workspaces.find((ws) => ws.slug === 'api')!;
    const docs = workspaces.find((ws) => ws.slug === 'docs')!;

    const apiRelease = {
      workspace: api,
      baseVersion: '0.1.0',
      baseTag: null,
      nextVersion: '0.2.0',
      nextTag: 'api-v0.2.0',
      bump: 'minor' as const,
      directBump: 'minor' as const,
      directCommits: [],
      dependencyBumps: [],
      notes: '',
    };
    const docsRelease = {
      workspace: docs,
      baseVersion: '0.1.0',
      baseTag: null,
      nextVersion: '0.1.1',
      nextTag: 'docs-v0.1.1',
      bump: 'patch' as const,
      directBump: 'patch' as const,
      directCommits: [],
      dependencyBumps: [],
      notes: '',
    };

    expect(formatReleaseCommitMessage([apiRelease])).toBe(
      'chore(release): release api-v0.2.0',
    );

    const multi = formatReleaseCommitMessage([apiRelease, docsRelease]);
    expect(multi).toContain('chore(release): release 2 workspaces');
    expect(multi).not.toContain('[skip ci]');
    expect(multi).toContain('- api-v0.2.0');
    expect(multi).toContain('- docs-v0.1.1');
  });

  it('appends [skip tests] without [skip ci] when skipTests option is enabled', () => {
    const workspaces = createSampleWorkspaces();
    const api = workspaces.find((ws) => ws.slug === 'api')!;
    const docs = workspaces.find((ws) => ws.slug === 'docs')!;

    const apiRelease = {
      workspace: api,
      baseVersion: '0.1.0',
      baseTag: null,
      nextVersion: '0.2.0',
      nextTag: 'api-v0.2.0',
      bump: 'minor' as const,
      directBump: 'minor' as const,
      directCommits: [],
      dependencyBumps: [],
      notes: '',
    };
    const docsRelease = {
      workspace: docs,
      baseVersion: '0.1.0',
      baseTag: null,
      nextVersion: '0.1.1',
      nextTag: 'docs-v0.1.1',
      bump: 'patch' as const,
      directBump: 'patch' as const,
      directCommits: [],
      dependencyBumps: [],
      notes: '',
    };

    expect(formatReleaseCommitMessage([apiRelease], { skipTests: true })).toBe(
      'chore(release): release api-v0.2.0 [skip tests]',
    );

    const multi = formatReleaseCommitMessage([apiRelease, docsRelease], { skipTests: true });
    expect(multi).toContain('chore(release): release 2 workspaces [skip tests]');
    expect(multi).not.toContain('[skip ci]');
    expect(multi).toContain('- api-v0.2.0');
    expect(multi).toContain('- docs-v0.1.1');

    // Release commit with [skip tests] must still be filtered out from future workspace diffs
    const filtered = filterCommitsForWorkspace(
      [
        makeCommit('fffffff', 'chore(release): release api-v0.2.0 [skip tests]', [
          'apps/api/package.json',
        ]),
      ],
      'apps/api',
    );
    expect(filtered).toEqual([]);
  });

  it('builds GitHub Actions outputs and Markdown summary table', () => {
    const workspaces = createSampleWorkspaces();
    const api = workspaces.find((ws) => ws.slug === 'api')!;
    const releases = [
      {
        workspace: api,
        baseVersion: '0.1.0',
        baseTag: null,
        nextVersion: '0.2.0',
        nextTag: 'api-v0.2.0',
        bump: 'minor' as const,
        directBump: 'minor' as const,
        directCommits: [],
        dependencyBumps: [],
        notes: '',
      },
    ];

    const outputs = buildGitHubOutputs(workspaces, releases);
    expect(outputs.has_releases).toBe('true');
    expect(outputs.api_released).toBe('true');
    expect(outputs.admin_web_released).toBe('false');
    expect(outputs.landing_released).toBe('false');
    expect(JSON.parse(outputs.released_json!)).toEqual([
      {
        name: '@sakura/api',
        slug: 'api',
        tag: 'api-v0.2.0',
        version: '0.2.0',
        bump: 'minor',
      },
    ]);

    const summary = formatReleaseSummaryMarkdown(releases);
    expect(summary).toContain('| `@sakura/api` | `0.1.0` → `0.2.0` |');
    expect(formatReleaseSummaryMarkdown([])).toContain('No workspaces required a release');
  });
});
