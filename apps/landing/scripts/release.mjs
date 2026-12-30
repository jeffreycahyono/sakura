import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_DIR = resolve(__dirname, '..');
const REPO_ROOT = resolve(APP_DIR, '../..');
const PKG_PATH = resolve(APP_DIR, 'package.json');
const TAG_PREFIX = 'landing-v';

const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)$/;

/**
 * Pure semver bump helper.
 * @param {string} current Current version (x.y.z)
 * @param {string} target 'patch' | 'minor' | 'major' | explicit 'x.y.z'
 * @returns {string}
 */
export function computeNextVersion(current, target = 'patch') {
  const match = SEMVER_RE.exec(current);
  if (!match) {
    throw new Error(`Invalid current version "${current}". Expected x.y.z.`);
  }
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);

  if (target === 'patch') return `${major}.${minor}.${patch + 1}`;
  if (target === 'minor') return `${major}.${minor + 1}.0`;
  if (target === 'major') return `${major + 1}.0.0`;
  if (SEMVER_RE.test(target)) return target;

  throw new Error(
    `Invalid bump target "${target}". Use "patch", "minor", "major", or an explicit x.y.z version.`,
  );
}

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, {
    cwd: REPO_ROOT,
    stdio: 'inherit',
    ...opts,
  });
}

function runQuiet(cmd, args) {
  return execFileSync(cmd, args, {
    cwd: REPO_ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
  }).trim();
}

function hasCommand(cmd) {
  try {
    runQuiet('which', [cmd]);
    return true;
  } catch {
    return false;
  }
}

function main() {
  const rawArgs = process.argv.slice(2);
  const dryRun = rawArgs.includes('--dry-run');
  const skipChecks = rawArgs.includes('--skip-checks');
  const noPush = rawArgs.includes('--no-push');
  const target = rawArgs.find((arg) => !arg.startsWith('--')) ?? 'patch';

  const pkgRaw = readFileSync(PKG_PATH, 'utf8');
  const pkg = JSON.parse(pkgRaw);
  const currentVersion = pkg.version;
  const nextVersion = computeNextVersion(currentVersion, target);
  const tag = `${TAG_PREFIX}${nextVersion}`;

  console.log(`[landing-release] ${currentVersion} -> ${nextVersion} (tag: ${tag})`);
  if (dryRun) {
    console.log('[landing-release] Dry run mode — no files, commits, tags, or pushes made.');
    return;
  }

  // Ensure tag doesn't already exist locally
  const existingTag = runQuiet('git', ['tag', '--list', tag]);
  if (existingTag) {
    throw new Error(`Git tag "${tag}" already exists.`);
  }

  // Check for clean staged/unstaged changes inside apps/landing (warn if other dirty files exist)
  const dirtyLanding = runQuiet('git', ['status', '--porcelain', '--', 'apps/landing']);
  if (dirtyLanding) {
    throw new Error(
      `apps/landing has uncommitted changes. Commit or stash them before releasing:\n${dirtyLanding}`,
    );
  }

  // 1. Run tests, typecheck, and build before bumping
  if (!skipChecks) {
    console.log('[landing-release] Running tests, check, and build...');
    run('pnpm', ['--filter', '@sakura/landing', 'test']);
    run('pnpm', ['--filter', '@sakura/landing', 'check']);
    run('pnpm', ['--filter', '@sakura/landing', 'build']);
  }

  // 2. Update apps/landing/package.json version
  pkg.version = nextVersion;
  writeFileSync(PKG_PATH, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');

  // 3. Commit version bump and create annotated tag
  run('git', ['add', 'apps/landing/package.json']);
  run('git', ['commit', '-m', `chore(landing): release ${tag}`]);
  run('git', ['tag', '-a', tag, '-m', `Release @sakura/landing ${nextVersion}`]);

  if (noPush) {
    console.log(`[landing-release] Created local commit and tag ${tag} (--no-push).`);
    return;
  }

  // 4. Push commit and tag to origin
  run('git', ['push', 'origin', 'HEAD']);
  run('git', ['push', 'origin', tag]);

  // 5. Publish GitHub Release (triggers deploy-landing.yml)
  if (hasCommand('gh')) {
    run('gh', [
      'release',
      'create',
      tag,
      '--title',
      `Landing Page ${tag}`,
      '--generate-notes',
    ]);
    console.log(`[landing-release] Published GitHub Release ${tag}. Cloudflare Pages deploy triggered.`);
  } else {
    console.log(
      [
        `[landing-release] Pushed tag ${tag}, but GitHub CLI (gh) is not installed.`,
        `Create the release on GitHub to trigger automatic deploy:`,
        `  https://github.com/jeffreycahyono/sakura/releases/new?tag=${tag}`,
      ].join('\n'),
    );
  }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    main();
  } catch (err) {
    console.error(`[landing-release] ERROR: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
