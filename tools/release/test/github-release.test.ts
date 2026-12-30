import { describe, expect, it, vi } from 'vitest';
import {
  createGitHubReleases,
  normalizeRepositoryUrl,
  parseGitHubOwnerRepo,
} from '../src/github-release.js';
import type { PlannedWorkspaceRelease } from '../src/types.js';

function makeRelease(tag: string, version: string, notes: string): PlannedWorkspaceRelease {
  return {
    workspace: {
      name: '@sakura/api',
      slug: 'api',
      relDir: 'apps/api',
      absDir: '/repo/apps/api',
      version: '0.1.0',
      tagPrefix: 'api-v',
      enabled: true,
      internalDeps: [],
    },
    baseVersion: '0.1.0',
    baseTag: null,
    nextVersion: version,
    nextTag: tag,
    bump: 'minor',
    directBump: 'minor',
    directCommits: [],
    dependencyBumps: [],
    notes,
  };
}

describe('normalizeRepositoryUrl', () => {
  it('converts SSH and HTTPS git remote URLs to clean HTTPS URLs', () => {
    expect(normalizeRepositoryUrl('git@github.com:jeffreycahyono/sakura.git')).toBe(
      'https://github.com/jeffreycahyono/sakura',
    );
    expect(normalizeRepositoryUrl('ssh://git@github.com/jeffreycahyono/sakura.git')).toBe(
      'https://github.com/jeffreycahyono/sakura',
    );
    expect(normalizeRepositoryUrl('https://github.com/jeffreycahyono/sakura.git')).toBe(
      'https://github.com/jeffreycahyono/sakura',
    );
    expect(normalizeRepositoryUrl('https://github.com/jeffreycahyono/sakura')).toBe(
      'https://github.com/jeffreycahyono/sakura',
    );
  });
});

describe('parseGitHubOwnerRepo', () => {
  it('extracts owner and repo from SSH and HTTPS URLs', () => {
    expect(parseGitHubOwnerRepo('git@github.com:jeffreycahyono/sakura.git')).toEqual({
      owner: 'jeffreycahyono',
      repo: 'sakura',
    });
    expect(parseGitHubOwnerRepo('https://github.com/jeffreycahyono/sakura')).toEqual({
      owner: 'jeffreycahyono',
      repo: 'sakura',
    });
  });

  it('returns null for non-GitHub URLs', () => {
    expect(parseGitHubOwnerRepo('https://gitlab.com/org/repo.git')).toBeNull();
    expect(parseGitHubOwnerRepo('')).toBeNull();
  });
});

describe('createGitHubReleases', () => {
  it('posts each release to the GitHub REST API and returns created statuses', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ id: 1, html_url: 'https://github.com/a/b/releases/tag/api-v0.2.0' }), {
        status: 201,
        headers: { 'content-type': 'application/json' },
      }),
    );

    const results = await createGitHubReleases({
      owner: 'jeffreycahyono',
      repo: 'sakura',
      token: 'ghp_test',
      releases: [makeRelease('api-v0.2.0', '0.2.0', '## 0.2.0\n\n* feat')],
      fetchImpl: fetchMock,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.github.com/repos/jeffreycahyono/sakura/releases');
    expect(init?.method).toBe('POST');
    expect(JSON.parse(String(init?.body))).toMatchObject({
      tag_name: 'api-v0.2.0',
      name: '@sakura/api v0.2.0',
      body: '## 0.2.0\n\n* feat',
      draft: false,
      prerelease: false,
    });
    expect(results).toEqual([{ tag: 'api-v0.2.0', status: 'created' }]);
  });

  it('handles 422 already_exists gracefully without throwing', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          message: 'Validation Failed',
          errors: [{ resource: 'Release', code: 'already_exists', field: 'tag_name' }],
        }),
        { status: 422, headers: { 'content-type': 'application/json' } },
      ),
    );

    const results = await createGitHubReleases({
      owner: 'jeffreycahyono',
      repo: 'sakura',
      token: 'ghp_test',
      releases: [makeRelease('api-v0.2.0', '0.2.0', '## 0.2.0')],
      fetchImpl: fetchMock,
    });

    expect(results).toEqual([{ tag: 'api-v0.2.0', status: 'already_exists' }]);
  });

  it('throws on non-retryable API errors', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Bad credentials' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      }),
    );

    await expect(
      createGitHubReleases({
        owner: 'jeffreycahyono',
        repo: 'sakura',
        token: 'bad_token',
        releases: [makeRelease('api-v0.2.0', '0.2.0', '## 0.2.0')],
        fetchImpl: fetchMock,
      }),
    ).rejects.toThrow(/401/);
  });
});
