import assert from 'node:assert/strict';
import test from 'node:test';
import { getAlibabaKlingImageConfig, createAlibabaKlingImageTask, waitForAlibabaKlingImageResult, reserveAlibabaKlingImageRateSlot, KLING_IMAGE_BUSY_MESSAGE } from '../frontend/src/server/images/alibaba-kling-image-client';
import { AlibabaKlingImageError } from '../frontend/src/server/images/alibaba-kling-image-payload';
import { ImageGenerationExecutionError } from '../frontend/src/server/images/image-generation-error';

const config = { apiKey: 'test-key', baseUrl: 'https://dashscope.aliyuncs.com' };
const payload = { model: 'kling/kling-v4-image-generation', input: { messages: [] }, parameters: {} };
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const image = (n: number) => ({ type: 'image', image: `https://cdn.example.com/out-${n}.png` });
const succeeded = (images: number, requested: number, credits = 16 * requested) => ({
  request_id: 'req-done',
  output: { task_status: 'SUCCEEDED', finished: true, choices: [{ finish_reason: 'stop', message: { content: Array.from({ length: images }, (_, i) => image(i + 1)) } }] },
  usage: { image_count: images, SR: '2k', size: '2048*2048', credits_consumed: credits, input_image_count: 0 },
});

test('config accepts only the Beijing endpoint and region', () => {
  assert.deepEqual(getAlibabaKlingImageConfig({ ALIBABA_MODEL_STUDIO_API_KEY: 'k' }).baseUrl, 'https://dashscope.aliyuncs.com');
  assert.throws(() => getAlibabaKlingImageConfig({}), (e: unknown) => e instanceof ImageGenerationExecutionError);
  assert.throws(() => getAlibabaKlingImageConfig({ ALIBABA_MODEL_STUDIO_API_KEY: 'k', ALIBABA_MODEL_STUDIO_REGION: 'ap-southeast-1' }),
    (e: unknown) => e instanceof ImageGenerationExecutionError && (e as ImageGenerationExecutionError).code === 'alibaba_kling_image_region_mismatch');
  assert.throws(() => getAlibabaKlingImageConfig({ ALIBABA_MODEL_STUDIO_API_KEY: 'k', ALIBABA_MODEL_STUDIO_BASE_URL: 'https://dashscope-intl.aliyuncs.com' }),
    (e: unknown) => e instanceof ImageGenerationExecutionError);
});

test('create is async, sends the mandatory header and returns the task ID', async () => {
  let headers: Record<string, string> = {}; let url = '';
  const accepted = await createAlibabaKlingImageTask(config, payload, async (input, init) => {
    url = String(input); headers = init?.headers as Record<string, string>;
    return json(200, { output: { task_status: 'PENDING', task_id: 'task-abc_1' }, request_id: 'req-1' });
  });
  assert.equal(url, 'https://dashscope.aliyuncs.com/api/v1/services/aigc/image-generation/generation');
  assert.equal(headers['X-DashScope-Async'], 'enable');
  assert.deepEqual(accepted, { taskId: 'task-abc_1', requestId: 'req-1' });
});

test('create rejections: 429 and coded 4xx are definitive, timeouts and 5xx are ambiguous', async () => {
  const reject = (status: number, body: unknown) => createAlibabaKlingImageTask(config, payload, async () => json(status, body));
  await assert.rejects(reject(429, { code: 'Throttling.RateQuota' }), (e: unknown) => e instanceof AlibabaKlingImageError && e.definitiveRejection && e.message === KLING_IMAGE_BUSY_MESSAGE);
  await assert.rejects(reject(400, { code: 'InvalidParameter', message: 'bad' }), (e: unknown) => e instanceof AlibabaKlingImageError && e.definitiveRejection);
  await assert.rejects(reject(500, { code: 'InternalError' }), (e: unknown) => e instanceof AlibabaKlingImageError && !e.definitiveRejection);
  await assert.rejects(createAlibabaKlingImageTask(config, payload, async () => { throw new DOMException('aborted', 'TimeoutError'); }),
    (e: unknown) => e instanceof Error && !(e as AlibabaKlingImageError).definitiveRejection);
  // A 200 without a task ID may still have created a task, so it is not a definitive rejection.
  await assert.rejects(reject(200, { output: { task_status: 'PENDING' } }), (e: unknown) => e instanceof AlibabaKlingImageError && !e.definitiveRejection);
});

