// SPDX-License-Identifier: GPL-3.0-only
// Copyright (c) 2026 James Morris and contributors
// automation/tests/corpus-tools.test.mjs
// Regression tests for validate-corpus.mjs, build-wiki.mjs and markdown.mjs.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import test from 'node:test';
import { citeCells, isCitationToken, linkTargets, resetWork, workUnits } from '../markdown.mjs';
import { REPO, buildWiki, git, hermeticEnv, makeCorpus, tempDir, validate, write } from './helpers.mjs';

const ESC = String.fromCharCode(27);

function setup(t, files) {
  const base = tempDir(t);
  const env = hermeticEnv(base);
  return { base, env, root: makeCorpus(base, env, { files }) };
}

function generated(out) {
  return fs.existsSync(out) ? fs.readdirSync(out).sort() : [];
}

test('the fixture corpus validates and builds', (t) => {
  const { base, env, root } = setup(t);
  assert.equal(validate(env, root).status, 0);
  const out = path.join(base, 'out');
  assert.equal(buildWiki(env, root, out).status, 0);
  assert.deepEqual(generated(out), ['01-Overview.md', 'Home.md', '_Footer.md', '_Sidebar.md']);
  assert.match(fs.readFileSync(path.join(out, '01-Overview.md'), 'utf8'), /\]\(Home#home\)/);
  assert.match(
    fs.readFileSync(path.join(out, 'Home.md'), 'utf8'),
    /\]\(https:\/\/github\.com\/agentic-os-research\/cheri-riscv-notes\/blob\/main\/references\/references\.bib\)/,
  );
});

test('symbolic-link wiki pages are rejected, whatever they point to', (t) => {
  const { base, env, root } = setup(t);
  write(base, 'outside.md', '# Outside\n\nHarmless fixture text.\n');
  fs.symlinkSync(path.join(base, 'outside.md'), path.join(root, 'wiki', '02-Outside.md'));
  fs.symlinkSync('Home.md', path.join(root, 'wiki', '03-Alias.md'));
  git(env, root, 'add', 'wiki');

  const validation = validate(env, root);
  assert.equal(validation.status, 1);
  assert.match(validation.stderr, /wiki\/02-Outside\.md:1:1: path: Git index mode 120000/);
  assert.match(validation.stderr, /wiki\/03-Alias\.md:1:1: path: Git index mode 120000/);

  const out = path.join(base, 'out');
  const build = buildWiki(env, root, out);
  assert.equal(build.status, 1);
  assert.match(build.stderr, /wiki\/02-Outside\.md: Git index mode 120000/);
  assert.deepEqual(generated(out), []);
});

test('a wiki directory or page replaced by a symbolic link in the working tree is rejected', (t) => {
  const { base, env, root } = setup(t);
  write(base, 'copy/01-Overview.md', '# Copy\n');
  fs.rmSync(path.join(root, 'wiki', '01-Overview.md'));
  fs.symlinkSync(path.join(base, 'copy', '01-Overview.md'), path.join(root, 'wiki', '01-Overview.md'));
  let validation = validate(env, root);
  assert.equal(validation.status, 1);
  assert.match(validation.stderr, /wiki\/01-Overview\.md:1:1: path: is a symbolic link in the working tree/);
  assert.equal(buildWiki(env, root, path.join(base, 'out1')).status, 1);

  git(env, root, 'checkout', '--', 'wiki');
  fs.renameSync(path.join(root, 'wiki'), path.join(base, 'wiki-elsewhere'));
  fs.symlinkSync(path.join(base, 'wiki-elsewhere'), path.join(root, 'wiki'));
  validation = validate(env, root);
  assert.equal(validation.status, 1);
  assert.match(validation.stderr, /wiki:1:1: path: directory is a symbolic link in the working tree/);
  const build = buildWiki(env, root, path.join(base, 'out2'));
  assert.equal(build.status, 1);
  assert.match(build.stderr, /wiki\/ must be a real directory/);
});

test('a symbolic-link bibliography is rejected', (t) => {
  const { base, env, root } = setup(t);
  fs.renameSync(path.join(root, 'references', 'references.bib'), path.join(base, 'real.bib'));
  fs.symlinkSync(path.join(base, 'real.bib'), path.join(root, 'references', 'references.bib'));
  git(env, root, 'add', 'references');
  const validation = validate(env, root);
  assert.equal(validation.status, 1);
  assert.match(validation.stderr, /references\/references\.bib:1:1: path: Git index mode 120000/);
});

