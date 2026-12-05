import assert from 'node:assert/strict';
import test from 'node:test';
import { listFalEngines } from '../frontend/src/config/falEngines';
import { executeAlibabaKlingImageGeneration } from '../frontend/src/server/images/alibaba-kling-image-execution';
import { AlibabaKlingImageError } from '../frontend/src/server/images/alibaba-kling-image-payload';
import { persistFailedImageGeneration } from '../frontend/src/server/images/image-generation-failure';
import { ImageGenerationExecutionError } from '../frontend/src/server/images/image-generation-error';
import type { PricingSnapshot } from '../frontend/types/engines';

const entry = listFalEngines().find(x => x.id === 'kling-image-v4')!;
const pricing = { totalCents: 4, currency: 'USD' } as PricingSnapshot;
const params: Parameters<typeof executeAlibabaKlingImageGeneration>[0] = {
  billingProductKey: null, characterReferenceCount: 0, combinedImageUrls: [], costBreakdownJson: null,
  effectivePrompt: 'A lantern market', engine: entry.engine, engineEntry: entry, indexable: false, jobId: 'img_kling',
  jobSurface: 'image', limitGenerations: false, maskUrl: null, mode: 't2i', normalizedSeed: null, numImages: 1,
  outputFormat: 'png', priceOnlyReceipts: true, pricing, pricingSnapshotJson: JSON.stringify(pricing), quality: null,
  refundDescription: 'Refund image', resolvedAspectRatio: 'auto', resolution: '2K', thinkingLevel: null,
  userId: 'user_test', vendorAccountId: null, visibility: 'private', watermark: false,
  pendingReceipt: { userId: 'user_test', amountCents: 4, currency: 'USD', description: 'Image', jobId: 'img_kling',
    surface: 'image', billingProductKey: null, snapshot: pricing, applicationFeeCents: null, vendorAccountId: null },
};
const cfg = { apiKey: 'test', baseUrl: 'https://dashscope.aliyuncs.com' };
const done = {
  images: [{ url: 'https://example.com/out.png', mimeType: 'image/png', width: 2048, height: 2048 }],
  usage: { imageCount: 1, resolution: '2k', size: '2048*2048', creditsConsumed: 16, inputImageCount: 0 },
  partial: false, requestId: 'req', taskId: 'task-1',
};

test('Kling Image persists the accepted task ID before polling and completes after owned copy', async () => {
  const events: string[] = [];
  const result = await executeAlibabaKlingImageGeneration(params, {
    getConfig: () => cfg,
    reserveRateSlot: () => events.push('reserve'),
    queryFn: async (sql, values) => { events.push(`persist:${String(values?.[2])}`); return []; },
    createTask: async (_c, payload) => { events.push('create'); assert.equal(payload.model, 'kling/kling-v4-image-generation'); return { taskId: 'task-1', requestId: 'req' }; },
    waitForResult: async (_c, taskId, count) => { events.push(`poll:${taskId}:${count}`); return done; },
    copyOutputs: async input => { events.push('copy'); assert.equal(input.requireOwnedOutput, true); return [{ url: 'https://cdn.example.com/owned.png' }] as never; },
    createThumbnails: async () => ['https://cdn.example.com/thumb.webp'],
    complete: async input => {
      events.push('complete');
      assert.equal(input.providerMode, 'alibaba_kling_image_direct');
      assert.equal(input.providerJobId, 'task-1');
      assert.match(String(input.costBreakdownJson), /"supplier_credits_consumed":16/);
      assert.equal(input.pricing, pricing);
      return { hero: 'x', heroThumb: 'https://cdn.example.com/thumb.webp', renderIdsJson: '[]', storedRenderEntries: [] } as never;
    },
    fail: async () => { assert.fail('must not fail'); },
  });
  assert.equal(result.ok, true);
  assert.equal(result.providerJobId, 'task-1');
  assert.deepEqual(events, ['reserve', 'create', 'persist:task-1', 'poll:task-1:1', 'copy', 'complete']);
});

test('a definitive rejection refunds once through the failure path and never polls', async () => {
  let refunds = 0; let polls = 0;
  await assert.rejects(executeAlibabaKlingImageGeneration(params, {
    getConfig: () => cfg,
    createTask: async () => { throw new AlibabaKlingImageError('Invalid prompt.', 400, { code: 'InvalidParameter' }, true); },
    waitForResult: async () => { polls++; throw new Error('must not poll'); },
    queryFn: async () => [],
    fail: async input => persistFailedImageGeneration(input, {
      queryFn: async () => [],
      recordRefundReceiptFn: async receipt => { refunds++; assert.equal(receipt.amountCents, 4); },
    }),
  }), (e: unknown) => e instanceof ImageGenerationExecutionError && (e as ImageGenerationExecutionError).code === 'alibaba_kling_image_error');
  assert.equal(refunds, 1);
  assert.equal(polls, 0);
});

test('a FAILED task after acceptance is refunded, not left pending', async () => {
  let refunds = 0;
  await assert.rejects(executeAlibabaKlingImageGeneration(params, {
    getConfig: () => cfg,
    createTask: async () => ({ taskId: 'task-2', requestId: null }),
    waitForResult: async () => { throw new AlibabaKlingImageError('content blocked', 502, {}, true); },
    queryFn: async () => [],
    fail: async input => persistFailedImageGeneration(input, {
      queryFn: async () => [],
      recordRefundReceiptFn: async () => { refunds++; },
    }),
  }));
  assert.equal(refunds, 1);
});

test('ambiguity after acceptance keeps the task ID durable, marks pending and never resubmits or refunds', async () => {
  let creates = 0; let refunds = 0;
  const writes: Array<{ sql: string; values?: readonly unknown[] }> = [];
  await assert.rejects(executeAlibabaKlingImageGeneration(params, {
    getConfig: () => cfg,
    createTask: async () => { creates++; return { taskId: 'task-3', requestId: null }; },
    waitForResult: async () => { throw new AlibabaKlingImageError('still running', 504, {}, false); },
    queryFn: async (sql, values) => { writes.push({ sql, values }); return []; },
    fail: async () => { refunds++; throw new Error('must not refund'); },
  }), /reconciliation/);
  assert.equal(creates, 1);
  assert.equal(refunds, 0);
  const pendingWrite = writes.find(write => /status='pending'/.test(write.sql));
  assert.ok(pendingWrite, 'job must be marked pending');
  assert.ok(pendingWrite!.values?.includes('task-3'), 'accepted task ID is kept for reconciliation');
});

test('an ambiguous create (timeout, no task ID) is pending and never resubmitted', async () => {
  let creates = 0;
  await assert.rejects(executeAlibabaKlingImageGeneration(params, {
    getConfig: () => cfg,
    createTask: async () => { creates++; throw new AlibabaKlingImageError('timeout', 504, null, false); },
    queryFn: async () => [],
    fail: async () => { throw new Error('must not refund'); },
  }), /reconciliation/);
  assert.equal(creates, 1);
});
