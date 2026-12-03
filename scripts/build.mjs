import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  escapeHtml,
  parseFrontmatter,
  renderMarkdown,
  slugify,
} from './markdown.mjs';
import { renderPage } from '../src/templates/layout.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const WORK_ROOT = process.env.LOLCODE_HANDBOOK_ROOT
  ? path.resolve(process.env.LOLCODE_HANDBOOK_ROOT)
  : REPO_ROOT;

const DATA_DIR = path.join(WORK_ROOT, 'data');
const CONTENT_DIR = path.join(WORK_ROOT, 'content');
const DIST_DIR = path.join(WORK_ROOT, 'dist');
const SRC_DIR = path.join(REPO_ROOT, 'src');

function computeRootPrefix(slug) {
  const parts = String(slug).split('/').filter(Boolean);
  const depth = Math.max(0, parts.length - 1);
  return depth === 0 ? './' : '../'.repeat(depth);
}

function makeLinkTransformer(rootPrefix) {
  return (href) => {
    if (!href || href.startsWith('#') || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(href)) {
      return href;
    }
    let clean = href;
    if (clean.startsWith('/') && !clean.startsWith('//')) {
      clean = rootPrefix + clean.replace(/^\/+/, '');
    }
    const hashIdx = clean.indexOf('#');
    const pathPart = hashIdx === -1 ? clean : clean.slice(0, hashIdx);
    const hashPart = hashIdx === -1 ? '' : clean.slice(hashIdx);
    if (pathPart.endsWith('.md')) {
      return pathPart.slice(0, -3) + '.html' + hashPart;
    }
    return clean;
  };
}

async function readJsonIfExists(filePath) {
  try {
    const text = await fs.readFile(filePath, 'utf8');
    return JSON.parse(text);
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw new Error(`Invalid JSON in ${filePath}: ${err.message}`);
  }
}

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

function flattenNavItems(nav) {
  const flat = [];
  for (const section of nav.sections || []) {
    for (const item of section.items || []) {
      flat.push({ ...item, sectionId: section.id, sectionTitle: section.title });
    }
  }
  return flat;
}

function buildBreadcrumbs(item) {
  const parts = String(item.slug).split('/').filter(Boolean);
  if (parts.length === 1 && parts[0] === 'index') {
    return [{ label: 'overview' }];
  }
  return parts.map((p) => ({ label: p }));
}

function findBestAnchorForKeyword(keyword, headings) {
  const kwUpper = String(keyword).trim().toUpperCase();
  const kwSlug = slugify(keyword);

  // 1. Exact slug match
  const exact = headings.find((h) => h.id === kwSlug);
  if (exact) return exact.id;

  // 2. Heading text contains exact keyword phrase (bounded)
  const escaped = kwUpper.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wordRe = new RegExp(`(^|[^A-Z0-9_])${escaped}([^A-Z0-9_?]|$)`);
  const candidates = headings.filter((h) =>
    wordRe.test(String(h.text).toUpperCase())
  );
  if (candidates.length > 0) {
    // Prefer h2/h3 with shortest heading text
    candidates.sort((a, b) => a.level - b.level || a.text.length - b.text.length);
    return candidates[0].id;
  }

  // 3. ID starts with keyword slug
  const prefixMatch = headings.find((h) => h.id.startsWith(kwSlug + '-'));
  if (prefixMatch) return prefixMatch.id;

  return null;
}

function cleanPageMarkdown(frontmatter, body, fallbackTitle, fallbackSummary) {
  const trimmed = body.trim();
  const hasH1 = /^#\s+/m.test(trimmed.split('\n')[0] || '');
  if (hasH1) {
    return trimmed + '\n';
  }
  const title = frontmatter.title || fallbackTitle;
  const summary = frontmatter.summary || fallbackSummary;
  const header = summary ? `# ${title}\n\n${summary}\n\n` : `# ${title}\n\n`;
  return header + trimmed + '\n';
}

