import semver from 'semver';
import type {
  BumpType,
  DependencyBump,
  GitCommit,
  PlannedWorkspaceRelease,
  ReleasedWorkspaceSummary,
  WorkspaceBaseline,
  WorkspaceInfo,
} from './types.js';
import { normalizeRelDir, topoSortWorkspaces, toOutputKey } from './workspace-graph.js';

const BUMP_RANK: Record<BumpType, number> = {
  patch: 1,
  minor: 2,
  major: 3,
};

const RELEASE_COMMIT_RE = /^chore\(release\):/i;

/**
 * Computes the next semantic version for a given bump level.
 */
export function computeNextSemver(currentVersion: string, bump: BumpType): string {
  if (!semver.valid(currentVersion)) {
    throw new Error(`Invalid semver version "${currentVersion}".`);
  }
  const next = semver.inc(currentVersion, bump);
  if (!next) {
    throw new Error(`Failed to increment "${currentVersion}" with bump "${bump}".`);
  }
  return next;
}

/**
 * Returns the higher-precedence bump type (major > minor > patch > null).
 */
export function maxBumpType(a: BumpType | null, b: BumpType | null): BumpType | null {
  if (!a) return b;
  if (!b) return a;
  return BUMP_RANK[a] >= BUMP_RANK[b] ? a : b;
}

/**
 * Identifies automated release commits so they do not re-trigger releases.
 */
export function isReleaseCommitMessage(message: string): boolean {
  const firstLine = message.split(/\r?\n/, 1)[0] ?? '';
  return RELEASE_COMMIT_RE.test(firstLine.trim());
}

/**
 * Filters commits to those modifying files strictly under `<relDir>/`, excluding release commits.
 */
