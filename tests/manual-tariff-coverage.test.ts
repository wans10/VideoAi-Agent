// Mechanism test: runs on the unfiltered upstream catalog (the Keyvo model allowlist hides this fixture engine).
import './helpers/keyvo-unfiltered-catalog';
import assert from 'node:assert/strict';
import test from 'node:test';
import { listRuntimeModels } from '../frontend/config/model-runtime.ts';
import {
  collectSellableManualTariffCoverage,
  collectEffectiveCustomerTariffBaseline,
} from '../frontend/lib/pricing-audit/manual-tariff-coverage.ts';
import type { PricingSnapshot } from '@maxvideoai/pricing';
import { buildBillingPricingFacts } from '../frontend/src/lib/pricing-billing-facts';
import { buildManualTariffScenario } from '../frontend/src/lib/pricing-manual-scenario';
import { getFalEngineById } from '../frontend/src/config/falEngines';
import type { PricingContext } from '../frontend/src/lib/pricing-context';
import { klingV4TariffScenarios } from '../frontend/lib/pricing-audit/kling-v4-tariff-scenario';

function assertChargingCell(context: PricingContext) {
  const facts = buildBillingPricingFacts(context, context.engine.pricingDetails, 'USD').facts;
  const expected = buildManualTariffScenario(context, facts);
  const matches = collectSellableManualTariffCoverage().scenarios.filter(row =>
    JSON.stringify(row.selector) === JSON.stringify(expected.selector));
  assert.equal(matches.length, 1, `charging selector must have exactly one cell: ${JSON.stringify(expected.selector)}`);
  assert.deepEqual(matches[0]!.quantities, expected.quantities);
}

test('bounded reference cells match video generation with both submitted image counts', () => {
  for (const [modelId, count] of [['veo-3-1', 2], ['gemini-omni-flash', 10], ['minimax-h3', 9]] as const) {
    const engine = getFalEngineById(modelId)!.engine;
    assertChargingCell({ engine, mode: 'ref2v', durationSec: modelId === 'veo-3-1' ? 8 : 5,
      resolution: modelId === 'minimax-h3' ? '768P' : '720p', aspectRatio: '16:9',
      referenceImageCount: count, inputImageCount: count, hasVideoInput: false,
      ...(modelId !== 'minimax-h3' ? { addons: { audio: false, audio_off: true } } : {}) });
  }
});

test('fixed GPT dimensions match image generation with normalized pixel size', () => {
  for (const modelId of ['gpt-image-2', 'gpt-image-2-5-flare', 'gpt-image-2-5-sunburst']) {
    const engine = getFalEngineById(modelId)!.engine;
    assertChargingCell({ engine, mode: 'i2i', durationSec: 4, resolution: '1024x1024', aspectRatio: '1:1',
      customImageSize: { width: 1024, height: 1024 }, quality: 'medium', hasVideoInput: false,
      ...(modelId === 'gpt-image-2' ? {} : { referenceImageCount: 16 }) });
  }
});

test('coverage captures priced image references, image batches and the exact billing selector', () => {
  const { scenarios } = collectSellableManualTariffCoverage();
  for (const [modelId, mode, references, outputs] of [
    ['gpt-image-2-5-flare', 'i2i', 16, 4],
    ['gpt-image-2-5-sunburst', 'i2i', 1, 1],
    ['luma-uni-1', 't2i', 9, 1],
    ['luma-uni-1', 'i2i', 0, 1],
    ['luma-uni-1-max', 'i2i', 8, 1],
  ] as const) {
    const scenario = scenarios.find(row => row.modelId === modelId && row.context.mode === mode
      && row.context.referenceImageCount === references && row.context.durationSec === outputs);
    assert.ok(scenario, `${modelId}/${mode}: refs ${references}, outputs ${outputs}`);
    assert.equal(scenario.selector.referenceImageCount, String(references));
    assert.equal(scenario.selector.durationSec, String(outputs));
    const facts = buildBillingPricingFacts(scenario.context, scenario.context.engine.pricingDetails, 'USD').facts;
    assert.deepEqual(scenario.selector, buildManualTariffScenario(scenario.context, facts).selector);
  }
  assert.ok(scenarios.some(row => row.modelId === 'nano-banana' && row.context.durationSec === 8));
  // Seedream 5.0 Lite (and its 15-image batch) is retired; Seedream 5.0 Flash sells one image per request on Keyvo's
  // official-list CNY rule (not the upstream USD single-image branch, which is 5.5 only), so it keeps its two generic rows.
  assert.ok(!scenarios.some(row => row.modelId === 'seedream'));
  assert.deepEqual(scenarios.filter(row => row.modelId === 'seedream-5-0-flash').map(row => row.context.durationSec), [1, 1]);
  assert.ok(!scenarios.some(row => row.modelId === 'luma-uni-1' && row.context.durationSec !== 1));
  assert.ok(!scenarios.some(row => row.modelId === 'gpt-image-2-5-flare' && (row.context.referenceImageCount ?? 0) > 16));
});

