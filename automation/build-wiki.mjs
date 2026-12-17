// SPDX-License-Identifier: GPL-3.0-only
// Copyright (c) 2026 James Morris and contributors
// automation/build-wiki.mjs
// PUBLISHING HELPER (not part of the Phase-10 monitoring pipeline).
// Generates a GitHub-Wiki copy of the in-repo wiki/ (the source of truth) with links
// rewritten to work in the separate *.wiki.git repo:
//   * intra-wiki  [x](NN-Page.md#a)      -> [x](NN-Page#a)        (strip .md; wiki pages are extensionless)
//   * cross-dir   [x](../references/y.md) -> [x](<BLOB>/references/y.md)  (absolute link into main repo)
//   * external / #anchor links           -> left untouched
// Links inside code are not rewritten. It also emits _Sidebar.md (grouped nav) and _Footer.md.
//
// Usage:  node automation/build-wiki.mjs <out-dir> [owner/repo]
//   <out-dir>    a new or empty directory (never an existing wiki clone); see
//                automation/prepare-wiki.mjs for preparing a wiki update
//   [owner/repo] main-repo slug for absolute links (default: agentic-os-research/cheri-riscv-notes)
//
// Pages are the Git-tracked wiki/*.md files of the checkout containing this script, read from
// its working tree, so a staged new page can be previewed. Untracked .md files, symbolic links
// and other non-regular files are rejected rather than published.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import {
  MAX_INPUT_BYTES,
  WIKI_PAGE_FILE,
  classifyWikiTarget,
  escapeControl,
  linkTargets,
} from './markdown.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'wiki');
const REGULAR_MODES = new Set(['100644', '100755']);
const OPEN_FLAGS =
  fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0) | (fs.constants.O_NONBLOCK ?? 0);

class BuildError extends Error {}

function fail(message) {
  throw new BuildError(message);
}

function trackedPages() {
  const result = spawnSync('git', ['-C', ROOT, 'ls-files', '--stage', '-z', '--', 'wiki'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    windowsHide: true,
  });
  if (result.error) fail(`could not run git ls-files: ${result.error.message}`);
  if (result.status !== 0) fail(`git ls-files failed: ${result.stderr.trim()}`);

  const pages = new Map();
  const problems = [];
  for (const record of result.stdout.split('\0')) {
    if (!record) continue;
    const tab = record.indexOf('\t');
    const mode = record.slice(0, tab).split(' ')[0];
    const file = record.slice(tab + 1);
    const name = file.slice('wiki/'.length);
    if (name.includes('/') || !name.endsWith('.md')) continue;
    if (!REGULAR_MODES.has(mode)) {
      problems.push(`${file}: Git index mode ${mode} is not a regular file`);
    } else if (!WIKI_PAGE_FILE.test(name)) {
      problems.push(`${file}: wiki page names may use only letters, digits, '-' and '_'`);
    } else {
      pages.set(name, file);
    }
  }
  return { pages, problems };
}

function readPage(file) {
  const fullPath = path.join(ROOT, ...file.split('/'));
  let descriptor;
  try {
    const before = fs.lstatSync(fullPath);
    if (!before.isFile()) return { problem: `${file}: not a regular file in the working tree` };
    descriptor = fs.openSync(fullPath, OPEN_FLAGS);
    const stat = fs.fstatSync(descriptor);
    if (!stat.isFile()) return { problem: `${file}: not a regular file in the working tree` };
    if (stat.size > MAX_INPUT_BYTES) return { problem: `${file}: larger than ${MAX_INPUT_BYTES} bytes` };
    return { text: fs.readFileSync(descriptor, 'utf8') };
  } catch (error) {
    return { problem: `${file}: cannot be read as a regular file (${error.code ?? error.message})` };
  } finally {
    if (descriptor !== undefined) fs.closeSync(descriptor);
  }
}

function loadPages() {
  let wikiStat;
  try {
    wikiStat = fs.lstatSync(SRC);
  } catch (error) {
    fail(`wiki/ cannot be inspected (${error.code ?? error.message})`);
  }
  if (!wikiStat.isDirectory()) fail('wiki/ must be a real directory, not a symbolic link');

  const { pages, problems } = trackedPages();
  for (const entry of fs.readdirSync(SRC, { withFileTypes: true })) {
    if (entry.name.endsWith('.md') && !pages.has(entry.name) &&
        !problems.some((problem) => problem.startsWith(`wiki/${entry.name}:`))) {
      problems.push(`wiki/${entry.name}: untracked; stage it with git add to preview it`);
    }
  }

  const loaded = [];
  for (const [name, file] of [...pages].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const { text, problem } = readPage(file);
    if (problem) problems.push(problem);
    else loaded.push({ name, text });
  }
  if (problems.length > 0) {
    fail(`refusing to build the wiki:\n  ${problems.map(escapeControl).join('\n  ')}`);
  }
  return loaded;
}

