import assert from 'node:assert/strict';
import test from 'node:test';
import { computeCanonicalBillingSnapshot } from '../frontend/server/pricing/quote-billing';
import { computeCanonicalPublicSnapshot } from '../frontend/server/pricing/quote-public';
import { MINIMAX_H3_ENGINE } from '../frontend/src/config/fal-engines/minimax-h3';
import { MINIMAX_H3_MAX_ENGINE } from '../frontend/src/config/fal-engines/minimax-h3-max';
import { MINIMAX_H3_FAL_RATES } from '../frontend/src/lib/minimax-h3-pricing';
import { MINIMAX_H3_MAX_FAL_RATES } from '../frontend/src/lib/minimax-h3-max-pricing';
import { buildBillingPricingFacts } from '../frontend/src/lib/pricing-billing-facts';
import { buildManualTariffScenario } from '../frontend/src/lib/pricing-manual-scenario';
import { buildPublicPricingFacts } from '../frontend/src/lib/pricing-public-facts';
import { quotePublicPricing } from '../frontend/src/lib/pricing-public-quote';

// Keyvo: H3 and H3 Max are bought from Bailian / MiniMax and sold at 80% of that official CNY list
// (keyvo-official-list-pricing.test.ts). Upstream locks percentage quotes to a fixed Fal commercial reference while
// the Fal procurement card moves; on Keyvo the Fal cards are not the supplier, so revising them must change neither the
// customer quote nor the recorded supplier share, and an approved fixed tariff still wins.
const profiles = [
  // 768P 10 s (62.5 cents) + 1 image beyond five (CNY 0.20 = 2.5 cents) = 65 cents list -> 52 cents.
  { engine: MINIMAX_H3_ENGINE, durationSec: 10, resolution: '768P', mode: 'ref2v' as const, referenceImageCount: 6, expectedTotal: 52 },
  // 480P 10 s (CNY 3.30 = 41.25 cents) + 1 image beyond two (CNY 0.50 = 6.25 cents) = 47.5 cents list -> 38 cents.
  { engine: MINIMAX_H3_MAX_ENGINE, durationSec: 10, resolution: '480P', mode: 'ref2v' as const, referenceImageCount: 3, expectedTotal: 38 },
];

for (const [index, { expectedTotal, ...context }] of profiles.entries()) {
  test(context.engine.id + ' Fal rate-card revisions never move the Keyvo official-list quote or supplier share', async t => {
    const card = index === 0 ? MINIMAX_H3_FAL_RATES : MINIMAX_H3_MAX_FAL_RATES;
    const saved = { ...card };
    t.after(() => { Object.assign(card, saved); });
    const retailSelector = buildManualTariffScenario(context,
      buildBillingPricingFacts(context, context.engine.pricingDetails, 'USD').facts).selector;
    function dependencies(active: boolean) {
      return {
        pricingPolicy: { loadOverrides: async () => ({ status: 'loaded' as const, rules: [] }) },
        loadCustomerTariffState: async () => ({ status: 'loaded' as const, active, revision: 3, databaseCells: [], versionedCells: [
          { id: 'approved', source: 'versioned' as const, version: 1, selector: retailSelector,
            effectiveFrom: '2026-01-01T00:00:00Z', currency: 'USD', price: { kind: 'fixed' as const, customerCents: 200 } },
        ] }),
      };
    }
    function staticPublicQuote() {
      const { facts, compatibilityProfileId } = buildPublicPricingFacts(context);
      return quotePublicPricing({ facts, compatibilityProfileId, scenario: { id: 'public-example', engineId: context.engine.id } });
    }
    const original = await computeCanonicalBillingSnapshot(context, dependencies(false));
    assert.equal(original.totalCents, expectedTotal);
    const originalPublic = staticPublicQuote();
    assert.equal(originalPublic.customerTotalCents, expectedTotal);
    const originalFixed = await computeCanonicalBillingSnapshot(context, dependencies(true));
    assert.equal(originalFixed.totalCents, 200);

    for (const rate of [0.03, 0.06, 0.25]) {
      Object.assign(card, {
        perSecondUsd: { ...card.perSecondUsd, '480P': rate, '768P': rate },
        ...(index === 0 ? { extraReferenceUsd: 0.02 } : { extraReferenceUsdPer1k: 0.01 }),
      });
      const revised = await computeCanonicalBillingSnapshot(context, dependencies(false));
      assert.equal(revised.totalCents, original.totalCents);
      assert.equal(revised.vendorShareCents, original.vendorShareCents);
      assert.equal(revised.platformFeeCents, original.platformFeeCents);
      assert.equal((await computeCanonicalPublicSnapshot(context, dependencies(false))).totalCents, original.totalCents);
      const publicExample = staticPublicQuote();
      assert.equal(publicExample.customerTotalCents, originalPublic.customerTotalCents);
      assert.equal(publicExample.vendorSubtotalCents, originalPublic.vendorSubtotalCents);
      const fixed = await computeCanonicalBillingSnapshot(context, dependencies(true));
      assert.equal(fixed.totalCents, 200);
      assert.equal(fixed.vendorShareCents, originalFixed.vendorShareCents);
    }
  });
}
