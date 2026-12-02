import assert from 'node:assert/strict';
import test from 'node:test';
import { estimateAlibabaJobCost, readPurchaseFacts } from '../frontend/server/alibaba-job-accounting';
import { normalizeAlibabaTask } from '../frontend/src/server/video-providers/alibaba-model-studio/response';

// Keyvo 2026-11-13: job cost bookkeeping uses the Bailian cn-beijing list (Wan 3 1080p CNY 1.2/s = USD 0.15/s);
// formerly the Singapore list (USD 0.20/s). Units, statuses and duration logic are unchanged.
const job = { engine_id: 'wan-3', duration_sec: 10,
  settings_snapshot: { inputMode: 'ref2v', core: { resolution: '1080p' } },
  pricing_snapshot: { totalCents: 1200, meta: { input_video_duration_sec: 5 } } };
const task = (usage?: object) => normalizeAlibabaTask({ output: { task_id: 'task', task_status: 'SUCCEEDED', video_url: 'https://provider.invalid/video.mp4' }, ...(usage ? { usage } : {}) });

test('missing Alibaba usage preserves the trusted input plus output cost instead of dropping the source', () => {
  const cost = estimateAlibabaJobCost(job, task());
  assert.equal(cost.providerCostUnits, 15);
  assert.equal(cost.providerCostUsd, 2.25);
  assert.equal(cost.inputVideoDurationSec, 5);
  assert.equal(cost.outputVideoDurationSec, 10);
  assert.equal(cost.status, 'list_estimate_from_verified_durations');
  assert.equal(job.pricing_snapshot.totalCents, 1200);
});

test('partial provider duration uses verified source metadata; complete usage overrides forecast', () => {
  const partial = estimateAlibabaJobCost(job, task({ output_video_duration: 9 }));
  assert.equal(partial.providerCostUnits, 14);
  assert.equal(partial.providerCostUsd, 2.1);
  const complete = estimateAlibabaJobCost(job, task({ input_video_duration: 4.5, output_video_duration: 9.5 }));
  assert.equal(complete.providerCostUnits, 14);
  assert.equal(complete.status, 'list_estimate_from_provider_usage');
  const aggregate = estimateAlibabaJobCost(job, task({ duration: 16, input_video_duration: 5, output_video_duration: 10 }));
  assert.equal(aggregate.providerCostUnits, 16);
  assert.equal(aggregate.providerCostUsd, 2.4);
});

test('unknown source duration has no invented supplier total; no-video modes and aggregate usage remain priceable', () => {
  const unknown = { ...job, pricing_snapshot: {} };
  for (const usage of [undefined, { output_video_duration: 10 }]) {
    const cost = estimateAlibabaJobCost(unknown, task(usage));
    assert.equal(cost.providerCostUsd, null);
    assert.equal(cost.providerCostUnits, null);
    assert.equal(cost.status, 'list_estimate_unavailable');
  }
  assert.equal(estimateAlibabaJobCost(unknown, task({ duration: 15 })).providerCostUsd, 2.25);
  const noVideo = { ...unknown, settings_snapshot: { inputMode: 't2v', core: { resolution: '1080p' } } };
  assert.equal(estimateAlibabaJobCost(noVideo, task()).providerCostUsd, 1.5);
  const fractional = { ...job, pricing_snapshot: { meta: { input_video_duration_sec: 4.25 } } };
  assert.equal(estimateAlibabaJobCost(fractional, task()).providerCostUsd, 2.1375);
});

test('Wan uses the supplier resolution and seconds for list cost even with an incomplete job snapshot', () => {
  const incomplete = { ...job, duration_sec: 5, settings_snapshot: null, pricing_snapshot: null };
  // Keyvo: Bailian cn-beijing list (480p USD 0.0375/s Standard, 0.05625/s Prime at 8 CNY/USD).
  for (const [engine, expected] of [['wan-3', 0.1875], ['wan-3-prime', 0.28125]] as const) {
    const result = estimateAlibabaJobCost({ ...incomplete, engine_id: engine },
      task({ SR: 480, duration: 5, input_video_duration: 0, output_video_duration: 5 }));
    assert.equal(result.providerCostUsd, expected);
    assert.equal(result.status, 'list_estimate_from_provider_usage');
  }
  const partial = task({ SR: '1080P', input_video_duration: 10, output_video_duration: 10 });
  const result = estimateAlibabaJobCost(incomplete, partial);
  assert.equal(result.providerCostUsd, 3);
  assert.equal(result.inputVideoDurationSec, 10);
});

test('a missing usage record falls back to the serving request then saved job facts', () => {
  const facts = readPurchaseFacts(job, { mode: 'v2v', resolution: '480P', inputVideoDurationSec: 10 }, {});
  const result = estimateAlibabaJobCost(job, task(), facts);
  assert.equal(facts.resolutionSource, 'provider_request');
  assert.equal(result.providerCostUsd, 0.75);
  assert.equal(result.status, 'list_estimate_from_verified_durations');
  assert.equal(readPurchaseFacts(job).resolutionSource, 'job_settings');
});

test('missing resolution, an unpriced provider tier, or unknown source seconds never invents a supplier amount', () => {
  const incomplete = { ...job, settings_snapshot: null, pricing_snapshot: null };
  const missing = estimateAlibabaJobCost(incomplete, task({ duration: 20 }));
  assert.equal(missing.providerCostUnits, 20);
  assert.equal(missing.providerCostUsd, null);
  assert.equal(missing.status, 'list_estimate_unavailable');
  assert.equal(estimateAlibabaJobCost(job, task({ SR: 2160, duration: 20 })).providerCostUsd, null);
  assert.equal(estimateAlibabaJobCost(incomplete, task({ SR: 480, output_video_duration: 5 })).providerCostUsd, null);
});
