import assert from 'node:assert/strict';
import test from 'node:test';

import {
  isAlibabaDirectEngine,
  resolveAlibabaModelRoute,
} from '../frontend/src/server/video-providers/alibaba-model-studio/model-map';
import { buildAlibabaVideoPayload } from '../frontend/src/server/video-providers/alibaba-model-studio/payload';
import {
  estimateAlibabaProviderCost,
  happyWanListCost,
  HAPPYWAN_BAILIAN_COST_SOURCE,
} from '../frontend/src/server/video-providers/alibaba-model-studio/cost';
import { AlibabaModelStudioError } from '../frontend/src/server/video-providers/alibaba-model-studio/errors';
import { resolveHappyWanBailianMedia } from '../frontend/src/lib/video-routing/happywan-media';
import { estimateAlibabaJobCost } from '../frontend/server/alibaba-job-accounting';
import { isOfficialListPricedEngine } from '../frontend/src/lib/official-list-pricing';

const https = (name: string) => `https://cdn.example.test/${name}`;

function rejects(code: string, run: () => unknown) {
  assert.throws(run, (error: unknown) => error instanceof AlibabaModelStudioError && error.code === code);
}

test('Keyvo routes HappyWan and HappyWan Prime to Bailian for every HappyWan mode without a Fal fallback', () => {
  for (const [engineId, model] of [['happywan', 'happywan'], ['happywan-prime', 'happywan-prime']] as const) {
    assert.equal(isAlibabaDirectEngine(engineId), true);
    for (const mode of ['t2v', 'i2v', 'ref2v', 'v2v', 'extend'] as const) {
      assert.deepEqual(resolveAlibabaModelRoute(engineId, mode), { model, family: 'happywan', mode, fallbackCompatible: false });
    }
    assert.equal(isOfficialListPricedEngine(engineId), true);
  }
});

test('HappyWan Bailian payload follows the official request shape per task type', () => {
  assert.deepEqual(buildAlibabaVideoPayload({
    engineId: 'happywan', mode: 't2v', prompt: ' 月光下的屋顶 ', durationSec: 5, resolution: '720p', aspectRatio: '16:9',
  }), {
    model: 'happywan',
    input: { prompt: '月光下的屋顶' },
    parameters: { reference_task_type: 'auto', resolution: '720P', ratio: '16:9', duration: 5, audio: true, watermark: false },
  });

  const i2v = buildAlibabaVideoPayload({
    engineId: 'happywan-prime', mode: 'i2v', prompt: 'p', durationSec: 10, resolution: '1080p', aspectRatio: 'auto',
    startImageUrl: https('first.png'), endImageUrl: https('last.png'), audioEnabled: false,
  });
  assert.equal(i2v.model, 'happywan-prime');
  assert.deepEqual(i2v.input.media, [{ type: 'first_frame', url: https('first.png') },
    { type: 'last_frame', url: https('last.png') }]);
  assert.equal(i2v.parameters.ratio, 'adaptive');
  assert.equal(i2v.parameters.audio, false);

  const edit = buildAlibabaVideoPayload({
    engineId: 'happywan', mode: 'v2v', prompt: '黏土风格', durationSec: 8, resolution: '480p', aspectRatio: '9:16',
    referenceVideoUrls: [{ url: https('source.mp4'), mimeType: 'video/mp4', durationSec: 8 }],
  });
  assert.equal(edit.parameters.reference_task_type, 'edit');
  assert.equal(edit.parameters.duration, -1);
  assert.equal(edit.parameters.ratio, 'adaptive');

  const extend = buildAlibabaVideoPayload({
    engineId: 'happywan', mode: 'extend', prompt: '向后延长', durationSec: 6, resolution: '1080p', aspectRatio: '16:9',
    referenceVideoUrls: [{ url: https('source.mp4'), durationSec: 5 }],
  });
  assert.deepEqual([extend.parameters.reference_task_type, extend.parameters.duration, extend.parameters.ratio],
    ['extend', 6, 'adaptive']);
});

test('HappyWan reference media keeps images, then videos, then audio in the user order', () => {
  const payload = buildAlibabaVideoPayload({
    engineId: 'happywan-prime', mode: 'ref2v', prompt: '视频1抱着图1', durationSec: 5, resolution: '720p', aspectRatio: '1:1',
    referenceImageUrls: [https('a.png'), https('b.png')],
    referenceVideoUrls: [{ url: https('v1.mp4'), durationSec: 4 }, { url: https('v1.mp4'), durationSec: 4 }],
    referenceAudioUrls: [{ url: https('voice.mp3'), mimeType: 'audio/mpeg' }],
  });
  assert.equal(payload.parameters.reference_task_type, 'reference');
  assert.deepEqual(payload.input.media?.map((item) => [item.type, item.url]), [
    ['reference_image', https('a.png')], ['reference_image', https('b.png')],
    ['reference_video', https('v1.mp4')], ['reference_video', https('v1.mp4')],
    ['reference_audio', https('voice.mp3')],
  ]);
});

