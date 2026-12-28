import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { editorialDay, latestEditorialDay } from '../frontend/lib/seo/iso-date';
import { publicPageDate } from '../frontend/lib/seo/public-dates';
import { SITEMAP_MANUAL_TIMESTAMPS } from '../frontend/config/sitemap-timestamps';
import { BLOG_ENTRIES } from '../frontend/lib/i18n/paths';
import revisions from '../frontend/config/public-content-revisions.json';
import published from '../frontend/config/gallery-public-links.json';
import { galleryWatchPath } from '../frontend/lib/examples/gallery-watch-path';
import { resolveVideoSitemapDates } from '../frontend/server/sitemaps/video-dates';
import { isSafeTrainingPageTarget } from '../frontend/lib/seo/training-crawl-policy';
import { KEYVO_SITEMAP_ROUTE_TIMESTAMPS } from '../frontend/config/keyvo-sitemap-timestamps';

// Keyvo dates a zh page from its own record, then upstream's reviewed day, then the build. lastmod.ts reads the build
// date once at load, so the sitemap modules are imported after it is set.
const BUILD_DATE = '2026-12-28';
async function sitemapModules() {
  process.env.SITEMAP_BUILD_DATE = BUILD_DATE;
  return { ...await import('../frontend/lib/sitemap/lastmod'), ...await import('../frontend/lib/sitemapData') };
}

test('calendar days are validated without falling back to build dates or rounding future releases down', () => {
  for (const bad of [null, '', 'not-a-date', '2025-02-29', '2026-02-30T00:00:00Z', '2025-13-01', '2999-12-19', '2025-02-01T22:00:00']) {
    assert.equal(editorialDay(bad), undefined, String(bad));
  }
  assert.equal(editorialDay('2024-02-29'), '2024-02-29');
  assert.equal(editorialDay('2025-01-02T00:22:00+02:00'), '2025-01-01');
  assert.equal(latestEditorialDay('2025-02-01', '2024-08-08', undefined, '2999-12-11'), '2025-02-01');
  assert.equal(publicPageDate('/unknown', 'en'), undefined);
  for (const group of Object.values(SITEMAP_MANUAL_TIMESTAMPS)) {
    for (const [path, day] of Object.entries(group)) assert.equal(editorialDay(day), day, path);
  }
});

test('the qualified page list and editorial revisions follow the actual localized publication projections', async () => {
  // The training inventory and its revisions cover upstream's en/fr/es editions. Keyvo publishes zh only, so the review
  // must stop instead of silently opening zh pages to training crawlers.
  await sitemapModules();
  const { reviewPublicDiscovery } = await import('../scripts/seo/public-discovery');
  await assert.rejects(reviewPublicDiscovery(), /Review training eligibility for \/zh$/);
  const policy = JSON.parse(readFileSync('frontend/config/ai-training-public-policy.json', 'utf8'));
  assert.ok(policy.pageTargets.length > 1000 && Object.keys(revisions).length > 300);
  assert.deepEqual(policy.pageTargets.filter((path: string) => !isSafeTrainingPageTarget(path)), []);
  assert.ok(policy.pageTargets.every((path: string) => !/^\/zh(?:\/|$)/.test(path)));
  for (const [path, row] of Object.entries(revisions)) {
    for (const [day, fingerprint] of Object.values(row)) {
      assert.equal(editorialDay(day), day, path);
      assert.match(fingerprint, /^[0-9a-f]{20}$/, path);
    }
  }
});

