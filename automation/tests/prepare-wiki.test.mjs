// SPDX-License-Identifier: GPL-3.0-only
// Copyright (c) 2026 James Morris and contributors
// automation/tests/prepare-wiki.test.mjs
// Tests for prepare-wiki.mjs against local bare repositories standing in for GitHub.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import test from 'node:test';
import { git, hermeticEnv, makeCorpus, run, tempDir, write } from './helpers.mjs';

// source: work/ (the operator's checkout) -> remotes/fixture/repo.git; wiki: repo.wiki.git.
function setup(
  t,
  { wikiFiles = { 'Home.md': '# Old home\n', 'Old-Page.md': '# Stale\n' }, wikiSymlinks = {}, wikiExecutables = {}, tmpName } = {},
) {
  const base = tempDir(t);
  const env = hermeticEnv(base);
  if (tmpName) {
    env.TMPDIR = path.join(base, tmpName);
    fs.mkdirSync(env.TMPDIR);
  }
  const remotes = path.join(base, 'remotes', 'fixture');
  fs.mkdirSync(remotes, { recursive: true });
  const work = makeCorpus(base, env, { name: 'work' });
  const sourceUrl = `file://${remotes}/repo.git`;
  git(env, base, 'init', '--quiet', '--bare', '--initial-branch=main', path.join(remotes, 'repo.git'));
  git(env, work, 'remote', 'add', 'origin', sourceUrl);
  git(env, work, 'push', '--quiet', 'origin', 'main');
  git(env, work, 'fetch', '--quiet', 'origin');

  const wikiWork = path.join(base, 'wiki-work');
  git(env, base, 'init', '--quiet', '--initial-branch=master', wikiWork);
  for (const [file, content] of Object.entries(wikiFiles)) write(wikiWork, file, content);
  for (const [file, content] of Object.entries(wikiExecutables)) {
    write(wikiWork, file, content);
    fs.chmodSync(path.join(wikiWork, file), 0o755);
  }
  for (const [file, target] of Object.entries(wikiSymlinks)) fs.symlinkSync(target, path.join(wikiWork, file));
  git(env, wikiWork, 'add', '--all');
  git(env, wikiWork, 'commit', '--quiet', '-m', 'Existing wiki');
  git(env, base, 'clone', '--quiet', '--bare', wikiWork, path.join(remotes, 'repo.wiki.git'));
  return { base, env, work, sourceUrl, wikiRemote: path.join(remotes, 'repo.wiki.git') };
}

function head(env, cwd) {
  return git(env, cwd, 'rev-parse', 'HEAD').trim();
}

function prepare(fixture, commit = head(fixture.env, fixture.work), env = fixture.env) {
  return run(
    env,
    process.execPath,
    [path.join(fixture.work, 'automation', 'prepare-wiki.mjs'), commit, '--source-url', fixture.sourceUrl],
    fixture.work,
  );
}

function leftovers(fixture) {
  return fs.readdirSync(fixture.env.TMPDIR);
}

function refused(fixture, result, pattern) {
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, pattern);
  assert.deepEqual(leftovers(fixture), [], 'a refused run leaves no temporary directory');
}

function remoteMaster(fixture) {
  return git(fixture.env, fixture.base, '--git-dir', fixture.wikiRemote, 'rev-parse', 'master').trim();
}

test('prepares an exact staged wiki tree from the main tip; its printed commands publish it', (t) => {
  const fixture = setup(t, { tmpName: "tmp dir's" });
  const wikiHead = remoteMaster(fixture);
  const result = prepare(fixture);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Prepared, not committed: /);

  const [work] = leftovers(fixture);
  const wiki = path.join(fixture.env.TMPDIR, work, 'wiki');
  assert.deepEqual(fs.readdirSync(path.join(fixture.env.TMPDIR, work)), ['wiki']);
  assert.deepEqual(
    git(fixture.env, wiki, 'ls-files').trim().split('\n'),
    ['01-Overview.md', 'Home.md', '_Footer.md', '_Sidebar.md'],
  );
  assert.match(git(fixture.env, wiki, 'diff', '--cached', '--name-status'), /^D\tOld-Page\.md$/m);
  assert.equal(git(fixture.env, wiki, 'status', '--porcelain', '--untracked-files=all').includes('??'), false);
  assert.equal(head(fixture.env, wiki), wikiHead, 'nothing was committed');
  assert.equal(remoteMaster(fixture), wikiHead, 'nothing was pushed');

  // The printed commands are shell-quoted (the temporary path has a space and a quote).
  const commands = result.stdout.split('\n').filter((line) => line.startsWith('  git -C '));
  assert.equal(commands.length, 2);
  assert.match(commands[1], / push origin 'HEAD:refs\/heads\/master'$/);
  for (const command of commands) {
    const executed = run(fixture.env, 'sh', ['-c', command], fixture.base);
    assert.equal(executed.status, 0, `${command}\n${executed.stderr}`);
  }
  assert.notEqual(remoteMaster(fixture), wikiHead);
  assert.deepEqual(
    git(fixture.env, fixture.base, '--git-dir', fixture.wikiRemote, 'ls-tree', '--name-only', 'master').trim().split('\n'),
    ['01-Overview.md', 'Home.md', '_Footer.md', '_Sidebar.md'],
  );

  fs.rmSync(path.join(fixture.env.TMPDIR, work), { recursive: true });
  const again = prepare(fixture);
  assert.equal(again.status, 0, again.stderr);
  assert.match(again.stdout, /nothing to publish/);
  assert.deepEqual(leftovers(fixture), []);
});

