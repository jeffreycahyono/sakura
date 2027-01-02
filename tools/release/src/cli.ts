import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runMonorepoRelease } from './runner.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_REPO_ROOT = resolve(__dirname, '../../..');

function parseFilterArg(args: string[]): string | undefined {
  const match = args.find((arg) => arg.startsWith('--filter='));
  return match ? match.slice('--filter='.length).trim() || undefined : undefined;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const noPush = args.includes('--no-push');
  const noGitHubRelease = args.includes('--no-github-release');
  const skipTests = args.includes('--skip-tests');
  const asJson = args.includes('--json');
  const filter = parseFilterArg(args);

  const result = await runMonorepoRelease({
    repoRoot: DEFAULT_REPO_ROOT,
    dryRun,
    noPush,
    noGitHubRelease,
    skipTests,
    ...(filter ? { filter } : {}),
  });

  if (asJson) {
    console.log(
      JSON.stringify(
        {
          dryRun,
          hasReleases: result.releases.length > 0,
          releases: result.releases.map((r) => ({
            name: r.workspace.name,
            slug: r.workspace.slug,
            fromVersion: r.baseVersion,
            toVersion: r.nextVersion,
            tag: r.nextTag,
            bump: r.bump,
            directBump: r.directBump,
            directCommitCount: r.directCommits.length,
            dependencyBumps: r.dependencyBumps,
          })),
        },
        null,
        2,
      ),
    );
    return;
  }

  const flags = [dryRun ? 'dry-run' : '', skipTests ? 'skip-tests' : ''].filter(Boolean);
  const modeLabel = flags.length > 0 ? ` (${flags.join(', ')})` : '';
  console.log(`[release]${modeLabel} Evaluated ${result.workspaces.length} workspaces.`);
  console.log('');
  console.log(result.summaryMarkdown);

  if (result.githubReleases.length > 0) {
    console.log('');
    for (const gh of result.githubReleases) {
      console.log(`[release] GitHub Release ${gh.tag}: ${gh.status}`);
    }
  }
}

main().catch((err) => {
  console.error(`[release] ERROR: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
