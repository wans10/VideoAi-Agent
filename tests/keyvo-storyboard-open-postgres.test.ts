import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { NextRequest } from 'next/server';
import { POST as estimateRoute } from '../frontend/app/api/images/estimate/route';
import { isKeyvoHiddenModel, isKeyvoStoryboardToolEngine } from '../frontend/config/keyvo-model-visibility';
import { getFalEngineById } from '../frontend/src/config/falEngines';
import {
  getStoryboardEditOutputConfig, getStoryboardOutputConfig,
} from '../frontend/src/components/tools/storyboard/_lib/storyboard-templates';
import { getDb } from '../frontend/src/lib/db';
import { STORYBOARD_EDIT_SOURCE, STORYBOARD_IMAGE_ENGINE_ID, STORYBOARD_SOURCE } from '../frontend/src/lib/storyboard-pricing';
import { resolveImageGenerationPricingSnapshot } from '../frontend/src/server/images/image-generation-pricing';
import { isKeyvoEngineRefusedForRequest } from '../frontend/src/server/keyvo-engine-access';
import { createPaidGenerationTestSchema, startDisposablePostgres } from './helpers/disposable-postgres';

const engine = getFalEngineById(STORYBOARD_IMAGE_ENGINE_ID)!.engine;

test('only storyboard requests open the administrator-only storyboard engine', async () => {
  assert.equal(isKeyvoStoryboardToolEngine(STORYBOARD_IMAGE_ENGINE_ID), true);
  for (const id of ['gpt-image-2-6-flare', 'gpt-image-2-5-sunburst', 'nano-banana-2', '', null, undefined]) {
    assert.equal(isKeyvoStoryboardToolEngine(id), false, String(id));
  }
  assert.equal(isKeyvoHiddenModel(STORYBOARD_IMAGE_ENGINE_ID), true, 'pages, pricing, sitemap and MCP still hide it');
  assert.equal(await isKeyvoEngineRefusedForRequest(STORYBOARD_IMAGE_ENGINE_ID, undefined, { storyboard: true }), false);
});

// Keyvo keeps app_customer_tariff_state inactive, so these amounts come from the storyboard policy rows and their floor.
test('a customer gets one storyboard price in the estimate and the charge while the tariff state is inactive', async () => {
  const db = await startDisposablePostgres('keyvostoryboard');
  const original = { DATABASE_URL: process.env.DATABASE_URL, NODE_ENV: process.env.NODE_ENV, PRICING_SANDBOX: process.env.PRICING_SANDBOX };
  Object.assign(process.env, { DATABASE_URL: db.databaseUrl, NODE_ENV: 'development', PRICING_SANDBOX: '1' });
  try {
    await createPaidGenerationTestSchema(db.pool);
    for (const migration of ['27_pricing_admin_cockpit.sql', '28_storyboard_pricing_policy.sql',
      '54_customer_tariff_cells.sql', '55_customer_tariff_versions.sql']) {
      await db.pool.query(readFileSync(`neon/migrations/${migration}`, 'utf8'));
    }
    const state = await db.pool.query('SELECT active FROM app_customer_tariff_state');
    assert.equal(state.rows[0]?.active ?? false, false);

    const estimate = async (body: Record<string, unknown>) => {
      const response = await estimateRoute(new NextRequest('http://localhost/api/images/estimate', {
        method: 'POST', body: JSON.stringify({ engineId: STORYBOARD_IMAGE_ENGINE_ID, mode: 'i2i', numImages: 1, ...body }),
      }));
      return { status: response.status, body: await response.json() };
    };
    const charge = async (body: { resolution: string; customImageSize: { width: number; height: number } | null; quality: string },
      source: typeof STORYBOARD_SOURCE | typeof STORYBOARD_EDIT_SOURCE, refs: number, editReferenceSize: { width: number; height: number } | null) =>
      (await resolveImageGenerationPricingSnapshot({
        ...body, engine, mode: 'i2i', durationSec: 1, numImages: 1, complexity: 'high', combinedImageCount: refs, editReferenceSize,
        enableWebSearch: false, billingProductKey: null, billingQuantityMultiplier: 1, jobSurface: 'storyboard', source,
        metadata: source === STORYBOARD_SOURCE ? { storyboard: { role: 'board' } } : null,
        includedKlingFirstFrameParentJobId: null, resolvedAspectRatio: null, trustedQuotedBilling: undefined,
      })).pricing;

    const cents: Record<string, number> = {};
    for (const orientation of ['landscape', 'portrait'] as const) {
      for (const tier of ['hd', '4k', 'ultra'] as const) {
        for (const count of [4, 6, 8] as const) {
          const config = getStoryboardOutputConfig(tier, orientation, 'visual', count);
          const quoted = await estimate({ ...config, source: STORYBOARD_SOURCE, referenceImageCount: 5,
            metadata: { storyboard: { role: 'board' } } });
          assert.equal(quoted.status, 200, JSON.stringify(quoted.body));
          const charged = await charge(config, STORYBOARD_SOURCE, 5, null);
          assert.equal(charged.totalCents, quoted.body.pricing.totalCents);
          assert.equal(charged.currency, quoted.body.pricing.currency);
          const key = `${tier}-${count}`;
          assert.equal(cents[key] ?? charged.totalCents, charged.totalCents, `${key} costs the same in both orientations`);
          cents[key] = charged.totalCents;
        }
      }
    }
    const size = { width: 2048, height: 1152 };
    const edit = getStoryboardEditOutputConfig(size);
    const quotedEdit = await estimate({ ...edit, source: STORYBOARD_EDIT_SOURCE, referenceImageSizes: [size] });
    assert.equal(quotedEdit.status, 200, JSON.stringify(quotedEdit.body));
    cents.edit = (await charge(edit, STORYBOARD_EDIT_SOURCE, 1, size)).totalCents;
    assert.equal(cents.edit, quotedEdit.body.pricing.totalCents);
    // Upstream's reviewed storyboard prices. In the CNY build (8 CNY/USD) an HD board of 4 shots costs CNY 0.96.
    const unit = quotedEdit.body.pricing.currency === 'CNY' ? 8 : 1;
    assert.deepEqual(cents, Object.fromEntries(Object.entries({
      'hd-4': 12, 'hd-6': 15, 'hd-8': 18, '4k-4': 33, '4k-6': 27, '4k-8': 33, 'ultra-4': 123, 'ultra-6': 69, 'ultra-8': 123, edit: 8,
    }).map(([key, amount]) => [key, amount * unit])));

    // The same engine outside the tool is still unknown to customers, and has no price of its own.
    const image = { resolution: '1024x1024', customImageSize: null, quality: 'medium' } as const;
    assert.deepEqual(await estimate({ ...image, referenceImageCount: 1 }), { status: 400, body: { ok: false, error: 'Unknown engine' } });
    assert.equal((await estimate({ engineId: 'gpt-image-2-6-flare', ...image, source: STORYBOARD_SOURCE, referenceImageCount: 1 })).status, 400);
    await assert.rejects(resolveImageGenerationPricingSnapshot({
      ...image, engine, mode: 'i2i', durationSec: 1, numImages: 1, combinedImageCount: 1, enableWebSearch: false,
      billingProductKey: null, billingQuantityMultiplier: 1, jobSurface: 'image', source: STORYBOARD_SOURCE, metadata: null,
      includedKlingFirstFrameParentJobId: null, resolvedAspectRatio: null, trustedQuotedBilling: undefined,
    }), /reviewed GPT Image 2\.6 customer tariff/);
  } finally {
    await getDb().end().catch(() => undefined);
    await db.cleanup();
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
