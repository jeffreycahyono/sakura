import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runMonorepoRelease } from '../src/runner.js';

function git(cwd: string, args: string[]): string {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function writeFile(root: string, relPath: string, content: string): void {
  const fullPath = join(root, relPath);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, content, 'utf8');
}

function writeJson(root: string, relPath: string, value: unknown): void {
  writeFile(root, relPath, `${JSON.stringify(value, null, 2)}\n`);
}

function readJson<T>(root: string, relPath: string): T {
  return JSON.parse(readFileSync(join(root, relPath), 'utf8')) as T;
}

function createTempMonorepo(): string {
  const dir = mkdtempSync(join(tmpdir(), 'sakura-release-test-'));
  git(dir, ['init', '-b', 'main']);
  git(dir, ['config', 'user.name', 'Test Bot']);
  git(dir, ['config', 'user.email', 'bot@sakuracenter.id']);
  git(dir, ['remote', 'add', 'origin', 'https://github.com/jeffreycahyono/sakura.git']);

  writeFile(dir, 'pnpm-workspace.yaml', 'packages:\n  - "apps/*"\n  - "packages/*"\n');
  writeJson(dir, 'packages/shared/package.json', {
    name: '@sakura/shared',
    version: '0.1.0',
    private: true,
  });
  writeJson(dir, 'packages/ui/package.json', {
    name: '@sakura/ui',
    version: '0.1.0',
    private: true,
    dependencies: { '@sakura/shared': 'workspace:*' },
  });
  writeJson(dir, 'apps/landing/package.json', {
    name: '@sakura/landing',
    version: '0.2.0',
    private: true,
    dependencies: { '@sakura/ui': 'workspace:*' },
  });
  writeJson(dir, 'apps/api/package.json', {
    name: '@sakura/api',
    version: '0.1.0',
    private: true,
    dependencies: { '@sakura/shared': 'workspace:*' },
  });
  writeJson(dir, 'apps/docs/package.json', {
    name: '@sakura/docs',
    version: '0.1.0',
    private: true,
  });

  writeFile(dir, 'packages/shared/src/index.ts', 'export const a = 1;\n');
  writeFile(dir, 'packages/ui/src/button.ts', 'export const Button = "v1";\n');
  writeFile(dir, 'apps/landing/src/index.ts', 'export const home = true;\n');
  writeFile(dir, 'apps/api/src/index.ts', 'export const api = true;\n');
  writeFile(dir, 'apps/docs/src/index.md', '# Docs\n');

  git(dir, ['add', '.']);
  git(dir, ['commit', '-m', 'feat: initial monorepo scaffold']);
  git(dir, ['tag', '-a', 'landing-v0.2.0', '-m', 'Release @sakura/landing 0.2.0']);

  return dir;
}

