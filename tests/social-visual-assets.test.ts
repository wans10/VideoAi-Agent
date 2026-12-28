import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { locales } from '../frontend/i18n/locales';
import { BRAND_SOCIAL_IMAGE, homeSocialPreview, modelSocialImage, pageSocialImage, socialPreviewPages } from '../frontend/lib/seo/social-preview-images';
import { readImageDimensions, validateImageDecode } from '../scripts/register-github-asset.mjs';

const root = process.cwd();
const publicRoot = path.join(root, 'frontend/public');
function webpSize(file: string): [number, number] {
  const bytes = readFileSync(path.join(publicRoot, file));
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  assert.equal(bytes.toString('ascii', 12, 16), 'VP8 ');
  return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
}

// Keyvo deviation: the resolver returns Keyvo's own /og PNG cards instead of upstream's MaxVideoAI-branded JPEG edition.
test('every social card Keyvo resolves decodes at 1200 by 630', async () => {
  const paths = new Set([BRAND_SOCIAL_IMAGE]);
  for (const locale of locales) {
    for (const page of socialPreviewPages) paths.add(pageSocialImage(page, locale));
    assert.equal(modelSocialImage('kling-v4', locale), undefined);
  }
  for (const image of paths) {
    const bytes = readFileSync(path.join(publicRoot, image));
    assert.deepEqual(readImageDimensions(bytes), { width: 1200, height: 630, format: 'png' }, image);
    await validateImageDecode(bytes);
  }
});

test('tool previews are real, bounded 1316 by 820 captures with fresh cache keys', () => {
  const source = readFileSync(path.join(root, 'frontend/src/components/tools/landing/tool-workspace-assets.ts'), 'utf8');
  for (const name of ['angle', 'background-removal', 'character-builder', 'upscale']) {
    // Keyvo keeps its own v2 captures of the Chinese interface; upstream's v3/v4 show its English product.
    const file = `/assets/tools/redesign/${name}-workspace-v2.webp`;
    assert.match(source, new RegExp(file.replaceAll('.', '\\.')));
    assert.deepEqual(webpSize(file), [1316, 820], file);
    assert.ok(readFileSync(path.join(publicRoot, file)).byteLength < 150_000, file);
  }
});