test('refuses a commit that is not the current tip of main', (t) => {
  const fixture = setup(t);
  const old = head(fixture.env, fixture.work);
  write(fixture.work, 'wiki/02-New.md', '# New\n');
  git(fixture.env, fixture.work, 'add', '--all');
  git(fixture.env, fixture.work, 'commit', '--quiet', '-m', 'New page');
  git(fixture.env, fixture.work, 'push', '--quiet', 'origin', 'main');
  refused(fixture, prepare(fixture, old), /is not the current tip of main/);
  refused(fixture, prepare(fixture, old.slice(0, 12)), /usage: /);
});

test('refuses uncommitted tracked changes in the operator checkout', (t) => {
  const fixture = setup(t);
  fs.appendFileSync(path.join(fixture.work, 'wiki', '01-Overview.md'), '\nUnreviewed edit.\n');
  refused(fixture, prepare(fixture), /uncommitted changes to tracked files/);

  git(fixture.env, fixture.work, 'checkout', '--', 'wiki');
  write(fixture.work, 'wiki/02-Staged.md', '# Staged only\n');
  git(fixture.env, fixture.work, 'add', 'wiki/02-Staged.md');
  refused(fixture, prepare(fixture), /uncommitted changes to tracked files/);
});

test('refuses an operator checkout whose origin is not the source repository', (t) => {
  const fixture = setup(t);
  git(fixture.env, fixture.work, 'remote', 'set-url', 'origin', `file://${fixture.base}/remotes/other/repo.git`);
  refused(fixture, prepare(fixture), /the fetch URL of origin in .* is .*other\/repo\.git/);
});

test('refuses to prepare anything when validation fails at the commit', (t) => {
  const fixture = setup(t);
  write(fixture.work, 'wiki/02-Broken.md', '# Broken\n\n[missing](missing.md)\n');
  git(fixture.env, fixture.work, 'add', '--all');
  git(fixture.env, fixture.work, 'commit', '--quiet', '-m', 'Broken link');
  git(fixture.env, fixture.work, 'push', '--quiet', 'origin', 'main');
  refused(fixture, prepare(fixture), /corpus validation failed at this commit/);
});

test('removes everything when the wiki cannot be cloned', (t) => {
  const fixture = setup(t);
  fs.rmSync(fixture.wikiRemote, { recursive: true });
  refused(fixture, prepare(fixture), /could not clone .*repo\.wiki\.git/);
});