describe('runMonorepoRelease integration', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) {
        rmSync(dir, { recursive: true, force: true });
      }
    }
  });

  it('plans dry-run releases from untagged 0.1.0 baseline without mutating git or files', async () => {
    const repo = createTempMonorepo();
    tempDirs.push(repo);

    writeFile(repo, 'apps/api/src/auth.ts', 'export const auth = 1;\n');
    git(repo, ['add', '.']);
    git(repo, ['commit', '-m', 'fix(api): handle pool option']);

    writeFile(repo, 'apps/api/src/login.ts', 'export const login = "oauth";\n');
    writeFile(repo, 'apps/docs/src/oauth.md', '# OAuth\n');
    git(repo, ['add', '.']);
    git(repo, ['commit', '-m', 'feat: disable password login']);

    writeFile(repo, 'apps/landing/README.md', '# Landing notes\n');
    git(repo, ['add', '.']);
    git(repo, ['commit', '-m', 'chore(landing): update readme']);

    const headBefore = git(repo, ['rev-parse', 'HEAD']);
    const tagsBefore = git(repo, ['tag', '--list']);

    const result = await runMonorepoRelease({
      repoRoot: repo,
      dryRun: true,
      noPush: true,
      noGitHubRelease: true,
    });

    expect(result.releases.map((r) => r.nextTag).sort()).toEqual([
      'api-v0.2.0',
      'docs-v0.2.0',
    ]);
    expect(readJson<{ version: string }>(repo, 'apps/api/package.json').version).toBe('0.1.0');
    expect(readJson<{ version: string }>(repo, 'apps/docs/package.json').version).toBe('0.1.0');
    expect(git(repo, ['rev-parse', 'HEAD'])).toBe(headBefore);
    expect(git(repo, ['tag', '--list'])).toBe(tagsBefore);
  });

  it('commits version bumps, changelogs, and annotated tags atomically and is idempotent', async () => {
    const repo = createTempMonorepo();
    tempDirs.push(repo);

    writeFile(repo, 'apps/api/src/auth.ts', 'export const auth = 1;\n');
    git(repo, ['add', '.']);
    git(repo, ['commit', '-m', 'fix(api): handle pool option']);

    writeFile(repo, 'apps/api/src/login.ts', 'export const login = "oauth";\n');
    writeFile(repo, 'apps/docs/src/oauth.md', '# OAuth\n');
    git(repo, ['add', '.']);
    git(repo, ['commit', '-m', 'feat: disable password login']);

    const first = await runMonorepoRelease({
      repoRoot: repo,
      dryRun: false,
      noPush: true,
      noGitHubRelease: true,
    });

    expect(first.releases.map((r) => r.nextTag).sort()).toEqual([
      'api-v0.2.0',
      'docs-v0.2.0',
    ]);
    expect(readJson<{ version: string }>(repo, 'apps/api/package.json').version).toBe('0.2.0');
    expect(readJson<{ version: string }>(repo, 'apps/docs/package.json').version).toBe('0.2.0');
    expect(readFileSync(join(repo, 'apps/api/CHANGELOG.md'), 'utf8')).toContain('0.2.0');
    expect(readFileSync(join(repo, 'apps/docs/CHANGELOG.md'), 'utf8')).toContain('0.2.0');

    const headMsg = git(repo, ['log', '-1', '--format=%B']);
    expect(headMsg).not.toContain('[skip ci]');
    expect(headMsg).toContain('chore(release): release 2 workspaces');

    const tags = git(repo, ['tag', '--list']).split('\n');
    expect(tags).toContain('api-v0.2.0');
    expect(tags).toContain('docs-v0.2.0');

    // Immediately re-running must produce zero releases
    const second = await runMonorepoRelease({
      repoRoot: repo,
      dryRun: true,
      noPush: true,
      noGitHubRelease: true,
    });
    expect(second.releases).toEqual([]);
  });

  it('cascades a patch bump from packages/ui to apps/landing and writes GitHub outputs', async () => {
    const repo = createTempMonorepo();
    tempDirs.push(repo);

    writeFile(repo, 'packages/ui/src/button.ts', 'export const Button = "v2";\n');
    git(repo, ['add', '.']);
    git(repo, ['commit', '-m', 'feat(ui): add pill button variant']);

    const outputPath = join(repo, '.github-output');
    const summaryPath = join(repo, '.github-summary.md');

    const result = await runMonorepoRelease({
      repoRoot: repo,
      dryRun: false,
      noPush: true,
      noGitHubRelease: true,
      githubOutputPath: outputPath,
      githubStepSummaryPath: summaryPath,
    });

    expect(result.releases.map((r) => r.nextTag)).toEqual(['ui-v0.2.0', 'landing-v0.2.1']);
    expect(readJson<{ version: string }>(repo, 'packages/ui/package.json').version).toBe('0.2.0');
    expect(readJson<{ version: string }>(repo, 'apps/landing/package.json').version).toBe('0.2.1');
    expect(readJson<{ version: string }>(repo, 'packages/shared/package.json').version).toBe('0.1.0');
    expect(readJson<{ version: string }>(repo, 'apps/api/package.json').version).toBe('0.1.0');
    expect(readJson<{ version: string }>(repo, 'apps/docs/package.json').version).toBe('0.1.0');

    const landingChangelog = readFileSync(join(repo, 'apps/landing/CHANGELOG.md'), 'utf8');
    expect(landingChangelog).toContain('@sakura/ui');
    expect(landingChangelog).toContain('0.2.0');

    const ghOutput = readFileSync(outputPath, 'utf8');
    expect(ghOutput).toContain('has_releases=true');
    expect(ghOutput).toContain('ui_released=true');
    expect(ghOutput).toContain('landing_released=true');
    expect(ghOutput).toContain('api_released=false');
    expect(ghOutput).toContain('docs_released=false');
    const jsonLine = ghOutput
      .split('\n')
      .find((line) => line.startsWith('released_json='));
    expect(jsonLine).toBeDefined();
    const parsedJson = JSON.parse(jsonLine!.slice('released_json='.length)) as Array<{
      slug: string;
      tag: string;
    }>;
    expect(parsedJson.map((e) => e.tag)).toEqual(['ui-v0.2.0', 'landing-v0.2.1']);

    const summary = readFileSync(summaryPath, 'utf8');
    expect(summary).toContain('| `@sakura/ui` |');
    expect(summary).toContain('| `@sakura/landing` |');
  });

  it('marks the release commit with [skip tests] when skipTests is enabled', async () => {
    const repo = createTempMonorepo();
    tempDirs.push(repo);

    writeFile(repo, 'apps/api/src/health.ts', 'export const ok = true;\n');
    git(repo, ['add', '.']);
    git(repo, ['commit', '-m', 'feat(api): add health endpoint']);

    const result = await runMonorepoRelease({
      repoRoot: repo,
      dryRun: false,
      noPush: true,
      noGitHubRelease: true,
      skipTests: true,
    });

    expect(result.releases.map((r) => r.nextTag)).toEqual(['api-v0.2.0']);
    const headMsg = git(repo, ['log', '-1', '--format=%B']);
    expect(headMsg).toContain('chore(release): release api-v0.2.0 [skip tests]');
    expect(headMsg).not.toContain('[skip ci]');
  });
});
