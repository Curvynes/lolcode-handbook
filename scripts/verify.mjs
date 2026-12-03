import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const WORK_ROOT = process.env.LOLCODE_HANDBOOK_ROOT
  ? path.resolve(process.env.LOLCODE_HANDBOOK_ROOT)
  : REPO_ROOT;

const DATA_DIR = path.join(WORK_ROOT, 'data');
const DIST_DIR = path.join(WORK_ROOT, 'dist');

async function walkFiles(dir) {
  const results = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(full)));
    } else {
      results.push(full);
    }
  }
  return results;
}

async function assertValidJson(filePath, errors) {
  try {
    const text = await fs.readFile(filePath, 'utf8');
    return JSON.parse(text);
  } catch (err) {
    errors.push(`Invalid or missing JSON at ${filePath}: ${err.message}`);
    return null;
  }
}

async function assertNonEmptyFile(filePath, errors) {
  try {
    const stat = await fs.stat(filePath);
    if (!stat.isFile() || stat.size === 0) {
      errors.push(`Expected non-empty file at ${filePath}`);
    }
  } catch {
    errors.push(`Missing required file: ${filePath}`);
  }
}

function stripScriptAndStyleBodies(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
}

function extractIds(html) {
  const ids = new Set();
  const re = /\bid=["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    ids.add(m[1]);
  }
  return ids;
}

function extractAttributes(htmlWithoutScripts) {
  const attrs = [];
  const re = /\b(href|src)=["']([^"']*)["']/gi;
  let m;
  while ((m = re.exec(htmlWithoutScripts)) !== null) {
    attrs.push({ attr: m[1].toLowerCase(), value: m[2] });
  }
  return attrs;
}

