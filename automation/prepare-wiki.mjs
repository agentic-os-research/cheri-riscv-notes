// SPDX-License-Identifier: GPL-3.0-only
// Copyright (c) 2026 James Morris and contributors
// automation/prepare-wiki.mjs
// PUBLISHING HELPER: prepares, but never commits or pushes, a GitHub wiki update generated
// from an exact commit that is the current tip of the source repository's main branch.
//
// Usage:  node automation/prepare-wiki.mjs <commit> [--source-url <url>]
//   <commit>      full 40-character SHA of the main commit to publish
//   --source-url  source repository (default: the public agentic-os-research/cheri-riscv-notes
//                 repository on GitHub); its wiki is <source-url without .git>.wiki.git
//
// Run it from a checkout whose origin is the source repository and which has no uncommitted
// changes to tracked files. It clones the source into a new temporary directory, checks out
// <commit> there and hands over to that commit's copy of this helper, which:
//   1. refuses to continue unless its own checkout is clean, at <commit>, and <commit> is still
//      the tip of main;
//   2. runs the corpus validator and generates the wiki into a new directory;
//   3. clones the wiki repository, refuses tracked entries other than top-level regular .md
//      files, replaces the pages, removes stale pages and stages the result;
//   4. checks that the staged index holds exactly the generated files, byte for byte, runs
//      `git diff --cached --check`, checks that with the operator's Git configuration
//      `git push origin` from the wiki clone would reach exactly one URL, the expected one, and
//      prints the staged diff and shell-quoted commit and `push origin` commands.
// While preparing, Git runs with no system or global configuration, no hooks and no fsmonitor,
// so cloning and checking out cannot run hooks, filters or other commands from the operator's
// Git configuration or from the cloned repositories; the source and wiki repositories must
// therefore be readable without credentials. The helper does run the validator and generator of
// the commit being published, so publish only a reviewed commit on main.
// The responsible human reviews the staged diff and decides whether to commit and push. On any
// failure the temporary directory is removed; an existing wiki checkout is never touched.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { escapeControl, hasUnsafeCharacters } from './markdown.mjs';

const HELPER = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(HELPER), '..');
const DEFAULT_SOURCE_URL = 'https://github.com/agentic-os-research/cheri-riscv-notes.git';
const COMMIT = /^[0-9a-f]{40}$/;
const GENERATED_NAME = /^(?:_Sidebar|_Footer|[A-Za-z0-9][A-Za-z0-9_-]*)\.md$/;
const BRANCH = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const USAGE = 'usage: node automation/prepare-wiki.mjs <full 40-character main commit> [--source-url <url>]';
// Variables that would make Git operate on a repository other than the one named with -C, or
// make `git config` read a different file from the one `git push` uses.
const REPOSITORY_VARIABLES = [
  'GIT_CONFIG',
  'GIT_DIR',
  'GIT_WORK_TREE',
  'GIT_INDEX_FILE',
  'GIT_COMMON_DIR',
  'GIT_OBJECT_DIRECTORY',
  'GIT_ALTERNATE_OBJECT_DIRECTORIES',
  'GIT_NAMESPACE',
];
// Applied to every Git command: never run hooks or an fsmonitor daemon.
const SAFE_GIT = ['-c', `core.hooksPath=${os.devNull}`, '-c', 'core.fsmonitor=false'];

class PrepareError extends Error {}

function fail(message) {
  throw new PrepareError(message);
}

// The environment for preparation: no GIT_* variables from the caller (so no configuration,
// redirection or external diff), and no system or global Git configuration. A caller's
// GIT_ALLOW_PROTOCOL can only narrow the transports Git may use, so it is kept.
function isolatedEnv() {
  const env = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (!key.startsWith('GIT_')) env[key] = value;
  }
  if (process.env.GIT_ALLOW_PROTOCOL) env.GIT_ALLOW_PROTOCOL = process.env.GIT_ALLOW_PROTOCOL;
  return {
    ...env,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: os.devNull,
    GIT_LITERAL_PATHSPECS: '1',
    GIT_TERMINAL_PROMPT: '0',
  };
}