function rows(xml: string) {
  return [...xml.matchAll(/<url>([\s\S]+?)<\/url>/g)].map(([, row]) => {
    const path = new URL(row.match(/<loc>(.*?)<\/loc>/)![1]).pathname;
    const days = [...row.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map(entry => entry[1]);
    assert.equal(days.length, 1, `${path}: requires one editorial revision`);
    assert.equal(editorialDay(days[0]), days[0], path);
    return [path, days[0]] as const;
  });
}

test('every canonical model and localized sitemap row has a durable date, including translation-specific revisions', async () => {
  const { buildLocaleSitemapXml, buildModelsSitemapXml, getModelsSitemapLastModified, LOCALES } = await sitemapModules();
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = 'development'; // read the complete source inventory, independent of .next
  try {
    const models = rows(await buildModelsSitemapXml());
    assert.equal(getModelsSitemapLastModified(), latestEditorialDay(...models.map(([, date]) => date)));
    const publicRows = [...models];
    for (const locale of LOCALES) {
      const inventory = rows(await buildLocaleSitemapXml(locale));
      assert.ok(inventory.length > 30, locale);
      publicRows.push(...inventory);
    }
    const dates = new Map(publicRows);
    assert.equal(dates.size, publicRows.length, 'no duplicate URL between inventories');
    assert.deepEqual(LOCALES, ['zh']);
    assert.ok(publicRows.every(([path]) => path === '/zh' || path.startsWith('/zh/')));
    // A recorded Keyvo date wins; HappyWan has none, so it reports the build.
    for (const path of ['/return-policy', '/examples/kling', '/models/kling-3-pro']) {
      assert.equal(dates.get('/zh' + path), KEYVO_SITEMAP_ROUTE_TIMESTAMPS[path], path);
    }
    assert.equal(dates.get('/zh/models/happywan'), BUILD_DATE);
    // Hidden models, comparisons, the blog, the Academy and hidden tool guides are never listed.
    for (const [path] of publicRows) {
      assert.doesNotMatch(path, /\/ai-video-engines|\/blog|\/academy|\/mcp|kling-v4-5|magi|seedance-2-6|\/tools\/(?!character-builder$)/);
    }
    const blog = BLOG_ENTRIES.find(entry => entry.canonicalSlug === 'compare-ai-video-platforms')!;
    for (const locale of ['en', 'fr', 'es'] as const) {
      const frontMatter = readFileSync(`content/${locale}/blog/${blog.localizedSlugs[locale]}.mdx`, 'utf8');
      const date = frontMatter.match(/^updatedAt:\s*['"]([^'"]+)/m)![1];
      assert.equal(blog.lastModifiedByLocale?.[locale], date, locale);
    }
  } finally {
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
});

test('a model edit cannot refresh either sibling translation', async () => {
  const { buildModelsSitemapXmlFromRoster } = await sitemapModules();
  const values = { en: '2025-01-01', fr: '2025-03-04', es: '2025-02-05', zh: '2025-01-15' };
  const xml = await buildModelsSitemapXmlFromRoster([
    { modelSlug: 'fiction', surfaces: { modelPage: { indexable: true, includeInSitemap: true } } },
  ], { hasLocale: () => true, getLastModified: (_, locale) => values[locale] });
  // Only the published zh edition is listed, with its own date rather than a newer sibling's.
  assert.deepEqual(Object.fromEntries(rows(xml)), { '/zh/models/fiction': values.zh });
});

test('video pages distinguish publication from revisions and never expose an epoch placeholder or older modification', () => {
  const video = { createdAt: '2025-05-04T15:15:00Z' };
  for (const value of ['1970-01-01T00:00:00Z', '2025-02-29', '2999-01-01']) {
    assert.deepEqual(resolveVideoSitemapDates({ publishedAt: value, modifiedAt: '2025-01-01' }, video), {
      publicationDate: '2025-05-04T15:15:00.000Z', lastModified: '2025-05-04',
    });
  }
  assert.equal(resolveVideoSitemapDates({ modifiedAt: '2025-05-06 17:30:25.123456+00' }, video).lastModified, '2025-05-06');
  assert.deepEqual(resolveVideoSitemapDates({}, {}), { publicationDate: null, lastModified: null });
});

test('qualified gallery cards link directly to their canonical slug and only default pagination is added', () => {
  const mapping = Object.entries(published.watchSlugs);
  assert.ok(mapping.length > 0);
  assert.equal(new Set(Object.values(published.watchSlugs)).size, mapping.length);
  for (const [id, slug] of mapping) assert.equal(galleryWatchPath(id), '/video/' + slug);
  assert.equal(galleryWatchPath('not-in-watch-sitemap'), '/video/not-in-watch-sitemap');
  const policy = JSON.parse(readFileSync('frontend/config/ai-training-public-policy.json', 'utf8'));
  assert.deepEqual(policy.pageTargets.filter((path: string) => path.includes('?')), published.pagination);
  assert.ok(!policy.pageTargets.some((path: string) => path.startsWith('/video/')));
});
