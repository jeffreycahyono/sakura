import { appendFileSync } from 'node:fs';
import {
  applyReleaseFileChanges,
  assertCleanWorkingTree,
  commitAndTagRelease,
  discoverWorkspaces,
  getCommitsInRange,
  getHeadCommitSha,
  getLastWorkspaceTag,
  getPackageCreationCommit,
  getRepositoryUrl,
  pushRelease,
} from './git-adapter.js';
import {
  createGitHubReleases,
  parseGitHubOwnerRepo,
  type GitHubReleaseResult,
} from './github-release.js';
import {
  buildGitHubOutputs,
  filterCommitsForWorkspace,
  formatReleaseSummaryMarkdown,
  formatWorkspaceReleaseNotes,
  planMonorepoReleases,
} from './release-planner.js';
import { createSemanticCommitAnalyzer } from './semantic-analyzer.js';
import type {
  BumpType,
  GitCommit,
  PlannedWorkspaceRelease,
  WorkspaceBaseline,
  WorkspaceInfo,
} from './types.js';

export interface RunMonorepoReleaseOptions {
  repoRoot: string;
  dryRun?: boolean;
  noPush?: boolean;
  noGitHubRelease?: boolean;
  skipTests?: boolean;
  filter?: string;
  githubToken?: string;
  githubOutputPath?: string;
  githubStepSummaryPath?: string;
  fetchImpl?: typeof fetch;
}

export interface RunMonorepoReleaseResult {
  workspaces: WorkspaceInfo[];
  releases: PlannedWorkspaceRelease[];
  summaryMarkdown: string;
  outputs: Record<string, string>;
  githubReleases: GitHubReleaseResult[];
  repositoryUrl: string;
}

function writeGitHubArtifacts(
  outputs: Record<string, string>,
  summaryMarkdown: string,
  outputPath?: string,
  summaryPath?: string,
): void {
  if (outputPath) {
    const lines = Object.entries(outputs).map(([key, value]) => `${key}=${value}`);
    appendFileSync(outputPath, `${lines.join('\n')}\n`, 'utf8');
  }

  if (summaryPath) {
    const heading = '## Monorepo Semantic Release Summary';
    appendFileSync(summaryPath, `${heading}\n\n${summaryMarkdown}\n`, 'utf8');
  }
}

/**
 * Orchestrates per-workspace change detection, semantic-release analysis,
 * dependency cascade planning, git commit/tag creation, GitHub Releases, and CI outputs.
 */
export async function runMonorepoRelease(
  options: RunMonorepoReleaseOptions,
): Promise<RunMonorepoReleaseResult> {
  const {
    repoRoot,
    dryRun = false,
    noPush = false,
    noGitHubRelease = false,
    skipTests = false,
    filter,
    githubToken = process.env.GITHUB_TOKEN,
    githubOutputPath = process.env.GITHUB_OUTPUT,
    githubStepSummaryPath = process.env.GITHUB_STEP_SUMMARY,
    fetchImpl,
  } = options;

  const allWorkspaces = discoverWorkspaces(repoRoot);
  const workspaces = filter
    ? allWorkspaces.filter((ws) => ws.slug === filter || ws.name === filter)
    : allWorkspaces;

  const repositoryUrl = getRepositoryUrl(repoRoot);
  const headSha = getHeadCommitSha(repoRoot);
  const analyzer = createSemanticCommitAnalyzer(repositoryUrl, repoRoot);

  const fileCache = new Map<string, string[]>();
  const baselines = new Map<string, WorkspaceBaseline>();
  const directCommitsMap = new Map<string, GitCommit[]>();
  const directBumpsMap = new Map<string, BumpType | null>();

  for (const workspace of workspaces) {
    if (!workspace.enabled) continue;

    const lastTag = getLastWorkspaceTag(repoRoot, workspace.tagPrefix);
    const baseVersion = lastTag ? lastTag.version : workspace.version;
    const baseCommitSha = lastTag
      ? lastTag.commitSha
      : getPackageCreationCommit(repoRoot, workspace.relDir);

    const commitsInRange = getCommitsInRange(repoRoot, baseCommitSha, 'HEAD', fileCache);
    const relevantCommits = filterCommitsForWorkspace(commitsInRange, workspace.relDir);
    const directBump = await analyzer.analyze(relevantCommits);

    baselines.set(workspace.name, {
      baseVersion,
      baseTag: lastTag ? lastTag.tag : null,
      baseCommitSha,
      commits: relevantCommits,
    });
    directCommitsMap.set(workspace.name, relevantCommits);
    directBumpsMap.set(workspace.name, directBump);
  }

  const releases = planMonorepoReleases({
    workspaces,
    baselines,
    directBumps: directBumpsMap,
    directCommits: directCommitsMap,
  });

  const dateIso = new Date().toISOString().slice(0, 10);
  for (const release of releases) {
    const baseline = baselines.get(release.workspace.name);
    const generatedNotes =
      release.directCommits.length > 0
        ? await analyzer.generateNotes({
            commits: release.directCommits,
            lastRelease: {
              version: release.baseVersion,
              gitTag: release.baseTag ?? '',
              gitHead: baseline?.baseCommitSha ?? '',
            },
            nextRelease: {
              version: release.nextVersion,
              gitTag: release.nextTag,
              type: release.bump,
            },
          })
        : '';

    release.notes = formatWorkspaceReleaseNotes(release, generatedNotes, dateIso);
  }

  const outputs = buildGitHubOutputs(allWorkspaces, releases);
  const summaryMarkdown = formatReleaseSummaryMarkdown(releases);
  let githubReleases: GitHubReleaseResult[] = [];

  if (!dryRun && releases.length > 0) {
    assertCleanWorkingTree(repoRoot);
    const modifiedFiles = applyReleaseFileChanges(repoRoot, releases);
    commitAndTagRelease(repoRoot, releases, modifiedFiles, { skipTests });

    if (!noPush) {
      pushRelease(
        repoRoot,
        releases.map((r) => r.nextTag),
      );
    }

    if (!noGitHubRelease && githubToken) {
      const ownerRepo = parseGitHubOwnerRepo(repositoryUrl);
      if (ownerRepo) {
        githubReleases = await createGitHubReleases({
          owner: ownerRepo.owner,
          repo: ownerRepo.repo,
          token: githubToken,
          releases,
          ...(fetchImpl ? { fetchImpl } : {}),
        });
      }
    } else if (!noGitHubRelease && !githubToken) {
      console.warn(
        `[release] GITHUB_TOKEN not set; skipping GitHub Release creation (HEAD was ${headSha.slice(0, 7)}).`,
      );
    }
  }

  writeGitHubArtifacts(outputs, summaryMarkdown, githubOutputPath, githubStepSummaryPath);

  return {
    workspaces: allWorkspaces,
    releases,
    summaryMarkdown,
    outputs,
    githubReleases,
    repositoryUrl,
  };
}
