import type { RawWorkspace, WorkspaceInfo } from './types.js';

/**
 * Normalizes a workspace-relative path to POSIX format without leading `./` or trailing `/`.
 */
export function normalizeRelDir(relDir: string): string {
  return relDir
    .replaceAll('\\', '/')
    .replace(/^\.\//, '')
    .replace(/\/+$/, '');
}

/**
 * Derives a GitHub Actions output key from a workspace slug (e.g. `admin-web` -> `admin_web_released`).
 */
export function toOutputKey(slug: string): string {
  return `${slug.replaceAll(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase()}_released`;
}

/**
 * Parses the `packages:` list from `pnpm-workspace.yaml` without external YAML dependencies.
 */
export function parsePnpmWorkspacePatterns(yamlContent: string): string[] {
  const patterns: string[] = [];
  const lines = yamlContent.split(/\r?\n/);
  let inPackages = false;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    if (!rawLine.startsWith(' ') && !rawLine.startsWith('\t')) {
      inPackages = /^packages\s*:/.test(trimmed);
      continue;
    }

    if (!inPackages) {
      continue;
    }

    const match = /^-\s+(.+)$/.exec(trimmed);
    if (!match || !match[1]) {
      continue;
    }

    const value = match[1].trim().replace(/^(['"])(.*)\1$/, '$2').trim();
    if (value) {
      patterns.push(normalizeRelDir(value));
    }
  }

  return patterns;
}

/**
 * Builds normalized workspace metadata and internal dependency edges from raw package.json files.
 */
export function buildWorkspaceGraph(rawWorkspaces: RawWorkspace[]): WorkspaceInfo[] {
  const names = new Set(rawWorkspaces.map((entry) => entry.pkg.name));
  const seenTagPrefixes = new Map<string, string>();

  const workspaces: WorkspaceInfo[] = rawWorkspaces.map((entry) => {
    const relDir = normalizeRelDir(entry.relDir);
    const parts = relDir.split('/');
    const slug = parts[parts.length - 1] ?? entry.pkg.name;
    const tagPrefix = entry.pkg.sakuraRelease?.tagPrefix ?? `${slug}-v`;
    const enabled = entry.pkg.sakuraRelease?.enabled !== false;

    if (enabled) {
      const existingOwner = seenTagPrefixes.get(tagPrefix);
      if (existingOwner) {
        throw new Error(
          `Duplicate tag prefix "${tagPrefix}" configured for both "${existingOwner}" and "${entry.pkg.name}".`,
        );
      }
      seenTagPrefixes.set(tagPrefix, entry.pkg.name);
    }

    const depRecords = [
      entry.pkg.dependencies,
      entry.pkg.peerDependencies,
      entry.pkg.optionalDependencies,
    ];
    const internalDepSet = new Set<string>();
    for (const record of depRecords) {
      if (!record) continue;
      for (const depName of Object.keys(record)) {
        if (depName !== entry.pkg.name && names.has(depName)) {
          internalDepSet.add(depName);
        }
      }
    }

    return {
      name: entry.pkg.name,
      slug,
      relDir,
      absDir: entry.absDir,
      version: entry.pkg.version,
      tagPrefix,
      enabled,
      internalDeps: [...internalDepSet].sort((a, b) => a.localeCompare(b)),
    };
  });

  return workspaces.sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Sorts workspaces in deterministic topological order so dependencies always precede dependents.
 * Throws a descriptive error if a cycle exists.
 */
export function topoSortWorkspaces(workspaces: WorkspaceInfo[]): WorkspaceInfo[] {
  const byName = new Map<string, WorkspaceInfo>(workspaces.map((ws) => [ws.name, ws]));
  const state = new Map<string, 'visiting' | 'visited'>();
  const stack: string[] = [];
  const result: WorkspaceInfo[] = [];

  const sortedNames = [...byName.keys()].sort((a, b) => a.localeCompare(b));

  function visit(name: string): void {
    const currentState = state.get(name);
    if (currentState === 'visited') return;
    if (currentState === 'visiting') {
      const cycleStart = stack.indexOf(name);
      const cyclePath = [...stack.slice(cycleStart), name].join(' -> ');
      throw new Error(`Cyclic internal workspace dependency detected: ${cyclePath}`);
    }

    const ws = byName.get(name);
    if (!ws) return;

    state.set(name, 'visiting');
    stack.push(name);

    const deps = [...ws.internalDeps].sort((a, b) => a.localeCompare(b));
    for (const depName of deps) {
      if (byName.has(depName)) {
        visit(depName);
      }
    }

    stack.pop();
    state.set(name, 'visited');
    result.push(ws);
  }

  for (const name of sortedNames) {
    visit(name);
  }

  return result;
}
