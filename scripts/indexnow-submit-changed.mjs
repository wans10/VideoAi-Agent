#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';
import { waitForPublishedSitemap } from './indexnow-release.mjs';
import {
  addComparisonHubUrls,
  addComparisonUrls,
  getPublishedComparisonSlugs,
  getPublishedComparisonSlugsForModels,
  getRevisedGuideSlugs,
} from './indexnow-url-selection.mjs';

const SITE = (process.env.SITE || 'https://app.keyvo.cn').replace(/\/+$/, '');
const INDEXNOW_PROXY = process.env.INDEXNOW_PROXY || `${SITE}/api/indexnow`;
const BEFORE = process.env.GITHUB_EVENT_BEFORE || '';
const AFTER = process.env.GITHUB_SHA || 'HEAD';
const DRY_RUN = process.argv.includes('--dry-run');

const REPO_ROOT = process.cwd();
const ENGINE_CATALOG_PATH = path.join(REPO_ROOT, 'frontend/config/engine-catalog.json');
const MODEL_ROSTER_PATH = path.join(REPO_ROOT, 'frontend/config/model-roster.json');
const HIDDEN_MODEL_IDS_PATH = path.join(REPO_ROOT, 'frontend/config/keyvo-hidden-model-ids.json');
const VISIBLE_FAMILIES_PATH = path.join(REPO_ROOT, 'frontend/config/keyvo-visible-families.json');
const MODEL_ALLOWLIST_PATH = path.join(REPO_ROOT, 'frontend/config/keyvo-model-allowlist.json');
const SITE_EXPERIENCE_PATH = path.join(REPO_ROOT, 'frontend/config/site-experience.json');

// Keyvo hides comparison/best-for pages and non-Chinese-vendor models, so IndexNow must not submit them.
const COMPARISON_PAGES_HIDDEN = true;

