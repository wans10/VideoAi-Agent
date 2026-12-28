import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCurrentPricingHubData, buildCurrentVideoPricingData } from '../frontend/app/(localized)/[locale]/(marketing)/pricing/_lib/currentPricingHubData';
import { buildPayAsYouGoPageData } from '../frontend/app/(localized)/[locale]/(marketing)/pay-as-you-go-ai-video-generator/_lib/payg-page-data';
import { getPayAsYouGoContent } from '../frontend/app/(localized)/[locale]/(marketing)/pay-as-you-go-ai-video-generator/_content';
import type { PublicModelQuoteInput } from '../frontend/lib/pricing-public-model-contract';

// PAYG consumes only the video projection. Unrelated image/audio/tool quotes
// must not hold that page open, or leak authored fallback amounts into it.
test('PAYG preserves its whole localized projection with only the video quotes it consumes', async () => {
  for (const locale of ['en', 'fr', 'es'] as const) for (const unavailable of [false, true]) {
    const fullCalls: PublicModelQuoteInput[] = [];
    const videoCalls: PublicModelQuoteInput[] = [];
    const quote = (calls: PublicModelQuoteInput[]) => async (input: PublicModelQuoteInput) => {
      calls.push(input);
      return unavailable ? { status: 'unavailable' as const } : {
        status: 'exact' as const, amountCents: input.modelId.length * 17 + (input.durationSec ?? 1),
        currency: 'USD' as const, revision: 'controlled', scenarioLabel: 'Current exact scenario',
      };
    };
    let otherCalls = 0;
    const other = async () => { otherCalls++; return { totalCents: 987, currency: 'USD' }; };
    const full = await buildCurrentPricingHubData(locale, quote(fullCalls), { audio: other, product: other });
    const video = await buildCurrentVideoPricingData(locale, quote(videoCalls));
    assert.deepEqual(Object.keys(video), ['video'], 'The narrow owner must expose no unrefreshed pricing surface');
    assert.ok(fullCalls.length > videoCalls.length);
    // Keyvo 2026-11-14: Character Builder products are no longer quoted (it prices on Seedream): 24 -> 22.
    assert.equal(otherCalls, 22);
    assert.equal(new Set(videoCalls.map(input => JSON.stringify(input))).size, videoCalls.length);
    // Keyvo quotes only its visible (Chinese-vendor) families; FLUX is hidden, so it is never quoted.
    for (const id of ['kling-v4', 'minimax-h3', 'seedance-2-5']) {
      assert.ok(videoCalls.some(input => input.modelId === id), `${id} must receive current quotes`);
    }
    assert.equal(videoCalls.some(input => input.modelId === 'flux-3-max'), false, 'FLUX is hidden on Keyvo');
    assert.deepEqual(videoCalls, fullCalls.filter(input => input.mode !== 't2i'));
    assert.deepEqual(video.video, full.video);
    const content = getPayAsYouGoContent(locale);
    const data = buildPayAsYouGoPageData({ locale, content, pricingHub: video });
    const preview = 'kling-v4-5-preview';
    // Kling 4.5 Preview is not on the Keyvo allowlist: PAYG neither quotes it nor shows a card for it.
    assert.equal(videoCalls.some(input => input.modelId === preview), false);
    assert.equal(video.video.rows.some(row => row.id === preview), false);
    for (const section of [data.priceLookups, data.exampleCosts, data.modelTesting]) {
      assert.ok(section.items.length > 0);
      assert.equal(section.items.some(item => item.id === preview), false);
    }
    assert.deepEqual(data,
      buildPayAsYouGoPageData({ locale, content, pricingHub: full }),
      'Every hero price, scenario, row, budget, link and localized section stays identical');
  }
});
