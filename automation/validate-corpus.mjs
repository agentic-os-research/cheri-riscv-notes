// SPDX-License-Identifier: GPL-3.0-only
// Copyright (c) 2026 James Morris and contributors
// automation/validate-corpus.mjs
// Dependency-free validator for the tracked files of the checkout that contains this script:
//   * every Git index entry is a regular file (no symbolic links or submodules) and its path
//     has no control or bidirectional characters; each Markdown and BibTeX input is read as a
//     regular file without following a symbolic link, and contains no such characters;
//   * local Markdown links resolve to tracked files or directories, and links in wiki/ pages
//     use a form automation/build-wiki.mjs rewrites (NN-Page.md[#anchor] or ../path);
//   * citekeys resolve against references/references.bib: every inline-code key in a table
//     "Cite" column, and every inline-code token shaped like a dated key (watson2015cheri).
//     Yearless keys cited elsewhere in prose cannot be told apart from ordinary code and
//     still need manual review.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import {
  MAX_INPUT_BYTES,
  citeCells,
  classifyWikiTarget,
  escapeControl,
  extractInlineLinks,
  extractReferenceLinks,
  firstUnescaped,
  hasUnsafeCharacters,
  isCitationToken,
  isExternalTarget,
  lineStarts,
  maskFencedCode,
  maskInlineCode,
  positionAt,
  unescapeMarkdownDestination,
  unsafeContentIndex,
} from './markdown.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIB_PATH = 'references/references.bib';
// Illustrative keys that are deliberately absent from the bibliography, and where they may appear.
const CITATION_EXAMPLES = new Map([
  ['woodruff2014capability', 'CONTRIBUTING.md'],
]);
const REGULAR_MODES = new Set(['100644', '100755']);
const OPEN_FLAGS =
  fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0) | (fs.constants.O_NONBLOCK ?? 0);

const errors = [];
const errorPositions = new Set();
let checkedLinks = 0;
let checkedCitationTokens = 0;
let checkedCiteKeys = 0;

class InputError extends Error {}

