// SPDX-License-Identifier: GPL-3.0-only
// Copyright (c) 2026 James Morris and contributors
// automation/validate-corpus.mjs
// Dependency-free validator for the tracked files of the checkout that contains this script:
//   * every Git index entry is a regular file (no symbolic links or submodules) and its path
//     has no control or bidirectional characters; each Markdown and BibTeX input is read as a
//     regular file without following a symbolic link, and contains no such characters;
//   * local Markdown links resolve to tracked files or directories, and links in wiki/ pages
//     use a form automation/build-wiki.mjs rewrites (NN-Page.md[#anchor] or ../path);
//   * citekeys resolve against references/references.bib, whose entry keys and biblatex `ids`
//     aliases count: every inline-code key in a table "Cite" column, and every inline-code
//     token shaped like a citekey, either dated (watson2015cheri) or yearless with an
//     underscore (riscv_cheri_spec), unless NOT_CITEKEYS lists it for that file;
//   * references.bib parses as BibTeX records; every key and alias has one of those shapes
//     (KEY_SHAPE_EXCEPTIONS aside) and is unique, and no two entries share a DOI.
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
// Inline-code tokens shaped like citekeys that are deliberately not in the bibliography
// (illustrative keys and ordinary code), and the files where each may appear.
const NOT_CITEKEYS = new Map([
  ['added_at', ['automation/schema.md']],
  ['cheriot_sim', ['references/repos-tools.md']],
  ['intptr_t', ['CONTRIBUTING.md', 'wiki/04-Software-Stack.md']],
  ['riscv_relevance', ['automation/schema.md']],
  ['woodruff2014capability', ['CONTRIBUTING.md']],
]);
// Keys that predate the key-shape rule. They are kept stable, but citations of them are
// checked only in "Cite" columns.
const KEY_SHAPE_EXCEPTIONS = new Set(['cheriotisa']);
// BibTeX entry types, field names and macro names; citekeys; numbers.
const BIB_NAME = /[A-Za-z][A-Za-z0-9_:.+/-]*/y;
const BIB_KEY = /[^,\s{}()%]+/y;
const BIB_NUMBER = /[0-9]+/y;
const MAX_BIB_ERRORS = 100;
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

// A JSON-quoted identifier for a message, shortened so that diagnostics stay proportional to
// the input however long a key or value is.
function shown(value) {
  return JSON.stringify(value.length > 80 ? `${value.slice(0, 77)}...` : value);
}

function isBibSpace(code) {
  return code === 32 || (code >= 9 && code <= 13);
}

