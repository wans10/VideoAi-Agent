import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAlibabaKlingImagePayload, AlibabaKlingImageError } from '../frontend/src/server/images/alibaba-kling-image-payload';

const base = { prompt: 'A lantern market', mode: 't2i' as const, imageUrls: [], resolution: '2K', aspectRatio: null, numImages: 1 };
const refs = (n: number) => Array.from({ length: n }, (_, i) => `https://cdn.example.com/ref-${i + 1}.png`);

test('single text-to-image request uses the documented Bailian contract without image_type', () => {
  const payload = buildAlibabaKlingImagePayload(base);
  assert.equal(payload.model, 'kling/kling-v4-image-generation');
  assert.deepEqual(payload.input.messages[0].content, [{ text: 'A lantern market' }]);
  assert.deepEqual(payload.parameters, { result_type: 'single', n: 1, aspect_ratio: 'auto', resolution: '2k', watermark: false });
  assert.equal('image_type' in payload.parameters, false);
  assert.equal('element_list' in payload.input, false);
});

test('series request sends series_amount and never n', () => {
  const payload = buildAlibabaKlingImagePayload({ ...base, numImages: 4, resolution: '4K', aspectRatio: '16:9' });
  assert.deepEqual(payload.parameters, { result_type: 'series', series_amount: 4, aspect_ratio: '16:9', resolution: '4k', watermark: false });
});

test('editing sends up to ten HTTPS references after the text item', () => {
  const payload = buildAlibabaKlingImagePayload({ ...base, mode: 'i2i', imageUrls: refs(3) });
  const content = payload.input.messages[0].content;
  assert.equal(content.length, 4);
  assert.deepEqual(content[0], { text: 'A lantern market' });
  assert.deepEqual(content.slice(1), refs(3).map(image => ({ image })));
  assert.throws(() => buildAlibabaKlingImagePayload({ ...base, mode: 'i2i', imageUrls: refs(11) }), AlibabaKlingImageError);
  assert.throws(() => buildAlibabaKlingImagePayload({ ...base, mode: 'i2i', imageUrls: [] }), /1–10 reference/);
});

test('text-to-image rejects references and reference URLs must be credential-free HTTPS', () => {
  assert.throws(() => buildAlibabaKlingImagePayload({ ...base, imageUrls: refs(1) }), /no reference/);
  assert.throws(() => buildAlibabaKlingImagePayload({ ...base, mode: 'i2i', imageUrls: ['http://cdn.example.com/a.png'] }), /HTTPS/);
  assert.throws(() => buildAlibabaKlingImagePayload({ ...base, mode: 'i2i', imageUrls: ['https://user:pw@cdn.example.com/a.png'] }), /HTTPS/);
});

test('count, resolution, aspect ratio and prompt limits fail before any provider call', () => {
  assert.throws(() => buildAlibabaKlingImagePayload({ ...base, numImages: 0 }), /1–10/);
  assert.throws(() => buildAlibabaKlingImagePayload({ ...base, numImages: 11 }), /1–10/);
  assert.throws(() => buildAlibabaKlingImagePayload({ ...base, resolution: '1K' }), /resolution/);
  assert.throws(() => buildAlibabaKlingImagePayload({ ...base, aspectRatio: '5:4' }), /aspect ratio/);
  assert.throws(() => buildAlibabaKlingImagePayload({ ...base, prompt: '   ' }), /Prompt is required/);
  assert.throws(() => buildAlibabaKlingImagePayload({ ...base, prompt: '灯'.repeat(21_001) }), /21000/);
  assert.equal(buildAlibabaKlingImagePayload({ ...base, prompt: '灯'.repeat(21_000) }).input.messages[0].content[0].text.length, 21_000);
  assert.throws(() => buildAlibabaKlingImagePayload({ ...base, prompt: 'a'.repeat(50_001) }), /50000/);
});
