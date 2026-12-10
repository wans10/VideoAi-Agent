import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { getModelPageTemplateConfig } from '../frontend/app/(localized)/[locale]/(marketing)/models/[slug]/_lib/model-page-template-registry.ts';
import { listFalEngines } from '../frontend/src/config/falEngines.ts';
import { buildModelDecisionDataFromContent } from './helpers/model-decision-content.ts';

const REGISTRY = JSON.parse(
  readFileSync(path.join(process.cwd(), 'frontend', 'config', 'model-registry.json'), 'utf8'),
) as { models: Array<{ slug: string; category: string; publication: { model: { published: boolean } } }> };
const LOCALES = ['en', 'fr', 'es'] as const;
const CONTENT_ROOT = path.join(process.cwd(), 'content', 'models');
const NEW_DECISION_SLUGS = ['kling-image-v4', 'nano-banana-lite', 'seedream-5-0-pro', 'seedream-5-0-flash', 'seedream-5-5'] as const;
const IMAGE_SLUGS = REGISTRY.models
  .filter((model) => model.category === 'image' && model.publication.model.published)
  .map((model) => model.slug)
  .sort();

function readDocument(locale: (typeof LOCALES)[number], slug: string) {
  return JSON.parse(readFileSync(path.join(CONTENT_ROOT, locale, `${slug}.json`), 'utf8')) as {
    seo?: { title?: string; description?: string };
    decision?: { modelSlug?: string; meta?: { title?: string; description?: string } };
  };
}

test('all fifteen published image models own localized decision content', () => {
  // Upstream publishes its image model pages minus Seedream 5.0 Lite (retired by Keyvo, owner decision 2026-11-11). Keyvo
  // keeps the Seedream 5.0 Flash and Seedream 5.5 model pages unpublished (offered in the app only, no zh content;
  // 2026-11-22 decisions), so 13 remain published; the 2026-12 upstream sync adds Kling Image 4.0 (kling-image-v4) and the 2026-12-10 sync adds Nano Banana 3 (registry-published; hidden on Keyvo's app surfaces): 15.
  assert.equal(IMAGE_SLUGS.length, 15);
  assert.ok(IMAGE_SLUGS.includes('kling-image-v4'));
  assert.equal(IMAGE_SLUGS.includes('seedream'), false);
  assert.equal(IMAGE_SLUGS.includes('seedream-5-5'), false);

  for (const slug of IMAGE_SLUGS) {
    const engine = listFalEngines().find((candidate) => candidate.modelSlug === slug);
    assert.ok(engine, `${slug} engine`);

    for (const locale of LOCALES) {
      const document = readDocument(locale, slug);
      assert.ok(document.decision, `${slug}/${locale} decision content`);
      assert.equal(document.decision.modelSlug, slug);
      assert.ok(buildModelDecisionDataFromContent({ engine, locale }), `${slug}/${locale} decision data`);
    }
  }
});

test('new image decision metadata exactly preserves current localized SEO', () => {
  for (const slug of NEW_DECISION_SLUGS) {
    const engine = listFalEngines().find((candidate) => candidate.modelSlug === slug);
    const template = getModelPageTemplateConfig(slug);
    assert.ok(engine, `${slug} engine`);
    assert.ok(template, `${slug} template`);

    for (const locale of LOCALES) {
      const document = readDocument(locale, slug);
      const decision = buildModelDecisionDataFromContent({ engine, locale });
      assert.ok(decision, `${slug}/${locale} decision data`);
      const metadata = { title: document.seo?.title, description: document.seo?.description };
      assert.deepEqual(document.decision?.meta, metadata, `${slug}/${locale} metadata`);
      assert.deepEqual(decision.meta, metadata, `${slug}/${locale} builder metadata`);
      assert.deepEqual(
        decision.pricing.scenarios.map((scenario) => scenario.id),
        template.pricing.presets.map((preset) => preset.id),
        `${slug}/${locale} pricing scenario ids`
      );
    }
  }
});
