import { escapeHtml } from '../../scripts/markdown.mjs';

const LOGO_SVG = `<svg class="brand-logo" viewBox="0 0 64 64" width="54" height="54" aria-hidden="true">
  <circle cx="32" cy="34" r="24" fill="none" stroke="currentColor" stroke-width="3.5"/>
  <path d="M14 22 L12 8 L25 16" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M50 22 L52 8 L39 16" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>
  <circle cx="24" cy="31" r="2.8" fill="currentColor"/>
  <circle cx="40" cy="31" r="2.8" fill="currentColor"/>
  <path d="M29 38 L32 41 L35 38" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M25 44 Q32 49 39 44" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
</svg>`;

const ANTI_FOUC_SCRIPT = `<script>
(function(){
  try {
    var t = localStorage.getItem('lolcode-handbook-theme');
    if (t !== 'light' && t !== 'dark' && t !== 'ayu') {
      t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', t);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
</script>`;

function renderBreadcrumbs(siteName, breadcrumbs, rootPrefix) {
  const parts = [
    `<a href="${escapeHtml(rootPrefix)}index.html">${escapeHtml(siteName)}</a>`,
  ];
  for (const crumb of breadcrumbs) {
    parts.push('<span class="sep">::</span>');
    if (crumb.href) {
      parts.push(`<a href="${escapeHtml(rootPrefix + crumb.href)}">${escapeHtml(crumb.label)}</a>`);
    } else {
      parts.push(`<span>${escapeHtml(crumb.label)}</span>`);
    }
  }
  return parts.join('\n');
}