function buildLlmsTxt(site, pages) {
  const lines = [
    `# ${site.displayTitle || 'LOLCODE Handbook'}`,
    '',
    `> ${site.tagline || 'Comprehensive LOLCODE 1.2 reference and guide targeting the lci interpreter.'}`,
    '',
    `- Version: ${site.version || '1.2 (lci)'}`,
    '- Machine-Readable Spec: api/lolcode-spec.json',
    '- Full Concatenated Handbook: llms-full.txt',
    '- Search Index: search-index.json',
    '- All Items Index: all.html',
    '',
    '## Documentation Pages (Markdown Mirrors)',
    '',
  ];

  for (const p of pages) {
    lines.push(`- [${p.title}](${p.slug}.md) (${p.kind}) — ${p.summary || ''}`);
  }

  lines.push(
    '',
    '## LOLCODE 1.2 Quick-Reference Cheat Sheet',
    '',
    '```lolcode',
    'HAI 1.2',
    '  BTW Single-line comment',
    '  OBTW',
    '    Multi-line block comment',
    '  TLDR',
    '',
    '  I HAS A name ITZ "World"        BTW YARN (string)',
    '  I HAS A count ITZ 42            BTW NUMBR (integer)',
    '  I HAS A ratio ITZ 3.14          BTW NUMBAR (float)',
    '  I HAS A flag ITZ WIN            BTW TROOF (WIN / FAIL)',
    '  I HAS A empty                   BTW NOOB (uninitialized)',
    '',
    '  count R SUM OF count AN 1       BTW Assignment & prefix math',
    '  VISIBLE "HAI " name "!"         BTW Print to stdout',
    '  GIMMEH name                     BTW Read line from stdin',
    '',
    '  BOTH SAEM count AN 43, O RLY?',
    '    YA RLY, VISIBLE "MATCH"',
    '    NO WAI, VISIBLE "NOPE"',
    '  OIC',
    '',
    '  IM IN YR loop UPPIN YR i TIL BOTH SAEM i AN 5',
    '    VISIBLE i',
    '  IM OUTTA YR loop',
    '',
    '  HOW IZ I greet YR who',
    '    FOUND YR SMOOSH "Hi, " AN who MKAY',
    '  IF U SAY SO',
    '  VISIBLE I IZ greet YR "CEILING CAT" MKAY',
    'KTHXBYE',
    '```',
    '',
    '### Core Rules & String Escapes',
    '- Prefix operators: `SUM OF`, `DIFF OF`, `PRODUKT OF`, `QUOSHUNT OF`, `MOD OF`, `BIGGR OF`, `SMALLR OF`, `BOTH OF`, `EITHER OF`, `WON OF`, `NOT`, `BOTH SAEM`, `DIFFRINT`.',
    '- Variadic operators (terminated by `MKAY`): `ALL OF ... MKAY`, `ANY OF ... MKAY`, `SMOOSH ... MKAY`.',
    '- String escapes: `:)` newline, `:>` tab, `:o` bell, `:"` literal quote, `::` literal colon, `:(hex)` Unicode code point, `:[name]` Unicode norm name, `:{var}` variable interpolation.',
    '- `IT` holds the implicit result of the most recent standalone expression (used by `O RLY?` and `WTF?`).',
    ''
  );

  return lines.join('\n');
}