// Reads BibTeX records, @type{key, name = value, ...} or @type(...), where a value is {...} or
// "..." with balanced braces, a number, or a macro name, and pieces may be joined by #. As in
// btparse, which biber uses, text between records is ignored, a % outside values comments out
// the rest of its line, and a @comment body ends at its matching delimiter, counting only that
// delimiter type; @string and @preamble bodies are parsed as values. Returns each record's key and its doi
// and ids fields; anything that cannot be parsed is reported, never skipped silently.
function readBibRecords(text, report) {
  const records = [];
  let index = 0;

  // Moves past white space and % comments between tokens.
  const skipSpace = () => {
    while (index < text.length) {
      const code = text.charCodeAt(index);
      if (code === 37) {
        const end = text.indexOf('\n', index);
        index = end === -1 ? text.length : end + 1;
      } else if (isBibSpace(code)) {
        index += 1;
      } else {
        break;
      }
    }
  };
  const take = (pattern) => {
    pattern.lastIndex = index;
    const found = pattern.exec(text);
    if (found === null) return null;
    index += found[0].length;
    return found[0];
  };
  // Moves past one value piece; false, without moving, if there is no complete piece.
  const piece = () => {
    const first = text.charCodeAt(index);
    if (first !== 123 && first !== 34) return take(BIB_NUMBER) !== null || take(BIB_NAME) !== null;
    let depth = 0;
    for (let i = index; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      if (code === 123) {
        depth += 1;
      } else if (code === 125) {
        depth -= 1;
        if (depth < 0) return false;
        if (depth === 0 && first === 123) {
          index = i + 1;
          return true;
        }
      } else if (code === 34 && first === 34 && depth === 0 && i > index) {
        index = i + 1;
        return true;
      }
    }
    return false;
  };
  // Moves past a value, pieces joined by #, and returns their [start, end) offsets; null, after
  // reporting the piece, if a piece cannot be parsed.
  const value = (what) => {
    const pieces = [];
    for (;;) {
      const pieceIndex = index;
      if (!piece()) {
        report(pieceIndex, `${what} must be {...}, "...", a number or a macro name, with balanced braces`);
        return null;
      }
      pieces.push([pieceIndex, index]);
      skipSpace();
      if (text.charCodeAt(index) !== 35) return pieces;
      index += 1;
      skipSpace();
    }
  };
  // Moves past a @comment body: braces balance in {...}, and parentheses alone in (...).
  const skipComment = (open, close) => {
    let depth = 0;
    for (let i = index; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      if (code === open) {
        depth += 1;
      } else if (code === close) {
        if (depth === 0) {
          index = i + 1;
          return true;
        }
        depth -= 1;
      }
    }
    index = text.length;
    return false;
  };
  // The next @ between records, skipping % comments; -1 if there is none.
  const nextRecord = () => {
    for (let i = index; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      if (code === 64) return i;
      if (code === 37) {
        const end = text.indexOf('\n', i);
        if (end === -1) return -1;
        i = end;
      }
    }
    return -1;
  };
  // Moves past the delimiter that closes the current record, outside braces, outside nested
  // parentheses when ( ) delimit the record, and, where quotes delimit values, outside "..."
  // too; false if it is never closed.
  const skipRecord = (close, quotes) => {
    let depth = 0;
    let parentheses = 0;
    let quoted = false;
    for (let i = index; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      if (depth === 0 && !quoted && close === 41 && code === 40) {
        parentheses += 1;
      } else if (code === close && depth === 0 && !quoted) {
        if (parentheses === 0) {
          index = i + 1;
          return true;
        }
        parentheses -= 1;
      } else if (code === 123) {
        depth += 1;
      } else if (code === 125 && depth > 0) {
        depth -= 1;
      } else if (code === 34 && quotes && depth === 0) {
        quoted = !quoted;
      } else if (code === 37 && depth === 0 && !quoted) {
        const end = text.indexOf('\n', i);
        if (end === -1) break;
        i = end;
      }
    }
    index = text.length;
    return false;
  };

  while (index < text.length) {
    const at = nextRecord();
    if (at === -1) break;
    index = at + 1;
    skipSpace();
    const type = take(BIB_NAME);
    skipSpace();
    const open = text.charCodeAt(index);
    if (type === null || (open !== 123 && open !== 40)) {
      report(at, 'BibTeX reads every @ outside a record as the start of one; write @type{key, ...} or remove the @');
      continue;
    }
    const close = open === 123 ? 125 : 41;
    index += 1;
    const kind = type.toLowerCase();
    if (kind === 'comment') {
      if (!skipComment(open, close)) report(at, '@comment record is not closed');
      continue;
    }
    if (kind === 'preamble' || kind === 'string') {
      skipSpace();
      let ok = true;
      if (kind === 'string') {
        const nameIndex = index;
        ok = take(BIB_NAME) !== null;
        skipSpace();
        if (ok && text.charCodeAt(index) === 61) {
          index += 1;
          skipSpace();
        } else {
          report(nameIndex, '@string must define name = value');
          ok = false;
        }
      }
      if (ok) ok = value(`the @${kind} value`) !== null;
      if (ok && text.charCodeAt(index) !== close) {
        report(index, `expected the end of the @${kind} record`);
        ok = false;
      }
      if (ok) index += 1;
      else if (!skipRecord(close, true)) report(at, `@${kind} record is not closed`);
      continue;
    }

    skipSpace();
    const keyIndex = index;
    const key = take(BIB_KEY);
    skipSpace();
    let ok = key !== null && (text.charCodeAt(index) === 44 || text.charCodeAt(index) === close);
    if (!ok) report(keyIndex, 'a record must start with its citekey and a comma');
    const record = { key, keyIndex, fields: [] };
    if (ok) records.push(record);

    while (ok && text.charCodeAt(index) !== close) {
      index += 1;
      skipSpace();
      if (text.charCodeAt(index) === close) break;
      const nameIndex = index;
      const name = take(BIB_NAME);
      skipSpace();
      if (name === null || text.charCodeAt(index) !== 61) {
        report(nameIndex, `expected name = value in ${shown(key)}`);
        ok = false;
        break;
      }
      index += 1;
      skipSpace();
      const pieces = value(`value of ${shown(name)} in ${shown(key)}`);
      if (pieces === null) {
        ok = false;
        break;
      }
      const lower = name.toLowerCase();
      if (lower === 'doi' || lower === 'ids') record.fields.push({ name: lower, nameIndex, pieces });
      if (text.charCodeAt(index) !== 44 && text.charCodeAt(index) !== close) {
        report(index, `expected a comma or the end of ${shown(key)} after ${shown(name)}`);
        ok = false;
      }
    }

    if (ok) index += 1;
    else if (!skipRecord(close, true)) report(at, `record ${key === null ? '' : `${shown(key)} `}is not closed`);
  }
  return records;
}

