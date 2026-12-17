// SPDX-License-Identifier: GPL-3.0-only
// Copyright (c) 2026 James Morris and contributors
// automation/tests/helpers.mjs
// Temporary, hermetic Git fixtures for the automation tests. Fixture repositories are created
// at run time (never tracked), use an empty Git configuration with explicit branch names and a
// fixed identity, and may only use the file transport.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const TOOLS = ['markdown.mjs', 'validate-corpus.mjs', 'build-wiki.mjs', 'prepare-wiki.mjs'];

export function tempDir(t) {
  const directory = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'cheri-automation-test-')));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return directory;
}

export function hermeticEnv(base) {
  const home = path.join(base, 'home');
  const tmp = path.join(base, 'tmp');
  fs.mkdirSync(home, { recursive: true });
  fs.mkdirSync(tmp, { recursive: true });
  const config = path.join(home, 'gitconfig');
  if (!fs.existsSync(config)) fs.writeFileSync(config, '');
  return {
    PATH: process.env.PATH,
    HOME: home,
    TMPDIR: tmp,
    GIT_CONFIG_GLOBAL: config,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Fixture Author',
    GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
    GIT_COMMITTER_NAME: 'Fixture Author',
    GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
    GIT_ALLOW_PROTOCOL: 'file',
    GIT_TERMINAL_PROMPT: '0',
    LC_ALL: 'C',
  };
}

export function run(env, command, args, cwd) {
  const result = spawnSync(command, args, { cwd, env, encoding: 'utf8' });
  if (result.error) throw result.error;
  return result;
}

export function git(env, cwd, ...args) {
  const result = run(env, 'git', args, cwd);
  if (result.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${result.stderr}`);
  return result.stdout;
}

export function write(root, file, content) {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}

export const BIB = '@misc{fixture2026corpus,\n  title = {Fixture corpus},\n  year  = {2026}\n}\n';
export const PAGES = {
  'wiki/Home.md': '# Home\n\nStart with [the overview](01-Overview.md) and the [bibliography](../references/references.bib).\n',
  'wiki/01-Overview.md': '# 01 · Overview\n\nSee `fixture2026corpus` and [Home](Home.md#home).\n',
};

// A Git repository (branch main) with a minimal valid corpus and the current automation tools.
export function makeCorpus(base, env, { name = 'corpus', files = {} } = {}) {
  const root = path.join(base, name);
  fs.mkdirSync(root, { recursive: true });
  git(env, root, 'init', '--quiet', '--initial-branch=main');
  for (const tool of TOOLS) {
    write(root, `automation/${tool}`, fs.readFileSync(path.join(REPO, 'automation', tool)));
  }
  write(root, 'references/references.bib', BIB);
  for (const [file, content] of Object.entries({ ...PAGES, ...files })) write(root, file, content);
  git(env, root, 'add', '--all');
  git(env, root, 'commit', '--quiet', '-m', 'Fixture corpus');
  return root;
}

export function validate(env, root) {
  return run(env, process.execPath, [path.join(root, 'automation', 'validate-corpus.mjs')], root);
}

export function buildWiki(env, root, out, slug) {
  return run(
    env,
    process.execPath,
    [path.join(root, 'automation', 'build-wiki.mjs'), out, ...(slug ? [slug] : [])],
    root,
  );
}
