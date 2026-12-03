(function () {
  'use strict';

  const THEME_KEY = 'lolcode-handbook-theme';
  const THEMES = ['light', 'dark', 'ayu'];
  const rootEl = document.documentElement;
  const rootPrefix = rootEl.dataset.rootPrefix || './';

  /* ------------------------------------------------------------------------ */
  /* Theme Management                                                         */
  /* ------------------------------------------------------------------------ */

  const themeBtn = document.querySelector('[data-theme-toggle]');
  const themeMenu = document.querySelector('[data-theme-menu]');
  const themeOptions = Array.from(document.querySelectorAll('[data-theme-choice]'));

  function getStoredTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved && THEMES.includes(saved)) return saved;
    } catch {
      // Ignore storage access failures
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme, persist = true) {
    const valid = THEMES.includes(theme) ? theme : 'light';
    rootEl.setAttribute('data-theme', valid);
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, valid);
      } catch {
        // Ignore storage access failures
      }
    }
    if (themeBtn) {
      const label = themeBtn.querySelector('[data-theme-label]');
      if (label) label.textContent = valid.charAt(0).toUpperCase() + valid.slice(1);
    }
    themeOptions.forEach((opt) => {
      const active = opt.dataset.themeChoice === valid;
      opt.classList.toggle('active', active);
      opt.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  applyTheme(rootEl.getAttribute('data-theme') || getStoredTheme(), false);

  if (themeBtn && themeMenu) {
    themeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = themeMenu.classList.toggle('open');
      themeBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    themeOptions.forEach((opt) => {
      opt.addEventListener('click', () => {
        applyTheme(opt.dataset.themeChoice, true);
        themeMenu.classList.remove('open');
        themeBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!themeMenu.contains(e.target) && !themeBtn.contains(e.target)) {
        themeMenu.classList.remove('open');
        themeBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ------------------------------------------------------------------------ */
  /* Mobile Sidebar Drawer                                                    */
  /* ------------------------------------------------------------------------ */

  const sidebar = document.querySelector('.sidebar');
  const backdrop = document.querySelector('.sidebar-backdrop');
  const menuBtn = document.querySelector('[data-sidebar-toggle]');

  function setDrawerOpen(open) {
    if (!sidebar || !backdrop) return;
    sidebar.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      setDrawerOpen(!sidebar.classList.contains('open'));
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', () => setDrawerOpen(false));
  }

  if (sidebar) {
    sidebar.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 850) setDrawerOpen(false);
      });
    });
  }

  /* ------------------------------------------------------------------------ */
  /* Search                                                                   */
  /* ------------------------------------------------------------------------ */

  const searchInput = document.querySelector('[data-search-input]');
  const searchResults = document.querySelector('[data-search-results]');
  let selectedIdx = -1;
  let currentMatches = [];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function scoreEntry(entry, q) {
    const title = (entry.title || '').toLowerCase();
    const keywords = Array.isArray(entry.keywords)
      ? entry.keywords.map((k) => String(k).toLowerCase())
      : [];
    const summary = (entry.summary || '').toLowerCase();
    const parent = (entry.parent || '').toLowerCase();

    if (title === q || keywords.includes(q)) return 100;
    if (title.startsWith(q) || keywords.some((k) => k.startsWith(q))) return 80;
    if (title.includes(q)) return 60;
    if (keywords.some((k) => k.includes(q))) return 50;
    if (parent.includes(q)) return 35;
    if (summary.includes(q)) return 25;
    return 0;
  }

  function renderSearch(query) {
    if (!searchResults) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      searchResults.classList.remove('open');
      searchResults.innerHTML = '';
      currentMatches = [];
      selectedIdx = -1;
      return;
    }

    const index = Array.isArray(window.LOLCODE_SEARCH_INDEX)
      ? window.LOLCODE_SEARCH_INDEX
      : [];

    const scored = [];
    for (const item of index) {
      const s = scoreEntry(item, q);
      if (s > 0) scored.push({ item, score: s });
    }

    scored.sort((a, b) => b.score - a.score || (a.item.title || '').localeCompare(b.item.title || ''));
    currentMatches = scored.slice(0, 18).map((x) => x.item);
    selectedIdx = currentMatches.length > 0 ? 0 : -1;

    if (currentMatches.length === 0) {
      searchResults.innerHTML = `<div class="search-empty">No matches for "${escapeHtml(query)}"</div>`;
      searchResults.classList.add('open');
      return;
    }

    searchResults.innerHTML = currentMatches
      .map((item, idx) => {
        const href = rootPrefix + String(item.url || '').replace(/^\/+/, '');
        const kind = item.kind || 'reference';
        const desc = item.summary || item.parent || '';
        return `<a class="search-result-item${idx === 0 ? ' selected' : ''}" href="${escapeHtml(href)}" data-idx="${idx}">
          <span class="search-result-left">
            <span class="kind-badge kind-${escapeHtml(kind)}">${escapeHtml(kind)}</span>
            <span class="search-result-title">${escapeHtml(item.title)}</span>
          </span>
          <span class="search-result-desc">${escapeHtml(desc)}</span>
        </a>`;
      })
      .join('');
    searchResults.classList.add('open');
  }

  function updateSelection(newIdx) {
    if (!searchResults || currentMatches.length === 0) return;
    const items = searchResults.querySelectorAll('.search-result-item');
    if (items.length === 0) return;
    selectedIdx = ((newIdx % items.length) + items.length) % items.length;
    items.forEach((el, idx) => {
      el.classList.toggle('selected', idx === selectedIdx);
      if (idx === selectedIdx) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function closeSearch() {
    if (!searchResults) return;
    searchResults.classList.remove('open');
    selectedIdx = -1;
  }

  if (searchInput && searchResults) {
    searchInput.addEventListener('input', () => renderSearch(searchInput.value));
    searchInput.addEventListener('focus', () => {
      if (searchInput.value.trim()) renderSearch(searchInput.value);
    });
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        updateSelection(selectedIdx + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        updateSelection(selectedIdx - 1);
      } else if (e.key === 'Enter') {
        if (selectedIdx >= 0 && currentMatches[selectedIdx]) {
          e.preventDefault();
          const target = rootPrefix + String(currentMatches[selectedIdx].url || '').replace(/^\/+/, '');
          window.location.href = target;
        }
      } else if (e.key === 'Escape') {
        closeSearch();
        searchInput.blur();
      }
    });

    document.addEventListener('click', (e) => {
      if (!searchResults.contains(e.target) && e.target !== searchInput) {
        closeSearch();
      }
    });
  }

  /* ------------------------------------------------------------------------ */
  /* Keyboard Shortcuts & Help Modal                                          */
  /* ------------------------------------------------------------------------ */

  const helpModal = document.querySelector('[data-help-modal]');
  const helpBtn = document.querySelector('[data-help-toggle]');
  const helpClose = document.querySelector('[data-help-close]');

  function setHelpOpen(open) {
    if (!helpModal) return;
    helpModal.classList.toggle('open', open);
    helpModal.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  if (helpBtn) helpBtn.addEventListener('click', () => setHelpOpen(true));
  if (helpClose) helpClose.addEventListener('click', () => setHelpOpen(false));
  if (helpModal) {
    helpModal.addEventListener('click', (e) => {
      if (e.target === helpModal) setHelpOpen(false);
    });
  }

  function isEditableTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSearch();
      setHelpOpen(false);
      setDrawerOpen(false);
      if (themeMenu) themeMenu.classList.remove('open');
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey || isEditableTarget(e.target)) {
      return;
    }

    if (e.key === 's' || e.key === 'S' || e.key === '/') {
      if (searchInput) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    } else if (e.key === '?') {
      e.preventDefault();
      setHelpOpen(!helpModal || !helpModal.classList.contains('open'));
    } else if (e.key === 't' || e.key === 'T') {
      const current = rootEl.getAttribute('data-theme') || 'light';
      const next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
      applyTheme(next, true);
    }
  });

  /* ------------------------------------------------------------------------ */
  /* Collapsible Sections & Hash Target Expansion                             */
  /* ------------------------------------------------------------------------ */

  document.querySelectorAll('.section-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const section = btn.closest('.doc-section');
      if (!section) return;
      const collapsed = section.classList.toggle('collapsed');
      btn.textContent = collapsed ? '[+]' : '[-]';
      btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    });
  });

  function expandHashTarget() {
    if (!window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = document.getElementById(id);
    if (!target) return;
    const section = target.closest('.doc-section');
    if (section && section.classList.contains('collapsed')) {
      section.classList.remove('collapsed');
      const btn = section.querySelector('.section-toggle');
      if (btn) {
        btn.textContent = '[-]';
        btn.setAttribute('aria-expanded', 'true');
      }
    }
  }

  expandHashTarget();
  window.addEventListener('hashchange', expandHashTarget);

  /* ------------------------------------------------------------------------ */
  /* Clipboard Helpers (Code Blocks & Page Markdown)                          */
  /* ------------------------------------------------------------------------ */

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }

  document.querySelectorAll('[data-copy-code]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const block = btn.closest('.code-block');
      const codeEl = block ? block.querySelector('pre code') : null;
      if (!codeEl) return;
      try {
        await copyText(codeEl.textContent || '');
        const orig = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = orig;
        }, 1400);
      } catch {
        btn.textContent = 'Failed';
      }
    });
  });

  const copyMdBtn = document.querySelector('[data-copy-markdown]');
  if (copyMdBtn) {
    copyMdBtn.addEventListener('click', async () => {
      let mdText = '';
      const embedded = document.getElementById('page-markdown-data');
      if (embedded && embedded.textContent) {
        try {
          mdText = JSON.parse(embedded.textContent);
        } catch {
          mdText = '';
        }
      }
      if (!mdText) {
        const mdPath = copyMdBtn.getAttribute('data-md-path');
        if (mdPath) {
          try {
            const resp = await fetch(rootPrefix + mdPath.replace(/^\/+/, ''));
            if (resp.ok) mdText = await resp.text();
          } catch {
            // Ignore fetch failure under file://
          }
        }
      }
      if (!mdText) return;
      try {
        await copyText(mdText);
        const orig = copyMdBtn.textContent;
        copyMdBtn.textContent = 'Copied .md!';
        setTimeout(() => {
          copyMdBtn.textContent = orig;
        }, 1600);
      } catch {
        copyMdBtn.textContent = 'Copy failed';
      }
    });
  }
})();
