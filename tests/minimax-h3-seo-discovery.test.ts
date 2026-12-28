import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { localizePathFromEnglish } from '../frontend/lib/i18n/paths';

import scores from '../data/benchmarks/engine-scores.v1.json' with { type: 'json' };
import compareHubConfig from '../frontend/config/compare-hub.json' with { type: 'json' };
import {
  getComparePageOverride,
} from '../frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/[slug]/_lib/compare-page-overrides.ts';
import { BEST_FOR_PAGES } from '../frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/best-for/[usecase]/_lib/best-for-detail-config.ts';
import { MARKETING_NAV_COMPARE, MARKETING_NAV_MODELS } from '../frontend/config/navigation.ts';
import {
  getHubComparisonSlugsForSitemap,
  getPopularComparisons,
  getUseCaseBuckets,
  isPublishedComparisonSlug,
} from '../frontend/lib/compare-hub/data.ts';
import { getIndexableComparisonLocales } from '../frontend/lib/compare-hub/indexation.ts';
import { buildSeoMetadata } from '../frontend/lib/seo/metadata.ts';
import { computeBenchmarkOverall } from '../frontend/server/benchmark-lab-data.ts';

const LOCALES = ['en', 'fr', 'es'] as const;
const COMPARISONS = [
  'minimax-h3-vs-seedance-2-5',
  'kling-o3-pro-vs-minimax-h3',
] as const;
// Veo is hidden on Keyvo, so its pair with H3 is not published there.
const HIDDEN_COMPARISONS = ['minimax-h3-vs-veo-3-1'] as const;
const REQUIRED_BEST_FOR = [
  'cinematic-realism',
  'character-reference',
  'reference-to-video',
  'multi-shot-video',
  '4k-video',
  'lipsync-dialogue',
] as const;
const COMPARISON_PREFIX = {
  en: '/ai-video-engines',
  fr: '/fr/comparatif',
  es: '/es/comparativa',
} as const;
const REPO_ROOT = existsSync(path.join(process.cwd(), 'content', 'comparisons'))
  ? process.cwd()
  : path.resolve(process.cwd(), '..');

function scoreFor(slug: string): number | null {
  const entry = scores.scores.find((candidate) => candidate.modelSlug === slug);
  assert.ok(entry, `missing benchmark score for ${slug}`);
  return computeBenchmarkOverall(entry);
}

test('H3 comparison pages are enriched, localized, canonical, and indexable', () => {
  const sitemapSlugs = getHubComparisonSlugsForSitemap();

  for (const slug of HIDDEN_COMPARISONS) {
    assert.equal(isPublishedComparisonSlug(slug), false, `${slug} is hidden`);
    assert.equal(sitemapSlugs.includes(slug), false, `${slug} is absent from the comparison sitemap`);
  }

  for (const slug of COMPARISONS) {
    assert.equal(isPublishedComparisonSlug(slug), true, `${slug} published pair`);
    assert.ok(sitemapSlugs.includes(slug), `${slug} comparison sitemap membership`);
    assert.deepEqual(getIndexableComparisonLocales(slug), [...LOCALES, 'zh'], `${slug} locale indexation`);

    const raw = readFileSync(path.join(REPO_ROOT, 'content', 'comparisons', `${slug}.json`), 'utf8');
    assert.doesNotMatch(raw, /provisional|estimated|sample|disclaimer|scorecard-only/i);
    assert.doesNotMatch(raw, /\$|\bUSD\b|\bcredits?\b/i, `${slug} must not own mutable pricing totals`);

    for (const locale of LOCALES) {
      const page = getComparePageOverride(locale, slug);
      assert.ok(page?.meta?.title, `${locale} ${slug} title`);
      assert.ok(page.meta.description, `${locale} ${slug} description`);
      assert.ok(page.heroIntro, `${locale} ${slug} hero`);
      assert.ok(page.quickVerdict?.body, `${locale} ${slug} verdict`);
      assert.ok((page.topCards?.length ?? 0) >= 3, `${locale} ${slug} decision cards`);
      assert.ok((page.primaryLinks?.length ?? 0) >= 4, `${locale} ${slug} primary links`);
      assert.ok((page.faq?.items.length ?? 0) >= 4, `${locale} ${slug} FAQs`);

      const metadata = buildSeoMetadata({
        locale,
        title: page.meta.title,
        description: page.meta.description,
        englishPath: `/ai-video-engines/${slug}`,
        availableLocales: getIndexableComparisonLocales(slug),
      });
      assert.equal(
        metadata.alternates?.canonical,
        `https://app.keyvo.cn${COMPARISON_PREFIX[locale]}/${slug}`,
      );
      assert.deepEqual(metadata.alternates?.languages, {
        zh: `https://app.keyvo.cn/zh/ai-video-engines/${slug}`,
        'x-default': `https://app.keyvo.cn/zh/ai-video-engines/${slug}`,
      });
    }
  }
});