test('refuses a wiki push redirected by insteadOf, pushInsteadOf or extra push URLs', (t) => {
  const fixture = setup(t);
  const wikiUrl = fixture.sourceUrl.replace(/\.git$/, '.wiki.git');
  const elsewhere = `file://${fixture.base}/remotes/elsewhere.wiki.git`;
  git(fixture.env, fixture.base, 'clone', '--quiet', '--bare', fixture.wikiRemote, path.join(fixture.base, 'remotes', 'elsewhere.wiki.git'));

  fs.writeFileSync(fixture.env.GIT_CONFIG_GLOBAL, `[url "${elsewhere}"]\n\tinsteadOf = ${wikiUrl}\n`);
  refused(fixture, prepare(fixture), /origin in .* would push to .*elsewhere\.wiki\.git", not only to/);

  fs.writeFileSync(fixture.env.GIT_CONFIG_GLOBAL, `[url "${elsewhere}"]\n\tpushInsteadOf = ${wikiUrl}\n`);
  refused(fixture, prepare(fixture), /origin in .* would push to .*elsewhere\.wiki\.git", not only to/);

  fs.writeFileSync(fixture.env.GIT_CONFIG_GLOBAL, `[remote "origin"]\n\tpushurl = ${wikiUrl}\n\tpushurl = ${elsewhere}\n`);
  refused(fixture, prepare(fixture), /would push to .*repo\.wiki\.git", .*elsewhere\.wiki\.git", not only to/);

  // Repositories whose URLs differ only by ".git" are different repositories outside GitHub.
  const sibling = `file://${fixture.base}/remotes/fixture/repo.wiki`;
  git(fixture.env, fixture.base, 'clone', '--quiet', '--bare', fixture.wikiRemote, path.join(fixture.base, 'remotes', 'fixture', 'repo.wiki'));
  fs.writeFileSync(fixture.env.GIT_CONFIG_GLOBAL, `[url "${sibling}"]\n\tpushInsteadOf = ${wikiUrl}\n`);
  refused(fixture, prepare(fixture), /would push to .*fixture\/repo\.wiki", not only to/);

  // So are repositories whose paths differ only by trailing whitespace.
  const spaced = path.join(fixture.base, 'remotes', 'fixture', 'repo.wiki.git ');
  git(fixture.env, fixture.base, 'clone', '--quiet', '--bare', fixture.wikiRemote, spaced);
  fs.writeFileSync(fixture.env.GIT_CONFIG_GLOBAL, `[remote "origin"]\n\tpushurl = "file://${spaced}"\n`);
  refused(fixture, prepare(fixture), /would push to "file:\/\/.*repo\.wiki\.git ", not only to/);

  // Configuration that bypasses the reported URLs is refused.
  fs.writeFileSync(fixture.env.GIT_CONFIG_GLOBAL, '[remotes]\n\torigin = sink\n');
  refused(fixture, prepare(fixture), /sets remotes\.origin, so `git push origin` may not reach/);
  fs.writeFileSync(fixture.env.GIT_CONFIG_GLOBAL, '[remote "origin"]\n\tvcs = fixture\n');
  refused(fixture, prepare(fixture), /sets remote\.origin\.vcs, so `git push origin` may not reach/);
  fs.writeFileSync(fixture.env.GIT_CONFIG_GLOBAL, '[remote "origin"]\n\treceivepack = git-receive-pack\n');
  refused(fixture, prepare(fixture), /sets remote\.origin\.receivepack, so `git push origin` may not reach/);
  // GIT_CONFIG would make `git config` read another file than the one `git push` uses.
  refused(fixture, prepare(fixture, head(fixture.env, fixture.work), { ...fixture.env, GIT_CONFIG: os.devNull }), /unset GIT_CONFIG before running/);

  // URLs ending in a line feed or carriage return name other repositories.
  fs.writeFileSync(fixture.env.GIT_CONFIG_GLOBAL, `[remote "origin"]\n\tpushurl = "${wikiUrl}\\n"\n`);
  refused(fixture, prepare(fixture), /the push URLs of origin in .* is empty or contains a control character/);
  fs.writeFileSync(fixture.env.GIT_CONFIG_GLOBAL, `[remote "origin"]\n\tpushurl = "${wikiUrl}\r"\n`);
  refused(fixture, prepare(fixture), /the push URLs of origin in .* is empty or contains a control character/);

  fs.writeFileSync(fixture.env.GIT_CONFIG_GLOBAL, '');
  assert.equal(prepare(fixture).status, 0);
});

test('the printed push follows the checked origin even when pushInsteadOf targets the wiki URL', (t) => {
  const fixture = setup(t);
  const wikiUrl = fixture.sourceUrl.replace(/\.git$/, '.wiki.git');
  const elsewhere = path.join(fixture.base, 'remotes', 'elsewhere.wiki.git');
  git(fixture.env, fixture.base, 'clone', '--quiet', '--bare', fixture.wikiRemote, elsewhere);
  const elsewhereHead = git(fixture.env, fixture.base, '--git-dir', elsewhere, 'rev-parse', 'master').trim();
  // An explicit pushurl disables pushInsteadOf for origin, but a pushInsteadOf rule would still
  // rewrite a literal URL on the command line.
  fs.writeFileSync(
    fixture.env.GIT_CONFIG_GLOBAL,
    `[remote "origin"]\n\tpushurl = ${wikiUrl}\n[url "file://${elsewhere}"]\n\tpushInsteadOf = ${wikiUrl}\n`,
  );
  const result = prepare(fixture);
  assert.equal(result.status, 0, result.stderr);
  for (const command of result.stdout.split('\n').filter((line) => line.startsWith('  git -C '))) {
    const executed = run(fixture.env, 'sh', ['-c', command], fixture.base);
    assert.equal(executed.status, 0, `${command}\n${executed.stderr}`);
  }
  assert.equal(git(fixture.env, fixture.base, '--git-dir', elsewhere, 'rev-parse', 'master').trim(), elsewhereHead);
  assert.deepEqual(
    git(fixture.env, fixture.base, '--git-dir', fixture.wikiRemote, 'ls-tree', '--name-only', 'master').trim().split('\n'),
    ['01-Overview.md', 'Home.md', '_Footer.md', '_Sidebar.md'],
  );
});

test('Git hooks from the caller configuration never run on cloned content', (t) => {
  const marker = (base, name) => path.join(base, name);
  const fixture = setup(t, {
    wikiFiles: { 'Home.md': '# Home\n' },
    wikiExecutables: { '.githooks/post-checkout': '#!/bin/sh\necho ran > "$HOOK_MARKER_WIKI"\n' },
  });
  write(fixture.work, '.githooks/post-checkout', '#!/bin/sh\necho ran > "$HOOK_MARKER_SOURCE"\n');
  fs.chmodSync(path.join(fixture.work, '.githooks', 'post-checkout'), 0o755);
  git(fixture.env, fixture.work, 'add', '--all');
  git(fixture.env, fixture.work, 'commit', '--quiet', '-m', 'Tracked hook');
  git(fixture.env, fixture.work, 'push', '--quiet', 'origin', 'main');

  // A relative hooks path in the caller's global configuration would run tracked hooks.
  fs.writeFileSync(fixture.env.GIT_CONFIG_GLOBAL, '[core]\n\thooksPath = .githooks\n');
  const env = {
    ...fixture.env,
    HOOK_MARKER_SOURCE: marker(fixture.base, 'source-hook-ran'),
    HOOK_MARKER_WIKI: marker(fixture.base, 'wiki-hook-ran'),
  };
  const result = prepare(fixture, head(fixture.env, fixture.work), env);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /tracks "\.githooks\/post-checkout", which this helper does not manage/);
  assert.equal(fs.existsSync(marker(fixture.base, 'source-hook-ran')), false, 'source hook ran');
  assert.equal(fs.existsSync(marker(fixture.base, 'wiki-hook-ran')), false, 'wiki hook ran');
  assert.deepEqual(leftovers(fixture), []);
});

test('refuses to run with GIT_DIR or GIT_WORK_TREE set', (t) => {
  const fixture = setup(t);
  const env = { ...fixture.env, GIT_DIR: path.join(fixture.work, '.git') };
  refused(fixture, prepare(fixture, head(fixture.env, fixture.work), env), /unset GIT_DIR before running/);
});

test('refuses a symbolic link at a generated page name in the wiki repository', (t) => {
  const fixture = setup(t, { wikiFiles: { 'Notes.md': '# Notes\n' }, wikiSymlinks: { 'Home.md': '/etc/hostname' } });
  refused(fixture, prepare(fixture), /tracks "Home\.md" with mode 120000; refusing to write through/);
});

test('refuses tracked wiki entries the helper does not manage', (t) => {
  const fixture = setup(t, { wikiFiles: { 'Home.md': '# Home\n', 'images/logo.txt': 'logo\n' } });
  refused(fixture, prepare(fixture), /tracks "images\/logo\.txt", which this helper does not manage/);
});

test('the pinned helper refuses a checkout that is not clean at the commit', (t) => {
  const fixture = setup(t);
  const commit = head(fixture.env, fixture.work);
  const workDir = path.join(fixture.base, 'pinned-work');
  fs.mkdirSync(workDir);
  write(fixture.work, 'scratch.md', '# Untracked\n');
  const result = run(
    fixture.env,
    process.execPath,
    [
      path.join(fixture.work, 'automation', 'prepare-wiki.mjs'),
      '--pinned',
      commit,
      '--source-url',
      fixture.sourceUrl,
      '--work-dir',
      workDir,
    ],
    fixture.work,
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /the pinned checkout is not clean/);
  assert.deepEqual(fs.readdirSync(workDir), []);
});
