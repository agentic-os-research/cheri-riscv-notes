// SPDX-License-Identifier: GPL-3.0-only
// Copyright (c) 2026 James Morris and contributors
// automation/markdown.mjs
// Shared Markdown scanning for validate-corpus.mjs and build-wiki.mjs. Both tools use the same
// code-masking and link extraction, so the validator checks exactly the links the wiki
// generator rewrites. Every scan is linear in its input; workUnits() is a deterministic
// counter that the tests use as an operation budget.

export const MAX_INPUT_BYTES = 2 * 1024 * 1024;
export const MAX_LINK_NESTING = 32;
// A GitHub wiki page name: also used verbatim as the sidebar link destination.
export const WIKI_PAGE_FILE = /^[A-Za-z0-9][A-Za-z0-9_-]*\.md$/;
// C0 and C1 controls, DEL, and the Unicode Bidi_Control characters (ALM, LRM, RLM, the
// embedding/override controls and the isolates).
const UNSAFE_CHARACTERS =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
const UNSAFE_CHARACTER = /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/;
const UNSAFE_CONTENT =
  /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/;

let work = 0;
export function resetWork() {
  work = 0;
}
export function workUnits() {
  return work;
}

// Make a string safe to print on a terminal: control and bidi characters become \uXXXX.
export function escapeControl(value) {
  return String(value).replace(
    UNSAFE_CHARACTERS,
    (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
}

export function hasUnsafeCharacters(value) {
  return UNSAFE_CHARACTER.test(value);
}

// First control or bidi character in file content (tab, LF and CR are allowed), or -1.
export function unsafeContentIndex(text) {
  const match = UNSAFE_CONTENT.exec(text);
  return match ? match.index : -1;
}

export function lineStarts(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\n') starts.push(i + 1);
  }
  work += text.length;
  return starts;
}

export function positionAt(starts, index) {
  let low = 0;
  let high = starts.length - 1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (starts[middle] <= index) low = middle + 1;
    else high = middle - 1;
  }
  return { line: high + 1, column: index - starts[high] + 1 };
}

// escaped[i] is 1 when text[i] follows an odd number of backslashes.
export function escapeMap(text) {
  const escaped = new Uint8Array(text.length + 1);
  let run = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (run % 2 === 1) escaped[i] = 1;
    run = text[i] === '\\' ? run + 1 : 0;
  }
  work += text.length;
  return escaped;
}

