import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import semver from 'semver';
import { normalizeRepositoryUrl } from './github-release.js';
import { formatReleaseCommitMessage, prependChangelog } from './release-planner.js';
import type {
  GitCommit,
  PlannedWorkspaceRelease,
  RawWorkspace,
  WorkspaceInfo,
  WorkspacePackageJson,
} from './types.js';
import { buildWorkspaceGraph, parsePnpmWorkspacePatterns } from './workspace-graph.js';

function runGit(repoRoot: string, args: string[]): string {
  return execFileSync('git', args, {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function readWorkspacePackage(repoRoot: string, relDir: string): RawWorkspace | null {
  const absDir = resolve(repoRoot, relDir);
  const pkgPath = join(absDir, 'package.json');
  if (!existsSync(pkgPath)) {
    return null;
  }
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as WorkspacePackageJson;
  return { relDir, absDir, pkg };
}

/**
 * Discovers all workspaces matched by `pnpm-workspace.yaml` and builds their dependency graph.
 */
export function discoverWorkspaces(repoRoot: string): WorkspaceInfo[] {
  const yamlPath = join(repoRoot, 'pnpm-workspace.yaml');
  if (!existsSync(yamlPath)) {
    throw new Error(`Missing pnpm-workspace.yaml at ${yamlPath}.`);
  }

  const patterns = parsePnpmWorkspacePatterns(readFileSync(yamlPath, 'utf8'));
  const rawWorkspaces: RawWorkspace[] = [];
  const seenDirs = new Set<string>();

  for (const pattern of patterns) {
    if (pattern.endsWith('/*')) {
      const parentRel = pattern.slice(0, -2);
      const parentAbs = resolve(repoRoot, parentRel);
      if (!existsSync(parentAbs)) continue;

      const entries = readdirSync(parentAbs, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        const relDir = `${parentRel}/${entry.name}`;
        if (seenDirs.has(relDir)) continue;
        const raw = readWorkspacePackage(repoRoot, relDir);
        if (raw) {
          seenDirs.add(relDir);
          rawWorkspaces.push(raw);
        }
      }
      continue;
    }

    if (seenDirs.has(pattern)) continue;
    const raw = readWorkspacePackage(repoRoot, pattern);
    if (raw) {
      seenDirs.add(pattern);
      rawWorkspaces.push(raw);
    }
  }

  return buildWorkspaceGraph(rawWorkspaces);
}

/**
 * Finds the highest valid semver git tag reachable from HEAD matching `<tagPrefix><semver>`.
 */
export function getLastWorkspaceTag(
  repoRoot: string,
  tagPrefix: string,
): { tag: string; version: string; commitSha: string } | null {
  const output = runGit(repoRoot, ['tag', '--merged', 'HEAD', '--list', `${tagPrefix}*`]).trim();
  if (!output) {
    return null;
  }

  const candidates: Array<{ tag: string; version: string }> = [];
  for (const tag of output.split(/\r?\n/)) {
    const trimmed = tag.trim();
    if (!trimmed.startsWith(tagPrefix)) continue;
    const versionPart = trimmed.slice(tagPrefix.length);
    if (semver.valid(versionPart) && versionPart === semver.clean(versionPart)) {
      candidates.push({ tag: trimmed, version: versionPart });
    }
  }

  if (candidates.length === 0) {
    return null;
  }

  candidates.sort((a, b) => semver.rcompare(a.version, b.version));
  const best = candidates[0]!;
  const commitSha = runGit(repoRoot, ['rev-list', '-n', '1', best.tag]).trim();
  return {
    tag: best.tag,
    version: best.version,
    commitSha,
  };
}

/**
 * Finds the commit that originally added `<relDir>/package.json` (used as the baseline when untagged).
 */
export function getPackageCreationCommit(repoRoot: string, relDir: string): string | null {
  const pkgRelPath = `${relDir}/package.json`;
  const added = runGit(repoRoot, [
    'log',
    '--diff-filter=A',
    '--format=%H',
    '-n',
    '1',
    '--',
    pkgRelPath,
  ]).trim();
  if (added) {
    return added;
  }

  const oldest = runGit(repoRoot, ['log', '--reverse', '--format=%H', '--', pkgRelPath])
    .trim()
    .split(/\r?\n/)[0];
  return oldest || null;
}

/**
 * Returns commits in `(fromSha..toRef]` (or all commits up to `toRef` if `fromSha` is null),
 * enriched with changed file lists cached by commit hash.
 */
export function getCommitsInRange(
  repoRoot: string,
  fromSha: string | null,
  toRef: string,
  fileCache: Map<string, string[]>,
): GitCommit[] {
  const rangeArgs = fromSha ? [`${fromSha}..${toRef}`] : [toRef];
  const raw = runGit(repoRoot, [
    'log',
    ...rangeArgs,
    '--format=%x1e%H%x1f%h%x1f%s%x1f%b%x1f%an%x1f%ae%x1f%aI',
  ]);

  if (!raw.trim()) {
    return [];
  }

  const commits: GitCommit[] = [];
  for (const record of raw.split('\x1e')) {
    const trimmed = record.replace(/^\r?\n/, '');
    if (!trimmed) continue;

    const parts = trimmed.split('\x1f');
    const hash = parts[0]?.trim() ?? '';
    const shortHash = parts[1]?.trim() ?? '';
    const subject = parts[2]?.trim() ?? '';
    const body = (parts[3] ?? '').trim();
    const authorName = parts[4]?.trim() ?? '';
    const authorEmail = parts[5]?.trim() ?? '';
    const authorDate = parts[6]?.trim() ?? '';

    if (!hash) continue;

    let files = fileCache.get(hash);
    if (!files) {
      const filesRaw = runGit(repoRoot, [
        'diff-tree',
        '--no-commit-id',
        '--name-only',
        '-r',
        '--root',
        '-m',
        '--first-parent',
        hash,
      ]).trim();
      files = filesRaw ? filesRaw.split(/\r?\n/).filter(Boolean) : [];
      fileCache.set(hash, files);
    }

    commits.push({
      hash,
      shortHash,
      subject,
      body,
      message: body ? `${subject}\n\n${body}` : subject,
      authorName,
      authorEmail,
      authorDate,
      files,
    });
  }

  return commits;
}

/**
 * Returns the normalized HTTPS URL of the `origin` remote (or empty string if unavailable).
 */
export function getRepositoryUrl(repoRoot: string): string {
  try {
    const raw = runGit(repoRoot, ['remote', 'get-url', 'origin']).trim();
    return normalizeRepositoryUrl(raw);
  } catch {
    return '';
  }
}

/**
 * Returns the current HEAD commit SHA.
 */
export function getHeadCommitSha(repoRoot: string): string {
  return runGit(repoRoot, ['rev-parse', 'HEAD']).trim();
}

/**
 * Verifies the working tree has no staged or unstaged changes before mutating release files.
 */
export function assertCleanWorkingTree(repoRoot: string): void {
  const status = runGit(repoRoot, ['status', '--porcelain']).trim();
  if (status) {
    throw new Error(
      `Working tree is not clean. Commit or stash changes before releasing:\n${status}`,
    );
  }
}

/**
 * Writes updated `package.json` versions and prepends `CHANGELOG.md` entries for each released workspace.
 */
export function applyReleaseFileChanges(
  repoRoot: string,
  releases: PlannedWorkspaceRelease[],
): string[] {
  const modifiedFiles: string[] = [];

  for (const release of releases) {
    const pkgRelPath = `${release.workspace.relDir}/package.json`;
    const pkgAbsPath = join(repoRoot, pkgRelPath);
    const pkg = JSON.parse(readFileSync(pkgAbsPath, 'utf8')) as WorkspacePackageJson;
    pkg.version = release.nextVersion;
    writeFileSync(pkgAbsPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
    modifiedFiles.push(pkgRelPath);

    const changelogRelPath = `${release.workspace.relDir}/CHANGELOG.md`;
    const changelogAbsPath = join(repoRoot, changelogRelPath);
    const existing = existsSync(changelogAbsPath) ? readFileSync(changelogAbsPath, 'utf8') : null;
    const updated = prependChangelog(existing, release.notes);
    writeFileSync(changelogAbsPath, updated, 'utf8');
    modifiedFiles.push(changelogRelPath);
  }

  return modifiedFiles;
}

export interface CommitAndTagReleaseOptions {
  skipTests?: boolean;
}

/**
 * Creates a single atomic release commit and one annotated git tag per released workspace.
 */
export function commitAndTagRelease(
  repoRoot: string,
  releases: PlannedWorkspaceRelease[],
  modifiedFiles: string[],
  options: CommitAndTagReleaseOptions = {},
): void {
  for (const release of releases) {
    const existing = runGit(repoRoot, ['tag', '--list', release.nextTag]).trim();
    if (existing) {
      throw new Error(`Git tag "${release.nextTag}" already exists.`);
    }
  }

  runGit(repoRoot, ['add', '--', ...modifiedFiles]);
  runGit(repoRoot, [
    'commit',
    '-m',
    formatReleaseCommitMessage(releases, {
      ...(options.skipTests !== undefined ? { skipTests: options.skipTests } : {}),
    }),
  ]);

  for (const release of releases) {
    runGit(repoRoot, [
      'tag',
      '-a',
      release.nextTag,
      '-m',
      `Release ${release.workspace.name} ${release.nextVersion}`,
    ]);
  }
}

/**
 * Pushes HEAD and all newly created release tags in a single atomic push.
 */
export function pushRelease(repoRoot: string, tags: string[]): void {
  runGit(repoRoot, ['push', 'origin', 'HEAD', ...tags]);
}