// Entry keys and `ids` aliases of the bibliography. Also checks key and alias shapes, that no
// two entries share a DOI, and that each doi and ids value is one {...} or "..." on one line.
function parseBib(text) {
  const starts = lineStarts(text);
  let reported = 0;
  const report = (index, message) => {
    reported += 1;
    if (reported > MAX_BIB_ERRORS) return;
    const position = positionAt(starts, index);
    addError(BIB_PATH, position.line, position.column, 'bibliography', message);
  };
  const shaped = (key, index, label) => {
    if (isCitationToken(key) || KEY_SHAPE_EXCEPTIONS.has(key)) return;
    report(
      index,
      `${label} ${shown(key)} must use lowercase letters, digits and underscores, and contain a 19xx or 20xx year or an underscore between letters or digits, so that citations of it can be recognised`,
    );
  };

  const records = readBibRecords(text, report);
  const keys = new Set();
  for (const { key, keyIndex } of records) {
    if (keys.has(key)) report(keyIndex, `duplicate citekey ${shown(key)}`);
    shaped(key, keyIndex, 'citekey');
    keys.add(key);
  }

  let aliases = 0;
  const dois = new Map();
  for (const { key, fields } of records) {
    const seen = new Set();
    for (const { name, nameIndex, pieces } of fields) {
      if (seen.has(name)) {
        report(nameIndex, `duplicate ${name} field in ${shown(key)}`);
        continue;
      }
      seen.add(name);
      const [start, end] = pieces[0];
      const delimiter = text.charCodeAt(start);
      const content = text.slice(start + 1, end - 1);
      if (pieces.length !== 1 || (delimiter !== 123 && delimiter !== 34) || /[{}#\r\n]/.test(content)) {
        report(nameIndex, `${name} field of ${shown(key)} must be one {...} or "..." value on one line, without nested braces or #`);
        continue;
      }
      const contentIndex = start + 1;

      if (name === 'doi') {
        const doi = content.trim().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:)/i, '').trim().toLowerCase();
        const index = contentIndex + content.length - content.trimStart().length;
        if (!doi) {
          report(index, `doi field of ${shown(key)} is empty`);
        } else if (dois.has(doi)) {
          report(index, `DOI ${shown(doi)} of ${shown(key)} is also the DOI of ${shown(dois.get(doi))}; merge duplicate entries and list the dropped key in an ids field`);
        } else {
          dois.set(doi, key);
        }
        continue;
      }

      let listed = false;
      for (const part of content.matchAll(/[^,]+/g)) {
        const alias = part[0].trim();
        if (!alias) continue;
        listed = true;
        const index = contentIndex + part.index + part[0].length - part[0].trimStart().length;
        if (keys.has(alias)) {
          report(index, `ids alias ${shown(alias)} of ${shown(key)} repeats an existing citekey or alias`);
          continue;
        }
        shaped(alias, index, 'ids alias');
        keys.add(alias);
        aliases += 1;
      }
      if (!listed) report(contentIndex, `ids field of ${shown(key)} lists no keys`);
    }
  }

  if (records.length === 0) addError(BIB_PATH, 1, 1, 'bibliography', 'no BibTeX citekeys found');
  if (reported > MAX_BIB_ERRORS) {
    addError(BIB_PATH, 1, 1, 'bibliography', `${reported - MAX_BIB_ERRORS} further bibliography errors not shown`);
  }
  return { keys, aliases };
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
  if (citekeys.has(token)) return;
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
  // Cite columns first, so that a missing key in one is reported as a "Cite" key.
  validateCiteColumns(file, text, withoutFences, starts, citekeys);
  const withoutCode = maskInlineCode(text, withoutFences, (token, tokenIndex) => {
    if (!isCitationToken(token) || NOT_CITEKEYS.get(token)?.includes(file)) return;
    checkedCitationTokens += 1;
    checkCitekey(file, starts, token, tokenIndex, citekeys, 'citation-like token');
  });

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
  let aliases = 0;
  if (!readable.includes(BIB_PATH)) {
    if (!files.has(BIB_PATH)) addError(BIB_PATH, 1, 1, 'bibliography', 'BibTeX master is not tracked');
  } else {
    const bibText = readTrackedFile(BIB_PATH);
    if (bibText !== null) ({ keys: citekeys, aliases } = parseBib(bibText));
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
      `corpus validation passed: ${markdownFiles.length} Markdown files, ${citekeys.size - aliases} citekeys and ${aliases} ids aliases, ${checkedLinks} local links, ${checkedCitationTokens} citation-like tokens, ${checkedCiteKeys} "Cite" keys`,
    );
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`corpus validation failed: ${escapeControl(message)}`);
  process.exitCode = 1;
}