test('a symbolic link to a per-process file is rejected (Linux)', { skip: process.platform !== 'linux' }, (t) => {
  const { base, env, root } = setup(t);
  fs.symlinkSync('/proc/self/comm', path.join(root, 'wiki', '02-Process.md'));
  git(env, root, 'add', 'wiki');
  assert.equal(validate(env, root).status, 1);
  assert.equal(buildWiki(env, root, path.join(base, 'out')).status, 1);
});

test('untracked wiki pages are rejected; staged new pages can be previewed', (t) => {
  const { base, env, root } = setup(t);
  write(root, 'wiki/02-Draft.md', '# Draft\n');
  const rejected = buildWiki(env, root, path.join(base, 'out1'));
  assert.equal(rejected.status, 1);
  assert.match(rejected.stderr, /wiki\/02-Draft\.md: untracked; stage it with git add to preview it/);

  git(env, root, 'add', 'wiki/02-Draft.md');
  assert.equal(validate(env, root).status, 0);
  const out = path.join(base, 'out2');
  assert.equal(buildWiki(env, root, out).status, 0);
  assert.ok(generated(out).includes('02-Draft.md'));
  assert.match(fs.readFileSync(path.join(out, '_Sidebar.md'), 'utf8'), /- \[Draft\]\(02-Draft\)/);
});

test('page headings cannot inject sidebar links or HTML', (t) => {
  const { base, env, root } = setup(t, {
    'wiki/02-Trap.md': '# Safe](https://example.invalid) [Trusted <img src=x>\n',
  });
  const out = path.join(base, 'out');
  assert.equal(buildWiki(env, root, out).status, 0);
  const sidebar = fs.readFileSync(path.join(out, '_Sidebar.md'), 'utf8');
  assert.doesNotMatch(sidebar, /(?<!\\)\]\(https:\/\/example\.invalid\)/);
  assert.doesNotMatch(sidebar, /(?<!\\)<img/);
  assert.match(sidebar, /- \[Safe\\\]\(https:\/\/example\.invalid\) \\\[Trusted \\<img src=x\\>\]\(02-Trap\)/);
});

test('wiki page names outside the safe character set are rejected', (t) => {
  const { base, env, root } = setup(t, { 'wiki/02-a)b.md': '# Odd\n' });
  const build = buildWiki(env, root, path.join(base, 'out'));
  assert.equal(build.status, 1);
  assert.match(build.stderr, /wiki\/02-a\)b\.md: wiki page names may use only/);
});

test('the generator never writes into a non-empty output directory', (t) => {
  const { base, env, root } = setup(t);
  const out = path.join(base, 'out');
  write(base, 'victim.txt', 'unchanged');
  fs.mkdirSync(out);
  fs.symlinkSync(path.join(base, 'victim.txt'), path.join(out, 'Home.md'));
  const build = buildWiki(env, root, out);
  assert.equal(build.status, 1);
  assert.match(build.stderr, /is not empty/);
  assert.equal(fs.readFileSync(path.join(base, 'victim.txt'), 'utf8'), 'unchanged');
});