test('Seedream Pro covers all ten submitted sources without changing the original single-source identity', () => {
  const rows = collectSellableManualTariffCoverage().scenarios.filter(row => row.modelId === 'seedream-5-0-pro'
    && row.context.mode === 'i2i');
  assert.equal(rows.length, 10);
  assert.deepEqual(rows.map(row => row.context.referenceImageCount).sort((a, b) => a! - b!), [0,1,2,3,4,5,6,7,8,9]);
  assert.equal(rows.find(row => row.context.referenceImageCount === 0)!.selector.referenceImageCount, undefined);
  assert.equal(rows.find(row => row.context.referenceImageCount === 9)!.selector.referenceImageCount, '9');
  const engine = getFalEngineById('seedream-5-0-pro')!.engine;
  assertChargingCell({engine, mode:'i2i', durationSec:1, resolution:'2K', aspectRatio:'16:9', inputImageCount:10});
});

test('reference bounds retain priced counts and group unpriced counts; unreviewed Wan sources remain unresolved', () => {
  const coverage = collectSellableManualTariffCoverage();
  // HappyHorse 1.0 is retired; HappyHorse 1.1 keeps unpriced reference counts grouped into one cell.
  assert.ok(!coverage.scenarios.some(row => row.modelId === 'happy-horse-1-0'));
  for (const [modelId, max] of [['gemini-omni-flash', 10], ['happy-horse-1-1', 9],
    ['veo-3-1', 3], ['grok-imagine-video-1-5', 7]] as const) {
    const rows = coverage.scenarios.filter(row => row.modelId === modelId && row.context.mode === 'ref2v');
    const priced = rows.some(row => row.selector.referenceImageCount !== undefined || row.selector.inputImageCount !== undefined);
    assert.deepEqual([...new Set(rows.map(row => row.context.referenceImageCount))].sort((a, b) => a! - b!),
      priced ? Array.from({ length: max }, (_, i) => i + 1) : [1]);
    assert.ok(!coverage.gaps.some(gap => gap.modelId === modelId && gap.reason.startsWith('ref2v: reference')));
  }
  assert.ok(!coverage.gaps.some(gap => gap.modelId === 'seedance-2-5' && gap.reason.startsWith('ref2v: reference')));
  assert.ok(!coverage.gaps.some(gap => gap.modelId === 'minimax-h3' && gap.reason.startsWith('ref2v: reference')));
  assert.ok(!coverage.gaps.some(gap => gap.modelId === 'wan-2-6' && gap.reason.startsWith('r2v: reference')));
  assert.ok(coverage.gaps.some(gap => gap.modelId === 'wan-3' && gap.reason.startsWith('ref2v: fractional')));
});

test('legacy Luma loop selectors are covered without inventing loop for edit modes', () => {
  const { scenarios } = collectSellableManualTariffCoverage();
  for (const modelId of ['lumaRay2', 'lumaRay2_flash']) {
    assert.ok(scenarios.some(row => row.modelId === modelId && row.context.mode === 't2v'
      && row.selector.loop === 'true' && row.context.loop === true));
    assert.ok(scenarios.some(row => row.modelId === modelId && row.context.mode === 't2v' && !row.selector.loop));
    assert.ok(!scenarios.some(row => row.modelId === modelId && ['v2v', 'reframe'].includes(row.context.mode!) && row.selector.loop));
  }
});

