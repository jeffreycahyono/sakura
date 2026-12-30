import { describe, expect, it } from 'vitest';
import { createSemanticCommitAnalyzer } from '../src/semantic-analyzer.js';
import type { GitCommit } from '../src/types.js';

function makeCommit(
  hash: string,
  subject: string,
  body = '',
): GitCommit {
  return {
    hash,
    shortHash: hash.slice(0, 7),
    subject,
    body,
    message: body ? `${subject}\n\n${body}` : subject,
    authorName: 'Sakura Dev',
    authorEmail: 'dev@sakuracenter.id',
    authorDate: '2026-12-30T10:00:00Z',
    files: ['apps/api/src/index.ts'],
  };
}

describe('createSemanticCommitAnalyzer', () => {
  const analyzer = createSemanticCommitAnalyzer(
    'https://github.com/jeffreycahyono/sakura',
    process.cwd(),
  );

  it('classifies conventional commits accurately', async () => {
    expect(await analyzer.analyze([makeCommit('1111111', 'fix: handle null branch')])).toBe('patch');
    expect(await analyzer.analyze([makeCommit('2222222', 'fix(api): auto account linking')])).toBe(
      'patch',
    );
    expect(
      await analyzer.analyze([makeCommit('3333333', 'fix:  double space after colon')]),
    ).toBe('patch');
    expect(await analyzer.analyze([makeCommit('4444444', 'perf: optimize query')])).toBe('patch');
    expect(await analyzer.analyze([makeCommit('5555555', 'feat: add oauth login')])).toBe('minor');
    expect(await analyzer.analyze([makeCommit('6666666', 'feat(api)!: drop password login')])).toBe(
      'major',
    );
    expect(
      await analyzer.analyze([
        makeCommit('7777777', 'feat: change response shape', 'BREAKING CHANGE: removed legacy field'),
      ]),
    ).toBe('major');
    expect(
      await analyzer.analyze([
        makeCommit('8888888', 'chore: tidy scripts'),
        makeCommit('9999999', 'docs: update readme'),
        makeCommit('aaaaaaa', 'refactor: extract helper'),
        makeCommit('bbbbbbb', 'test: add unit tests'),
        makeCommit('ccccccc', 'ci: adjust workflow cache'),
      ]),
    ).toBeNull();
  });

  it('picks the highest bump across multiple commits', async () => {
    const bump = await analyzer.analyze([
      makeCommit('1111111', 'fix(api): bug fix'),
      makeCommit('2222222', 'feat(api): new feature'),
      makeCommit('3333333', 'chore: update comment'),
    ]);
    expect(bump).toBe('minor');
  });

  it('returns null for empty commit list', async () => {
    expect(await analyzer.analyze([])).toBeNull();
  });

  it('generates categorized release notes with commit references', async () => {
    const notes = await analyzer.generateNotes({
      commits: [
        makeCommit('1111111111111111111111111111111111111111', 'feat(api): add student endpoint'),
        makeCommit('2222222222222222222222222222222222222222', 'fix(api): fix branch lookup'),
        makeCommit(
          '3333333333333333333333333333333333333333',
          'feat(api)!: remove legacy endpoint',
          'BREAKING CHANGE: legacy endpoint removed',
        ),
      ],
      lastRelease: {
        version: '0.1.0',
        gitTag: 'api-v0.1.0',
        gitHead: '0000000000000000000000000000000000000000',
      },
      nextRelease: {
        version: '1.0.0',
        gitTag: 'api-v1.0.0',
        type: 'major',
      },
    });

    expect(notes).toContain('Features');
    expect(notes).toContain('Bug Fixes');
    expect(notes).toContain('BREAKING CHANGES');
    expect(notes).toContain('add student endpoint');
    expect(notes).toContain('fix branch lookup');
  });
});