const ISOLATED_ENV = isolatedEnv();

function run(command, args, { cwd, input, inherit = false, env = ISOLATED_ENV } = {}) {
  const result = spawnSync(command, args, {
    cwd,
    input,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    windowsHide: true,
    stdio: inherit ? ['ignore', 'inherit', 'inherit'] : 'pipe',
    env,
  });
  if (result.error) fail(`could not run ${command}: ${result.error.message}`);
  return result;
}

function runGit(args, options = {}) {
  return run('git', [...SAFE_GIT, ...args], options);
}

function git(args, options = {}) {
  const result = runGit(args, options);
  if (result.status !== 0) {
    const detail = (result.stderr ?? '').trim();
    fail(`git ${args.join(' ')} failed${detail ? `: ${detail}` : ''}`);
  }
  return result.stdout ?? '';
}

// POSIX shell single-quoting, for commands printed for the operator to copy.
function shellQuote(value) {
  return `'${String(value).replaceAll("'", "'\\''")}'`;
}

// A comparable form of a repository URL. GitHub's equivalent spellings of one repository
// (https or SSH, with or without .git or a trailing slash) are folded together; any other URL
// is compared exactly, apart from trailing slashes, because hosts may treat X and X.git as
// different repositories. Whitespace is significant: a path ending in a space is another
// repository.
function canonicalRemote(url) {
  const value = url;
  const github =
    /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/*$/.exec(
      value,
    );
  if (github) return `github:${github[1]}/${github[2]}`;
  let end = value.length;
  while (end > 1 && value[end - 1] === '/') end -= 1;
  return value.slice(0, end);
}

function sameRepository(a, b) {
  return canonicalRemote(a) === canonicalRemote(b);
}

// The newline-terminated records of Git output. Each must be non-empty and free of control
// characters: a URL or path that contains a line break or carriage return is ambiguous and would
// otherwise compare equal to a different repository.
function outputRecords(output, what) {
  const records = output.endsWith('\n') ? output.slice(0, -1).split('\n') : [];
  if (records.length === 0 || records.some((record) => record === '' || hasUnsafeCharacters(record))) {
    fail(`${what} is empty or contains a control character: ${JSON.stringify(output)}`);
  }
  return records;
}

function singleRecord(output, what) {
  const records = outputRecords(output, what);
  if (records.length !== 1) fail(`${what} has ${records.length} values: ${JSON.stringify(output)}`);
  return records[0];
}

function sourceIdentity(sourceUrl) {
  let base = sourceUrl;
  while (base.length > 1 && base.endsWith('/')) base = base.slice(0, -1);
  if (base.endsWith('.git')) base = base.slice(0, -4);
  const match = /([A-Za-z0-9_.-]+)[/:]([A-Za-z0-9_.-]+)$/.exec(base);
  if (!match || match[2].endsWith('.wiki')) {
    fail(`cannot derive owner/repo from source URL ${JSON.stringify(sourceUrl)}`);
  }
  return { sourceUrl, slug: `${match[1]}/${match[2]}`, wikiUrl: `${base}.wiki.git` };
}

function parseIndex(output) {
  const entries = new Map();
  for (const record of output.split('\0')) {
    if (!record) continue;
    const tab = record.indexOf('\t');
    const [mode, oid] = record.slice(0, tab).split(' ');
    entries.set(record.slice(tab + 1), { mode, oid });
  }
  return entries;
}

function parseArguments(argv) {
  const options = { sourceUrl: DEFAULT_SOURCE_URL, pinned: false, work: null, commit: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--source-url') options.sourceUrl = argv[(i += 1)];
    else if (arg === '--pinned') options.pinned = true;
    else if (arg === '--work-dir') options.work = argv[(i += 1)];
    else if (arg.startsWith('-')) fail(`unknown option ${arg}\n${USAGE}`);
    else if (options.commit === null) options.commit = arg;
    else fail(USAGE);
  }
  if (!options.commit || !COMMIT.test(options.commit)) fail(USAGE);
  if (
    !options.sourceUrl ||
    options.sourceUrl.startsWith('-') ||
    options.sourceUrl !== options.sourceUrl.trim() ||
    hasUnsafeCharacters(options.sourceUrl)
  ) {
    fail('invalid --source-url');
  }
  if (options.pinned && !options.work) fail('--pinned is internal and needs --work-dir');
  return options;
}

function remoteMainTip(sourceUrl) {
  const output = git(['ls-remote', sourceUrl, 'refs/heads/main']).trim();
  const [sha, ref] = output.split(/\s+/);
  if (ref !== 'refs/heads/main' || !COMMIT.test(sha ?? '')) fail(`could not read main from ${sourceUrl}`);
  return sha;
}

function requireTopLevel(directory) {
  const top = singleRecord(git(['-C', directory, 'rev-parse', '--show-toplevel']), `the top level of ${directory}`);
  if (fs.realpathSync(top) !== fs.realpathSync(directory)) {
    fail(`${directory} is not the top level of its own Git repository`);
  }
}

function requireOrigin(directory, expected) {
  const url = singleRecord(git(['-C', directory, 'remote', 'get-url', 'origin']), `the URL of origin in ${directory}`);
  if (!sameRepository(url, expected)) {
    fail(`the fetch URL of origin in ${directory} is ${JSON.stringify(url)}, not ${expected}`);
  }
}

// Configuration that would make `git push origin` reach something other than the URLs that
// `git remote get-url --push --all origin` reports: a remote group named origin, a remote
// helper, or a different receive-pack program.
const PUSH_OVERRIDES = ['remotes.origin', 'remote.origin.vcs', 'remote.origin.receivepack'];

// Checks, with the operator's own Git configuration (which the later push will use), that
// `git push origin` from directory would reach exactly one URL and that it is the expected one.
// `remote get-url --push --all` applies insteadOf, pushInsteadOf and remote.origin.pushurl the
// way `git push origin` does, so the printed command pushes to origin rather than to a literal
// URL (which a pushInsteadOf rule could rewrite even when origin has an explicit pushurl).
function requirePushDestination(directory, expected) {
  const result = run('git', [...SAFE_GIT, '-C', directory, 'remote', 'get-url', '--push', '--all', 'origin'], {
    env: process.env,
  });
  if (result.status !== 0) fail(`could not read the push URLs of origin in ${directory}: ${result.stderr.trim()}`);
  const urls = outputRecords(result.stdout, `the push URLs of origin in ${directory}`);
  if (urls.length !== 1 || !sameRepository(urls[0], expected)) {
    fail(
      `with your Git configuration, origin in ${directory} would push to ${urls.map((url) => JSON.stringify(url)).join(', ') || 'no URL'}, not only to ${expected}; check url.*.insteadOf, url.*.pushInsteadOf and remote.origin.pushurl`,
    );
  }
  for (const key of PUSH_OVERRIDES) {
    const value = run('git', [...SAFE_GIT, '-C', directory, 'config', '--get-all', key], { env: process.env });
    if (value.status === 0) fail(`your Git configuration sets ${key}, so \`git push origin\` may not reach ${expected}; remove it`);
    if (value.status !== 1) fail(`could not read ${key} in ${directory}: ${value.stderr.trim()}`);
  }
}

function requireNoRepositoryVariables() {
  const set = REPOSITORY_VARIABLES.filter((name) => process.env[name] !== undefined);
  if (set.length > 0) fail(`unset ${set.join(', ')} before running this helper`);
}

// Runs in the caller's checkout: verify, clone <commit>, hand over to the pinned helper.
function bootstrap({ commit, sourceUrl }) {
  requireNoRepositoryVariables();
  const identity = sourceIdentity(sourceUrl);
  requireTopLevel(ROOT);
  if (git(['-C', ROOT, 'status', '--porcelain=v1', '--untracked-files=no']).trim()) {
    fail('this checkout has uncommitted changes to tracked files; commit or stash them so that the helper you run is a committed version');
  }
  requireOrigin(ROOT, sourceUrl);
  const tip = remoteMainTip(sourceUrl);
  if (tip !== commit) {
    fail(`${commit} is not the current tip of main at ${sourceUrl} (the tip is ${tip}); fetch, then pass the published tip`);
  }

  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'cheri-wiki-publish-'));
  let prepared = false;
  try {
    if (hasUnsafeCharacters(work)) fail('the temporary directory path contains control characters; set TMPDIR');
    const source = path.join(work, 'source');
    git(['clone', '--quiet', '--no-checkout', '--', sourceUrl, source]);
    git(['-C', source, 'checkout', '--quiet', '--detach', commit]);
    const pinned = path.join(source, 'automation', 'prepare-wiki.mjs');
    if (!fs.existsSync(pinned) || !fs.lstatSync(pinned).isFile()) {
      fail(`${commit} does not contain automation/prepare-wiki.mjs`);
    }
    // The pinned helper inherits the caller's environment: it prepares with ISOLATED_ENV but
    // checks the push destination with the operator's configuration.
    const child = spawnSync(
      process.execPath,
      [pinned, '--pinned', commit, '--source-url', sourceUrl, '--work-dir', work],
      { cwd: source, stdio: 'inherit' },
    );
    if (child.error) fail(`could not run the pinned helper: ${child.error.message}`);
    if (child.status !== 0) {
      process.exitCode = child.status ?? 1;
      return;
    }
    prepared = fs.existsSync(path.join(work, 'wiki'));
  } finally {
    if (prepared) {
      fs.rmSync(path.join(work, 'source'), { recursive: true, force: true });
      fs.rmSync(path.join(work, 'generated'), { recursive: true, force: true });
    } else {
      fs.rmSync(work, { recursive: true, force: true });
    }
  }
}

// Runs in the pinned checkout created by bootstrap().
function pinnedMode({ commit, sourceUrl, work }) {
  requireNoRepositoryVariables();
  const identity = sourceIdentity(sourceUrl);
  requireTopLevel(ROOT);
  const head = git(['-C', ROOT, 'rev-parse', 'HEAD']).trim();
  if (head !== commit) fail(`the pinned checkout is at ${head}, not ${commit}`);
  if (git(['-C', ROOT, 'status', '--porcelain=v1', '--untracked-files=all', '--ignored']).trim()) {
    fail('the pinned checkout is not clean');
  }
  requireOrigin(ROOT, sourceUrl);
  const originMain = git(['-C', ROOT, 'rev-parse', '--verify', 'refs/remotes/origin/main']).trim();
  if (originMain !== commit) fail(`main moved to ${originMain} while preparing; start again with the new tip`);

  const generated = path.join(work, 'generated');
  const wiki = path.join(work, 'wiki');
  if (!fs.lstatSync(work).isDirectory() || fs.existsSync(generated) || fs.existsSync(wiki)) {
    fail(`${work} must be the helper's own new work directory`);
  }

  // 1. Validate and generate from the pinned checkout.
  if (run(process.execPath, [path.join(ROOT, 'automation', 'validate-corpus.mjs')], { cwd: ROOT, inherit: true }).status !== 0) {
    fail('corpus validation failed at this commit; nothing was prepared');
  }
  const build = run(
    process.execPath,
    [path.join(ROOT, 'automation', 'build-wiki.mjs'), generated, identity.slug],
    { cwd: ROOT, inherit: true },
  );
  if (build.status !== 0) fail('wiki generation failed; nothing was prepared');
  const expected = new Map();
  for (const entry of fs.readdirSync(generated, { withFileTypes: true })) {
    if (!entry.isFile() || !GENERATED_NAME.test(entry.name)) fail(`unexpected generated entry ${entry.name}`);
    expected.set(entry.name, fs.readFileSync(path.join(generated, entry.name)));
  }

  // 2. Clone the wiki and refuse anything this helper does not manage.
  const clone = runGit(['clone', '--quiet', '--', identity.wikiUrl, wiki]);
  if (clone.status !== 0) fail(`could not clone ${identity.wikiUrl}: ${clone.stderr.trim()}`);
  requireTopLevel(wiki);
  requireOrigin(wiki, identity.wikiUrl);
  requirePushDestination(wiki, identity.wikiUrl);
  const branch = runGit(['-C', wiki, 'symbolic-ref', '--quiet', '--short', 'HEAD']).stdout.trim();
  if (!BRANCH.test(branch)) fail(`the wiki repository's default branch ${JSON.stringify(branch)} is not a plain branch name`);
  if (git(['-C', wiki, 'status', '--porcelain=v1', '--untracked-files=all']).trim()) {
    fail('the fresh wiki clone is not clean');
  }
  const stale = [];
  for (const [file, { mode }] of parseIndex(git(['-C', wiki, 'ls-files', '--stage', '-z']))) {
    if (file.includes('/') || !file.endsWith('.md')) {
      fail(`the wiki repository tracks ${JSON.stringify(file)}, which this helper does not manage; review it by hand`);
    }
    if (mode !== '100644') {
      fail(`the wiki repository tracks ${JSON.stringify(file)} with mode ${mode}; refusing to write through a non-regular entry`);
    }
    if (!expected.has(file)) stale.push(file);
  }

  // 3. Replace the pages and stage the result.
  if (stale.length > 0) git(['-C', wiki, 'rm', '--quiet', '--', ...stale]);
  for (const [name, bytes] of expected) {
    const target = path.join(wiki, name);
    fs.rmSync(target, { force: true });
    fs.writeFileSync(target, bytes, { flag: 'wx', mode: 0o644 });
  }
  git(['-C', wiki, 'add', '--', ...expected.keys()]);

  // 4. The staged index must be exactly the generated files.
  const staged = parseIndex(git(['-C', wiki, 'ls-files', '--stage', '-z']));
  const stagedNames = [...staged.keys()].sort();
  const expectedNames = [...expected.keys()].sort();
  if (JSON.stringify(stagedNames) !== JSON.stringify(expectedNames)) {
    fail('the staged wiki tree does not contain exactly the generated files');
  }
  for (const [name, bytes] of expected) {
    const oid = git(['-C', wiki, 'hash-object', '--no-filters', '--stdin'], { input: bytes }).trim();
    const entry = staged.get(name);
    if (entry.mode !== '100644' || entry.oid !== oid) fail(`staged ${name} does not match the generated file`);
  }
  if (runGit(['-C', wiki, 'diff', '--quiet', '--no-ext-diff']).status !== 0) {
    fail('the wiki clone has unstaged changes');
  }
  const check = runGit(['-C', wiki, 'diff', '--cached', '--check', '--no-ext-diff']);
  if (check.status !== 0) fail(`git diff --cached --check failed:\n${check.stdout}`);

  const changed = runGit(['-C', wiki, 'diff', '--cached', '--quiet', '--no-ext-diff']).status !== 0;
  if (!changed) {
    fs.rmSync(wiki, { recursive: true, force: true });
    console.log(`\nThe wiki already matches ${commit}; nothing to publish.`);
    return;
  }
  const diff = git(['-C', wiki, 'diff', '--cached', '--no-color', '--no-ext-diff', '--no-textconv', '--stat', '--patch']);
  const quotedWiki = shellQuote(wiki);
  console.log(`\n=== Staged wiki changes for ${commit} (not committed) ===`);
  console.log(diff.split('\n').map(escapeControl).join('\n'));
  console.log(
    [
      `Prepared, not committed: ${escapeControl(wiki)}`,
      `Review: git -C ${quotedWiki} diff --cached`,
      `Push destination (checked: only ${escapeControl(identity.wikiUrl)}): git -C ${quotedWiki} remote get-url --push --all origin`,
      'If the responsible human approves publication:',
      `  git -C ${quotedWiki} commit -m ${shellQuote(`Publish wiki from main at ${commit.slice(0, 7)}`)}`,
      `  git -C ${quotedWiki} push origin ${shellQuote(`HEAD:refs/heads/${branch}`)}`,
      `Otherwise: rm -rf -- ${shellQuote(work)}`,
    ].join('\n'),
  );
}

try {
  const options = parseArguments(process.argv.slice(2));
  if (options.pinned) pinnedMode(options);
  else bootstrap(options);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`prepare-wiki: ${message.split('\n').map(escapeControl).join('\n')}`);
  process.exitCode = 1;
}