test('control characters in tracked names are rejected and never printed raw', (t) => {
  const { base, env, root } = setup(t);
  const name = `wiki/02-Bad${ESC}[31mName.md`;
  write(root, name, '# Bad\n\n[missing](missing.md)\n');
  git(env, root, 'add', '--all');
  const validation = validate(env, root);
  assert.equal(validation.status, 1);
  assert.ok(!validation.stderr.includes(ESC));
  assert.match(validation.stderr, /02-Bad\\u001b\[31mName\.md:1:1: path: tracked path contains a control/);
  const build = buildWiki(env, root, path.join(base, 'out'));
  assert.equal(build.status, 1);
  assert.ok(!build.stderr.includes(ESC));
});

test('control characters in Markdown content are rejected', (t) => {
  const { env, root } = setup(t, { 'wiki/02-Content.md': `# Content\n\nText ${ESC}[2J here.\n` });
  const validation = validate(env, root);
  assert.equal(validation.status, 1);
  assert.match(validation.stderr, /wiki\/02-Content\.md:3:6: content: control or bidirectional character U\+001B/);
  assert.ok(!validation.stderr.includes(ESC));
});

test('Unicode bidirectional controls are rejected in names and content, and printed escaped', (t) => {
  const { base, env, root } = setup(t, { 'wiki/02-Bidi.md': '# Bidi\n\nA\u200fb\n' });
  write(root, 'wiki/03-Name\u061c.md', '# Name\n');
  git(env, root, 'add', '--all');
  const validation = validate(env, root);
  assert.equal(validation.status, 1);
  assert.match(validation.stderr, /wiki\/02-Bidi\.md:3:2: content: control or bidirectional character U\+200F/);
  assert.match(validation.stderr, /wiki\/03-Name\\u061c\.md:1:1: path: tracked path contains a control or bidirectional/);
  assert.ok(!/[\u061c\u200e\u200f]/.test(validation.stderr));
  const build = buildWiki(env, root, path.join(base, 'out'));
  assert.equal(build.status, 1);
  assert.ok(!/[\u061c\u200e\u200f]/.test(build.stderr));
});

test('every key in a Cite column must resolve, dated or not', (t) => {
  const { env, root } = setup(t, {
    'references/view.md': [
      '# View',
      '',
      'Run `main` and `cheribuild`; ordinary code is not a citation.',
      '',
      '| Title | Cite |',
      '| --- | --- |',
      '| Good | `fixture2026corpus` |',
      '| Yearless typo | `riscv_cheri_typo` |',
      '| Several | `fixture2026corpus`, `missing_key` |',
      '| Prose | see the guide |',
      '',
    ].join('\n'),
  });
  const validation = validate(env, root);
  assert.equal(validation.status, 1);
  const lines = validation.stderr.trim().split('\n').slice(1);
  assert.deepEqual(lines, [
    'references/view.md:8:20: citation: "Cite" key "riscv_cheri_typo" is not in references/references.bib',
    'references/view.md:9:35: citation: "Cite" key "missing_key" is not in references/references.bib',
    'references/view.md:10:10: citation: a "Cite" cell must list only inline-code citekeys separated by commas',
  ]);
});

test('Cite columns in tables without outer pipes are validated too', (t) => {
  const { env, root } = setup(t, {
    'references/plain.md': 'Title | Cite\n--- | ---\nTypo | `missing_yearless`\nGood | `fixture2026corpus`\n',
  });
  const validation = validate(env, root);
  assert.equal(validation.status, 1);
  assert.deepEqual(validation.stderr.trim().split('\n').slice(1), [
    'references/plain.md:3:9: citation: "Cite" key "missing_yearless" is not in references/references.bib',
  ]);
});

test('Cite tables follow Markdown block structure', (t) => {
  const { env, root } = setup(t, {
    'references/blocks.md': [
      '# Blocks',
      '',
      '> | Title | Cite |',
      '> | --- | --- |',
      '> | Quoted | `missing_quoted` |',
      '',
      'Indented code is not a table:',
      '',
      '    | Title | Cite |',
      '    | --- | --- |',
      '    | Code | not a key |',
      '',
      '| Title | Cite |',
      '| --- | --- |',
      '| Good | `fixture2026corpus` |',
      '***',
      '',
      '| Not a table, a setext heading: | Cite |',
      '---',
      '| `not_a_key` |',
      '',
      '<div>',
      '| Title | Cite |',
      '| --- | --- |',
      '| Raw HTML | not a key |',
      '</div>',
      '',
      '<!-- a comment',
      '| Title | Cite |',
      '| --- | --- |',
      '| Hidden | not a key |',
      '-->',
      '',
    ].join('\n'),
  });
  const validation = validate(env, root);
  assert.equal(validation.status, 1);
  assert.deepEqual(validation.stderr.trim().split('\n').slice(1), [
    'references/blocks.md:5:15: citation: "Cite" key "missing_quoted" is not in references/references.bib',
    'references/blocks.md:9:14: citation: a table with a "Cite" column must not be indented four or more columns, nested in a list item, or continued across block-quote levels, so that its citekeys can be checked; use a fenced code block for examples',
  ]);
});

test('Cite tables after quoted HTML, after non-block tags, and in list items', (t) => {
  const { env, root } = setup(t, {
    'references/containers.md': [
      '> <!-- a comment the quote leaves open',
      '',
      '| Title | Cite |',
      '| --- | --- |',
      '| After quote | `missing_after_quote` |',
      '',
      '<div/not-a-block',
      '| Title | Cite |',
      '| --- | --- |',
      '| After text | `missing_after_text` |',
      '',
      '- A list item',
      '',
      '  | Title | Cite |',
      '  | --- | --- |',
      '  | Shallow | `missing_in_list` |',
      '',
      '- Another item',
      '',
      '      | Title | Cite |',
      '      | --- | --- |',
      '      | Deep | `fixture2026corpus` |',
      '',
      '> | Title | Cite |',
      '| --- | --- |',
      '',
      '- An item with HTML that the item leaves open',
      '  <div>',
      '  raw',
      '| Cite | Note |',
      '| --- | --- |',
      '| `missing_after_list_html` | x |',
      '',
    ].join('\n'),
  });
  const validation = validate(env, root);
  assert.equal(validation.status, 1);
  const unsupported = 'a table with a "Cite" column must not be indented four or more columns, nested in a list item, or continued across block-quote levels, so that its citekeys can be checked; use a fenced code block for examples';
  assert.deepEqual(validation.stderr.trim().split('\n').slice(1), [
    'references/containers.md:5:18: citation: "Cite" key "missing_after_quote" is not in references/references.bib',
    'references/containers.md:10:17: citation: "Cite" key "missing_after_text" is not in references/references.bib',
    'references/containers.md:16:16: citation: "Cite" key "missing_in_list" is not in references/references.bib',
    `references/containers.md:20:16: citation: ${unsupported}`,
    `references/containers.md:24:12: citation: ${unsupported}`,
    'references/containers.md:32:4: citation: "Cite" key "missing_after_list_html" is not in references/references.bib',
  ]);
});

test('a less indented line after an indented HTML block is checked, not skipped (fail-closed)', (t) => {
  // CommonMark would keep these lines in the HTML block; the validator deliberately checks them.
  const { env, root } = setup(t, {
    'references/indented-html.md': '  <div>\n| Cite |\n| --- |\n| `missing_after_indented_html` |\n',
  });
  const validation = validate(env, root);
  assert.equal(validation.status, 1);
  assert.deepEqual(validation.stderr.trim().split('\n').slice(1), [
    'references/indented-html.md:4:4: citation: "Cite" key "missing_after_indented_html" is not in references/references.bib',
  ]);
});

test('illustrative citekeys are allowed only in CONTRIBUTING.md', (t) => {
  const { env, root } = setup(t, { 'CONTRIBUTING.md': 'Example key: `woodruff2014capability`.\n' });
  assert.equal(validate(env, root).status, 0);
  write(root, 'wiki/02-Example.md', '# Example\n\nSee `woodruff2014capability`.\n');
  git(env, root, 'add', '--all');
  const validation = validate(env, root);
  assert.equal(validation.status, 1);
  assert.match(validation.stderr, /wiki\/02-Example\.md:3:6: citation: citation-like token "woodruff2014capability"/);
});

test('wiki links must use a form the generated wiki supports', (t) => {
  const { base, env, root } = setup(t, {
    'wiki/picture.txt': 'not a page\n',
    'wiki/02-Links.md': [
      '# Links',
      '',
      '[a](./01-Overview.md) [b](sub/x.md) [c](/references/references.bib) [d](picture.txt)',
      '',
      '[e](01-Overview.md "titled") [g](<Home.md#home>) and `[code](01-Overview.md)` [h][f]',
      '',
      '[f]: 01-Overview.md',
      '',
    ].join('\n'),
  });
  const validation = validate(env, root);
  assert.equal(validation.status, 1);
  const unsupported = validation.stderr.match(/is not a form the generated GitHub wiki supports/g) ?? [];
  assert.equal(unsupported.length, 4);
  for (const target of ['./01-Overview.md', 'sub/x.md', '/references/references.bib', 'picture.txt']) {
    assert.ok(validation.stderr.includes(`"${target}" is not a form`), target);
  }

  fs.writeFileSync(
    path.join(root, 'wiki', '02-Links.md'),
    '# Links\n\n[e](01-Overview.md "titled") [g](<Home.md#home>) and `[code](01-Overview.md)` [h][f]\n\n[f]: 01-Overview.md\n',
  );
  git(env, root, 'add', '--all');
  assert.equal(validate(env, root).status, 0);
  const out = path.join(base, 'out');
  assert.equal(buildWiki(env, root, out).status, 0);
  assert.equal(
    fs.readFileSync(path.join(out, '02-Links.md'), 'utf8'),
    '# Links\n\n[e](01-Overview "titled") [g](<Home#home>) and `[code](01-Overview.md)` [h][f]\n\n[f]: 01-Overview\n',
  );
});

test('Markdown scanning does bounded work on malformed input', () => {
  const n = 40000;
  let ticks = '';
  for (let k = 1; ticks.length < n; k += 1) ticks += `${'`'.repeat(k)}x`;
  const inputs = {
    'unmatched brackets': '['.repeat(n),
    'backslash run in a label': `[${'\\'.repeat(n)}]`,
    'unterminated destinations': '[a]('.repeat(n / 4),
    'closing-paren runs': '](a'.repeat(n / 3),
    'balanced nested brackets': '['.repeat(n / 2) + ']'.repeat(n / 2),
    'unmatched backtick runs': ticks,
    'unterminated titles': '[a](b "'.repeat(n / 7),
    'unterminated angle destinations': '[a](<b'.repeat(n / 6),
    'deep parentheses': `[a](${'('.repeat(n)}`,
    'long whitespace': `[a](b${' '.repeat(n)}`,
  };
  for (const [name, text] of Object.entries(inputs)) {
    resetWork();
    linkTargets(text);
    assert.ok(workUnits() <= 64 * text.length, `${name}: ${workUnits()} work units for ${text.length} characters`);
  }
});

test('table and citation-token scanning do bounded work on malformed input', () => {
  const n = 40000;
  const inputs = {
    'whitespace after a header row': `a | b\n${' '.repeat(n)}`,
    'pipe runs': `${'|'.repeat(n)}\n${'|'.repeat(n)}`,
    'header rows without delimiters': 'a | b\n'.repeat(n / 6),
    'long delimiter rows': `${'| - '.repeat(n / 8)}\n${'| - '.repeat(n / 8)}\n${'| x '.repeat(n / 8)}`,
    'a long Cite table': `| Cite |\n| --- |\n${'| `a` |\n'.repeat(n / 8)}`,
  };
  for (const [name, text] of Object.entries(inputs)) {
    resetWork();
    const { cells } = citeCells(text);
    assert.ok(Array.isArray(cells));
    assert.ok(workUnits() <= 64 * text.length, `${name}: ${workUnits()} work units for ${text.length} characters`);
  }
  const token = `a${'1'.repeat(n)}`;
  resetWork();
  assert.equal(isCitationToken(token), false);
  assert.ok(workUnits() <= 2 * token.length);
});

test('the validator and generator finish promptly on a large malformed page', (t) => {
  const n = 200000;
  const page = [
    `# a${' '.repeat(n)}b`,
    '',
    'a | b',
    ' '.repeat(n),
    '',
    '|'.repeat(n),
    '',
    '['.repeat(n),
    '',
    '[a]('.repeat(n / 4),
    '',
    `\`a${'1'.repeat(n)}\``,
    '',
  ].join('\n');
  const { base, env, root } = setup(t, { 'wiki/02-Large.md': page });
  const options = { cwd: root, env, encoding: 'utf8', timeout: 60000 };
  const validation = spawnSync(process.execPath, [path.join(root, 'automation', 'validate-corpus.mjs')], options);
  assert.equal(validation.signal, null, 'validation timed out');
  assert.equal(validation.status, 0, validation.stderr);
  const build = spawnSync(process.execPath, [path.join(root, 'automation', 'build-wiki.mjs'), path.join(base, 'out')], options);
  assert.equal(build.signal, null, 'wiki generation timed out');
  assert.equal(build.status, 0, build.stderr);
});

test('the real corpus builds, and every generated link resolves', (t) => {
  const out = path.join(tempDir(t), 'out');
  const build = buildWiki(process.env, REPO, out);
  assert.equal(build.status, 0, build.stderr);

  const tracked = execFileSync('git', ['-C', REPO, 'ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  const directories = new Set(tracked.flatMap((file) => file.split('/').slice(0, -1).map((_, i, parts) => parts.slice(0, i + 1).join('/'))));
  const pages = tracked.filter((file) => /^wiki\/[^/]+\.md$/.test(file)).map((file) => file.slice(5, -3));
  assert.deepEqual(generated(out), [...pages.map((page) => `${page}.md`), '_Footer.md', '_Sidebar.md'].sort());

  const sidebar = fs.readFileSync(path.join(out, '_Sidebar.md'), 'utf8');
  for (const page of pages) assert.ok(sidebar.includes(`](${page})`), `sidebar links ${page}`);

  const blob = 'https://github.com/agentic-os-research/cheri-riscv-notes/blob/main/';
  for (const name of generated(out)) {
    for (const { target } of linkTargets(fs.readFileSync(path.join(out, name), 'utf8'))) {
      const bare = target.split('#')[0];
      if (target.startsWith('#')) continue;
      if (bare.startsWith(blob)) {
        const repoPath = bare.slice(blob.length).replace(/\/$/, '');
        assert.ok(tracked.includes(repoPath) || directories.has(repoPath), `${name}: ${target}`);
      } else if (/^https?:/.test(target)) {
        continue;
      } else {
        assert.ok(pages.includes(bare), `${name}: ${target}`);
      }
    }
  }
});