function isExternalOrSpecial(url) {
  return (
    !url ||
    /^(https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(url)
  );
}

export async function verifySite() {
  const errors = [];

  // 1. Validate JSON files
  const nav = await assertValidJson(path.join(DATA_DIR, 'nav.json'), errors);
  await assertValidJson(path.join(DATA_DIR, 'lolcode-spec.json'), errors);
  const searchIndex = await assertValidJson(path.join(DIST_DIR, 'search-index.json'), errors);
  await assertValidJson(path.join(DIST_DIR, 'api', 'lolcode-spec.json'), errors);

  // 2. Validate required top-level / asset files
  await assertNonEmptyFile(path.join(DIST_DIR, 'llms.txt'), errors);
  await assertNonEmptyFile(path.join(DIST_DIR, 'llms-full.txt'), errors);
  await assertNonEmptyFile(path.join(DIST_DIR, 'assets', 'rustdoc.css'), errors);
  await assertNonEmptyFile(path.join(DIST_DIR, 'assets', 'rustdoc.js'), errors);
  await assertNonEmptyFile(path.join(DIST_DIR, 'assets', 'search-index.js'), errors);
  try {
    await fs.stat(path.join(DIST_DIR, '.nojekyll'));
  } catch {
    errors.push(`Missing .nojekyll in ${DIST_DIR}`);
  }

  // 3. Verify all pages from data/nav.json + all.html exist
  const expectedSlugs = ['all'];
  if (nav && Array.isArray(nav.sections)) {
    for (const sec of nav.sections) {
      for (const item of sec.items || []) {
        expectedSlugs.push(item.slug);
      }
    }
  }
  if (expectedSlugs.length < 16) {
    errors.push(`Expected 15 nav pages + all.html (16 total), found ${expectedSlugs.length}`);
  }

  for (const slug of expectedSlugs) {
    await assertNonEmptyFile(path.join(DIST_DIR, `${slug}.html`), errors);
    await assertNonEmptyFile(path.join(DIST_DIR, `${slug}.md`), errors);
  }

  // 4. Check JS assets for root-absolute href="/ or src="/
  for (const jsFile of ['assets/rustdoc.js', 'assets/search-index.js']) {
    try {
      const jsText = await fs.readFile(path.join(DIST_DIR, jsFile), 'utf8');
      if (/(?:href|src)=["']\//i.test(jsText)) {
        errors.push(`Root-absolute href="/" or src="/" found in ${jsFile}`);
      }
    } catch {
      // Already reported above
    }
  }

  // 5. Walk all HTML files in dist/, verify .md mirrors, zero root-absolute paths, and valid links + #anchors
  let distFiles = [];
  try {
    distFiles = await walkFiles(DIST_DIR);
  } catch (err) {
    errors.push(`Cannot walk ${DIST_DIR}: ${err.message}`);
  }

  const htmlFiles = distFiles.filter((f) => f.endsWith('.html'));
  const htmlIdsCache = new Map();

  for (const htmlFile of htmlFiles) {
    const raw = await fs.readFile(htmlFile, 'utf8');
    const stripped = stripScriptAndStyleBodies(raw);
    htmlIdsCache.set(path.resolve(htmlFile), extractIds(stripped));

    // Check matching .md mirror
    const mdMirror = htmlFile.slice(0, -5) + '.md';
    try {
      const stat = await fs.stat(mdMirror);
      if (!stat.isFile() || stat.size === 0) {
        errors.push(`Empty .md mirror for ${path.relative(DIST_DIR, htmlFile)}`);
      }
    } catch {
      errors.push(`Missing .md mirror for ${path.relative(DIST_DIR, htmlFile)}`);
    }
  }

  for (const htmlFile of htmlFiles) {
    const raw = await fs.readFile(htmlFile, 'utf8');
    const stripped = stripScriptAndStyleBodies(raw);
    const attrs = extractAttributes(stripped);
    const relSource = path.relative(DIST_DIR, htmlFile);

    for (const { attr, value } of attrs) {
      if (value.startsWith('/') && !value.startsWith('//')) {
        errors.push(`Root-absolute ${attr}="${value}" in ${relSource}`);
        continue;
      }

      if (isExternalOrSpecial(value)) continue;

      const hashIdx = value.indexOf('#');
      const filePart = hashIdx === -1 ? value : value.slice(0, hashIdx);
      const anchor = hashIdx === -1 ? '' : decodeURIComponent(value.slice(hashIdx + 1));

      let targetFile;
      if (!filePart) {
        targetFile = path.resolve(htmlFile);
      } else {
        targetFile = path.resolve(path.dirname(htmlFile), filePart.split('?')[0]);
        if (!targetFile.startsWith(path.resolve(DIST_DIR))) {
          errors.push(`Link escapes dist/ (${attr}="${value}") in ${relSource}`);
          continue;
        }
        try {
          const stat = await fs.stat(targetFile);
          if (!stat.isFile()) {
            errors.push(`Broken target (not a file) ${attr}="${value}" in ${relSource}`);
            continue;
          }
        } catch {
          errors.push(`Broken relative link ${attr}="${value}" in ${relSource}`);
          continue;
        }
      }

      if (anchor && targetFile.endsWith('.html')) {
        const ids = htmlIdsCache.get(targetFile);
        if (ids && !ids.has(anchor)) {
          errors.push(
            `Missing #anchor target "#${anchor}" in ${path.relative(DIST_DIR, targetFile)} (linked from ${relSource})`
          );
        }
      }
    }
  }

  // 6. Verify every entry in search-index.json points to a valid target + anchor
  if (Array.isArray(searchIndex)) {
    for (const entry of searchIndex) {
      const url = String(entry.url || '');
      if (!url || url.startsWith('/')) {
        errors.push(`Invalid or root-absolute search-index url: "${url}"`);
        continue;
      }
      const hashIdx = url.indexOf('#');
      const filePart = hashIdx === -1 ? url : url.slice(0, hashIdx);
      const anchor = hashIdx === -1 ? '' : decodeURIComponent(url.slice(hashIdx + 1));
      const targetFile = path.resolve(DIST_DIR, filePart);
      if (!htmlIdsCache.has(targetFile)) {
        errors.push(`Search index target missing: ${url}`);
      } else if (anchor && !htmlIdsCache.get(targetFile).has(anchor)) {
        errors.push(`Search index anchor missing: ${url}`);
      }
    }
  } else {
    errors.push('dist/search-index.json is not an array');
  }

  if (errors.length > 0) {
    console.error(`Verification FAILED with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `Verification PASSED: ${htmlFiles.length} HTML pages, matching .md mirrors, zero broken links/anchors, zero root-absolute paths, all JSON and agent outputs valid.`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  verifySite().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
