// SPDX-License-Identifier: GPL-3.0-only
// Copyright (c) 2026 James Morris and contributors
// automation/build-wiki.mjs
// PUBLISHING HELPER (not part of the Phase-10 monitoring pipeline).
// Generates a GitHub-Wiki copy of the in-repo wiki/ (the source of truth) with links
// rewritten to work in the separate *.wiki.git repo:
//   * intra-wiki  [x](NN-Page.md#a)      -> [x](NN-Page#a)        (strip .md; wiki pages are extensionless)
//   * cross-dir   [x](../references/y.md) -> [x](<BLOB>/references/y.md)  (absolute link into main repo)
//   * external / #anchor links           -> left untouched
// It also emits _Sidebar.md (grouped nav) and _Footer.md.
//
// Usage:  node automation/build-wiki.mjs <out-dir> [owner/repo]
//   <out-dir>   working copy of the wiki repo (a git clone of <repo>.wiki.git)
//   [owner/repo] main-repo slug for absolute links (default: agentic-os-research/cheri-riscv-notes)
import fs from 'node:fs';
import path from 'node:path';

const OUT = process.argv[2];
if (!OUT) {
  console.error('usage: node automation/build-wiki.mjs <out-dir> [owner/repo]');
  process.exit(1);
}
const SLUG = process.argv[3] || 'agentic-os-research/cheri-riscv-notes';
const BLOB = `https://github.com/${SLUG}/blob/main`;
const SRC = path.resolve('wiki');

fs.mkdirSync(OUT, { recursive: true });

const isExternal = (t) => /^(https?:|mailto:|#)/.test(t);

function rewriteLink(target) {
  if (isExternal(target)) return target;
  const hash = target.indexOf('#');
  const pathPart = hash >= 0 ? target.slice(0, hash) : target;
  const anchor = hash >= 0 ? target.slice(hash) : '';
  if (pathPart.startsWith('../')) {
    return `${BLOB}/${pathPart.replace(/^\.\.\//, '')}${anchor}`; // into main repo
  }
  if (/^[^/]+\.md$/i.test(pathPart)) {
    return pathPart.replace(/\.md$/i, '') + anchor; // intra-wiki page
  }
  return target;
}

const transform = (md) =>
  md.replace(/(\]\()([^)\s]+)(\))/g, (_m, a, target, c) => a + rewriteLink(target) + c);

function title(md, fallback) {
  const m = md.match(/^#\s+(.+?)\s*$/m);
  if (!m) return fallback;
  let t = m[1].replace(/[*_`]/g, '').replace(/\s+/g, ' ');
  if (t.includes(' — ')) t = t.split(' — ')[0];
  return t.replace(/^\d+[.·:)\s-]*\s*/, '').trim() || fallback;
}

const files = fs.readdirSync(SRC).filter((f) => f.endsWith('.md'));
const pages = [];
for (const f of files) {
  const src = fs.readFileSync(path.join(SRC, f), 'utf8');
  fs.writeFileSync(path.join(OUT, f), transform(src), 'utf8');
  pages.push({ slug: f.replace(/\.md$/, ''), title: title(src, f.replace(/\.md$/, '')) });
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
  for (const p of ps.sort(numsort)) sb += `- [${p.title}](${p.slug})\n`;
  sb += '\n';
}
sb += `**Project**\n`;
sb += `- [Reference corpus](${BLOB}/references)\n`;
sb += `- [SoK draft](${BLOB}/sok/draft.md)\n`;
sb += `- [Main repository](https://github.com/${SLUG})\n`;
fs.writeFileSync(path.join(OUT, '_Sidebar.md'), sb, 'utf8');

// ---- _Footer.md ----
fs.writeFileSync(
  path.join(OUT, '_Footer.md'),
  `---\n_Generated from [\`wiki/\`](${BLOB}/wiki) in the main repo by \`automation/build-wiki.mjs\` — edit there, not here._\n`,
  'utf8',
);

console.log(`wiki build: ${pages.length} pages + _Sidebar + _Footer -> ${OUT}`);