export function renderPage({
  site,
  navSections,
  page,
  headings = [],
  contentHtml,
  rawMarkdown = '',
  breadcrumbs = [],
  prevPage = null,
  nextPage = null,
  rootPrefix = './',
  isAllPage = false,
}) {
  const siteName = site?.name || 'lolcode';
  const displayTitle = site?.displayTitle || 'LOLCODE Handbook';
  const version = site?.version || '1.2 (lci)';
  const pageTitle = page.slug === 'index'
    ? `${displayTitle} (${siteName} ${version})`
    : `${page.title} — ${displayTitle}`;

  const tocHeadings = headings.filter((h) => h.level === 2 || h.level === 3);
  const tocHtml = tocHeadings.length > 0
    ? `<div class="sidebar-block">
        <h3>On this page</h3>
        <ul class="sidebar-list toc-list">
          ${tocHeadings
            .map(
              (h) =>
                `<li class="toc-h${h.level}"><a href="#${escapeHtml(h.id)}">${escapeHtml(h.text)}</a></li>`
            )
            .join('\n')}
        </ul>
      </div>`
    : '';

  const navHtml = (navSections || [])
    .map((sec) => {
      const itemsHtml = (sec.items || [])
        .map((item) => {
          const href = `${rootPrefix}${item.slug}.html`;
          const isActive = !isAllPage && item.slug === page.slug;
          const activeClass = isActive ? ' class="active"' : '';
          return `<li><a href="${escapeHtml(href)}"${activeClass}><span>${escapeHtml(item.title)}</span></a></li>`;
        })
        .join('\n');
      return `<div class="sidebar-block">
        <h3>${escapeHtml(sec.title)}</h3>
        <ul class="sidebar-list">
          ${itemsHtml}
        </ul>
      </div>`;
    })
    .join('\n');

  const mdHref = `${rootPrefix}${page.slug}.md`;
  const agentActionsHtml = isAllPage
    ? `<div class="agent-actions">
        <a class="agent-pill" href="${escapeHtml(rootPrefix)}llms.txt">llms.txt</a>
        <a class="agent-pill" href="${escapeHtml(rootPrefix)}llms-full.txt">llms-full.txt</a>
        <a class="agent-pill" href="${escapeHtml(rootPrefix)}api/lolcode-spec.json">spec.json</a>
      </div>`
    : `<div class="agent-actions">
        <button type="button" class="agent-pill" data-copy-markdown data-md-path="${escapeHtml(page.slug)}.md">Copy Markdown</button>
        <a class="agent-pill" href="${escapeHtml(mdHref)}">View .md</a>
        <a class="agent-pill" href="${escapeHtml(rootPrefix)}llms.txt">llms.txt</a>
      </div>`;

  const pagerHtml = prevPage || nextPage
    ? `<nav class="page-pager" aria-label="Page pagination">
        ${
          prevPage
            ? `<a class="pager-link prev" href="${escapeHtml(rootPrefix + prevPage.slug + '.html')}">
                <span class="pager-dir">&larr; Previous</span>
                <span class="pager-title">${escapeHtml(prevPage.title)}</span>
              </a>`
            : '<span></span>'
        }
        ${
          nextPage
            ? `<a class="pager-link next" href="${escapeHtml(rootPrefix + nextPage.slug + '.html')}">
                <span class="pager-dir">Next &rarr;</span>
                <span class="pager-title">${escapeHtml(nextPage.title)}</span>
              </a>`
            : ''
        }
      </nav>`
    : '';

  const sourcesHtml = Array.isArray(site?.sources) && site.sources.length > 0
    ? site.sources
        .map(
          (s) =>
            `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)}</a>`
        )
        .join(' &middot; ')
    : '';

  const safeJsonMd = rawMarkdown
    ? `<script id="page-markdown-data" type="application/json">${JSON.stringify(rawMarkdown).replace(/<\/script/gi, '<\\/script')}</script>`
    : '';

  const kindBadgeHtml = page.kind
    ? `<span class="kind-badge kind-${escapeHtml(page.kind)}">${escapeHtml(page.kind)}</span>`
    : '';

  const summaryHtml = page.summary
    ? `<p class="page-summary">${escapeHtml(page.summary)}</p>`
    : '';

  return `<!DOCTYPE html>
<html lang="en" data-theme="light" data-root-prefix="${escapeHtml(rootPrefix)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(page.summary || site?.tagline || displayTitle)}">
  ${ANTI_FOUC_SCRIPT}
  <link rel="stylesheet" href="${escapeHtml(rootPrefix)}assets/rustdoc.css">
</head>
<body>
  <div class="sidebar-backdrop" aria-hidden="true"></div>
  <nav class="sidebar" aria-label="Handbook navigation">
    <div class="sidebar-brand">
      <a class="brand-link" href="${escapeHtml(rootPrefix)}index.html">
        ${LOGO_SVG}
        <span class="brand-title">${escapeHtml(siteName)}</span>
      </a>
      <span class="brand-version">${escapeHtml(version)}</span>
    </div>
    <div class="sidebar-elems">
      ${tocHtml}
      ${navHtml}
    </div>
    <div class="sidebar-footer-links">
      <a href="${escapeHtml(rootPrefix)}all.html"${isAllPage ? ' class="active"' : ''}>List of all items</a>
      <a href="${escapeHtml(rootPrefix)}llms.txt">llms.txt (Agent Index)</a>
      <a href="${escapeHtml(rootPrefix)}api/lolcode-spec.json">lolcode-spec.json</a>
    </div>
  </nav>

  <div class="page-wrapper">
    <header class="top-nav">
      <button type="button" class="mobile-menu-btn" data-sidebar-toggle aria-label="Toggle navigation" aria-expanded="false">&#9776;</button>
      <div class="search-container" role="search">
        <div class="search-input-wrap">
          <input
            type="search"
            class="search-input"
            data-search-input
            placeholder="Click or press 'S' to search LOLCODE..."
            aria-label="Search LOLCODE documentation"
            autocomplete="off"
            spellcheck="false"
          >
          <span class="search-kbd-hint">S / /</span>
        </div>
        <div class="search-results" data-search-results role="listbox" aria-label="Search results"></div>
      </div>
      <div class="top-controls">
        <div class="theme-picker-wrap">
          <button type="button" class="theme-select-btn" data-theme-toggle aria-haspopup="true" aria-expanded="false" title="Switch theme (T)">
            <span>Theme:</span>
            <span data-theme-label>Light</span>
          </button>
          <div class="theme-menu" data-theme-menu role="menu">
            <button type="button" class="theme-option" data-theme-choice="light" role="menuitem">Light</button>
            <button type="button" class="theme-option" data-theme-choice="dark" role="menuitem">Dark</button>
            <button type="button" class="theme-option" data-theme-choice="ayu" role="menuitem">Ayu</button>
          </div>
        </div>
        <button type="button" class="icon-btn" data-help-toggle aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)">?</button>
      </div>
    </header>

    <main class="main-content">
      <div class="sub-heading-bar">
        <div class="breadcrumbs" aria-label="Breadcrumbs">
          ${renderBreadcrumbs(siteName, breadcrumbs, rootPrefix)}
        </div>
        ${agentActionsHtml}
      </div>

      <div class="main-heading">
        <h1>${escapeHtml(page.title)}</h1>
        ${kindBadgeHtml}
      </div>

      ${summaryHtml}

      <div class="docblock">
        ${contentHtml}
      </div>

      ${pagerHtml}
    </main>

    <footer class="site-footer">
      <span>${escapeHtml(displayTitle)} &middot; Spec ${escapeHtml(version)} &middot; Made with AI</span>
      <span>${sourcesHtml}</span>
    </footer>
  </div>

  <div class="modal-backdrop" data-help-modal aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="help-modal-title">
    <div class="modal-dialog">
      <div class="modal-header">
        <h2 id="help-modal-title">Keyboard Shortcuts</h2>
        <button type="button" class="icon-btn" data-help-close aria-label="Close help">&times;</button>
      </div>
      <div class="shortcut-grid">
        <div><kbd>S</kbd> or <kbd>/</kbd></div><div>Focus search bar</div>
        <div><kbd>&uarr;</kbd> / <kbd>&darr;</kbd></div><div>Navigate search results</div>
        <div><kbd>Enter</kbd></div><div>Open selected search result</div>
        <div><kbd>Esc</kbd></div><div>Close search or modal</div>
        <div><kbd>T</kbd></div><div>Cycle theme (Light / Dark / Ayu)</div>
        <div><kbd>?</kbd></div><div>Toggle this help dialog</div>
      </div>
    </div>
  </div>

  ${safeJsonMd}
  <script src="${escapeHtml(rootPrefix)}assets/search-index.js" defer></script>
  <script src="${escapeHtml(rootPrefix)}assets/rustdoc.js" defer></script>
</body>
</html>
`;
}