function transform(md, blob) {
  let output = '';
  let cursor = 0;
  for (const link of linkTargets(md)) {
    const start = link.start;
    const rawTarget = link.target;
    const leading = rawTarget.length - rawTarget.trimStart().length;
    const target = rawTarget.trim();
    const kind = classifyWikiTarget(target);
    let replacement = null;
    if (kind.kind === 'page') replacement = kind.page + kind.anchor;
    else if (kind.kind === 'repo') replacement = `${blob}/${kind.path}${kind.anchor}`;
    if (replacement === null) continue;
    output += md.slice(cursor, start + leading) + replacement;
    cursor = start + leading + target.length;
  }
  return output + md.slice(cursor);
}

// Title of the first level-1 heading ("# Title"), found line by line in linear time.
function title(md, fallback) {
  let heading = null;
  for (const rawLine of md.split('\n')) {
    const m = /^#[ \t]+(\S.*)$/.exec(rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine);
    if (m) {
      heading = m[1].trimEnd();
      break;
    }
  }
  if (heading === null) return fallback;
  let t = heading.replace(/[*_`]/g, '').replace(/\s+/g, ' ');
  if (t.includes(' — ')) t = t.split(' — ')[0];
  return t.replace(/^\d+[.·:)\s-]*\s*/, '').trim() || fallback;
}

// Link text must not open or close a link, image or HTML tag.
function escapeLinkText(text) {
  return text.replace(/[\\[\]<>]/g, '\\$&');
}

function prepareOutput(out) {
  let stat = null;
  try {
    stat = fs.lstatSync(out);
  } catch (error) {
    if (error.code !== 'ENOENT') fail(`${out} cannot be inspected (${error.code ?? error.message})`);
  }
  if (stat === null) {
    fs.mkdirSync(out, { recursive: true });
    return;
  }
  if (!stat.isDirectory()) fail(`${out} must be a new or empty directory, not a symbolic link or file`);
  if (fs.readdirSync(out).length > 0) {
    fail(`${out} is not empty; generate into a new directory (see automation/prepare-wiki.mjs)`);
  }
}

function main() {
  const out = process.argv[2];
  if (!out) {
    console.error('usage: node automation/build-wiki.mjs <out-dir> [owner/repo]');
    process.exit(1);
  }
  const slug = process.argv[3] || 'agentic-os-research/cheri-riscv-notes';
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(slug)) fail(`invalid owner/repo slug ${JSON.stringify(slug)}`);
  const blob = `https://github.com/${slug}/blob/main`;

  const outputs = [];
  const pages = [];
  for (const { name, text } of loadPages()) {
    outputs.push([name, transform(text, blob)]);
    pages.push({ slug: name.replace(/\.md$/, ''), title: title(text, name.replace(/\.md$/, '')) });
  }

  // ---- _Sidebar.md ----
  const buckets = { 'Foundations & core': [], 'Comparative & historical': [], 'Reference': [] };
  for (const p of pages) {
    if (p.slug.toLowerCase() === 'home') continue;
    const x = parseInt(p.slug, 10);
    if (Number.isNaN(x)) buckets['Reference'].push(p);
    else if (x <= 9) buckets['Foundations & core'].push(p);
    else if (x >= 11 && x <= 15) buckets['Comparative & historical'].push(p);
    else buckets['Reference'].push(p);
  }
  const numsort = (a, b) => {
    const na = parseInt(a.slug, 10), nb = parseInt(b.slug, 10);
    return (Number.isNaN(na) ? 999 : na) - (Number.isNaN(nb) ? 999 : nb);
  };
  let sb = '### CHERI-RISC-V Notes\n\n**[Home](Home)**\n\n';
  for (const [label, ps] of Object.entries(buckets)) {
    if (!ps.length) continue;
    sb += `**${label}**\n`;
    for (const p of ps.sort(numsort)) sb += `- [${escapeLinkText(p.title)}](${p.slug})\n`;
    sb += '\n';
  }
  sb += `**Project**\n`;
  sb += `- [Reference corpus](${blob}/references)\n`;
  sb += `- [SoK draft](${blob}/sok/draft.md)\n`;
  sb += `- [Main repository](https://github.com/${slug})\n`;
  outputs.push(['_Sidebar.md', sb]);

  // ---- _Footer.md ----
  outputs.push([
    '_Footer.md',
    `---\n_Generated from [\`wiki/\`](${blob}/wiki) in the main repo by \`automation/build-wiki.mjs\` — edit there, not here._\n`,
  ]);

  prepareOutput(out);
  // 'wx' creates each file and never writes through an existing path or symbolic link.
  for (const [name, content] of outputs) {
    fs.writeFileSync(path.join(out, name), content, { encoding: 'utf8', flag: 'wx', mode: 0o644 });
  }
  console.log(`wiki build: ${pages.length} pages + _Sidebar + _Footer -> ${out}`);
}

try {
  main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`wiki build failed: ${message.split('\n').map(escapeControl).join('\n')}`);
  process.exitCode = 1;
}