test('score order keeps H3 just below Kling O3 Pro and below Seedance 2.5', () => {
  assert.equal(scoreFor('seedance-2-5'), 9.1);
  assert.equal(scoreFor('kling-o3-pro'), 8.6);
  assert.equal(scoreFor('minimax-h3'), 8.5);
});

test('bounded discovery retains both H3 variants and Seedance 2.5 alongside HappyWan', () => {
  assert.deepEqual(
    MARKETING_NAV_MODELS.slice(0, 6).map(({ key, badge }) => ({ key, badge })),
    [
      // HappyWan leads as upstream (Bailian since 2026-12-10); Keyvo does not offer seedance-2-5-flash (registry-only).
      { key: 'happywan', badge: 'new' },
      { key: 'kling-v4-flash', badge: undefined },
      { key: 'kling-v4', badge: undefined },
      { key: 'minimax-h3', badge: undefined },
      { key: 'minimax-h3-max', badge: undefined },
      { key: 'seedance-2-5', badge: undefined },
    ],
  );
  // H3 Max is served on Keyvo again (MiniMax's own API), so it and its H3 pair return to the menus.
  assert.ok(MARKETING_NAV_COMPARE.some(({ key }) => key === 'minimax-h3-vs-minimax-h3-max'));
  // FLUX 3 Max (and the FLUX pair) is hidden as a non-mainland family. Keyvo shows only keyvo-visible-families (no LTX or Veo pairs); the HappyWan pairs lead the menu as upstream.
  assert.equal(MARKETING_NAV_COMPARE.length, 8, 'the LTX and Veo-led menu entries are hidden on Keyvo');
  assert.equal(MARKETING_NAV_COMPARE[0]?.key, 'happywan-vs-seedance-2-5');
  assert.equal(MARKETING_NAV_COMPARE[2]?.key, 'kling-v4-vs-kling-v4-flash');
  assert.equal(MARKETING_NAV_COMPARE[4]?.key, 'minimax-h3-vs-seedance-2-5');
  assert.ok(MARKETING_NAV_COMPARE.some(({ key }) => key === 'minimax-h3-vs-seedance-2-5'));

  const popular = getPopularComparisons();
  assert.equal(compareHubConfig.popularComparisons.length, 63, 'planned comparison inventory (upstream 2026-11-22 and 2026-12 add six popular pairs; Keyvo hides the pages, not the inventory)');
  assert.deepEqual(popular.slice(0, 3).map(({ slug }) => slug), ['happywan-vs-seedance-2-5', 'kling-v4-vs-wan-3', 'minimax-h3-vs-seedance-2-5'],
    'upstream order without the Seedance 2.6, MAGI-2, FLUX 3 Max and Kling 4.5 Preview pairs, which are hidden on Keyvo');

  const buckets = new Map(getUseCaseBuckets().map((bucket) => [bucket.id, bucket.pairs]));
  // The image-to-video bucket only surfaced the H3 vs Veo pair, which is hidden on Keyvo.
  for (const bucketId of ['cinematic', 'audio', 'best-value', 'best-quality', 'text-to-video']) {
    assert.ok(
      buckets.get(bucketId)?.some((pair) => COMPARISONS.includes(pair.slug as (typeof COMPARISONS)[number])),
      `${bucketId} should surface an H3 comparison`,
    );
  }
});

test('H3 is fully linked from the six required Best For decision pages', () => {
  const pages = new Map(BEST_FOR_PAGES.map((page) => [page.slug, page]));

  for (const slug of REQUIRED_BEST_FOR) {
    const page = pages.get(slug);
    assert.ok(page, `${slug} Best For page`);
    if (slug === 'reference-to-video') {
      // The reference guide covers H3 in its 4K workflow, outside the six ranked models.
      assert.equal(page.topPicks?.includes('minimax-h3'), false);
      for (const locale of LOCALES) {
        const source = readFileSync(path.join(REPO_ROOT, 'content', locale, 'best-for', `${slug}.mdx`), 'utf8');
        assert.ok(source.includes(`[MiniMax H3](${localizePathFromEnglish(locale, '/models/minimax-h3')})`));
        assert.ok(source.includes(`](${COMPARISON_PREFIX[locale]}/minimax-h3-vs-seedance-2-5)`));
      }
    } else {
      assert.ok(page.topPicks?.includes('minimax-h3'), `${slug} should rank H3`);
    }
    // The authored 4K list is upstream's and links H3 only through its Veo pair, which Keyvo hides at read time.
    const authoredH3Pairs = [...COMPARISONS, ...HIDDEN_COMPARISONS] as readonly string[];
    assert.ok(
      page.relatedComparisons?.some((comparison) => authoredH3Pairs.includes(comparison)),
      `${slug} should link an H3 comparison`,
    );
  }
});
