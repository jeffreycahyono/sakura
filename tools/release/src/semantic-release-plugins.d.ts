declare module '@semantic-release/commit-analyzer' {
  export interface SemanticCommitInput {
    hash: string;
    message: string;
    subject?: string;
    body?: string;
    commit?: {
      long: string;
      short: string;
    };
    author?: {
      name: string;
      email: string;
      date: string;
    };
    committer?: {
      name: string;
      email: string;
      date: string;
    };
  }

  export interface SemanticLogger {
    log: (...args: unknown[]) => void;
    error: (...args: unknown[]) => void;
  }

  export interface CommitAnalyzerConfig {
    preset?: string;
    presetConfig?: {
      types?: Array<{
        type: string;
        section?: string;
        hidden?: boolean;
      }>;
    };
    releaseRules?: Array<Record<string, unknown>>;
    parserOpts?: Record<string, unknown>;
  }

  export interface CommitAnalyzerContext {
    cwd: string;
    commits: SemanticCommitInput[];
    logger: SemanticLogger;
  }

  export function analyzeCommits(
    pluginConfig: CommitAnalyzerConfig,
    context: CommitAnalyzerContext,
  ): Promise<'patch' | 'minor' | 'major' | null | undefined>;
}

declare module '@semantic-release/release-notes-generator' {
  import type {
    CommitAnalyzerConfig,
    SemanticCommitInput,
    SemanticLogger,
  } from '@semantic-release/commit-analyzer';

  export interface ReleaseNotesContext {
    cwd: string;
    commits: SemanticCommitInput[];
    logger: SemanticLogger;
    options: {
      repositoryUrl: string;
    };
    lastRelease: {
      version: string;
      gitTag: string;
      gitHead: string;
    };
    nextRelease: {
      version: string;
      gitTag: string;
      type: 'patch' | 'minor' | 'major';
    };
  }

  export interface ReleaseNotesConfig extends CommitAnalyzerConfig {
    writerOpts?: Record<string, unknown>;
  }

  export function generateNotes(
    pluginConfig: ReleaseNotesConfig,
    context: ReleaseNotesContext,
  ): Promise<string>;
}