function buildAllHtmlData(pages, spec) {
  const groups = new Map([
    ['guides', { title: 'Guides', items: [] }],
    ['keywords', { title: 'Keywords & Syntax', items: [] }],
    ['types', { title: 'Types', items: [] }],
    ['statements', { title: 'Statements', items: [] }],
    ['operators', { title: 'Operators', items: [] }],
    ['extensions', { title: 'Extensions', items: [] }],
    ['cookbook', { title: 'Cookbook', items: [] }],
  ]);

  const seen = new Set();
  const pushItem = (groupKey, entry) => {
    const key = `${groupKey}::${entry.name}::${entry.url}`;
    if (seen.has(key)) return;
    seen.add(key);
    groups.get(groupKey).items.push(entry);
  };

  const kindToGroup = (kind, slug) => {
    if (slug.includes('lci-extensions') || kind === 'reference') return 'extensions';
    if (kind === 'guide' || kind === 'overview') return 'guides';
    if (kind === 'type') return 'types';
    if (kind === 'statement') return 'statements';
    if (kind === 'operator') return 'operators';
    if (kind === 'example') return 'cookbook';
    return 'keywords';
  };

  for (const p of pages) {
    const groupKey = kindToGroup(p.kind, p.slug);
    pushItem(groupKey, {
      name: p.title,
      kind: p.kind,
      url: `${p.slug}.html`,
      summary: p.summary,
    });

    // Index individual keywords from frontmatter directly to matching #anchors for reference pages
    if (groupKey !== 'guides' && groupKey !== 'cookbook') {
      for (const kw of p.keywords || []) {
        const anchor = findBestAnchorForKeyword(kw, p.headings);
        const url = anchor ? `${p.slug}.html#${anchor}` : `${p.slug}.html`;
        pushItem(groupKey, {
          name: kw,
          kind: p.kind,
          url,
          summary: p.title,
        });
      }
    }

    // For Cookbook & Extensions, also index H2 headings (excluding generic "Related ..." sections)
    if (groupKey === 'cookbook' || groupKey === 'extensions') {
      for (const h of p.headings) {
        if (h.level === 2 && !/^related\b/i.test(h.text)) {
          pushItem(groupKey, {
            name: h.text,
            kind: p.kind,
            url: `${p.slug}.html#${h.id}`,
            summary: p.title,
          });
        }
      }
    }
  }

  // Enrich from lolcode-spec.json if available (supports array or dictionary shapes)
  if (spec) {
    const pageBySlug = new Map(pages.map((p) => [p.slug, p]));
    const resolveTarget = (targetSlug, targetAnchor, name, fallbackSlug) => {
      const raw = targetSlug || fallbackSlug;
      if (!raw) return null;
      const cleanSlug = String(raw).split('#')[0].replace(/\.html$/, '').replace(/\.md$/, '');
      const p = pageBySlug.get(cleanSlug) || pageBySlug.get(fallbackSlug);
      if (!p) return null;
      if (targetAnchor && p.headings.some((h) => h.id === targetAnchor)) {
        return `${p.slug}.html#${targetAnchor}`;
      }
      const anchor = findBestAnchorForKeyword(name, p.headings);
      return anchor ? `${p.slug}.html#${anchor}` : `${p.slug}.html`;
    };

    const normalizeList = (val) => {
      if (Array.isArray(val)) return val.map((item) => [item.name || item.keyword || item.id, item]);
      if (val && typeof val === 'object') return Object.entries(val);
      return [];
    };

    for (const [key, t] of normalizeList(spec.types)) {
      const name = t?.name || t?.keyword || key;
      if (!name || typeof t !== 'object') continue;
      const fallback = String(t.status || '').includes('non-1.2')
        ? 'reference/lci-extensions'
        : 'reference/types-and-casting';
      const url = resolveTarget(t.docSlug || t.slug, t.anchor, name, fallback);
      if (url) pushItem('types', { name, kind: 'type', url, summary: t.summary || t.description || 'LOLCODE type' });
    }

    const opEntries = Array.isArray(spec.operators)
      ? spec.operators.map((op) => [op.name || op.keyword, op])
      : spec.operators && typeof spec.operators === 'object'
      ? Object.entries(spec.operators).flatMap(([k, v]) => {
          if (Array.isArray(v)) return v.map((op) => [op.name || op.keyword, op]);
          if (v && typeof v === 'object' && !v.arity && !v.syntax && !v.description) {
            return Object.entries(v);
          }
          return [[k, v]];
        })
      : [];

    for (const [key, op] of opEntries) {
      const name = op?.name || op?.keyword || key;
      if (!name) continue;
      const url = resolveTarget(op?.docSlug || op?.slug, op?.anchor, name, 'reference/operators');
      if (url) pushItem('operators', { name, kind: 'operator', url, summary: op?.category || op?.description || 'Operator' });
    }

    for (const [key, kw] of normalizeList(spec.keywords)) {
      const name = kw?.keyword || kw?.name || key;
      if (!name) continue;
      const cat = String(kw?.category || '').toLowerCase();
      const grp = cat.includes('type') || cat.includes('cast')
        ? 'types'
        : cat.includes('oper') || cat.includes('string')
        ? 'operators'
        : cat === 'io' || cat.includes('stat') || cat.includes('var')
        ? 'statements'
        : cat.includes('ext') || cat.includes('1.3')
        ? 'extensions'
        : 'keywords';
      const fallbackSlug =
        grp === 'types'
          ? 'reference/types-and-casting'
          : grp === 'operators'
          ? 'reference/operators'
          : grp === 'statements'
          ? 'reference/variables-and-scope'
          : grp === 'extensions'
          ? 'reference/lci-extensions'
          : 'reference/syntax-and-structure';
      const url = resolveTarget(kw?.docSlug || kw?.slug, kw?.anchor, name, fallbackSlug);
      if (url) {
        pushItem(grp, {
          name,
          kind: grp === 'types' ? 'type' : grp === 'operators' ? 'operator' : grp === 'statements' ? 'statement' : 'keyword',
          url,
          summary: kw?.description || '',
        });
      }
    }
  }

  return Array.from(groups.entries()).map(([id, group]) => ({
    id,
    title: group.title,
    items: group.items,
  }));
}