export function filterCommitsForWorkspace(commits: GitCommit[], relDir: string): GitCommit[] {
  const normalizedPrefix = `${normalizeRelDir(relDir)}/`;
  return commits.filter((commit) => {
    if (isReleaseCommitMessage(commit.subject)) {
      return false;
    }
    return commit.files.some((file) => {
      const normalizedFile = file.replaceAll('\\', '/').replace(/^\.\//, '');
      return normalizedFile.startsWith(normalizedPrefix);
    });
  });
}

export interface PlanMonorepoReleasesInput {
  workspaces: WorkspaceInfo[];
  baselines: Map<string, WorkspaceBaseline>;
  directBumps: Map<string, BumpType | null>;
  directCommits: Map<string, GitCommit[]>;
}

/**
 * Plans independent workspace releases in topological order, cascading a `patch` bump
 * to dependents whenever an internal dependency releases.
 */
export function planMonorepoReleases(
  input: PlanMonorepoReleasesInput,
): PlannedWorkspaceRelease[] {
  const sorted = topoSortWorkspaces(input.workspaces);
  const plannedByName = new Map<string, PlannedWorkspaceRelease>();
  const plannedList: PlannedWorkspaceRelease[] = [];

  for (const workspace of sorted) {
    if (!workspace.enabled) {
      continue;
    }

    const baseline = input.baselines.get(workspace.name);
    if (!baseline) {
      continue;
    }

    const dependencyBumps: DependencyBump[] = [];
    for (const depName of workspace.internalDeps) {
      const depRelease = plannedByName.get(depName);
      if (depRelease) {
        dependencyBumps.push({
          name: depRelease.workspace.name,
          slug: depRelease.workspace.slug,
          fromVersion: depRelease.baseVersion,
          toVersion: depRelease.nextVersion,
          tag: depRelease.nextTag,
          bump: depRelease.bump,
        });
      }
    }

    const directBump = input.directBumps.get(workspace.name) ?? null;
    const cascadeBump: BumpType | null = dependencyBumps.length > 0 ? 'patch' : null;
    const bump = maxBumpType(directBump, cascadeBump);

    if (!bump) {
      continue;
    }

    const nextVersion = computeNextSemver(baseline.baseVersion, bump);
    const nextTag = `${workspace.tagPrefix}${nextVersion}`;

    const release: PlannedWorkspaceRelease = {
      workspace,
      baseVersion: baseline.baseVersion,
      baseTag: baseline.baseTag,
      nextVersion,
      nextTag,
      bump,
      directBump,
      directCommits: input.directCommits.get(workspace.name) ?? [],
      dependencyBumps,
      notes: '',
    };

    plannedByName.set(workspace.name, release);
    plannedList.push(release);
  }

  return plannedList;
}

/**
 * Combines semantic-release generated notes with internal workspace dependency bump details.
 */
export function formatWorkspaceReleaseNotes(
  release: Omit<PlannedWorkspaceRelease, 'notes'>,
  generatedNotes: string,
  dateIso: string = new Date().toISOString().slice(0, 10),
): string {
  const baseBody = generatedNotes.trim();
  const header = baseBody || `## ${release.nextVersion} (${dateIso})`;

  if (release.dependencyBumps.length === 0) {
    return header;
  }

  const depLines = release.dependencyBumps.map(
    (dep) =>
      `* **\`${dep.name}\`**: \`${dep.fromVersion}\` → \`${dep.toVersion}\` (${dep.tag}, ${dep.bump})`,
  );

  return `${header}\n\n### Internal Workspace Dependencies\n\n${depLines.join('\n')}`;
}

/**
 * Prepends a new release section right under `# Changelog` without losing older entries
 * or duplicating an identical top heading.
 */
export function prependChangelog(existingContent: string | null, sectionMarkdown: string): string {
  const section = sectionMarkdown.trim();
  if (!existingContent || !existingContent.trim()) {
    return `# Changelog\n\n${section}\n`;
  }

  const normalized = existingContent.replace(/\r\n/g, '\n');
  const firstSectionLine = section.split('\n', 1)[0]?.trim() ?? '';
  if (firstSectionLine && normalized.includes(firstSectionLine)) {
    return normalized.endsWith('\n') ? normalized : `${normalized}\n`;
  }

  const headingMatch = /^#\s+Changelog\s*\n+/i.exec(normalized);
  if (headingMatch) {
    const heading = headingMatch[0].trimEnd();
    const rest = normalized.slice(headingMatch[0].length).trimStart();
    return rest
      ? `${heading}\n\n${section}\n\n${rest.trimEnd()}\n`
      : `${heading}\n\n${section}\n`;
  }

  return `# Changelog\n\n${section}\n\n${normalized.trim()}\n`;
}

export interface FormatReleaseCommitMessageOptions {
  skipTests?: boolean;
}

/**
 * Formats the single atomic release commit message (no `[skip ci]` so pushing triggers CI deploy dispatch).
 * When `skipTests` is true, appends `[skip tests]` to instruct CI deploy workflows to skip test suites.
 */
export function formatReleaseCommitMessage(
  releases: PlannedWorkspaceRelease[],
  options: FormatReleaseCommitMessageOptions = {},
): string {
  const suffix = options.skipTests ? ' [skip tests]' : '';
  if (releases.length === 1 && releases[0]) {
    return `chore(release): release ${releases[0].nextTag}${suffix}`;
  }

  const bullets = releases.map((r) => `- ${r.nextTag} (${r.bump})`).join('\n');
  return `chore(release): release ${releases.length} workspaces${suffix}\n\n${bullets}`;
}

/**
 * Builds GitHub Actions output key-value pairs for downstream workflow jobs.
 */
export function buildGitHubOutputs(
  allWorkspaces: WorkspaceInfo[],
  releases: PlannedWorkspaceRelease[],
): Record<string, string> {
  const releasedSlugs = new Set(releases.map((r) => r.workspace.slug));
  const summary: ReleasedWorkspaceSummary[] = releases.map((r) => ({
    name: r.workspace.name,
    slug: r.workspace.slug,
    tag: r.nextTag,
    version: r.nextVersion,
    bump: r.bump,
  }));

  const outputs: Record<string, string> = {
    has_releases: releases.length > 0 ? 'true' : 'false',
    released_json: JSON.stringify(summary),
  };

  for (const ws of allWorkspaces) {
    outputs[toOutputKey(ws.slug)] = releasedSlugs.has(ws.slug) ? 'true' : 'false';
  }

  return outputs;
}

/**
 * Formats a concise Markdown table summarizing planned or executed releases.
 */
export function formatReleaseSummaryMarkdown(releases: PlannedWorkspaceRelease[]): string {
  if (releases.length === 0) {
    return 'No workspaces required a release.';
  }

  const rows = releases.map((r) => {
    const reasons: string[] = [];
    if (r.directBump) {
      reasons.push(`direct (${r.directBump}, ${r.directCommits.length} commit${r.directCommits.length === 1 ? '' : 's'})`);
    }
    if (r.dependencyBumps.length > 0) {
      reasons.push(`deps: ${r.dependencyBumps.map((d) => d.name).join(', ')}`);
    }
    return `| \`${r.workspace.name}\` | \`${r.baseVersion}\` → \`${r.nextVersion}\` | \`${r.bump}\` | \`${r.nextTag}\` | ${reasons.join('; ')} |`;
  });

  return [
    '| Workspace | Version | Bump | Tag | Reason |',
    '| :--- | :--- | :--- | :--- | :--- |',
    ...rows,
  ].join('\n');
}