test('rate slot reservation blocks a full window before the paid call', () => {
  assert.throws(() => reserveAlibabaKlingImageRateSlot(() => ({ ok: false, retryAfterMs: 1000 })), (e: unknown) => e instanceof AlibabaKlingImageError && e.definitiveRejection);
  assert.doesNotThrow(() => reserveAlibabaKlingImageRateSlot(() => ({ ok: true })));
});

function clock() {
  let t = 0;
  return { now: () => t, sleep: async (ms: number) => { t += ms; } };
}

test('poll loop returns a partial series with supplier usage and keeps polling through running states', async () => {
  const states = [
    { output: { task_status: 'PENDING' } }, { output: { task_status: 'RUNNING' } },
    succeeded(2, 4, 32),
  ];
  let polls = 0; let path = '';
  const result = await waitForAlibabaKlingImageResult(config, 'task-1', 4, {
    ...clock(), intervalMs: 5_000,
    fetchFn: async (input) => { path = String(input); return json(200, states[Math.min(polls++, states.length - 1)]); },
  });
  assert.equal(polls, 3);
  assert.equal(path, 'https://dashscope.aliyuncs.com/api/v1/tasks/task-1');
  assert.equal(result.partial, true);
  assert.equal(result.images.length, 2);
  assert.equal(result.usage.creditsConsumed, 32);
  assert.equal(result.usage.imageCount, 2);
  assert.equal(result.usage.resolution, '2k');
  assert.deepEqual([result.images[0].width, result.images[0].height], [2048, 2048]);
});

test('poll loop treats FAILED and CANCELED as definitive and transport errors as retryable', async () => {
  await assert.rejects(waitForAlibabaKlingImageResult(config, 't', 1, { ...clock(), intervalMs: 1,
    fetchFn: async () => json(200, { output: { task_status: 'FAILED', message: 'content blocked' } }) }),
    (e: unknown) => e instanceof AlibabaKlingImageError && e.definitiveRejection && /content blocked/.test(e.message));
  let calls = 0;
  const ok = await waitForAlibabaKlingImageResult(config, 't', 1, { ...clock(), intervalMs: 1,
    fetchFn: async () => { calls++; if (calls === 1) throw new TypeError('fetch failed'); return json(200, succeeded(1, 1, 16)); } });
  assert.equal(calls, 2);
  assert.equal(ok.images.length, 1);
});

test('poll timeout and UNKNOWN are ambiguous (not definitive) so the job is never refunded blindly', async () => {
  await assert.rejects(waitForAlibabaKlingImageResult(config, 't', 1, { ...clock(), intervalMs: 5_000, timeoutMs: 20_000,
    fetchFn: async () => json(200, { output: { task_status: 'RUNNING' } }) }),
    (e: unknown) => e instanceof AlibabaKlingImageError && !e.definitiveRejection && e.status === 504);
  await assert.rejects(waitForAlibabaKlingImageResult(config, 't', 1, { ...clock(), intervalMs: 1,
    fetchFn: async () => json(200, { output: { task_status: 'UNKNOWN' } }) }),
    (e: unknown) => e instanceof AlibabaKlingImageError && !e.definitiveRejection);
});

test('a SUCCEEDED task without usable images is not treated as a definitive failure', async () => {
  await assert.rejects(waitForAlibabaKlingImageResult(config, 't', 1, { ...clock(), intervalMs: 1,
    fetchFn: async () => json(200, { output: { task_status: 'SUCCEEDED', choices: [{ message: { content: [] } }] } }) }),
    (e: unknown) => e instanceof AlibabaKlingImageError && !e.definitiveRejection);
});
