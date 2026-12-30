import type { PlannedWorkspaceRelease } from './types.js';

export interface GitHubOwnerRepo {
  owner: string;
  repo: string;
}

export interface GitHubReleaseResult {
  tag: string;
  status: 'created' | 'already_exists';
}

export interface CreateGitHubReleasesOptions {
  owner: string;
  repo: string;
  token: string;
  releases: PlannedWorkspaceRelease[];
  fetchImpl?: typeof fetch;
}

/**
 * Normalizes a Git SSH or HTTPS remote URL to a clean HTTPS URL without trailing `.git`.
 */
export function normalizeRepositoryUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return '';
  }

  const sshMatch = /^git@([^:]+):(.+?)(?:\.git)?$/.exec(trimmed);
  if (sshMatch && sshMatch[1] && sshMatch[2]) {
    return `https://${sshMatch[1]}/${sshMatch[2]}`;
  }

  const sshProtoMatch = /^ssh:\/\/git@([^/]+)\/(.+?)(?:\.git)?$/.exec(trimmed);
  if (sshProtoMatch && sshProtoMatch[1] && sshProtoMatch[2]) {
    return `https://${sshProtoMatch[1]}/${sshProtoMatch[2]}`;
  }

  return trimmed.replace(/\.git$/, '').replace(/\/+$/, '');
}

/**
 * Extracts `{ owner, repo }` from a GitHub SSH or HTTPS URL. Returns null for non-GitHub remotes.
 */
export function parseGitHubOwnerRepo(rawUrl: string): GitHubOwnerRepo | null {
  const normalized = normalizeRepositoryUrl(rawUrl);
  const match = /^https:\/\/github\.com\/([^/]+)\/([^/]+)$/.exec(normalized);
  if (!match || !match[1] || !match[2]) {
    return null;
  }
  return {
    owner: match[1],
    repo: match[2],
  };
}

function isAlreadyExistsError(bodyText: string): boolean {
  try {
    const parsed = JSON.parse(bodyText) as {
      errors?: Array<{ code?: string }>;
    };
    return Array.isArray(parsed.errors)
      ? parsed.errors.some((err) => err.code === 'already_exists')
      : false;
  } catch {
    return false;
  }
}

/**
 * Publishes one GitHub Release per released workspace via the GitHub REST API.
 */
export async function createGitHubReleases(
  options: CreateGitHubReleasesOptions,
): Promise<GitHubReleaseResult[]> {
  const fetchFn = options.fetchImpl ?? fetch;
  const results: GitHubReleaseResult[] = [];
  const endpoint = `https://api.github.com/repos/${options.owner}/${options.repo}/releases`;

  for (const release of options.releases) {
    const response = await fetchFn(endpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${options.token}`,
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify({
        tag_name: release.nextTag,
        name: `${release.workspace.name} v${release.nextVersion}`,
        body: release.notes,
        draft: false,
        prerelease: false,
      }),
    });

    if (response.ok) {
      results.push({ tag: release.nextTag, status: 'created' });
      continue;
    }

    const bodyText = await response.text();
    if (response.status === 422 && isAlreadyExistsError(bodyText)) {
      results.push({ tag: release.nextTag, status: 'already_exists' });
      continue;
    }

    throw new Error(
      `Failed to create GitHub Release "${release.nextTag}" (HTTP ${response.status}): ${bodyText}`,
    );
  }

  return results;
}