function renderAllHtmlContent(groups) {
  const sectionsHtml = groups
    .filter((g) => g.items.length > 0)
    .map((g) => {
      const lis = g.items
        .map(
          (item) =>
            `<li><span class="kind-badge kind-${escapeHtml(item.kind)}">${escapeHtml(item.kind)}</span> <a href="${escapeHtml('./' + item.url)}">${escapeHtml(item.name)}</a></li>`
        )
        .join('\n');
      return `<section class="doc-section all-items-group" data-section-id="${escapeHtml(g.id)}">
        <h2 id="${escapeHtml(g.id)}" class="section-header">${escapeHtml(g.title)}<a class="anchor" href="#${escapeHtml(g.id)}" aria-label="Anchor link to ${escapeHtml(g.title)}">§</a><button type="button" class="section-toggle" aria-expanded="true" aria-label="Toggle ${escapeHtml(g.title)} section">[-]</button></h2>
        <div class="doc-section-body">
          <ul class="all-items-list">
            ${lis}
          </ul>
        </div>
      </section>`;
    })
    .join('\n');

  const headings = groups
    .filter((g) => g.items.length > 0)
    .map((g) => ({ level: 2, text: g.title, id: g.id }));

  return { html: sectionsHtml, headings };
}

function renderAllMarkdown(groups) {
  const lines = ['# List of all items', '', 'Complete alphabetical and categorical index of LOLCODE Handbook pages, keywords, types, statements, and operators.', ''];
  for (const g of groups) {
    if (g.items.length === 0) continue;
    lines.push(`## ${g.title}`, '');
    for (const item of g.items) {
      lines.push(`- [${item.name}](${item.url}) (${item.kind})`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

export async function buildSite() {
  const nav = await readJsonIfExists(path.join(DATA_DIR, 'nav.json'));
  if (!nav) {
    throw new Error(`Missing required navigation file: ${path.join(DATA_DIR, 'nav.json')}`);
  }
  const spec = await readJsonIfExists(path.join(DATA_DIR, 'lolcode-spec.json'));

  const flatNav = flattenNavItems(nav);
  if (flatNav.length === 0) {
    throw new Error('data/nav.json contains no page items.');
  }

  // Clean and recreate dist/
  await fs.rm(DIST_DIR, { recursive: true, force: true });
  await ensureDir(DIST_DIR);
  await ensureDir(path.join(DIST_DIR, 'assets'));
  await ensureDir(path.join(DIST_DIR, 'api'));

  // Copy static assets
  const cssContent = await fs.readFile(path.join(SRC_DIR, 'styles', 'rustdoc.css'), 'utf8');
  const jsContent = await fs.readFile(path.join(SRC_DIR, 'scripts', 'rustdoc.js'), 'utf8');
  await fs.writeFile(path.join(DIST_DIR, 'assets', 'rustdoc.css'), cssContent, 'utf8');
  await fs.writeFile(path.join(DIST_DIR, 'assets', 'rustdoc.js'), jsContent, 'utf8');
  await fs.writeFile(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');

  if (spec) {
    await fs.writeFile(
      path.join(DIST_DIR, 'api', 'lolcode-spec.json'),
      JSON.stringify(spec, null, 2) + '\n',
      'utf8'
    );
  }

  const builtPages = [];
  const searchEntries = [];

  for (let idx = 0; idx < flatNav.length; idx++) {
    const navItem = flatNav[idx];
    const mdPath = path.join(CONTENT_DIR, navItem.file);
    let rawFile;
    try {
      rawFile = await fs.readFile(mdPath, 'utf8');
    } catch (err) {
      throw new Error(`Failed to read content file ${mdPath}: ${err.message}`);
    }

    const { attributes, body } = parseFrontmatter(rawFile);
    const slug = navItem.slug;
    const rootPrefix = computeRootPrefix(slug);
    const title = String(attributes.title || navItem.title);
    const kind = String(attributes.kind || navItem.kind || 'reference');
    const summary = String(attributes.summary || navItem.summary || '');
    const keywords = Array.isArray(attributes.keywords)
      ? attributes.keywords.map((k) => String(k ?? '')).filter(Boolean)
      : [];

    const cleanMd = cleanPageMarkdown(attributes, body, title, summary);
    const htmlBody = body.replace(/^\s*#\s+[^\n]+\n+/, '');
    const { html: contentHtml, headings } = renderMarkdown(htmlBody, {
      transformLink: makeLinkTransformer(rootPrefix),
    });
    const pageMeta = {
      slug,
      title,
      kind,
      summary,
      keywords,
      headings,
      cleanMd,
    };
    builtPages.push(pageMeta);

    const prevPage = idx > 0 ? flatNav[idx - 1] : null;
    const nextPage = idx < flatNav.length - 1 ? flatNav[idx + 1] : null;
    const breadcrumbs = buildBreadcrumbs(navItem);

    const fullHtml = renderPage({
      site: nav.site,
      navSections: nav.sections,
      page: pageMeta,
      headings,
      contentHtml,
      rawMarkdown: cleanMd,
      breadcrumbs,
      prevPage,
      nextPage,
      rootPrefix,
    });

    const htmlOut = path.join(DIST_DIR, `${slug}.html`);
    const mdOut = path.join(DIST_DIR, `${slug}.md`);
    await ensureDir(path.dirname(htmlOut));
    await fs.writeFile(htmlOut, fullHtml, 'utf8');
    await fs.writeFile(mdOut, cleanMd, 'utf8');

    // Add page entry to search index
    searchEntries.push({
      title,
      kind,
      url: `${slug}.html`,
      parent: navItem.sectionTitle || 'lolcode',
      summary,
      keywords,
    });

    // Add keywords mapped to anchors
    for (const kw of keywords) {
      const anchor = findBestAnchorForKeyword(kw, headings);
      searchEntries.push({
        title: kw,
        kind,
        url: anchor ? `${slug}.html#${anchor}` : `${slug}.html`,
        parent: title,
        summary: `${title} (${kind})`,
        keywords: [kw],
      });
    }

    // Add H2/H3 section headings
    for (const h of headings) {
      if (h.level === 2 || h.level === 3) {
        searchEntries.push({
          title: h.text,
          kind,
          url: `${slug}.html#${h.id}`,
          parent: title,
          summary: `Section in ${title}`,
          keywords: [],
        });
      }
    }
  }

  // Build all.html & all.md
  const allGroups = buildAllHtmlData(builtPages, spec);
  for (const grp of allGroups) {
    for (const item of grp.items) {
      searchEntries.push({
        title: item.name,
        kind: item.kind,
        url: item.url,
        parent: grp.title,
        summary: item.summary || grp.title,
        keywords: [item.name],
      });
    }
  }

  // Deduplicate search entries by title + url
  const dedupedSearch = [];
  const searchSeen = new Set();
  for (const entry of searchEntries) {
    const key = `${entry.title.toLowerCase()}::${entry.url}`;
    if (!searchSeen.has(key)) {
      searchSeen.add(key);
      dedupedSearch.push(entry);
    }
  }

  const { html: allContentHtml, headings: allHeadings } = renderAllHtmlContent(allGroups);
  const allMd = renderAllMarkdown(allGroups);
  const allHtml = renderPage({
    site: nav.site,
    navSections: nav.sections,
    page: {
      slug: 'all',
      title: 'List of all items',
      kind: 'overview',
      summary: 'Complete index of LOLCODE 1.2 guides, keywords, types, statements, operators, extensions, and cookbook examples.',
    },
    headings: allHeadings,
    contentHtml: allContentHtml,
    rawMarkdown: allMd,
    breadcrumbs: [{ label: 'all items' }],
    rootPrefix: './',
    isAllPage: true,
  });

  await fs.writeFile(path.join(DIST_DIR, 'all.html'), allHtml, 'utf8');
  await fs.writeFile(path.join(DIST_DIR, 'all.md'), allMd, 'utf8');

  // Search index JSON + JS wrapper (for file:// compatibility)
  const searchJson = JSON.stringify(dedupedSearch, null, 2);
  await fs.writeFile(path.join(DIST_DIR, 'search-index.json'), searchJson + '\n', 'utf8');
  await fs.writeFile(
    path.join(DIST_DIR, 'assets', 'search-index.js'),
    `window.LOLCODE_SEARCH_INDEX = ${JSON.stringify(dedupedSearch)};\n`,
    'utf8'
  );

  // Agent outputs: llms.txt & llms-full.txt
  const llmsTxt = buildLlmsTxt(nav.site || {}, builtPages);
  await fs.writeFile(path.join(DIST_DIR, 'llms.txt'), llmsTxt, 'utf8');

  const llmsFull = builtPages
    .map((p) => `<!-- page: ${p.slug}.md -->\n\n${p.cleanMd.trim()}`)
    .join('\n\n---\n\n') + '\n';
  await fs.writeFile(path.join(DIST_DIR, 'llms-full.txt'), llmsFull, 'utf8');

  console.log(
    `Built ${builtPages.length} pages + all.html, ${dedupedSearch.length} search entries, llms.txt, llms-full.txt -> ${DIST_DIR}`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  buildSite().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
