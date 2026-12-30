export type BumpType = 'patch' | 'minor' | 'major';

export interface SakuraReleaseConfig {
  tagPrefix?: string;
  enabled?: boolean;
}

export interface WorkspacePackageJson {
  name: string;
  version: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
  sakuraRelease?: SakuraReleaseConfig;
}

export interface RawWorkspace {
  relDir: string;
  absDir: string;
  pkg: WorkspacePackageJson;
}

export interface WorkspaceInfo {
  name: string;
  slug: string;
  relDir: string;
  absDir: string;
  version: string;
  tagPrefix: string;
  enabled: boolean;
  internalDeps: string[];
}

export interface GitCommit {
  hash: string;
  shortHash: string;
  subject: string;
  body: string;
  message: string;
  authorName: string;
  authorEmail: string;
  authorDate: string;
  files: string[];
}

export interface WorkspaceBaseline {
  baseVersion: string;
  baseTag: string | null;
  baseCommitSha: string | null;
  commits: GitCommit[];
}

export interface DependencyBump {
  name: string;
  slug: string;
  fromVersion: string;
  toVersion: string;
  tag: string;
  bump: BumpType;
}

export interface PlannedWorkspaceRelease {
  workspace: WorkspaceInfo;
  baseVersion: string;
  baseTag: string | null;
  nextVersion: string;
  nextTag: string;
  bump: BumpType;
  directBump: BumpType | null;
  directCommits: GitCommit[];
  dependencyBumps: DependencyBump[];
  notes: string;
}

export interface ReleasedWorkspaceSummary {
  name: string;
  slug: string;
  tag: string;
  version: string;
  bump: BumpType;
}