test('coverage follows all app-published models in 17 families, including the November launch, Keyvo qwen, HappyWan and pricing-hidden legacy variants', () => {
  const coverage = collectSellableManualTariffCoverage();
  const published = listRuntimeModels().filter((model) => model.publication.app.published);
  // 56 before 2026-11-12, plus MiniMax-H3-Max on MiniMax's own API, minus Wan 2.6, Kling 2.5 Turbo and Kling 2.6 Pro
  // (offline on Keyvo 2026-11-13, no mainland route) = 54. The 2026-11-22 upstream sync registers the Seedance 2.5 Flash and
  // Seedream 5.5 launches as app-published (registry-only on Keyvo: not in keyvo-model-allowlist.json, so not offered) and
  // archives Pika's app publication (its model page stays published): 54 + 2 - 1 = 55. The 2026-12 upstream sync adds
  // Kling Image 4.0 (kling-image-v4, family kling; not offered on Keyvo): 55 + 1 = 56. The 2026-12-05 upstream snapshot adds
  // HappyWan Standard and Prime plus Nano Banana 3 (not in the Keyvo allowlist): 56 + 3 = 59.
  // The 2026-12-29 upstream sync adds MAGI-2 and Kling 4.5 Preview (registry only, not in the Keyvo allowlist): 59 + 2 = 61.
  const additions = ['seedance-2-6', 'seedance-2-6-flash'];
  assert.equal(published.filter(model => !additions.includes(model.id)).length, 61);
  for (const id of additions) {
    const count = coverage.scenarios.filter(row => row.modelId === id).length;
    assert.equal(count, published.some(model => model.id === id) ? (id.endsWith('flash') ? 648 : 972) : 0, id);
  }
  for (const id of ['wan-2-6', 'kling-2-5-turbo', 'kling-2-6-pro']) assert.ok(!published.some(model => model.id === id), id);
  assert.ok(published.some(model => model.id === 'minimax-h3-max'));
  for (const id of ['kling-v4-flash', 'gpt-image-2-6-flare', 'gpt-image-2-6-sunburst', 'happywan', 'happywan-prime', 'nano-banana-3', 'magi-2', 'kling-v4-5-preview'])
    assert.ok(published.some(model => model.id === id));
  assert.ok(published.some(model => model.id === 'kling-v4'));
  assert.ok(published.some(model => model.id === 'nano-banana-2-1'));
  assert.equal(coverage.scenarios.filter((scenario) => scenario.modelId === 'flux-3-max').length, 128);
  // Pika is no longer app-published upstream, so its family has no offered model left. HappyWan adds its family: 15 + 1 = 16. MAGI-2 adds the magi family: 17.
  assert.equal(new Set(published.map((model) => model.family)).size, 17);
  assert.deepEqual(new Set(coverage.scenarios.map((scenario) => scenario.modelId)), new Set(published.map((model) => model.id)));
  assert.ok(coverage.scenarios.some((scenario) => scenario.modelId === 'lumaRay2'));
  assert.ok(coverage.scenarios.some((scenario) => scenario.modelId === 'lumaRay2_flash'));
  assert.equal(new Set(coverage.scenarios.map((scenario) => scenario.id)).size, coverage.scenarios.length);
  const pika = listRuntimeModels().find(model => model.id === 'pika-text-to-video');
  assert.ok(pika);
  assert.equal(pika.publication.model.published, true, 'the historical model page remains published');
  assert.equal(pika.publication.app.published, false);
  assert.equal(coverage.scenarios.some(scenario => scenario.modelId === pika.id), false);
  assert.equal(coverage.gaps.some(gap => gap.modelId === pika.id), false, 'an archive is not an unresolved sellable tariff');
  assert.deepEqual(collectSellableManualTariffCoverage({ modelId: pika.id }), { scenarios: [], gaps: [] });

});

test('published Kling4 coverage preserves every qualified source/output timing class', () => {
  const actual = collectSellableManualTariffCoverage({ modelId: 'kling-v4' });
  const qualified = klingV4TariffScenarios();
  assert.equal(actual.scenarios.length, 420);
  assert.deepEqual(new Map(actual.scenarios.map(row => [row.id, row.quantities])),
    new Map(qualified.map(row => [row.id, row.quantities])));
  for (const mode of ['ref2v', 'v2v']) {
    assert.ok(actual.gaps.some(gap => gap.reason.startsWith(`${mode}:`) && gap.reason.includes('continuous')));
  }
});