function compareText(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function addError(file, line, column, kind, message) {
  const key = `${file}\0${line}\0${column}\0${kind}`;
  if (kind === 'citation' && errorPositions.has(key)) return;
  errorPositions.add(key);
  errors.push({ file, line, column, kind, message });
}

function trackedEntries() {
  const result = spawnSync('git', ['-C', ROOT, 'ls-files', '--stage', '-z'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    windowsHide: true,
  });

  if (result.error) {
    throw new Error(`could not run git ls-files: ${result.error.message}`);
  }
  if (result.status !== 0) {
    const detail = result.stderr.trim();
    throw new Error(`git ls-files failed${detail ? `: ${detail}` : ''}`);
  }

  const modes = new Map();
  for (const record of result.stdout.split('\0')) {
    if (!record) continue;
    const tab = record.indexOf('\t');
    modes.set(record.slice(tab + 1), record.slice(0, tab).split(' ')[0]);
  }
  return [...modes].map(([file, mode]) => ({ file, mode })).sort((a, b) => compareText(a.file, b.file));
}

// Rejects unsafe index entries; returns the paths that are safe to read.
function safeTrackedPaths(entries) {
  const safe = [];
  for (const { file, mode } of entries) {
    if (hasUnsafeCharacters(file)) {
      addError(file, 1, 1, 'path', 'tracked path contains a control or bidirectional character; rename it');
    } else if (!REGULAR_MODES.has(mode)) {
      addError(
        file,
        1,
        1,
        'path',
        `Git index mode ${mode} is not a regular file; symbolic links and submodules are not allowed`,
      );
    } else {
      safe.push(file);
    }
  }
  return safe;
}

const directoryChecks = new Map();

// True when directory (repository-relative) is a real directory, not a symbolic link.
function directoryIsReal(directory) {
  if (!directoryChecks.has(directory)) {
    let problem = null;
    try {
      const stat = fs.lstatSync(path.join(ROOT, ...directory.split('/')));
      if (stat.isSymbolicLink()) problem = 'is a symbolic link in the working tree';
      else if (!stat.isDirectory()) problem = 'is not a directory in the working tree';
    } catch (error) {
      problem = `cannot be inspected (${error.code ?? error.message})`;
    }
    if (problem) addError(directory, 1, 1, 'path', `directory ${problem}; symbolic links are not followed`);
    directoryChecks.set(directory, problem === null);
  }
  return directoryChecks.get(directory);
}

// True when every directory above file is a real directory.
function directoriesAreReal(file) {
  const parts = file.split('/').slice(0, -1);
  for (let depth = 1; depth <= parts.length; depth += 1) {
    if (!directoryIsReal(parts.slice(0, depth).join('/'))) return false;
  }
  return true;
}

// Reads a tracked file as a regular file, never through a symbolic link.
function readTrackedFile(file) {
  if (!directoriesAreReal(file)) return null;
  const fullPath = path.join(ROOT, ...file.split('/'));
  let descriptor;
  try {
    const before = fs.lstatSync(fullPath);
    if (before.isSymbolicLink()) throw new InputError('is a symbolic link in the working tree');
    if (!before.isFile()) throw new InputError('is not a regular file in the working tree');
    descriptor = fs.openSync(fullPath, OPEN_FLAGS);
    const stat = fs.fstatSync(descriptor);
    if (!stat.isFile()) throw new InputError('is not a regular file in the working tree');
    if (stat.size > MAX_INPUT_BYTES) {
      throw new InputError(`is larger than the ${MAX_INPUT_BYTES}-byte input limit`);
    }
    const text = fs.readFileSync(descriptor, 'utf8');
    const unsafe = unsafeContentIndex(text);
    if (unsafe !== -1) {
      const position = positionAt(lineStarts(text), unsafe);
      addError(
        file,
        position.line,
        position.column,
        'content',
        `control or bidirectional character U+${text.charCodeAt(unsafe).toString(16).toUpperCase().padStart(4, '0')}`,
      );
    }
    return text;
  } catch (error) {
    const detail =
      error instanceof InputError
        ? error.message
        : error.code === 'ELOOP'
          ? 'is a symbolic link in the working tree'
          : `cannot be read (${error.code ?? error.message})`;
    addError(file, 1, 1, 'path', `${detail}; only regular files are read`);
    return null;
  } finally {
    if (descriptor !== undefined) fs.closeSync(descriptor);
  }
}

function parseBibKeys(text) {
  const keys = new Set();
  const starts = lineStarts(text);
  const entry =
    /@([A-Za-z][A-Za-z0-9_-]*)\s*[{(]\s*([^,\s{}()]+)\s*,/g;

  for (const match of text.matchAll(entry)) {
    const type = match[1].toLowerCase();
    if (type === 'comment' || type === 'preamble' || type === 'string') continue;

    const key = match[2];
    const keyIndex = match.index + match[0].indexOf(key);
    const position = positionAt(starts, keyIndex);
    if (keys.has(key)) {
      addError(
        BIB_PATH,
        position.line,
        position.column,
        'bibliography',
        `duplicate citekey ${JSON.stringify(key)}`,
      );
    }
    keys.add(key);
  }

  if (keys.size === 0) {
    addError(BIB_PATH, 1, 1, 'bibliography', 'no BibTeX citekeys found');
  }
  return keys;
}

// Removes trailing slashes in linear time (a /\/+$/ regex rescans each slash run).
function trimTrailingSlashes(value) {
  let end = value.length;
  while (end > 1 && value[end - 1] === '/') end -= 1;
  return value.slice(0, end);
}

function repositoryPath(sourceFile, target) {
  const normalizedTarget = target.replaceAll('\\', '/');
  const resolved = normalizedTarget.startsWith('/')
    ? path.posix.normalize(normalizedTarget.replace(/^\/+/, ''))
    : path.posix.normalize(
        path.posix.join(path.posix.dirname(sourceFile), normalizedTarget),
      );
  return trimTrailingSlashes(resolved);
}

function trackedDirectories(files) {
  const directories = new Set(['.']);
  for (const file of files) {
    let directory = path.posix.dirname(file);
    while (directory !== '.') {
      directories.add(directory);
      directory = path.posix.dirname(directory);
    }
  }
  return directories;
}

function validateLink(
  sourceFile,
  rawTarget,
  targetIndex,
  starts,
  files,
  directories,
) {
  const target = rawTarget.trim();
  if (!target || target.startsWith('#') || isExternalTarget(target)) return;

  checkedLinks += 1;
  const position = positionAt(starts, targetIndex);
  if (sourceFile.startsWith('wiki/') && classifyWikiTarget(target).kind === 'unsupported') {
    addError(
      sourceFile,
      position.line,
      position.column,
      'link',
      `${JSON.stringify(rawTarget)} is not a form the generated GitHub wiki supports; link wiki pages as NN-Page.md[#anchor] and other repository files as ../path`,
    );
    return;
  }

  let pathTarget = target;
  const fragment = firstUnescaped(pathTarget, '#');
  if (fragment !== -1) pathTarget = pathTarget.slice(0, fragment);
  const query = firstUnescaped(pathTarget, '?');
  if (query !== -1) pathTarget = pathTarget.slice(0, query);
  pathTarget = unescapeMarkdownDestination(pathTarget);

  let decodedTarget;
  try {
    decodedTarget = decodeURIComponent(pathTarget);
  } catch {
    addError(
      sourceFile,
      position.line,
      position.column,
      'link',
      `invalid percent encoding in ${JSON.stringify(rawTarget)}`,
    );
    return;
  }

  if (decodedTarget.includes('\0')) {
    addError(
      sourceFile,
      position.line,
      position.column,
      'link',
      `NUL byte in ${JSON.stringify(rawTarget)}`,
    );
    return;
  }

  const resolved = repositoryPath(sourceFile, decodedTarget || '.');
  if (resolved === '..' || resolved.startsWith('../')) {
    addError(
      sourceFile,
      position.line,
      position.column,
      'link',
      `${JSON.stringify(rawTarget)} resolves outside the repository`,
    );
    return;
  }

  if (!files.has(resolved) && !directories.has(resolved)) {
    addError(
      sourceFile,
      position.line,
      position.column,
      'link',
      `${JSON.stringify(rawTarget)} does not resolve to a tracked file or directory (resolved as ${JSON.stringify(resolved)})`,
    );
  }
}

function checkCitekey(file, starts, token, tokenIndex, citekeys, label) {
  if (citekeys.has(token) || CITATION_EXAMPLES.get(token) === file) return;
  const position = positionAt(starts, tokenIndex);
  addError(
    file,
    position.line,
    position.column,
    'citation',
    `${label} ${JSON.stringify(token)} is not in ${BIB_PATH}`,
  );
}

// Validates every key in a table column headed "Cite"; the keys must be inline code.
function validateCiteColumns(file, text, visibleText, starts, citekeys) {
  const { cells, unsupported } = citeCells(visibleText);
  for (const header of unsupported) {
    const position = positionAt(starts, header.start);
    addError(
      file,
      position.line,
      position.column,
      'citation',
      'a table with a "Cite" column must not be indented four or more columns, nested in a list item, or continued across block-quote levels, so that its citekeys can be checked; use a fenced code block for examples',
    );
  }
  for (const cell of cells) {
    const original = text.slice(cell.start, cell.start + cell.length);
    const spans = [...original.matchAll(/`([^`]+)`/g)];
    const position = positionAt(starts, cell.start);
    if (spans.length === 0 || original.replace(/`[^`]+`/g, '').replace(/[\s,;]/g, '') !== '') {
      addError(
        file,
        position.line,
        position.column,
        'citation',
        'a "Cite" cell must list only inline-code citekeys separated by commas',
      );
      continue;
    }
    for (const span of spans) {
      const key = span[1].trim();
      checkedCiteKeys += 1;
      checkCitekey(
        file,
        starts,
        key,
        cell.start + span.index + 1 + span[1].indexOf(key),
        citekeys,
        '"Cite" key',
      );
    }
  }
}

function validateMarkdown(file, text, citekeys, files, directories) {
  const starts = lineStarts(text);
  const withoutFences = maskFencedCode(text);
  const withoutCode = maskInlineCode(text, withoutFences, (token, tokenIndex) => {
    if (!isCitationToken(token)) return;
    checkedCitationTokens += 1;
    checkCitekey(file, starts, token, tokenIndex, citekeys, 'citation-like token');
  });
  validateCiteColumns(file, text, withoutFences, starts, citekeys);

  const onLink = (target, targetIndex) =>
    validateLink(file, target, targetIndex, starts, files, directories);
  extractInlineLinks(withoutCode, text, onLink);
  extractReferenceLinks(withoutCode, text, onLink);
}

try {
  const entries = trackedEntries();
  const files = new Set(entries.map((entry) => entry.file));
  const directories = trackedDirectories(files);
  const readable = safeTrackedPaths(entries);
  const markdownFiles = readable.filter((file) => /\.(?:md|markdown)$/i.test(file));

  if (entries.some((entry) => entry.file.startsWith('wiki/'))) directoryIsReal('wiki');

  let citekeys = new Set();
  if (!readable.includes(BIB_PATH)) {
    if (!files.has(BIB_PATH)) addError(BIB_PATH, 1, 1, 'bibliography', 'BibTeX master is not tracked');
  } else {
    const bibText = readTrackedFile(BIB_PATH);
    if (bibText !== null) citekeys = parseBibKeys(bibText);
  }

  for (const file of markdownFiles) {
    const text = readTrackedFile(file);
    if (text !== null) validateMarkdown(file, text, citekeys, files, directories);
  }

  errors.sort(
    (a, b) =>
      compareText(a.file, b.file) ||
      a.line - b.line ||
      a.column - b.column ||
      compareText(a.kind, b.kind) ||
      compareText(a.message, b.message),
  );

  if (errors.length > 0) {
    console.error(`corpus validation failed with ${errors.length} error(s):`);
    for (const error of errors) {
      console.error(
        escapeControl(`${error.file}:${error.line}:${error.column}: ${error.kind}: ${error.message}`),
      );
    }
    process.exitCode = 1;
  } else {
    console.log(
      `corpus validation passed: ${markdownFiles.length} Markdown files, ${citekeys.size} citekeys, ${checkedLinks} local links, ${checkedCitationTokens} citation-like tokens, ${checkedCiteKeys} "Cite" keys`,
    );
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`corpus validation failed: ${escapeControl(message)}`);
  process.exitCode = 1;
}
