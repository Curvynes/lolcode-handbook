/**
 * Zero-dependency Markdown parser, frontmatter extractor, callout renderer,
 * and LOLCODE 1.2 syntax highlighter for the LOLCODE Handbook.
 */

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function unescapeStringScalar(val) {
  const s = String(val ?? '').trim();
  if (
    (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
    (s.startsWith("'") && s.endsWith("'") && s.length >= 2)
  ) {
    return s.slice(1, -1).replace(/\\(["'\\])/g, '$1');
  }
  return s;
}

export function unescapeScalar(val) {
  const s = val.trim();
  if (
    (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
    (s.startsWith("'") && s.endsWith("'") && s.length >= 2)
  ) {
    return s.slice(1, -1).replace(/\\(["'\\])/g, '$1');
  }
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  return s;
}

/**
 * Parse YAML-like frontmatter block at the top of a Markdown file.
 */
export function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { attributes: {}, body: normalized };
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  const altEndIdx = endIdx === -1 && normalized.endsWith('\n---')
    ? normalized.length - 4
    : endIdx;
  if (altEndIdx === -1) {
    return { attributes: {}, body: normalized };
  }

  const fmText = normalized.slice(4, altEndIdx);
  const body = normalized.slice(altEndIdx + 5).replace(/^\n+/, '');
  const attributes = {};
  const lines = fmText.split('\n');
  let currentArrayKey = null;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue;

    const listMatch = line.match(/^\s+-\s+(.*)$/);
    if (listMatch && currentArrayKey) {
      const itemVal = currentArrayKey === 'keywords'
        ? unescapeStringScalar(listMatch[1])
        : unescapeScalar(listMatch[1]);
      attributes[currentArrayKey].push(itemVal);
      continue;
    }

    currentArrayKey = null;
    const kvMatch = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!kvMatch) continue;

    const [, key, rawVal] = kvMatch;
    const val = rawVal.trim();

    if (val === '') {
      attributes[key] = [];
      currentArrayKey = key;
    } else if (val.startsWith('[') && val.endsWith(']')) {
      const inner = val.slice(1, -1).trim();
      const mapper = key === 'keywords' ? unescapeStringScalar : unescapeScalar;
      attributes[key] = inner
        ? splitInlineArray(inner).map(mapper)
        : [];
    } else {
      attributes[key] = unescapeScalar(val);
    }
  }

  return { attributes, body };
}

function splitInlineArray(str) {
  const out = [];
  let cur = '';
  let quote = null;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (quote) {
      if (ch === '\\' && i + 1 < str.length) {
        cur += ch + str[++i];
      } else if (ch === quote) {
        quote = null;
        cur += ch;
      } else {
        cur += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === ',') {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/**
 * Strip inline markdown formatting to obtain plain heading text for TOC / slugification.
 */
export function stripInlineMarkdown(text) {
  return String(text ?? '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/\\([\\`*_{}[\]()#+\-.!>~|])/g, '$1')
    .trim();
}

export function slugify(text) {
  const plain = stripInlineMarkdown(text)
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return plain || 'section';
}

/* -------------------------------------------------------------------------- */
/* Syntax Highlighting                                                        */
/* -------------------------------------------------------------------------- */

const LOLCODE_MULTI_KEYWORDS = [
  { phrase: 'HOW IZ I', cls: 'hl-keyword' },
  { phrase: 'IF U SAY SO', cls: 'hl-keyword' },
  { phrase: 'IM OUTTA YR', cls: 'hl-keyword' },
  { phrase: 'IM IN YR', cls: 'hl-keyword' },
  { phrase: 'IS NOW A', cls: 'hl-operator' },
  { phrase: 'I HAS A', cls: 'hl-keyword' },
  { phrase: 'CAN HAS', cls: 'hl-keyword' },
  { phrase: 'FOUND YR', cls: 'hl-keyword' },
  { phrase: 'O RLY?', cls: 'hl-keyword' },
  { phrase: 'YA RLY', cls: 'hl-keyword' },
  { phrase: 'NO WAI', cls: 'hl-keyword' },
  { phrase: 'PRODUKT OF', cls: 'hl-operator' },
  { phrase: 'QUOSHUNT OF', cls: 'hl-operator' },
  { phrase: 'SMALLR OF', cls: 'hl-operator' },
  { phrase: 'BIGGR OF', cls: 'hl-operator' },
  { phrase: 'BOTH SAEM', cls: 'hl-operator' },
  { phrase: 'EITHER OF', cls: 'hl-operator' },
  { phrase: 'BOTH OF', cls: 'hl-operator' },
  { phrase: 'DIFF OF', cls: 'hl-operator' },
  { phrase: 'SUM OF', cls: 'hl-operator' },
  { phrase: 'MOD OF', cls: 'hl-operator' },
  { phrase: 'WON OF', cls: 'hl-operator' },
  { phrase: 'ALL OF', cls: 'hl-operator' },
  { phrase: 'ANY OF', cls: 'hl-operator' },
  { phrase: 'ITZ A', cls: 'hl-keyword' },
  { phrase: 'I IZ', cls: 'hl-keyword' },
];

const LOLCODE_SINGLE_TOKENS = new Map([
  ['HAI', 'hl-keyword'],
  ['KTHXBYE', 'hl-keyword'],
  ['ITZ', 'hl-keyword'],
  ['A', 'hl-keyword'],
  ['AN', 'hl-keyword'],
  ['MKAY', 'hl-keyword'],
  ['VISIBLE', 'hl-keyword'],
  ['GIMMEH', 'hl-keyword'],
  ['MEBBE', 'hl-keyword'],
  ['OIC', 'hl-keyword'],
  ['WTF?', 'hl-keyword'],
  ['OMGWTF', 'hl-keyword'],
  ['OMG', 'hl-keyword'],
  ['GTFO', 'hl-keyword'],
  ['UPPIN', 'hl-keyword'],
  ['NERFIN', 'hl-keyword'],
  ['YR', 'hl-keyword'],
  ['TIL', 'hl-keyword'],
  ['WILE', 'hl-keyword'],
  ['SMOOSH', 'hl-operator'],
  ['MAEK', 'hl-operator'],
  ['NOT', 'hl-operator'],
  ['DIFFRINT', 'hl-operator'],
  ['R', 'hl-operator'],
  ['TROOF', 'hl-type'],
  ['NUMBR', 'hl-type'],
  ['NUMBAR', 'hl-type'],
  ['YARN', 'hl-type'],
  ['BUKKIT', 'hl-type'],
  ['WIN', 'hl-constant'],
  ['FAIL', 'hl-constant'],
  ['NOOB', 'hl-constant'],
  ['IT', 'hl-constant'],
]);

function highlightLolcodeString(str) {
  let out = '<span class="hl-string">"';
  let i = 1;
  const end = str.endsWith('"') && str.length > 1 ? str.length - 1 : str.length;
  while (i < end) {
    if (str[i] === ':') {
      const rest = str.slice(i);
      const complexEsc = rest.match(/^:(\([0-9A-Fa-f]+\)|\[[^\]]+\]|\{[^}]+\})/);
      if (complexEsc) {
        out += `<span class="hl-escape">${escapeHtml(complexEsc[0])}</span>`;
        i += complexEsc[0].length;
        continue;
      }
      if (i + 1 < end && [')', '>', 'o', '"', ':'].includes(str[i + 1])) {
        out += `<span class="hl-escape">${escapeHtml(str.slice(i, i + 2))}</span>`;
        i += 2;
        continue;
      }
    }
    out += escapeHtml(str[i]);
    i++;
  }
  if (str.endsWith('"') && str.length > 1) {
    out += '"';
  }
  out += '</span>';
  return out;
}

function isWordBoundaryBefore(text, idx) {
  if (idx === 0) return true;
  return !/[A-Za-z0-9_]/.test(text[idx - 1]);
}

function isWordBoundaryAfter(text, endIdx) {
  if (endIdx >= text.length) return true;
  return !/[A-Za-z0-9_?]/.test(text[endIdx]);
}

export function highlightLolcode(code, { syntaxDecl = false } = {}) {
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  let inMultilineComment = false;
  const outLines = [];

  for (const line of lines) {
    let i = 0;
    let html = '';

    if (inMultilineComment) {
      const tldrMatch = line.match(/\bTLDR\b/);
      if (tldrMatch) {
        const end = tldrMatch.index + 4;
        html += `<span class="hl-comment">${escapeHtml(line.slice(0, end))}</span>`;
        i = end;
        inMultilineComment = false;
      } else {
        outLines.push(`<span class="hl-comment">${escapeHtml(line)}</span>`);
        continue;
      }
    }

    while (i < line.length) {
      const ch = line[i];

      // Whitespace
      if (ch === ' ' || ch === '\t') {
        html += ch;
        i++;
        continue;
      }

      // Syntax declaration placeholders like <expr> or [ITZ <val>]
      if (syntaxDecl && ch === '<') {
        const close = line.indexOf('>', i + 1);
        if (close !== -1 && !line.slice(i + 1, close).includes('\n')) {
          html += `<span class="hl-meta">${escapeHtml(line.slice(i, close + 1))}</span>`;
          i = close + 1;
          continue;
        }
      }

      // String literal
      if (ch === '"') {
        let j = i + 1;
        while (j < line.length) {
          if (line[j] === ':' && j + 1 < line.length && line[j + 1] === '"') {
            j += 2;
            continue;
          }
          if (line[j] === ':' && j + 1 < line.length && line[j + 1] === ':') {
            j += 2;
            continue;
          }
          if (line[j] === '"') {
            j++;
            break;
          }
          j++;
        }
        html += highlightLolcodeString(line.slice(i, j));
        i = j;
        continue;
      }

      // OBTW multiline comment start
      if (
        isWordBoundaryBefore(line, i) &&
        line.startsWith('OBTW', i) &&
        isWordBoundaryAfter(line, i + 4)
      ) {
        const restAfterObtw = line.slice(i + 4);
        const tldrMatch = restAfterObtw.match(/\bTLDR\b/);
        if (tldrMatch) {
          const end = i + 4 + tldrMatch.index + 4;
          html += `<span class="hl-comment">${escapeHtml(line.slice(i, end))}</span>`;
          i = end;
          continue;
        }
        html += `<span class="hl-comment">${escapeHtml(line.slice(i))}</span>`;
        inMultilineComment = true;
        i = line.length;
        break;
      }

      // BTW single-line comment
      if (
        isWordBoundaryBefore(line, i) &&
        line.startsWith('BTW', i) &&
        isWordBoundaryAfter(line, i + 3)
      ) {
        html += `<span class="hl-comment">${escapeHtml(line.slice(i))}</span>`;
        i = line.length;
        break;
      }

      // Numeric literal
      if (isWordBoundaryBefore(line, i)) {
        const numMatch = line.slice(i).match(/^-?\d+(?:\.\d+)?(?![A-Za-z0-9_])/);
        if (numMatch) {
          html += `<span class="hl-number">${escapeHtml(numMatch[0])}</span>`;
          i += numMatch[0].length;
          continue;
        }
      }

      // Multi-word keywords
      if (isWordBoundaryBefore(line, i)) {
        let matchedMulti = null;
        for (const entry of LOLCODE_MULTI_KEYWORDS) {
          if (
            line.startsWith(entry.phrase, i) &&
            isWordBoundaryAfter(line, i + entry.phrase.length)
          ) {
            matchedMulti = entry;
            break;
          }
        }
        if (matchedMulti) {
          html += `<span class="${matchedMulti.cls}">${escapeHtml(matchedMulti.phrase)}</span>`;
          i += matchedMulti.phrase.length;
          continue;
        }
      }

      // Single-word identifier / keyword (including trailing ? for O RLY? / WTF?)
      if (/[A-Za-z_]/.test(ch)) {
        const wordMatch = line.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*\??/);
        if (wordMatch) {
          const tok = wordMatch[0];
          const cls = LOLCODE_SINGLE_TOKENS.get(tok);
          if (cls) {
            html += `<span class="${cls}">${escapeHtml(tok)}</span>`;
          } else {
            html += escapeHtml(tok);
          }
          i += tok.length;
          continue;
        }
      }

      // Punctuation / ellipsis / other char
      if (line.startsWith('...', i)) {
        html += '<span class="hl-punct">...</span>';
        i += 3;
        continue;
      }

      html += escapeHtml(ch);
      i++;
    }

    outLines.push(html);
  }

  return outLines.join('\n');
}

function highlightJson(code) {
  return escapeHtml(code).replace(
    /(&quot;(?:\\.|[^&]|&(?!quot;))*&quot;)(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,
    (match, str, colon, bool, num) => {
      if (str) {
        if (colon) return `<span class="hl-keyword">${str}</span>${colon}`;
        return `<span class="hl-string">${str}</span>`;
      }
      if (bool) return `<span class="hl-constant">${bool}</span>`;
      if (num) return `<span class="hl-number">${num}</span>`;
      return match;
    }
  );
}

function highlightEbnf(code) {
  return code
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => {
      const escaped = escapeHtml(line);
      return escaped
        .replace(/^(\s*[a-zA-Z0-9_-]+)(\s*::=|\s*=)/, '<span class="hl-type">$1</span><span class="hl-operator">$2</span>')
        .replace(/(&quot;[^&]*&quot;|&#39;[^&]*&#39;)/g, '<span class="hl-string">$1</span>')
        .replace(/\(\*.*?\*\)/g, '<span class="hl-comment">$&</span>');
    })
    .join('\n');
}

function highlightBash(code) {
  return code
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => {
      const trimmed = line.trimStart();
      if (trimmed.startsWith('#')) {
        return `<span class="hl-comment">${escapeHtml(line)}</span>`;
      }
      return escapeHtml(line)
        .replace(/^(\$\s+)/, '<span class="hl-punct">$1</span>')
        .replace(/(&quot;[^&]*&quot;|&#39;[^&]*&#39;)/g, '<span class="hl-string">$1</span>');
    })
    .join('\n');
}

export function highlightCode(lang, code) {
  const norm = (lang || '').toLowerCase().trim();
  if (norm === 'lolcode') return highlightLolcode(code, { syntaxDecl: false });
  if (norm === 'lolcode-syntax') return highlightLolcode(code, { syntaxDecl: true });
  if (norm === 'json') return highlightJson(code);
  if (norm === 'ebnf') return highlightEbnf(code);
  if (norm === 'bash' || norm === 'sh' || norm === 'shell') return highlightBash(code);
  return escapeHtml(code);
}

/* -------------------------------------------------------------------------- */
/* Inline Markdown Renderer                                                   */
/* -------------------------------------------------------------------------- */

function rewriteHref(href, transformLink) {
  if (transformLink) return transformLink(href);
  if (
    !href ||
    href.startsWith('#') ||
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(href)
  ) {
    return href;
  }
  const hashIdx = href.indexOf('#');
  const pathPart = hashIdx === -1 ? href : href.slice(0, hashIdx);
  const hashPart = hashIdx === -1 ? '' : href.slice(hashIdx);
  if (pathPart.endsWith('.md')) {
    return pathPart.slice(0, -3) + '.html' + hashPart;
  }
  return href;
}

export function renderInline(text, { transformLink } = {}) {
  const tokens = [];
  const stash = (html) => {
    const idx = tokens.length;
    tokens.push(html);
    return `\u0000TOK${idx}\u0000`;
  };

  let s = text;

  // 1. Escaped characters
  s = s.replace(/\\([\\`*_{}[\]()#+\-.!>~|])/g, (_, ch) => stash(escapeHtml(ch)));

  // 2. Inline code spans (supports single or multiple backticks)
  s = s.replace(/(`+)([\s\S]*?)\1/g, (_, _ticks, code) => {
    return stash(`<code>${escapeHtml(code.trim())}</code>`);
  });

  // 3. Images
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_, alt, src, title) => {
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
    return stash(`<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}"${titleAttr} loading="lazy">`);
  });

  // 4. Links
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_, label, href, title) => {
    const finalHref = rewriteHref(href, transformLink);
    const isExternal = /^https?:\/\//i.test(finalHref);
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
    const relAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    const inner = renderInline(label, { transformLink });
    return stash(`<a href="${escapeHtml(finalHref)}"${titleAttr}${relAttr}>${inner}</a>`);
  });

  // Escape remaining HTML text safely
  s = escapeHtml(s);

  // 5. Bold, italic, strikethrough
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
  s = s.replace(/(^|[^A-Za-z0-9])_([^_\n]+)_(?=[^A-Za-z0-9]|$)/g, '$1<em>$2</em>');
  s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  // Restore stashed tokens
  s = s.replace(/\u0000TOK(\d+)\u0000/g, (_, idx) => tokens[Number(idx)]);
  return s;
}

/* -------------------------------------------------------------------------- */
/* Block Markdown Parser                                                      */
/* -------------------------------------------------------------------------- */

const CALLOUT_PATTERNS = [
  { prefix: '**Note:**', cls: 'callout-note', label: 'Note' },
  { prefix: '**lci Behavior:**', cls: 'callout-lci', label: 'lci Behavior' },
  { prefix: '**Pitfall:**', cls: 'callout-pitfall', label: 'Pitfall' },
  { prefix: '**Spec 1.2 vs 1.3:**', cls: 'callout-spec', label: 'Spec 1.2 vs 1.3' },
];

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  const cells = [];
  let cur = '';
  let inCode = false;
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === '\\' && i + 1 < trimmed.length) {
      cur += ch + trimmed[++i];
      continue;
    }
    if (ch === '`') {
      inCode = !inCode;
      cur += ch;
      continue;
    }
    if (ch === '|' && !inCode) {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function isTableSeparator(line) {
  const trimmed = line.trim();
  if (!trimmed.includes('|') && !trimmed.includes('-')) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c.trim()));
}

function parseTableAlignments(line) {
  return splitTableRow(line).map((cell) => {
    const c = cell.trim();
    if (c.startsWith(':') && c.endsWith(':')) return 'center';
    if (c.endsWith(':')) return 'right';
    if (c.startsWith(':')) return 'left';
    return null;
  });
}

function renderCodeBlock(lang, code) {
  const norm = (lang || '').toLowerCase().trim();
  const highlighted = highlightCode(norm, code);

  if (norm === 'lolcode-syntax') {
    return `<pre class="item-decl"><code>${highlighted}</code></pre>`;
  }

  if (norm === 'output') {
    return `<div class="code-block output-block" data-lang="output"><div class="code-toolbar"><span class="code-lang">output</span></div><pre class="output-pre"><code>${highlighted}</code></pre></div>`;
  }

  const label = norm || 'text';
  return `<div class="code-block" data-lang="${escapeHtml(label)}"><div class="code-toolbar"><span class="code-lang">${escapeHtml(label)}</span><button type="button" class="copy-btn" data-copy-code aria-label="Copy code">Copy</button></div><pre class="language-${escapeHtml(label)}"><code>${highlighted}</code></pre></div>`;
}

/**
 * Render Markdown body into HTML + extracted heading metadata.
 */
export function renderMarkdown(body, options = {}) {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const slugCounts = new Map();
  const headings = [];

  const nextSlug = (rawText) => {
    const base = slugify(rawText);
    const count = slugCounts.get(base) || 0;
    slugCounts.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };

  function parseBlocks(blockLines) {
    const out = [];
    let i = 0;

    while (i < blockLines.length) {
      const line = blockLines[i];

      // Blank lines
      if (!line.trim()) {
        i++;
        continue;
      }

      // Fenced code blocks (``` or ~~~)
      const fenceMatch = line.match(/^(\s*)(`{3,}|~{3,})(.*)$/);
      if (fenceMatch) {
        const fence = fenceMatch[2];
        const lang = fenceMatch[3].trim();
        const codeLines = [];
        i++;
        while (i < blockLines.length) {
          const closeRe = new RegExp(`^\\s*${fence[0]}{${fence.length},}\\s*$`);
          if (closeRe.test(blockLines[i])) {
            i++;
            break;
          }
          codeLines.push(blockLines[i]);
          i++;
        }
        out.push({ type: 'html', html: renderCodeBlock(lang, codeLines.join('\n')) });
        continue;
      }

      // ATX Headings (# .. ######)
      const headingMatch = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const rawText = headingMatch[2].trim();
        const id = nextSlug(rawText);
        const plain = stripInlineMarkdown(rawText);
        headings.push({ level, text: plain, id });
        const innerHtml = renderInline(rawText, options);
        const anchor = `<a class="anchor" href="#${escapeHtml(id)}" aria-label="Anchor link to ${escapeHtml(plain)}">§</a>`;
        out.push({
          type: 'heading',
          level,
          id,
          plain,
          html: `<h${level} id="${escapeHtml(id)}" class="section-header">${innerHtml}${anchor}</h${level}>`,
        });
        i++;
        continue;
      }

      // Horizontal rule
      if (/^\s{0,3}(?:([-*_])\s*){3,}$/.test(line)) {
        out.push({ type: 'html', html: '<hr>' });
        i++;
        continue;
      }

      // Blockquote / Callout
      if (/^\s*>/.test(line)) {
        const quoteLines = [];
        while (i < blockLines.length && /^\s*>/.test(blockLines[i])) {
          quoteLines.push(blockLines[i].replace(/^\s*>\s?/, ''));
          i++;
        }
        const joined = quoteLines.join('\n').trim();
        const calloutDef = CALLOUT_PATTERNS.find((c) => joined.startsWith(c.prefix));
        if (calloutDef) {
          const stripped = joined.slice(calloutDef.prefix.length).trim();
          const innerBlocks = parseBlocks(stripped.split('\n')).map((b) => b.html).join('\n');
          out.push({
            type: 'html',
            html: `<aside class="callout ${calloutDef.cls}"><div class="callout-title">${escapeHtml(calloutDef.label)}</div><div class="callout-body">${innerBlocks}</div></aside>`,
          });
        } else {
          const innerBlocks = parseBlocks(quoteLines).map((b) => b.html).join('\n');
          out.push({ type: 'html', html: `<blockquote>${innerBlocks}</blockquote>` });
        }
        continue;
      }

      // GFM Table
      if (
        line.includes('|') &&
        i + 1 < blockLines.length &&
        isTableSeparator(blockLines[i + 1])
      ) {
        const headers = splitTableRow(line);
        const alignments = parseTableAlignments(blockLines[i + 1]);
        i += 2;
        const rows = [];
        while (i < blockLines.length && blockLines[i].trim() && blockLines[i].includes('|')) {
          rows.push(splitTableRow(blockLines[i]));
          i++;
        }
        const ths = headers
          .map((cell, idx) => {
            const align = alignments[idx] ? ` style="text-align:${alignments[idx]}"` : '';
            return `<th${align}>${renderInline(cell, options)}</th>`;
          })
          .join('');
        const trs = rows
          .map((row) => {
            const tds = headers
              .map((_, idx) => {
                const align = alignments[idx] ? ` style="text-align:${alignments[idx]}"` : '';
                return `<td${align}>${renderInline(row[idx] ?? '', options)}</td>`;
              })
              .join('');
            return `<tr>${tds}</tr>`;
          })
          .join('\n');
        out.push({
          type: 'html',
          html: `<div class="table-wrap"><table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`,
        });
        continue;
      }

      // Lists (unordered / ordered)
      const listStart = line.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
      if (listStart) {
        const baseIndent = listStart[1].length;
        const isOrdered = /^\d+\./.test(listStart[2]);
        const tag = isOrdered ? 'ol' : 'ul';
        const items = [];

        while (i < blockLines.length) {
          const cur = blockLines[i];
          if (!cur.trim()) {
            // Look ahead to see if list continues at same indent
            if (
              i + 1 < blockLines.length &&
              blockLines[i + 1].match(
                isOrdered ? /^\s*\d+\.\s+/ : /^\s*[-*+]\s+/
              )
            ) {
              i++;
              continue;
            }
            break;
          }

          const itemMatch = cur.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
          if (itemMatch && itemMatch[1].length === baseIndent) {
            const itemOrdered = /^\d+\./.test(itemMatch[2]);
            if (itemOrdered !== isOrdered) break;
            const itemLines = [itemMatch[3]];
            i++;
            while (i < blockLines.length) {
              const next = blockLines[i];
              if (!next.trim()) {
                if (
                  i + 1 < blockLines.length &&
                  (blockLines[i + 1].startsWith(' '.repeat(baseIndent + 2)) ||
                    blockLines[i + 1].startsWith('\t'))
                ) {
                  itemLines.push('');
                  i++;
                  continue;
                }
                break;
              }
              const nextItemMatch = next.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
              if (nextItemMatch && nextItemMatch[1].length <= baseIndent) break;
              if (/^\s*(`{3,}|~{3,}|#{1,6}\s|>)/.test(next) && !next.startsWith(' '.repeat(baseIndent + 2))) {
                break;
              }
              itemLines.push(next.replace(new RegExp(`^ {0,${baseIndent + 2}}`), ''));
              i++;
            }
            const hasSubBlocks = itemLines.some((l) => l === '' || /^\s*([-*+]|\d+\.|```)/.test(l));
            if (hasSubBlocks) {
              const inner = parseBlocks(itemLines).map((b) => b.html).join('\n');
              items.push(`<li>${inner}</li>`);
            } else {
              items.push(`<li>${renderInline(itemLines.join(' ').trim(), options)}</li>`);
            }
          } else {
            break;
          }
        }

        out.push({ type: 'html', html: `<${tag}>${items.join('\n')}</${tag}>` });
        continue;
      }

      // Raw HTML block passthrough if line starts with <tag
      if (/^\s*<(?:div|aside|details|summary|table|figure|figcaption|pre|p|ul|ol|blockquote)\b/i.test(line)) {
        const htmlLines = [line];
        i++;
        while (i < blockLines.length && blockLines[i].trim()) {
          htmlLines.push(blockLines[i]);
          i++;
        }
        out.push({ type: 'html', html: htmlLines.join('\n') });
        continue;
      }

      // Paragraph
      const paraLines = [];
      while (i < blockLines.length) {
        const cur = blockLines[i];
        if (!cur.trim()) break;
        if (
          /^(\s*)(`{3,}|~{3,})/.test(cur) ||
          /^(#{1,6})\s+/.test(cur) ||
          /^\s*>/.test(cur) ||
          /^\s{0,3}(?:([-*_])\s*){3,}$/.test(cur) ||
          /^(\s*)([-*+]|\d+\.)\s+/.test(cur) ||
          (cur.includes('|') && i + 1 < blockLines.length && isTableSeparator(blockLines[i + 1]))
        ) {
          break;
        }
        paraLines.push(cur.trim());
        i++;
      }
      if (paraLines.length) {
        out.push({
          type: 'html',
          html: `<p>${renderInline(paraLines.join(' '), options)}</p>`,
        });
      }
    }

    return out;
  }

  const blocks = parseBlocks(lines);

  // Group <h2> sections into collapsible rustdoc sections while keeping heading IDs intact
  const finalParts = [];
  let inSection = false;
  let sectionBodyOpen = false;

  for (const blk of blocks) {
    if (blk.type === 'heading' && blk.level === 2) {
      if (sectionBodyOpen) {
        finalParts.push('</div>');
        sectionBodyOpen = false;
      }
      if (inSection) {
        finalParts.push('</section>');
      }
      inSection = true;
      const anchor = `<a class="anchor" href="#${escapeHtml(blk.id)}" aria-label="Anchor link to ${escapeHtml(blk.plain)}">§</a>`;
      const toggleBtn = `<button type="button" class="section-toggle" aria-expanded="true" aria-label="Toggle ${escapeHtml(blk.plain)} section">[-]</button>`;
      const headingHtml = blk.html.replace(anchor, `${anchor}${toggleBtn}`);
      finalParts.push(`<section class="doc-section" data-section-id="${escapeHtml(blk.id)}">`);
      finalParts.push(headingHtml);
      finalParts.push('<div class="doc-section-body">');
      sectionBodyOpen = true;
    } else {
      finalParts.push(blk.html);
    }
  }

  if (sectionBodyOpen) finalParts.push('</div>');
  if (inSection) finalParts.push('</section>');

  return {
    html: finalParts.join('\n'),
    headings,
  };
}