test('finite price-changing duration, resolution and audio boundaries are distinct; continuous options remain gaps', () => {
  const coverage = collectSellableManualTariffCoverage();
  const seedance = coverage.scenarios.filter((row) => row.modelId === 'seedance-2-5' && row.selector.mode === 't2v');
  assert.ok(seedance.some((row) => row.selector.durationSec === '4' && row.selector.resolution === '480p'));
  assert.ok(seedance.some((row) => row.selector.durationSec === '30' && row.selector.resolution === '1080p'));
  assert.ok(!coverage.scenarios.some((row) => row.modelId === 'seedance-2-0-mini' && row.selector.resolution === '1080p'));
  assert.ok(!coverage.gaps.some((gap) => gap.modelId === 'gpt-image-2' && gap.reason.includes('custom')));
  assert.ok(!coverage.scenarios.some((row) => row.selector.aspectRatio === 'auto'));
  assert.ok(!coverage.gaps.some((gap) => gap.reason.includes('auto aspect')));
  const wanVideo = coverage.scenarios.filter((row) => row.modelId === 'wan-3' && row.selector.mode === 'v2v');
  assert.ok(wanVideo.some((row) => row.selector.inputVideoDurationSec === '1'));
  assert.ok(wanVideo.some((row) => row.selector.inputVideoDurationSec === '15'));
  assert.ok(wanVideo.every((row) => Number(row.selector.durationSec) + Number(row.selector.inputVideoDurationSec) <= 30));
  const omni = coverage.scenarios.filter((row) => row.modelId === 'gemini-omni-flash' && row.selector.mode === 'v2v');
  assert.ok(omni.some((row) => row.selector.inputVideoDurationSec === '3' && row.selector.inheritedDurationSec === '3'));
  assert.ok(coverage.scenarios.filter((row) => row.modelId === 'gemini-omni-flash' && row.selector.mode === 'fl2v')
    .every((row) => row.context.inputImageCount === 2 && row.selector.inputImageCount === '2'));
  // MiniMax-H3-Max on MiniMax's own API prices reference images (0-9, two free) and whole reference-video seconds (0-15),
  // not Fal's open token budget: a complete finite exact domain without a gap.
  const h3Max = coverage.scenarios.filter((row) => row.modelId === 'minimax-h3-max' && row.selector.mode === 'ref2v');
  assert.equal(h3Max.some((row) => row.selector.referenceTokenBudget !== undefined), false);
  assert.deepEqual(new Set(h3Max.map((row) => row.selector.inputVideoDurationSec)),
    new Set([undefined, ...Array.from({ length: 15 }, (_, i) => String(i + 1))]));
  assert.deepEqual(new Set(h3Max.map((row) => row.selector.referenceImageCount)), new Set(Array.from({ length: 10 }, (_, i) => String(i))));
  assert.ok(h3Max.some((row) => row.selector.inputVideoDurationSec === '1' && row.quantities.input_video_seconds === 1));
  assert.equal(h3Max.length, 11 * 2 * 10 * 16);
  assert.ok(!coverage.gaps.some((gap) => gap.modelId === 'minimax-h3-max'));
  // Hailuo 2.3 sells only MiniMax's listed pairs: 768P for 6 or 10 s, 1080P for 6 s.
  for (const modelId of ['minimax-hailuo-2-3', 'minimax-hailuo-2-3-fast']) {
    const hailuo = coverage.scenarios.filter((row) => row.modelId === modelId);
    assert.ok(hailuo.length > 0, modelId);
    assert.ok(hailuo.every((row) => row.selector.resolution !== '1080P' || row.selector.durationSec === '6'), modelId);
    assert.ok(hailuo.some((row) => row.selector.resolution === '768P' && row.selector.durationSec === '10'), modelId);
  }
  const ltx = coverage.scenarios.filter((row) => row.modelId === 'ltx-2-5-fast' && row.selector.mode === 'a2v');
  assert.ok(ltx.some((row) => row.selector.inputAudioDurationSec === '9'));
  assert.ok(coverage.gaps.some((gap) => gap.modelId === 'ltx-2-5-fast' && gap.reason.includes('input audio')));
});

test('effective baseline collector records quote provenance and missing cells without inventing cents', async () => {
  const coverage = collectSellableManualTariffCoverage();
  const selected = coverage.scenarios.slice(0, 2);
  const baseline = await collectEffectiveCustomerTariffBaseline({
    at: '2026-09-29T00:00:00.000Z', registryHash: 'registry-test', databaseIdentity: 'production-matched',
    scenarios: selected,
    quote: async (scenario) => scenario === selected[0]
      ? { totalCents: 123, currency: 'USD', meta: { pricingPolicy: { source: 'database', sourceRuleId: 'db-rule' } } } as PricingSnapshot
      : Promise.reject(new Error('unavailable')),
  });
  assert.equal(baseline.rows.length, 1);
  assert.deepEqual(baseline.rows[0], { scenarioId: selected[0]?.id, customerCents: 123, currency: 'USD', policySource: 'database', ruleId: 'db-rule' });
  assert.deepEqual(baseline.gaps, [selected[1]?.id]);
});
