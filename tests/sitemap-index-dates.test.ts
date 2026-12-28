import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { SITEMAP_MANUAL_TIMESTAMPS } from '../frontend/config/sitemap-timestamps.ts';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));

// Keyvo's zh pages have no upstream revision: a page without a recorded Keyvo date reports the build date.
const BUILD_DATE = '2026-12-28';

test('the sitemap index never reports a date older than its locale or model children', async () => {
  const react = frontendRequire('react') as { cache?: (fn: unknown) => unknown };
  react.cache ??= (fn) => fn;
  const previousEnvironment = process.env.NODE_ENV;
  const originalDates = SITEMAP_MANUAL_TIMESTAMPS.sitemaps;
  // Older manual file dates must never mask newer pages in any section.
  SITEMAP_MANUAL_TIMESTAMPS.sitemaps = Object.fromEntries(
    ['zh', 'models', 'video', 'video-pages'].map((name) => [`sitemap-${name}.xml`, '2020-01-01']),
  );
  process.env.NODE_ENV = 'development';
  const previousBuildDate = process.env.SITEMAP_BUILD_DATE;
  process.env.SITEMAP_BUILD_DATE = BUILD_DATE; // read once when lastmod.ts loads
  try {
    const sitemap = await import('../frontend/lib/sitemapData.ts');
    const dates = await import('../frontend/lib/sitemap/lastmod.ts');
    const { publicPageDate } = await import('../frontend/lib/seo/public-dates.ts');
    const { KEYVO_SITEMAP_ROUTE_TIMESTAMPS } = await import('../frontend/config/keyvo-sitemap-timestamps.ts');
    let reads = 0;
    const xml = await sitemap.buildSitemapIndexXml(async () => {
      reads++;
      return '2025-11-07';
    });
    assert.equal(reads, 1, 'both video maps share the same inventory');
    const children: Record<string, string | undefined> = {
      'sitemap-video.xml': '2025-11-07',
      'sitemap-video-pages.xml': '2025-11-07',
    };
    for (const locale of ['en', 'fr', 'es'] as const) {
      assert.deepEqual(await sitemap.getLocaleSitemapEntries(locale), [], locale + ' is not published by Keyvo');
      assert.ok(!xml.includes(`/sitemap-${locale}.xml`));
    }
    const entries = await sitemap.getLocaleSitemapEntries('zh');
    children['sitemap-zh.xml'] = dates.getLatestEntryDate(entries);
    for (const entry of entries) {
      if (entry.englishPath === '/examples' || entry.englishPath === '/docs') {
        // A collection is as recent as its newest published child.
        const pages = entries.filter(({ englishPath }) => englishPath.startsWith(entry.englishPath + '/'));
        assert.ok(pages.every(({ lastModified }) => lastModified! <= entry.lastModified!), entry.englishPath);
        continue;
      }
      assert.equal(entry.lastModified, KEYVO_SITEMAP_ROUTE_TIMESTAMPS[entry.englishPath]
        ?? publicPageDate(entry.englishPath, 'zh') ?? BUILD_DATE, entry.englishPath);
      assert.doesNotMatch(entry.englishPath, /^\/ai-video-engines/, 'comparison and guide pages answer 404');
    }
    assert.ok(entries.some((entry) => entry.lastModified === BUILD_DATE));
    children['sitemap-models.xml'] = dates.getModelsSitemapLastModified();
    for (const [file, childDate] of Object.entries(children)) {
      const block = xml.split('<sitemap>').find((entry) => entry.includes(`/${file}</loc>`));
      const indexDate = block?.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
      assert.equal(indexDate, childDate, `${file} must reflect its newer child date`);
      assert.notEqual(indexDate, '2020-01-01');
    }
  } finally {
    SITEMAP_MANUAL_TIMESTAMPS.sitemaps = originalDates;
    if (previousBuildDate === undefined) delete process.env.SITEMAP_BUILD_DATE;
    else process.env.SITEMAP_BUILD_DATE = previousBuildDate;
    if (previousEnvironment === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousEnvironment;
  }
});
