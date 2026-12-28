// Mechanism test: runs on the unfiltered upstream catalog (the Keyvo model allowlist hides this fixture engine).
import './helpers/keyvo-unfiltered-catalog';
import assert from 'node:assert/strict';
import test from 'node:test';
import { computeMarketingPricePoints } from '../frontend/src/lib/pricing-marketing';

import { CATALOG_BY_SLUG, PRICING_ENGINES } from '../frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/[slug]/_lib/compare-page-config.ts';
import { formatSpeedChip } from '../frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/[slug]/_lib/compare-page-engine-formatting.ts';
import { resolvePricingDisplay } from '../frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/[slug]/_lib/compare-page-pricing.ts';
import { comparePriceLines, formatCompareReferencePrice } from '../frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/[slug]/_lib/compare-pricing-copy.ts';
import { CNY_BUILD } from './helpers/customer-currency-expectations.ts';
import type { ComparePricingDisplay } from '../frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/[slug]/_lib/compare-page-types.ts';

test('the comparison intro uses the 720p customer quote for both models at the same settings', () => {
  const display = (modelId: string, totalPrice: string): ComparePricingDisplay => ({
    headline: '480p: $0.01/s',
    subline: null,
    prices: [0.01],
    scenario: { modelId, mode: 't2v', durationSec: 5, resolution: '480p', aspectRatio: '16:9', audio: true, amountCents: 5 },
    priceRows: [
      { resolution: '480p', unitPrice: '$0.01/s', totalPrice: '$0.05' },
      { resolution: '720p', unitPrice: '$0.20/s', totalPrice },
    ],
  });
  const happywan = { name: 'HappyWan', pricing: display('happywan', '$0.90') };
  const seedance = { name: 'Seedance 2.5', pricing: display('seedance-2-5', '$2.42') };

  assert.match(formatCompareReferencePrice(happywan, seedance, 'es') ?? '', /^Un video de 5 s .*720p.*\$0\.90.*\$2\.42/);
  const spanish = comparePriceLines(happywan.pricing, 'es');
  assert.equal(spanish[0], 'Texto a video · 5 s · 16:9 · audio activado');
  assert.equal(spanish[2], '720p: $0.90 por video ($0.20/s)');
  assert.match(formatCompareReferencePrice(happywan, seedance) ?? '', /On Keyvo.*5-second 720p.*\$0\.90 with HappyWan and \$2\.42 with Seedance 2\.5/);
  assert.match(formatCompareReferencePrice(seedance, happywan) ?? '', /\$2\.42 with Seedance 2\.5 and \$0\.90 with HappyWan/);
  assert.equal(formatCompareReferencePrice(happywan, { ...seedance, pricing: { ...seedance.pricing, priceRows: [] } }), null);
  assert.equal(formatCompareReferencePrice(happywan, {
    ...seedance,
    pricing: { ...seedance.pricing, scenario: { ...seedance.pricing.scenario!, audio: false } },
  }), null);
  assert.equal(formatCompareReferencePrice(happywan, { ...seedance, pricing: { ...seedance.pricing, quoteUnavailable: true } }), null);
});

test('MAGI comparisons require two live 1080p rows and never mix in a 720p price', () => {
  const display = (modelId: string, totalPrice: string): ComparePricingDisplay => ({
    headline: '5s', subline: null, prices: [],
    scenario: { modelId, mode: 't2v', durationSec: 5, resolution: '1080p', aspectRatio: '16:9', audio: true, amountCents: 64 },
    priceRows: [
      { resolution: '720p', unitPrice: '$0.05/s', totalPrice: '$0.25' },
      { resolution: '1080p', unitPrice: '$0.128/s', totalPrice },
    ],
  });
  const magi = { name: 'MAGI-2', pricing: display('magi-2', '$0.64') };
  const other = { name: 'HappyWan', pricing: display('happywan', '$1.60') };
  for (const locale of ['en', 'fr', 'es'] as const) {
    assert.match(formatCompareReferencePrice(other, magi, locale) ?? '', /1080p.*\$1\.60.*\$0\.64/);
    assert.match(formatCompareReferencePrice(magi, other, locale) ?? '', /1080p.*\$0\.64.*\$1\.60/);
  }
  assert.equal(formatCompareReferencePrice(magi, {
    ...other, pricing: { ...other.pricing, priceRows: other.pricing.priceRows?.slice(0, 1) },
  }), null);
});

