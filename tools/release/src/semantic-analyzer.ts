import {
  analyzeCommits,
  type SemanticCommitInput,
  type SemanticLogger,
} from '@semantic-release/commit-analyzer';
import { generateNotes as generateSemanticNotes } from '@semantic-release/release-notes-generator';
import type { BumpType, GitCommit } from './types.js';

const CONVENTIONAL_PRESET = 'conventionalcommits';

const PRESET_CONFIG = {
  types: [
    { type: 'feat', section: 'Features' },
    { type: 'fix', section: 'Bug Fixes' },
    { type: 'perf', section: 'Performance Improvements' },
    { type: 'revert', section: 'Reverts' },
    { type: 'docs', hidden: true },
    { type: 'style', hidden: true },
    { type: 'chore', hidden: true },
    { type: 'refactor', hidden: true },
    { type: 'test', hidden: true },
    { type: 'build', hidden: true },
    { type: 'ci', hidden: true },
  ],
};

const silentLogger: SemanticLogger = {
  log: () => {},
  error: () => {},
};

function toSemanticCommits(commits: GitCommit[]): SemanticCommitInput[] {
  return commits.map((commit) => ({
    hash: commit.hash,
    message: commit.message,
    subject: commit.subject,
    body: commit.body,
    commit: {
      long: commit.hash,
      short: commit.shortHash,
    },
    author: {
      name: commit.authorName,
      email: commit.authorEmail,
      date: commit.authorDate,
    },
    committer: {
      name: commit.authorName,
      email: commit.authorEmail,
      date: commit.authorDate,
    },
  }));
}

export interface GenerateNotesParams {
  commits: GitCommit[];
  lastRelease: {
    version: string;
    gitTag: string;
    gitHead: string;
  };
  nextRelease: {
    version: string;
    gitTag: string;
    type: BumpType;
  };
}

export interface SemanticCommitAnalyzer {
  analyze(commits: GitCommit[]): Promise<BumpType | null>;
  generateNotes(params: GenerateNotesParams): Promise<string>;
}

/**
 * Adapter around `@semantic-release/commit-analyzer` and `@semantic-release/release-notes-generator`
 * using the `conventionalcommits` preset.
 */
export function createSemanticCommitAnalyzer(
  repositoryUrl: string,
  cwd: string,
): SemanticCommitAnalyzer {
  return {
    async analyze(commits: GitCommit[]): Promise<BumpType | null> {
      if (commits.length === 0) {
        return null;
      }

      const releaseType = await analyzeCommits(
        {
          preset: CONVENTIONAL_PRESET,
          presetConfig: PRESET_CONFIG,
        },
        {
          cwd,
          commits: toSemanticCommits(commits),
          logger: silentLogger,
        },
      );

      if (releaseType === 'major' || releaseType === 'minor' || releaseType === 'patch') {
        return releaseType;
      }
      return null;
    },

    async generateNotes(params: GenerateNotesParams): Promise<string> {
      if (params.commits.length === 0) {
        return '';
      }

      return generateSemanticNotes(
        {
          preset: CONVENTIONAL_PRESET,
          presetConfig: PRESET_CONFIG,
        },
        {
          cwd,
          commits: toSemanticCommits(params.commits),
          logger: silentLogger,
          options: { repositoryUrl },
          lastRelease: params.lastRelease,
          nextRelease: params.nextRelease,
        },
      );
    },
  };
}