function toAbsoluteUrl(pathname) {
  if (!pathname || pathname === '/') return SITE;
  return `${SITE}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
}

function readJson(filePath, fallback = {}) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

const VISIBLE_FAMILIES = new Set(readJson(VISIBLE_FAMILIES_PATH, []));
const HIDDEN_MODEL_IDS = new Set(readJson(HIDDEN_MODEL_IDS_PATH, []));
// Keyvo 2026-11-14: mirrors filterKeyvoVisibleEntries (frontend/config/keyvo-model-visibility.ts), non-admin view:
// the family is listed (or the entry is an admin-tier engine while KEYVO_ADMIN_TIER_OPEN is on), the engine is on the
// owner allowlist, it is not a hidden id, and an admin-tier engine counts only while the override is on.
const MODEL_ALLOWLIST = readJson(MODEL_ALLOWLIST_PATH, { offeredEngineIds: [], engineTiers: {} });
const OFFERED_ENGINE_IDS = new Set((MODEL_ALLOWLIST.offeredEngineIds ?? []).map((id) => String(id).trim().toLowerCase()));
const ENGINE_TIERS = MODEL_ALLOWLIST.engineTiers ?? {};
const ADMIN_TIER_OPEN = ['1', 'true'].includes(String(process.env.KEYVO_ADMIN_TIER_OPEN ?? '').trim().toLowerCase());
const isVisibleEntry = (entry) => {
  if (process.env.KEYVO_MODEL_VISIBILITY === 'off') return true;
  const id = String(entry?.engineId ?? entry?.id ?? '').trim().toLowerCase();
  const adminTier = ENGINE_TIERS[id] === 'admin';
  const familyListed = VISIBLE_FAMILIES.has(String(entry?.family ?? '').trim().toLowerCase());
  if (!familyListed && !(adminTier && ADMIN_TIER_OPEN)) return false;
  if (!OFFERED_ENGINE_IDS.has(id)) return false;
  if (adminTier && !ADMIN_TIER_OPEN) return false;
  return ![entry?.engineId, entry?.id, entry?.modelSlug].some(
    (value) => typeof value === 'string' && HIDDEN_MODEL_IDS.has(value.trim().toLowerCase()),
  );
};

function comparisonConfigAt(ref) {
  if (!/^(?:HEAD|[0-9a-f]{40})$/i.test(ref) || /^0+$/.test(ref)) return null;
  try {
    return JSON.parse(execFileSync('git', ['show', ref + ':frontend/config/compare-config.json'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    }));
  } catch {
    return null;
  }
}

function safeGitChangedFiles(before, after) {
  if (!before || /^0+$/.test(before)) {
    return execSync('git ls-files', { encoding: 'utf8' })
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }
  try {
    return execSync(`git diff --name-only ${before} ${after}`, { encoding: 'utf8' })
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  } catch {
    return execSync(`git diff --name-only HEAD~1 ${after}`, { encoding: 'utf8' })
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }
}

function addModelUrl(urls, locale, slug) {
  if (locale === 'en') urls.add(toAbsoluteUrl(`/models/${slug}`));
  if (locale === 'fr') urls.add(toAbsoluteUrl(`/fr/modeles/${slug}`));
  if (locale === 'es') urls.add(toAbsoluteUrl(`/es/modelos/${slug}`));
}

function addBlogUrl() {
  // Keyvo hides the blog (404 + not in the sitemap), so changed posts are never submitted.
}

function addDocsUrl(urls, locale, slug) {
  if (locale === 'en') urls.add(toAbsoluteUrl(`/docs/${slug}`));
  if (locale === 'fr') urls.add(toAbsoluteUrl(`/fr/docs/${slug}`));
  if (locale === 'es') urls.add(toAbsoluteUrl(`/es/docs/${slug}`));
}

function addBestForHubUrls(urls) {
  if (COMPARISON_PAGES_HIDDEN) return;
  urls.add(toAbsoluteUrl('/ai-video-engines/best-for'));
  urls.add(toAbsoluteUrl('/fr/comparatif/best-for'));
  urls.add(toAbsoluteUrl('/es/comparativa/best-for'));
}

function addBestForUrl(urls, locale, slug) {
  if (COMPARISON_PAGES_HIDDEN) return;
  if (locale === 'en') urls.add(toAbsoluteUrl(`/ai-video-engines/best-for/${slug}`));
  if (locale === 'fr') urls.add(toAbsoluteUrl(`/fr/comparatif/best-for/${slug}`));
  if (locale === 'es') urls.add(toAbsoluteUrl(`/es/comparativa/best-for/${slug}`));
}

// Keyvo's sitemap index lists only the published locales (zh).
const PUBLISHED_LOCALES = readJson(SITE_EXPERIENCE_PATH, {}).publishedLocales ?? ['zh'];
const CHILD_SITEMAPS = [
  toAbsoluteUrl('/sitemap-video-pages.xml'),
  toAbsoluteUrl('/sitemap-video.xml'),
  ...PUBLISHED_LOCALES.map((locale) => toAbsoluteUrl(`/sitemap-${locale}.xml`)),
  toAbsoluteUrl('/sitemap-models.xml'),
];

function collectUrlsFromChangedFiles(changedFiles) {
  const urls = new Set([toAbsoluteUrl('/sitemap.xml'), ...CHILD_SITEMAPS]);

  const changedModelSlugs = new Set();
  const indexableModelSlugs = new Set(
    readJson(MODEL_ROSTER_PATH, [])
      .filter((entry) => entry?.modelSlug && entry?.surfaces?.modelPage?.includeInSitemap !== false && isVisibleEntry(entry))
      .map((entry) => entry.modelSlug)
  );
  let comparisonPublicationTouched = false;

  changedFiles.forEach((filePath) => {
    const modelMatch = filePath.match(/^content\/models\/(en|fr|es)\/([a-z0-9-]+)\.json$/);
    if (modelMatch) {
      const [, locale, slug] = modelMatch;
      changedModelSlugs.add(slug);
      if (indexableModelSlugs.has(slug)) {
        addModelUrl(urls, locale, slug);
      }
      return;
    }

    const blogMatch = filePath.match(/^content\/(en|fr|es)\/blog\/([^/]+)\.mdx$/);
    if (blogMatch) {
      const [, locale, slug] = blogMatch;
      addBlogUrl(urls, locale, slug);
      return;
    }

    const docsRootMatch = filePath.match(/^content\/docs\/([^/]+)\.mdx$/);
    if (docsRootMatch) {
      const [, slug] = docsRootMatch;
      addDocsUrl(urls, 'en', slug);
      return;
    }

    const docsLocaleMatch = filePath.match(/^content\/(fr|es)\/docs\/([^/]+)\.mdx$/);
    if (docsLocaleMatch) {
      const [, locale, slug] = docsLocaleMatch;
      addDocsUrl(urls, locale, slug);
      return;
    }

    const bestForMatch = filePath.match(/^content\/(en|fr|es)\/best-for\/([^/]+)\.mdx$/);
    if (bestForMatch) {
      const [, locale, slug] = bestForMatch;
      addBestForHubUrls(urls);
      addBestForUrl(urls, locale, slug);
      return;
    }

    if (filePath === 'frontend/config/compare-config.json') {
      const guides = getRevisedGuideSlugs(comparisonConfigAt(BEFORE), comparisonConfigAt(AFTER));
      if (guides === null) {
        comparisonPublicationTouched = true;
      } else {
        addBestForHubUrls(urls);
        for (const slug of guides) {
          for (const locale of ['en', 'fr', 'es']) addBestForUrl(urls, locale, slug);
        }
      }
    }

    if (
      filePath === 'frontend/config/engine-catalog.json' ||
      filePath === 'frontend/config/compare-hub.json' ||
      filePath === 'frontend/config/comparison-indexation.json'
    ) {
      comparisonPublicationTouched = true;
    }

    if (
      filePath.startsWith('frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/best-for/') ||
      filePath.startsWith('frontend/app/ai-video-engines/best-for/')
    ) {
      addBestForHubUrls(urls);
    } else if (!COMPARISON_PAGES_HIDDEN && filePath.startsWith('frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/')) {
      addComparisonHubUrls(urls, SITE);
    }

    if (filePath.startsWith('frontend/app/(localized)/[locale]/(marketing)/models/')) {
      urls.add(toAbsoluteUrl('/models'));
      urls.add(toAbsoluteUrl('/fr/modeles'));
      urls.add(toAbsoluteUrl('/es/modelos'));
    }
  });

  const engineCatalog = readJson(ENGINE_CATALOG_PATH, []).filter(isVisibleEntry);
  if (comparisonPublicationTouched) {
    addBestForHubUrls(urls);
    getPublishedComparisonSlugs(engineCatalog).forEach((slug) => addComparisonUrls(urls, SITE, slug));
  } else if (changedModelSlugs.size > 0) {
    getPublishedComparisonSlugsForModels(engineCatalog, changedModelSlugs).forEach((slug) =>
      addComparisonUrls(urls, SITE, slug)
    );
  }

  return Array.from(urls).sort((a, b) => a.localeCompare(b));
}

async function submitUrls(urls) {
  let okCount = 0;
  let failCount = 0;

  for (const url of urls) {
    process.stdout.write(`[indexnow] submit ${url}\n`);
    const response = await fetch(INDEXNOW_PROXY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    if (response.ok) {
      okCount += 1;
      continue;
    }
    failCount += 1;
    const detail = (await response.text().catch(() => '')).trim();
    process.stderr.write(`[indexnow] failed ${response.status} ${url}${detail ? ` — ${detail}` : ''}\n`);
  }

  process.stdout.write(`[indexnow] completed ok=${okCount} failed=${failCount} total=${urls.length}\n`);
  if (failCount > 0) {
    process.exitCode = 1;
  }
}

async function main() {
  const changedFiles = safeGitChangedFiles(BEFORE, AFTER);
  process.stdout.write(`[indexnow] changed_files=${changedFiles.length}\n`);

  const urls = collectUrlsFromChangedFiles(changedFiles);

  if (DRY_RUN) {
    process.stdout.write(`[indexnow] dry-run urls=${urls.length}\n`);
    urls.forEach((url) => process.stdout.write(`${url}\n`));
    return;
  }

  // Keyvo's self-hosted production sends no X-Sitemap-Release header (it comes from VERCEL_GIT_COMMIT_SHA),
  // so waiting for it there would always time out.
  if (process.env.GITHUB_ACTIONS === 'true' && SITE !== 'https://app.keyvo.cn') {
    process.stdout.write('[indexnow] waiting for the published sitemap index\n');
    await waitForPublishedSitemap({ site: SITE, sha: process.env.GITHUB_SHA, sitemaps: CHILD_SITEMAPS });
    process.stdout.write('[indexnow] published sitemap matches the push\n');
  }
  await submitUrls(urls);
}

await main();
