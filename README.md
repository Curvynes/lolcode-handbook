# LOLCODE Handbook

A rustdoc-styled, zero-dependency static documentation site and AI-agent reference for **LOLCODE 1.2** (targeting the reference [`lci`](https://github.com/justinmeza/lci) C interpreter).

> **Made with AI:** This repository, its static site generator, and the LOLCODE handbook content were **made with AI**, synthesized from the cited public references (`justinmeza/lci`, TutorialsPoint LOLCODE Quick Guide & PDF, and Wikipedia).

## Live Documentation

- **Handbook (GitHub Pages):** https://curvynes.github.io/lolcode-handbook/
- **Agent Index (`llms.txt`):** https://curvynes.github.io/lolcode-handbook/llms.txt
- **Machine-Readable Spec:** https://curvynes.github.io/lolcode-handbook/api/lolcode-spec.json

## Requirements

- **Node.js 24+** (uses built-in Node ESM modules only; zero npm dependencies).

## Commands

```bash
# Build the static site into dist/
npm run build

# Verify all generated HTML, links, anchors, JSON, and agent outputs
npm run verify

# Serve dist/ locally on http://localhost:4173/
npm run serve
```

## Project Layout

- `content/` — Markdown handbook pages with YAML frontmatter
- `data/nav.json` — Navigation tree and site metadata
- `data/lolcode-spec.json` — Machine-readable LOLCODE 1.2 specification
- `scripts/markdown.mjs` — Zero-dependency Markdown parser, callouts, and LOLCODE syntax highlighter
- `scripts/build.mjs` — Static site builder (`dist/`, `all.html`, `llms.txt`, `llms-full.txt`, per-page `.md`)
- `scripts/verify.mjs` — Build integrity, link/anchor, relative-path, and JSON validator
- `src/templates/layout.mjs` — Rustdoc HTML layout template
- `src/styles/rustdoc.css` — Light, Dark, and Ayu rustdoc themes
- `src/scripts/rustdoc.js` — Client-side search, keyboard shortcuts, theme switcher, and section toggles
- `.github/workflows/pages.yml` — GitHub Pages build, verify, and deploy workflow

## Agent-First Outputs

Every build emits machine-friendly artifacts alongside the HTML documentation:

- `dist/llms.txt` — Structured index and compact LOLCODE 1.2 quick-reference cheat sheet
- `dist/llms-full.txt` — Complete concatenated handbook in clean Markdown
- `dist/<slug>.md` — Clean Markdown mirror for every HTML page
- `dist/api/lolcode-spec.json` — Structured LOLCODE 1.2 language specification JSON
- `dist/search-index.json` — Full client/agent search index