test('HappyWan Bailian payload rejects requests the official API refuses', () => {
  const base = { engineId: 'happywan', prompt: 'p', durationSec: 5, resolution: '720p' };
  rejects('ALIBABA_PROMPT_REQUIRED', () => buildAlibabaVideoPayload({ ...base, mode: 't2v', prompt: ' ' }));
  rejects('ALIBABA_MODEL_MODE_UNSUPPORTED', () => buildAlibabaVideoPayload({ ...base, mode: 't2v', startImageUrl: https('a.png') }));
  rejects('ALIBABA_FIRST_FRAME_REQUIRED', () => buildAlibabaVideoPayload({ ...base, mode: 'i2v' }));
  rejects('ALIBABA_FRAME_REFERENCE_CONFLICT', () => buildAlibabaVideoPayload({
    ...base, mode: 'i2v', startImageUrl: https('a.png'), referenceImageUrls: [https('b.png')],
  }));
  rejects('ALIBABA_REFERENCE_REQUIRED', () => buildAlibabaVideoPayload({ ...base, mode: 'ref2v' }));
  rejects('ALIBABA_SOURCE_VIDEO_REQUIRED', () => buildAlibabaVideoPayload({
    ...base, mode: 'extend', referenceImageUrls: [https('a.png')],
  }));
  rejects('ALIBABA_REFERENCE_URL_INVALID', () => buildAlibabaVideoPayload({
    ...base, mode: 'ref2v', referenceImageUrls: ['http://cdn.example.test/a.png'],
  }));
  rejects('ALIBABA_REFERENCE_DURATION_EXCEEDED', () => buildAlibabaVideoPayload({
    ...base, mode: 'ref2v', referenceVideoUrls: [{ url: https('a.mp4'), durationSec: 30 }, { url: https('b.mp4'), durationSec: 20 }],
  }));
  rejects('ALIBABA_REFERENCE_DURATION_INVALID', () => buildAlibabaVideoPayload({
    ...base, mode: 'ref2v', referenceVideoUrls: [{ url: https('a.mp4'), durationSec: 1 }],
  }));
  rejects('ALIBABA_REFERENCE_VIDEO_UNSUPPORTED', () => buildAlibabaVideoPayload({
    ...base, mode: 'ref2v', referenceVideoUrls: [{ url: https('a.webm'), mimeType: 'video/webm' }],
  }));
  rejects('ALIBABA_REFERENCE_LIMIT_EXCEEDED', () => buildAlibabaVideoPayload({
    ...base, mode: 'ref2v', referenceAudioUrls: Array.from({ length: 11 }, (_, index) => https(`${index}.mp3`)),
  }));
});

test('HappyWan Bailian media resolver puts the edit source first and keeps repeated clips', () => {
  const media = resolveHappyWanBailianMedia({
    engineId: 'happywan', mode: 'extend', prompt: 'p',
    inputs: [
      { slotId: 'reference_video_urls', url: https('extra.mp4'), kind: 'video', type: 'video/mp4', durationSec: 3 },
      { slotId: 'video_url', url: https('source.mp4'), kind: 'video', type: 'video/mp4', durationSec: 5 },
    ],
  } as never);
  assert.deepEqual(media.referenceVideos.map((video) => video.url), [https('source.mp4'), https('extra.mp4')]);
  assert.equal(media.inputVideoDurationSec, 8);

  const t2v = resolveHappyWanBailianMedia({ engineId: 'happywan', mode: 't2v', prompt: 'p', inputs: [] } as never);
  assert.equal(t2v.inputVideoDurationSec, 0);
  assert.deepEqual(t2v.referenceVideos, []);
});

test('HappyWan Bailian list cost uses the cn-beijing input and output rates at 8 CNY per USD', () => {
  // happywan 720P: 0.6 CNY/s for input and output; prime 1080P: input 1.08, output 1.8 CNY/s.
  assert.deepEqual(happyWanListCost('happywan', '720p', 6, 6), {
    providerCostUnits: 12, providerCostUsd: 0.9, source: HAPPYWAN_BAILIAN_COST_SOURCE,
  });
  assert.equal(happyWanListCost('happywan-prime', '1080P', 10, 5).providerCostUsd, 2.475);
  assert.equal(happyWanListCost('happywan-prime', '480p', 0, 5).providerCostUsd, 0.28125);
  assert.equal(happyWanListCost('happywan', '4k', 0, 5).providerCostUsd, null);
  assert.equal(happyWanListCost('happywan', '720p', null, 5).providerCostUsd, null);
  assert.equal(estimateAlibabaProviderCost({
    engineId: 'happywan', mode: 't2v', resolution: '1080p', durationSec: 10, inputVideoDurationSec: 0,
  } as never).providerCostUsd, 1.5);
});

test('HappyWan job accounting prefers Bailian usage and falls back to verified durations', () => {
  const job = {
    engine_id: 'happywan-prime', duration_sec: 5,
    settings_snapshot: { mode: 'ref2v', resolution: '720p' },
    pricing_snapshot: { meta: { input_video_duration_sec: 10 } },
  };
  const fromUsage = estimateAlibabaJobCost(job, {
    raw: { usage: { input_video_duration: 8, output_video_duration: 5, SR: 720 } },
  } as never);
  assert.equal(fromUsage.status, 'list_estimate_from_provider_usage');
  assert.equal(fromUsage.providerCostUsd, (8 * 0.54 + 5 * 0.9) / 8);
  assert.deepEqual([fromUsage.inputVideoDurationSec, fromUsage.outputVideoDurationSec], [8, 5]);

  const verified = estimateAlibabaJobCost(job);
  assert.equal(verified.status, 'list_estimate_from_verified_durations');
  assert.equal(verified.providerCostUsd, (10 * 0.54 + 5 * 0.9) / 8);

  const textOnly = estimateAlibabaJobCost({ ...job, settings_snapshot: { mode: 't2v', resolution: '480p' } });
  assert.equal(textOnly.inputVideoDurationSec, 0);
  assert.equal(textOnly.providerCostUsd, (5 * 0.45) / 8);
});
