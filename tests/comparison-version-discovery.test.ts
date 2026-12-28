import './helpers/keyvo-unfiltered-catalog'; // MUST stay the first import. Keyvo 404s every comparison route; this file pins upstream's own mechanism.
import './helpers/keyvo-compare-links-open';
import assert from 'node:assert/strict';
import test from 'node:test';
import { CANONICAL_PRODUCTION_ORIGIN } from '../frontend/lib/siteOrigin';
import { locales } from '../frontend/i18n/locales';
import { getRuntimeModelByCanonicalSlug, isRuntimeModelPublicCurrent } from '../frontend/config/model-runtime.ts';
import { getHubComparisonSlugsForSitemap, getPopularComparisons, getRankedComparisonPairs, getHubEngines } from '../frontend/lib/compare-hub/data';
import { isComparisonIndexable } from '../frontend/lib/compare-hub/indexation';
import { versionChoices } from '../frontend/lib/compare-hub/version-choices';
import { buildLlmsModelDiscoveryProjection } from '../frontend/lib/seo/llms-text';
import { getHubCopy } from '../frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/_lib/ai-video-engines-copy';
import { buildHubCollection } from '../frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/_lib/compare-hub-schema';

// Keyvo keeps Seedance 2.5 Flash unpublished in the registry itself, so its version question has no page to lead to.
const KEYVO_OFFLINE_CHOICE = 'seedance-2-5-vs-seedance-2-5-flash';
const offeredChoices = versionChoices.filter(choice => choice.slug !== KEYVO_OFFLINE_CHOICE);

test('llms comparison links stay unique, canonical and indexable in the real English sitemap', () => {
  const { primaryComparisons } = buildLlmsModelDiscoveryProjection();
  const published = new Set(getHubComparisonSlugsForSitemap());
  assert.equal(new Set(primaryComparisons.map(pair => pair.href)).size, primaryComparisons.length);
  for (const pair of primaryComparisons) {
    assert.ok(published.has(pair.slug) && isComparisonIndexable('en', pair.slug), pair.slug);
    assert.equal(pair.href, CANONICAL_PRODUCTION_ORIGIN + '/ai-video-engines/' + pair.slug);
  }
  assert.equal(primaryComparisons.some(pair => pair.slug === KEYVO_OFFLINE_CHOICE), false);
  for (const choice of offeredChoices) {
    assert.ok(primaryComparisons.some(pair => pair.slug === choice.slug), choice.slug);
  }
});

test('version questions lead to current published comparisons in every language', () => {
  const entries = getRankedComparisonPairs(getHubEngines({ includeLimited: true, includeWaitlist: true }));
  assert.equal(new Set(versionChoices.map(choice => choice.slug)).size, versionChoices.length);
  assert.equal(offeredChoices.length, versionChoices.length - 1);
  assert.equal(isRuntimeModelPublicCurrent(getRuntimeModelByCanonicalSlug('seedance-2-5-flash')), false);
  assert.equal(entries.some(entry => entry.slug === KEYVO_OFFLINE_CHOICE), false);
  for (const choice of offeredChoices) {
    const pair = entries.find(entry => entry.slug === choice.slug);
    assert.ok(pair, choice.slug);
    for (const slug of [pair.leftSlug, pair.rightSlug]) {
      assert.ok(isRuntimeModelPublicCurrent(getRuntimeModelByCanonicalSlug(slug)), slug);
    }
    for (const locale of locales) {
      assert.ok(choice[locale] && isComparisonIndexable(locale, pair.slug), locale + pair.slug);
    }
  }
});

test('collection schema follows the visible localized cards and their order', () => {
  const paths = { en: '/ai-video-engines', fr: '/fr/comparatif', es: '/es/comparativa', zh: '/zh/ai-video-engines' };
  for (const locale of locales) {
    const pairs = getPopularComparisons().filter(pair => isComparisonIndexable(locale, pair.slug)).slice(0, 6);
    const schema = buildHubCollection(locale, getHubCopy(locale), pairs);
    assert.equal(schema.url, CANONICAL_PRODUCTION_ORIGIN + paths[locale]);
    assert.equal(schema.mainEntity.numberOfItems, pairs.length);
    assert.deepEqual(schema.mainEntity.itemListElement, pairs.map((pair, index) => ({
      '@type': 'ListItem', name: pair.label, position: index + 1, url: schema.url + '/' + pair.slug,
    })));
  }
});
