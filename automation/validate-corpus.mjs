// SPDX-License-Identifier: GPL-3.0-only
// Copyright (c) 2026 James Morris and contributors
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIB_PATH = 'references/references.bib';
const CITATION_TOKEN = /^[a-z][a-z0-9_]*(?:19|20)\d{2}[a-z0-9_]*$/;
const CITATION_ALLOWLIST = new Map([
  ['woodruff2014capability', 'illustrative citekey documented in CONTRIBUTING.md'],
]);

const errors = [];
let checkedLinks = 0;
let checkedCitationTokens = 0;

function compareText(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function addError(file, line, column, kind, message) {
  errors.push({ file, line, column, kind, message });
}

function trackedPaths() {
  const result = spawnSync('git', ['-C', ROOT, 'ls-files', '-z'], {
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

  return result.stdout.split('\0').filter(Boolean).sort(compareText);
}

function lineStarts(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\n') starts.push(i + 1);
  }
  return starts;
}

function positionAt(starts, index) {
  let low = 0;
  let high = starts.length - 1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (starts[middle] <= index) low = middle + 1;
    else high = middle - 1;
  }
  return { line: high + 1, column: index - starts[high] + 1 };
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

function maskRange(characters, start, end) {
  for (let i = start; i < end; i += 1) {
    if (characters[i] !== '\r' && characters[i] !== '\n') characters[i] = ' ';
  }
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function maskFencedCode(text) {
  const characters = text.split('');
  let fence = null;
  let offset = 0;

  while (offset < text.length) {
    const newline = text.indexOf('\n', offset);
    const nextOffset = newline === -1 ? text.length : newline + 1;
    let contentEnd = newline === -1 ? text.length : newline;
    if (contentEnd > offset && text[contentEnd - 1] === '\r') contentEnd -= 1;
    const line = text.slice(offset, contentEnd);

    if (fence) {
      const closing = new RegExp(
        `^[ \\t]{0,3}${escapeRegExp(fence.character)}{${fence.length},}[ \\t]*$`,
      );
      maskRange(characters, offset, nextOffset);
      if (closing.test(line)) fence = null;
    } else {
      const opening = /^[ \t]{0,3}(`{3,}|~{3,})/.exec(line);
      if (opening) {
        fence = { character: opening[1][0], length: opening[1].length };
        maskRange(characters, offset, nextOffset);
      }
    }

    offset = nextOffset;
  }

  return characters.join('');
}

function isEscaped(text, index) {
  let backslashes = 0;
  for (let i = index - 1; i >= 0 && text[i] === '\\'; i -= 1) {
    backslashes += 1;
  }
  return backslashes % 2 === 1;
}

function backtickRun(text, index) {
  let end = index;
  while (text[end] === '`') end += 1;
  return end - index;
}

function normalizeCodeSpan(content) {
  let normalized = content.replace(/\r\n|\r|\n/g, ' ');
  if (
    normalized.startsWith(' ') &&
    normalized.endsWith(' ') &&
    /[^ ]/.test(normalized)
  ) {
    normalized = normalized.slice(1, -1);
  }
  return normalized;
}

function maskInlineCode(text, visibleText, onSpan) {
  const characters = visibleText.split('');
  let index = 0;

  while (index < visibleText.length) {
    if (visibleText[index] !== '`' || isEscaped(visibleText, index)) {
      index += 1;
      continue;
    }

    const delimiterLength = backtickRun(visibleText, index);
    let search = index + delimiterLength;
    let closing = -1;
    while (search < visibleText.length) {
      search = visibleText.indexOf('`', search);
      if (search === -1) break;
      const runLength = backtickRun(visibleText, search);
      if (!isEscaped(visibleText, search) && runLength === delimiterLength) {
        closing = search;
        break;
      }
      search += runLength;
    }

    if (closing === -1) {
      index += delimiterLength;
      continue;
    }

    onSpan(
      normalizeCodeSpan(text.slice(index + delimiterLength, closing)),
      index + delimiterLength,
    );
    const end = closing + delimiterLength;
    maskRange(characters, index, end);
    index = end;
  }

  return characters.join('');
}

function findClosingBracket(text, opening) {
  let depth = 1;
  for (let index = opening + 1; index < text.length; index += 1) {
    if (isEscaped(text, index)) continue;
    if (text[index] === '[') depth += 1;
    if (text[index] === ']') {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

function skipWhitespace(text, index) {
  while (index < text.length && /\s/.test(text[index])) index += 1;
  return index;
}

function finishInlineLink(text, index) {
  index = skipWhitespace(text, index);
  if (text[index] === ')') return index + 1;

  const titleDelimiter = text[index];
  if (titleDelimiter === '"' || titleDelimiter === "'") {
    index += 1;
    while (index < text.length) {
      if (text[index] === titleDelimiter && !isEscaped(text, index)) {
        index = skipWhitespace(text, index + 1);
        return text[index] === ')' ? index + 1 : -1;
      }
      index += 1;
    }
    return -1;
  }

  if (titleDelimiter === '(') {
    index += 1;
    while (index < text.length) {
      if (text[index] === ')' && !isEscaped(text, index)) {
        index = skipWhitespace(text, index + 1);
        return text[index] === ')' ? index + 1 : -1;
      }
      index += 1;
    }
  }
  return -1;
}

function parseInlineDestination(text, openingParen) {
  let index = skipWhitespace(text, openingParen + 1);

  if (text[index] === '<') {
    const targetStart = index + 1;
    index = targetStart;
    while (index < text.length && text[index] !== '\n') {
      if (text[index] === '>' && !isEscaped(text, index)) {
        const end = finishInlineLink(text, index + 1);
        if (end !== -1) {
          return { targetStart, targetEnd: index, end };
        }
        return null;
      }
      index += 1;
    }
    return null;
  }

  const targetStart = index;
  let depth = 0;
  while (index < text.length) {
    const character = text[index];
    if (character === '\\') {
      index += 2;
      continue;
    }
    if (character === '(') {
      depth += 1;
      index += 1;
      continue;
    }
    if (character === ')') {
      if (depth === 0) {
        return { targetStart, targetEnd: index, end: index + 1 };
      }
      depth -= 1;
      index += 1;
      continue;
    }
    if (/\s/.test(character) && depth === 0) {
      const end = finishInlineLink(text, index);
      if (end !== -1) return { targetStart, targetEnd: index, end };
      return null;
    }
    index += 1;
  }
  return null;
}

function extractInlineLinks(text, originalText, onLink) {
  let index = 0;
  while (index < text.length) {
    if (text[index] !== '[' || isEscaped(text, index)) {
      index += 1;
      continue;
    }

    const closingBracket = findClosingBracket(text, index);
    if (closingBracket === -1 || text[closingBracket + 1] !== '(') {
      index += 1;
      continue;
    }

    const destination = parseInlineDestination(text, closingBracket + 1);
    if (!destination) {
      index = closingBracket + 1;
      continue;
    }

    onLink(
      originalText.slice(destination.targetStart, destination.targetEnd),
      destination.targetStart,
    );
    index = destination.end;
  }
}

function parseReferenceDestination(text, start) {
  let index = start;
  while (text[index] === ' ' || text[index] === '\t') index += 1;
  if (text[index] === '<') {
    const targetStart = index + 1;
    index = targetStart;
    while (index < text.length && text[index] !== '\r' && text[index] !== '\n') {
      if (text[index] === '>' && !isEscaped(text, index)) {
        return { targetStart, targetEnd: index };
      }
      index += 1;
    }
    return null;
  }

  const targetStart = index;
  let depth = 0;
  while (index < text.length) {
    const character = text[index];
    if (character === '\\') {
      index += 2;
      continue;
    }
    if (character === '(') depth += 1;
    else if (character === ')' && depth > 0) depth -= 1;
    else if ((character === ' ' || character === '\t' || character === '\r') && depth === 0) {
      break;
    } else if (character === '\n') {
      break;
    }
    index += 1;
  }

  return index === targetStart ? null : { targetStart, targetEnd: index };
}

function extractReferenceLinks(text, originalText, onLink) {
  let offset = 0;
  while (offset < text.length) {
    const newline = text.indexOf('\n', offset);
    const end = newline === -1 ? text.length : newline;
    const line = text.slice(offset, end);
    const definition = /^[ \t]{0,3}\[([^\]\r\n]+)\]:/.exec(line);
    if (definition && !definition[1].startsWith('^')) {
      const destination = parseReferenceDestination(
        text,
        offset + definition[0].length,
      );
      if (destination && destination.targetStart <= end) {
        onLink(
          originalText.slice(destination.targetStart, destination.targetEnd),
          destination.targetStart,
        );
      }
    }
    offset = newline === -1 ? text.length : newline + 1;
  }
}

function firstUnescaped(text, characters) {
  for (let index = 0; index < text.length; index += 1) {
    if (characters.includes(text[index]) && !isEscaped(text, index)) return index;
  }
  return -1;
}

function unescapeMarkdownDestination(target) {
  return target.replace(
    /\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g,
    '$1',
  );
}

function repositoryPath(sourceFile, target) {
  const normalizedTarget = target.replaceAll('\\', '/');
  const resolved = normalizedTarget.startsWith('/')
    ? path.posix.normalize(normalizedTarget.replace(/^\/+/, ''))
    : path.posix.normalize(
        path.posix.join(path.posix.dirname(sourceFile), normalizedTarget),
      );
  return resolved.length > 1 ? resolved.replace(/\/+$/, '') : resolved;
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
  if (!target || target.startsWith('#')) return;

  const schemeTarget = unescapeMarkdownDestination(target);
  if (
    /^(?:https?:|mailto:)/i.test(schemeTarget) ||
    /^[A-Za-z][A-Za-z0-9+.-]*:/.test(schemeTarget) ||
    schemeTarget.startsWith('//')
  ) {
    return;
  }

  checkedLinks += 1;
  let pathTarget = target;
  const fragment = firstUnescaped(pathTarget, '#');
  if (fragment !== -1) pathTarget = pathTarget.slice(0, fragment);
  const query = firstUnescaped(pathTarget, '?');
  if (query !== -1) pathTarget = pathTarget.slice(0, query);
  pathTarget = unescapeMarkdownDestination(pathTarget);

  const position = positionAt(starts, targetIndex);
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

function validateMarkdown(file, citekeys, files, directories) {
  const text = fs.readFileSync(path.join(ROOT, ...file.split('/')), 'utf8');
  const starts = lineStarts(text);
  const withoutFences = maskFencedCode(text);
  const withoutCode = maskInlineCode(text, withoutFences, (token, tokenIndex) => {
    if (!CITATION_TOKEN.test(token)) return;
    checkedCitationTokens += 1;
    if (citekeys.has(token) || CITATION_ALLOWLIST.has(token)) return;

    const position = positionAt(starts, tokenIndex);
    addError(
      file,
      position.line,
      position.column,
      'citation',
      `citation-like token ${JSON.stringify(token)} is not in ${BIB_PATH}`,
    );
  });

  const onLink = (target, targetIndex) =>
    validateLink(file, target, targetIndex, starts, files, directories);
  extractInlineLinks(withoutCode, text, onLink);
  extractReferenceLinks(withoutCode, text, onLink);
}

try {
  const paths = trackedPaths();
  const files = new Set(paths);
  const directories = trackedDirectories(paths);
  const markdownFiles = paths.filter((file) => /\.(?:md|markdown)$/i.test(file));

  if (!files.has(BIB_PATH)) {
    addError(BIB_PATH, 1, 1, 'bibliography', 'BibTeX master is not tracked');
  }

  const bibText = fs.readFileSync(path.join(ROOT, ...BIB_PATH.split('/')), 'utf8');
  const citekeys = parseBibKeys(bibText);
  for (const file of markdownFiles) {
    validateMarkdown(file, citekeys, files, directories);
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
        `${error.file}:${error.line}:${error.column}: ${error.kind}: ${error.message}`,
      );
    }
    process.exitCode = 1;
  } else {
    console.log(
      `corpus validation passed: ${markdownFiles.length} Markdown files, ${citekeys.size} citekeys, ${checkedLinks} local links, ${checkedCitationTokens} citation-like tokens`,
    );
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`corpus validation failed: ${message}`);
  process.exitCode = 1;
}