function maskRange(characters, start, end) {
  for (let i = start; i < end; i += 1) {
    if (characters[i] !== '\r' && characters[i] !== '\n') characters[i] = ' ';
  }
  work += Math.max(0, end - start);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function maskFencedCode(text) {
  const characters = text.split('');
  let fence = null;
  let offset = 0;

  while (offset < text.length) {
    const newline = text.indexOf('\n', offset);
    const nextOffset = newline === -1 ? text.length : newline + 1;
    let contentEnd = newline === -1 ? text.length : newline;
    if (contentEnd > offset && text[contentEnd - 1] === '\r') contentEnd -= 1;
    const line = text.slice(offset, contentEnd);
    work += nextOffset - offset;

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

// Masks inline code spans in visibleText (already fence-masked) and reports each span's
// content, taken from text, with its offset. An opening backtick run that is escaped loses its
// first backtick; a closing run must be unescaped and of equal length.
export function maskInlineCode(text, visibleText, onSpan) {
  const escaped = escapeMap(visibleText);
  const runs = [];
  for (let i = 0; i < visibleText.length; ) {
    if (visibleText[i] !== '`') {
      i += 1;
      continue;
    }
    let end = i;
    while (visibleText[end] === '`') end += 1;
    runs.push({ start: i, length: end - i });
    i = end;
  }
  work += visibleText.length;

  const closers = new Map();
  runs.forEach((run, index) => {
    if (escaped[run.start]) return;
    let entry = closers.get(run.length);
    if (!entry) {
      entry = { indexes: [], next: 0 };
      closers.set(run.length, entry);
    }
    entry.indexes.push(index);
  });

  const characters = visibleText.split('');
  for (let k = 0; k < runs.length; k += 1) {
    work += 1;
    let { start, length } = runs[k];
    if (escaped[start]) {
      start += 1;
      length -= 1;
      if (length === 0) continue;
    }
    const entry = closers.get(length);
    if (!entry) continue;
    while (entry.next < entry.indexes.length && entry.indexes[entry.next] <= k) {
      entry.next += 1;
      work += 1;
    }
    if (entry.next === entry.indexes.length) continue;

    const closing = entry.indexes[entry.next];
    const closeStart = runs[closing].start;
    onSpan(normalizeCodeSpan(text.slice(start + length, closeStart)), start + length);
    maskRange(characters, start, closeStart + length);
    k = closing;
  }

  return characters.join('');
}

// match[i] is the index of the bracket closing an unescaped '[' at i, or -1.
function bracketPairs(text, escaped) {
  const match = new Int32Array(text.length).fill(-1);
  const stack = [];
  for (let i = 0; i < text.length; i += 1) {
    if (escaped[i]) continue;
    if (text[i] === '[') stack.push(i);
    else if (text[i] === ']' && stack.length > 0) match[stack.pop()] = i;
  }
  work += text.length;
  return match;
}

// Skips spaces and tabs and at most one line ending, as CommonMark allows before a title.
function skipLinkWhitespace(text, index) {
  let lineEndings = 0;
  while (index < text.length) {
    work += 1;
    const character = text[index];
    if (character === ' ' || character === '\t') {
      index += 1;
    } else if (character === '\n' || character === '\r') {
      lineEndings += 1;
      if (lineEndings > 1) return -1;
      index += character === '\r' && text[index + 1] === '\n' ? 2 : 1;
    } else if (/\s/.test(character)) {
      index += 1;
    } else {
      break;
    }
  }
  return index;
}

// A link title may span lines but may not contain a blank line.
function startsBlankLine(text, index) {
  let i = index;
  while (text[i] === ' ' || text[i] === '\t') {
    i += 1;
    work += 1;
  }
  return i >= text.length || text[i] === '\n' || text[i] === '\r';
}

function finishInlineLink(text, index, escaped) {
  index = skipLinkWhitespace(text, index);
  if (index === -1) return { end: -1, titled: false };
  if (text[index] === ')') return { end: index + 1, titled: false };

  const opener = text[index];
  const closer = opener === '(' ? ')' : opener;
  if (opener !== '"' && opener !== "'" && opener !== '(') return { end: -1, titled: false };

  index += 1;
  while (index < text.length) {
    work += 1;
    const character = text[index];
    if (character === closer && !escaped[index]) {
      index = skipLinkWhitespace(text, index + 1);
      if (index === -1) return { end: -1, titled: true };
      return { end: text[index] === ')' ? index + 1 : -1, titled: true };
    }
    if (character === '\n' && startsBlankLine(text, index + 1)) return { end: -1, titled: true };
    index += 1;
  }
  return { end: -1, titled: true };
}

// Returns { targetStart, targetEnd, end, angle, titled } for the destination following the
// '(' at openingParen, or null when it is not a valid inline-link destination.
function parseInlineDestination(text, openingParen, escaped) {
  let index = skipLinkWhitespace(text, openingParen + 1);
  if (index === -1) return null;

  if (text[index] === '<') {
    const targetStart = index + 1;
    index = targetStart;
    while (index < text.length && text[index] !== '\n' && text[index] !== '\r') {
      work += 1;
      if (text[index] === '<' && !escaped[index]) return null;
      if (text[index] === '>' && !escaped[index]) {
        const finish = finishInlineLink(text, index + 1, escaped);
        if (finish.end === -1) return null;
        return { targetStart, targetEnd: index, end: finish.end, angle: true, titled: finish.titled };
      }
      index += 1;
    }
    return null;
  }

  const targetStart = index;
  let depth = 0;
  while (index < text.length) {
    work += 1;
    const character = text[index];
    if (character === '\\') {
      index += 2;
      continue;
    }
    if (character === '(') {
      depth += 1;
      if (depth > MAX_LINK_NESTING) return null;
      index += 1;
      continue;
    }
    if (character === ')') {
      if (depth === 0) {
        return { targetStart, targetEnd: index, end: index + 1, angle: false, titled: false };
      }
      depth -= 1;
      index += 1;
      continue;
    }
    if (/\s/.test(character)) {
      if (depth > 0) return null;
      const finish = finishInlineLink(text, index, escaped);
      if (finish.end === -1) return null;
      return { targetStart, targetEnd: index, end: finish.end, angle: false, titled: finish.titled };
    }
    index += 1;
  }
  return null;
}

// Calls onLink(target, targetStart, details) for each inline link or image in text, a copy of
// originalText with code masked. Targets are sliced from originalText.
export function extractInlineLinks(text, originalText, onLink) {
  const escaped = escapeMap(text);
  const pairs = bracketPairs(text, escaped);
  let index = 0;
  while (index < text.length) {
    work += 1;
    if (text[index] !== '[' || escaped[index]) {
      index += 1;
      continue;
    }

    const closingBracket = pairs[index];
    if (closingBracket === -1 || text[closingBracket + 1] !== '(') {
      index += 1;
      continue;
    }

    const destination = parseInlineDestination(text, closingBracket + 1, escaped);
    if (!destination) {
      index = closingBracket + 1;
      continue;
    }

    onLink(
      originalText.slice(destination.targetStart, destination.targetEnd),
      destination.targetStart,
      { ...destination, reference: false },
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
      work += 1;
      if (text[index] === '>' && !escapedAt(text, index)) {
        return { targetStart, targetEnd: index, angle: true };
      }
      index += 1;
    }
    return null;
  }

  const targetStart = index;
  let depth = 0;
  while (index < text.length) {
    work += 1;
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

  return index === targetStart ? null : { targetStart, targetEnd: Math.min(index, text.length), angle: false };
}

// Backslash parity just before index, scanning back at most to the start of the line.
function escapedAt(text, index) {
  let backslashes = 0;
  for (let i = index - 1; i >= 0 && text[i] === '\\'; i -= 1) {
    backslashes += 1;
    work += 1;
  }
  return backslashes % 2 === 1;
}

// Calls onLink(target, targetStart, details) for each reference-link definition.
export function extractReferenceLinks(text, originalText, onLink) {
  let offset = 0;
  while (offset < text.length) {
    const newline = text.indexOf('\n', offset);
    const end = newline === -1 ? text.length : newline;
    work += end - offset + 1;
    const line = text.slice(offset, end);
    const definition = /^[ \t]{0,3}\[([^\]\r\n]+)\]:/.exec(line);
    if (definition && !definition[1].startsWith('^')) {
      const destination = parseReferenceDestination(text, offset + definition[0].length);
      if (destination && destination.targetStart <= end) {
        onLink(
          originalText.slice(destination.targetStart, destination.targetEnd),
          destination.targetStart,
          { ...destination, reference: true, titled: false },
        );
      }
    }
    offset = newline === -1 ? text.length : newline + 1;
  }
}

export function firstUnescaped(text, characters) {
  let run = 0;
  for (let index = 0; index < text.length; index += 1) {
    work += 1;
    if (run % 2 === 0 && characters.includes(text[index])) return index;
    run = text[index] === '\\' ? run + 1 : 0;
  }
  return -1;
}

export function unescapeMarkdownDestination(target) {
  return target.replace(
    /\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g,
    '$1',
  );
}

export function isExternalTarget(target) {
  const schemeTarget = unescapeMarkdownDestination(target);
  return (
    /^[A-Za-z][A-Za-z0-9+.-]*:/.test(schemeTarget) || schemeTarget.startsWith('//')
  );
}

// How the wiki generator treats a link target found in a wiki/ page:
//   external / anchor-only -> unchanged
//   NN-Page.md[#anchor]    -> 'page'  (rewritten to NN-Page[#anchor])
//   ../path[#anchor]       -> 'repo'  (rewritten to an absolute link into the main repo)
//   anything else local    -> 'unsupported' (the validator rejects it in wiki/ pages)
export function classifyWikiTarget(rawTarget) {
  const target = rawTarget.trim();
  if (!target || target.startsWith('#') || isExternalTarget(target)) return { kind: 'keep' };
  const hash = firstUnescaped(target, '#');
  const pathPart = hash === -1 ? target : target.slice(0, hash);
  const anchor = hash === -1 ? '' : target.slice(hash);
  if (pathPart.startsWith('../') && !pathPart.startsWith('../../')) {
    return { kind: 'repo', path: pathPart.slice(3), anchor };
  }
  if (WIKI_PAGE_FILE.test(pathPart)) {
    return { kind: 'page', page: pathPart.slice(0, -3), anchor };
  }
  return { kind: 'unsupported' };
}

// Every inline-link and reference-definition target outside code, in document order.
export function linkTargets(text) {
  const withoutFences = maskFencedCode(text);
  const withoutCode = maskInlineCode(text, withoutFences, () => {});
  const targets = [];
  const collect = (target, start, details) => targets.push({ target, start, ...details });
  extractInlineLinks(withoutCode, text, collect);
  extractReferenceLinks(withoutCode, text, collect);
  return targets.sort((a, b) => a.start - b.start);
}

function isLowerOrDigit(code) {
  return (code >= 97 && code <= 122) || (code >= 48 && code <= 57) || code === 95;
}

function isDigit(code) {
  return code >= 48 && code <= 57;
}

// True for an inline-code token shaped like a citekey: a lowercase letter, then [a-z0-9_]*,
// containing either a 19xx or 20xx year after the first character (watson2015cheri) or
// underscores that each join two runs of letters or digits (riscv_cheri_spec).
export function isCitationToken(token) {
  work += token.length;
  const first = token.charCodeAt(0);
  if (!(first >= 97 && first <= 122)) return false;
  let dated = false;
  let underscores = false;
  let joined = true;
  for (let i = 1; i < token.length; i += 1) {
    const code = token.charCodeAt(i);
    if (!isLowerOrDigit(code)) return false;
    if (code === 95) {
      underscores = true;
      if (token.charCodeAt(i - 1) === 95 || i === token.length - 1) joined = false;
    }
    if (
      !dated &&
      i + 3 < token.length &&
      ((code === 49 && token.charCodeAt(i + 1) === 57) || (code === 50 && token.charCodeAt(i + 1) === 48)) &&
      isDigit(token.charCodeAt(i + 2)) &&
      isDigit(token.charCodeAt(i + 3))
    ) {
      dated = true;
    }
  }
  return dated || (underscores && joined);
}

function isBlank(line) {
  for (let i = 0; i < line.length; i += 1) {
    if (line[i] !== ' ' && line[i] !== '\t' && line[i] !== '\r') return false;
  }
  return true;
}

// Cells of a GFM table row as { text, start } offsets into line. Leading and trailing pipes
// are optional, and a backslash-escaped pipe does not split a cell.
export function tableCells(line) {
  const pipes = [];
  for (let i = 0, run = 0; i < line.length; i += 1) {
    if (line[i] === '|' && run % 2 === 0) pipes.push(i);
    run = line[i] === '\\' ? run + 1 : 0;
  }
  work += line.length;
  if (pipes.length === 0) return [{ text: line, start: 0 }];
  const bounds = [-1, ...pipes, line.length];
  const cells = [];
  for (let i = 0; i + 1 < bounds.length; i += 1) {
    cells.push({ text: line.slice(bounds[i] + 1, bounds[i + 1]), start: bounds[i] + 1 });
  }
  if (isBlank(line.slice(0, pipes[0]))) cells.shift();
  if (cells.length > 0 && isBlank(line.slice(pipes.at(-1) + 1))) cells.pop();
  return cells;
}

function hasUnescapedPipe(line) {
  for (let i = 0, run = 0; i < line.length; i += 1) {
    if (line[i] === '|' && run % 2 === 0) return true;
    run = line[i] === '\\' ? run + 1 : 0;
  }
  return false;
}

// A delimiter row such as | --- | :---: | (outer pipes optional, but it needs a pipe somewhere:
// a lone --- under a line is a setext heading underline).
function delimiterCells(line) {
  if (!hasUnescapedPipe(line)) return -1;
  const cells = tableCells(line);
  for (const cell of cells) {
    if (!/^:?-+:?$/.test(cell.text.trim())) return -1;
  }
  return cells.length;
}

// Lines that start another block and therefore end a GFM table (or cannot be its header):
// ATX headings, block quotes, code fences, list items and thematic breaks.
const BLOCK_START =
  /^ {0,3}(?:#{1,6}(?:[ \t]|\r?$)|>|`{3,}|~{3,}|[-*+](?:[ \t]|\r?$)|\d{1,9}[.)](?:[ \t]|\r?$)|(?:-[ \t]*){3,}\r?$|(?:\*[ \t]*){3,}\r?$|(?:_[ \t]*){3,}\r?$)/;

// CommonMark HTML blocks of types 1-6, which can interrupt a paragraph or table. Their content
// is raw HTML, not Markdown, until the end condition (or until their container ends).
const HTML_BLOCK_TAGS =
  'address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h1|h2|h3|h4|h5|h6|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul';
const HTML_BLOCK_STARTS = [
  { start: /^ {0,3}<(?:script|pre|style|textarea)(?:[ \t>]|\r?$)/i, end: /<\/(?:script|pre|style|textarea)>/i },
  { start: /^ {0,3}<!--/, end: /-->/ },
  { start: /^ {0,3}<\?/, end: /\?>/ },
  { start: /^ {0,3}<![A-Za-z]/, end: />/ },
  { start: /^ {0,3}<!\[CDATA\[/, end: /\]\]>/ },
  { start: new RegExp(`^ {0,3}</?(?:${HTML_BLOCK_TAGS})(?:[ \\t>]|/>|\\r?$)`, 'i'), end: null },
];

function htmlBlockStart(line) {
  for (const block of HTML_BLOCK_STARTS) {
    if (block.start.test(line)) return block;
  }
  return null;
}

// Columns of leading whitespace (a tab advances to the next multiple of 4).
function indentation(line) {
  let column = 0;
  for (let i = 0; i < line.length; i += 1) {
    if (line[i] === ' ') column += 1;
    else if (line[i] === '\t') column += 4 - (column % 4);
    else break;
  }
  return column;
}

// Strips block-quote markers ('>' after up to three spaces, plus one optional space).
function quoted(line) {
  let index = 0;
  let depth = 0;
  for (;;) {
    let marker = index;
    while (marker < line.length && marker - index < 3 && line[marker] === ' ') marker += 1;
    if (line[marker] !== '>') break;
    depth += 1;
    index = marker + 1;
    if (line[index] === ' ' || line[index] === '\t') index += 1;
  }
  work += index + 1;
  return { depth, start: index, content: line.slice(index) };
}

function isCiteHeader(cell) {
  return /^\**cite\**$/i.test(cell.text.trim());
}

// Finds the body cells of every column headed "Cite" in the GFM tables of text (fenced code
// must already be masked). Returns { cells, unsupported }: cells are { start, length } offsets
// of body cells; unsupported are { start } offsets of "Cite" header cells of tables this scanner
// does not follow, so that a caller can reject them rather than skip them silently.
// A table is followed at the top level or inside block quotes: a header row (indented at most
// three columns, not another block) immediately followed by a delimiter row with the same number
// of cells at the same quote depth. It ends at a blank line, a change of quote depth, or another
// block. Indented code and HTML blocks are skipped; an HTML block also ends with its block
// quote. A "Cite" table the scanner cannot follow (indented four or more columns, as code or in
// a list item; starting on a list-item line; continued lazily across quote depths) is reported
// as unsupported. An HTML block also ends at a less indented line (for example when its list
// item ends).
export function citeCells(text) {
  const lines = text.split('\n');
  work += text.length;
  const offsets = [];
  for (let i = 0, offset = 0; i < lines.length; i += 1) {
    offsets.push(offset);
    offset += lines[i].length + 1;
  }
  const info = lines.map(quoted);

  const cells = [];
  const unsupported = [];
  let html = null;
  // True after a blank line or inside indented code, where an indented line is code.
  let codeMayStart = true;
  for (let index = 0; index < lines.length; index += 1) {
    const { depth, start, content } = info[index];
    const blank = isBlank(content);
    // An HTML block ends with its container: a lower quote depth, or (for a block inside a list
    // item) a non-blank line indented less than the block's first line. Ending it at any such
    // dedent errs towards checking a table rather than skipping one.
    if (html && (depth < html.depth || (!blank && depth === html.depth && indentation(content) < html.indent))) {
      html = null;
    }
    if (html) {
      if (html.end ? html.end.test(content) : blank) html = null;
      codeMayStart = blank;
      continue;
    }
    const block = htmlBlockStart(content);
    if (block) {
      if (block.end === null || !block.end.test(content)) html = { ...block, depth, indent: indentation(content) };
      codeMayStart = false;
      continue;
    }
    if (blank) {
      codeMayStart = true;
      continue;
    }
    const indent = indentation(content);
    const code = indent >= 4 && codeMayStart;
    codeMayStart = code;
    if (index + 1 >= lines.length || !hasUnescapedPipe(content)) continue;

    const headerCells = tableCells(content);
    const next = info[index + 1];
    if (delimiterCells(next.content) !== headerCells.length) continue;
    const column = headerCells.findIndex(isCiteHeader);
    const followed =
      !code && indent <= 3 && !BLOCK_START.test(content) && next.depth === depth &&
      indentation(next.content) <= 3;
    if (!followed) {
      if (column !== -1) unsupported.push({ start: offsets[index] + start + headerCells[column].start });
      continue;
    }

    let row = index + 2;
    for (; row < lines.length; row += 1) {
      const line = info[row];
      if (line.depth !== depth || isBlank(line.content) || BLOCK_START.test(line.content) ||
          htmlBlockStart(line.content)) {
        break;
      }
      if (column === -1) continue;
      const cell = tableCells(line.content)[column];
      if (cell) cells.push({ start: offsets[row] + line.start + cell.start, length: cell.text.length });
    }
    index = row - 1;
    codeMayStart = false;
  }
  return { cells, unsupported };
}