test('Seedance 2.0 comparison pricing exposes exact quotes without an arbitrary price score', async () => {
  const standard = CATALOG_BY_SLUG.get('seedance-2-0');
  const fast = CATALOG_BY_SLUG.get('seedance-2-0-fast');

  assert.ok(standard);
  assert.ok(fast);

  const standardPricing = await resolvePricingDisplay(
    standard,
    'en',
    PRICING_ENGINES.get('seedance-2-0'),
    (engine) => computeMarketingPricePoints(engine, { durationSec: 5, memberTier: 'member' }),
  );
  const fastPricing = await resolvePricingDisplay(
    fast,
    'en',
    PRICING_ENGINES.get('seedance-2-0-fast'),
    (engine) => computeMarketingPricePoints(engine, { durationSec: 5, memberTier: 'member' }),
  );

  // Keyvo 2026-11-13: 80% of the Volcengine Ark list (5 s, 16:9): 720p 50, 1080p 124, 4K 253 cents; Fast 18 / 40.
  assert.equal(standardPricing.headline, '720p: $0.10/s');
  assert.deepEqual(standardPricing.secondaryLines, ['1080p: $0.248/s', '4K: $0.506/s']);
  assert.deepEqual(standardPricing.prices.map(value => Number(value.toFixed(3))), [0.1, 0.248, 0.506]);

  assert.equal(fastPricing.headline, '480p: $0.036/s');
  assert.deepEqual(fastPricing.secondaryLines, ['720p: $0.08/s']);
  assert.deepEqual(fastPricing.prices.map(value => Number(value.toFixed(3))), [0.036, 0.08]);
});

test('a failed current comparison quote never falls back to catalogue amounts', async () => {
  const result = await resolvePricingDisplay(CATALOG_BY_SLUG.get('seedance-2-0')!, 'en', PRICING_ENGINES.get('seedance-2-0'), async () => []);
  assert.equal(result.headline, 'Check the price in the app before generating');
  assert.equal(result.quoteUnavailable, true);
  assert.deepEqual(result.prices, []);
});

test('comparison without a current pricing engine cannot display catalogue margin prices', async () => {
  for (const slug of ['seedance-2-0', 'kling-3-pro', 'minimax-h3']) {
    const entry = CATALOG_BY_SLUG.get(slug)!;
    assert.ok(entry, slug);
    const result = await resolvePricingDisplay(entry, 'en', undefined);
    assert.equal(result.headline, 'Check the price in the app before generating', slug);
    assert.equal(result.quoteUnavailable, true);
    assert.deepEqual(result.prices, []);
  }
});

test('Pika comparison archives report closed generation without requesting a current quote', async () => {
  const entry = CATALOG_BY_SLUG.get('pika-text-to-video');
  assert.ok(entry);
  assert.equal(entry.surfaces?.app?.enabled, false);
  for (const [locale, headline] of [
    ['en', 'Archived model'], ['fr', 'Modèle archivé'], ['es', 'Modelo archivado'],
  ] as const) {
    const result = await resolvePricingDisplay(entry, locale, entry.engine, async () => {
      assert.fail('An archive must not request a current customer quote');
    });
    assert.deepEqual(result, { headline, subline: null, prices: [] });
  }
});

test('comparison speed chips hide implausible multi-hour averages from SEO specs', () => {
  assert.equal(
    formatSpeedChip({ engine: { avgDurationMs: 9_611_000 } } as never),
    'Data pending'
  );
  assert.equal(
    formatSpeedChip({ engine: { avgDurationMs: 125_000 } } as never),
    '125s avg'
  );
});

test('without an exact quote, the visible price and the FAQ point to the app without an invented amount', async () => {
  const entry = CATALOG_BY_SLUG.get('veo-3-1-fast')!;
  for (const locale of ['en', 'fr', 'es'] as const) {
    const display = await resolvePricingDisplay(entry, locale, entry.engine, async () => []);
    assert.equal(display.quoteUnavailable, true);
    assert.deepEqual(display.prices, []);
    assert.deepEqual(comparePriceLines(display, locale), [display.headline]);
    assert.doesNotMatch(display.headline, /\d|pending|unavailable|indisponible|no disponible/i);
  }
});

test('version comparisons only use matching H3 or HappyWan quotes, in either order', () => {
  const quote = (modelId: string, resolution: string, totalPrice: string) => ({
    name: modelId,
    pricing: {
      headline: '', subline: null, prices: [],
      scenario: { modelId, mode: 't2v', durationSec: 5, resolution, aspectRatio: '16:9', audio: true, amountCents: 50 },
      priceRows: [{ resolution, unitPrice: '$0.10/s', totalPrice }],
    } satisfies ComparePricingDisplay,
  });
  for (const [a, b, resolution] of [['minimax-h3', 'minimax-h3-max', '768P'], ['happywan', 'happywan-prime', '480p']]) {
    const left = quote(a, resolution, '$0.40');
    const right = quote(b, resolution, '$0.50');
    for (const locale of ['en', 'fr', 'es'] as const) {
      assert.ok(formatCompareReferencePrice(left, right, locale)?.includes(resolution));
      assert.match(formatCompareReferencePrice(right, left, locale) ?? '', /\$0\.50.*\$0\.40/);
      assert.equal(formatCompareReferencePrice(left, quote(b, '720p', '$0.10'), locale), null);
    }
  }
});
