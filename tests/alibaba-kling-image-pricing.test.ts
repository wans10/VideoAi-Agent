import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateAlibabaKlingImageCost, resolveKlingImageV4Provider, usesAlibabaBailianKlingImage } from '../frontend/src/lib/image/alibaba-kling-image';
import { resolveImageProviderSelection } from '../frontend/src/server/images/image-provider-routing';
import { listFalEngines } from '../frontend/src/config/falEngines';
import { isKeyvoHiddenModelForViewer, isKeyvoOfferedEngine, keyvoEngineTier } from '../frontend/config/keyvo-model-visibility';
import { isOfficialListPricedEngine, resolveOfficialListCompatibilityProfile } from '../frontend/src/lib/official-list-pricing';
import type { EngineCaps } from '../frontend/types/engines';

const bailian = { KLING_IMAGE_V4_PROVIDER: 'alibaba_bailian', ALIBABA_MODEL_STUDIO_API_KEY: 'k' };

test('official list maths: 1 image 2K without references', () => {
  const cost = calculateAlibabaKlingImageCost({ resolution: '2K', mode: 't2i', numImages: 1 });
  assert.equal(cost.totalCredits, 16);
  assert.equal(cost.supplierCny, 0.4);
  assert.equal(cost.supplierUsdCents, 5);
  assert.equal(cost.customerExactCny, 0.32);
  assert.equal(cost.customerUsdCents, 4);
  assert.equal(cost.customerCny, 0.32);
  assert.equal(cost.resultType, 'single');
});

test('1 image 4K with 3 references: 26.4 credits, customer 0.8 x official list rounded to the nearest USD cent', () => {
  const cost = calculateAlibabaKlingImageCost({ resolution: '4K', mode: 'i2i', referenceImageCount: 3, numImages: 1 });
  assert.equal(cost.totalCredits, 26.4);
  assert.equal(Math.round(cost.supplierCny * 1000) / 1000, 0.66);
  assert.equal(Math.round(cost.supplierUsdCents * 100) / 100, 8.25);
  assert.equal(Math.round(cost.customerExactCny * 1000) / 1000, 0.528);
  assert.equal(cost.customerUsdCents, 7);
  assert.equal(cost.customerCny, 0.56);
});

test('series of 4 at 2K: 64 credits, supplier 1.60 CNY, customer 1.28 CNY', () => {
  const cost = calculateAlibabaKlingImageCost({ resolution: '2K', mode: 't2i', numImages: 4 });
  assert.equal(cost.totalCredits, 64);
  assert.equal(cost.supplierCny, 1.6);
  assert.equal(cost.resultType, 'series');
  assert.equal(cost.customerExactCny, 1.28);
  assert.equal(cost.customerCny, 1.28);
});

test('invalid quote inputs fail before pricing', () => {
  assert.throws(() => calculateAlibabaKlingImageCost({ resolution: '1K', mode: 't2i', numImages: 1 }), /resolution/);
  assert.throws(() => calculateAlibabaKlingImageCost({ resolution: '2K', mode: 't2i', numImages: 11 }), /1–10/);
  assert.throws(() => calculateAlibabaKlingImageCost({ resolution: '2K', mode: 't2i', referenceImageCount: 1, numImages: 1 }), /no references/);
  assert.throws(() => calculateAlibabaKlingImageCost({ resolution: '2K', mode: 'i2i', referenceImageCount: 0, numImages: 1 }), /1–10/);
});

test('provider switch: fal by default, bailian explicitly, anything else throws (fail closed)', () => {
  assert.equal(resolveKlingImageV4Provider({}), 'fal');
  assert.equal(resolveKlingImageV4Provider({ KLING_IMAGE_V4_PROVIDER: ' ALIBABA_BAILIAN ' }), 'alibaba_bailian');
  assert.equal(usesAlibabaBailianKlingImage('kling-image-v4', bailian), true);
  assert.equal(usesAlibabaBailianKlingImage('kling-image-v4', {}), false);
  assert.equal(usesAlibabaBailianKlingImage('qwen-image-3-0', bailian), false);
  assert.throws(() => resolveKlingImageV4Provider({ KLING_IMAGE_V4_PROVIDER: 'fal_queue' }), /must be/);
});

test('image routing: Keyvo bailian selects the direct provider; upstream fal keeps the Fal path', () => {
  const engine = listFalEngines().find(x => x.id === 'kling-image-v4')!.engine as EngineCaps;
  const direct = resolveImageProviderSelection(engine, bailian as NodeJS.ProcessEnv);
  assert.equal(direct.kind, 'direct');
  if (direct.kind === 'direct') {
    assert.equal(direct.engine.providerMeta?.provider, 'alibaba_kling_image');
    assert.equal(direct.engine.providerMeta?.modelSlug, 'kling/kling-v4-image-generation');
  }
  const upstream = resolveImageProviderSelection(engine, {} as NodeJS.ProcessEnv);
  assert.notEqual(upstream.kind, 'direct');
  assert.equal(engine.providerMeta?.provider, 'fal');
  assert.throws(() => resolveImageProviderSelection(engine, { KLING_IMAGE_V4_PROVIDER: 'nope' } as NodeJS.ProcessEnv));
});

test('Keyvo offers kling-image-v4 to customers at public tier; the official-list rule covers it', () => {
  assert.equal(isKeyvoOfferedEngine('kling-image-v4'), true);
  assert.equal(keyvoEngineTier('kling-image-v4'), 'public');
  assert.equal(isKeyvoHiddenModelForViewer('kling-image-v4', { isAdmin: false }), false);
  assert.equal(isOfficialListPricedEngine('kling-image-v4'), true);
  assert.equal(resolveOfficialListCompatibilityProfile('kling-image-v4', 'standard'), 'official-list-80');
});
