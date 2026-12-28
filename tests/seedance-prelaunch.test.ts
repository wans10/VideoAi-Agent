import assert from 'node:assert/strict';
import fs from 'node:fs';
import { isKeyvoHiddenModel, isKeyvoVisibleFamily } from '../frontend/config/keyvo-model-visibility';
import path from 'node:path';
import test from 'node:test';

import { MARKETING_FOOTER_EXAMPLES, MARKETING_NAV_COMPARE, MARKETING_NAV_EXAMPLES, MARKETING_NAV_MODELS } from '../frontend/config/navigation.ts';
import { getRuntimeModelById } from '../frontend/config/model-runtime.ts';
import { getModelFamilyDefinition } from '../frontend/config/model-families.ts';
import { getPublishedComparisonSlugs, getHubEngines } from '../frontend/lib/compare-hub/data.ts';
import { orderExamplesHubFamilyIds } from '../frontend/lib/examples/familyOrder.ts';
import { normalizeHomepageAdminPriceLabel } from '../frontend/lib/homepage-price-label.ts';
import { CUSTOMER_CURRENCY } from '../frontend/src/lib/customer-currency.ts';
import { normalizeFalDurationValueForModel } from '../frontend/src/lib/fal.ts';
import { getVisibleAssetSlotCount, getVisibleAssetSlots } from '../frontend/lib/asset-slot-layout.ts';
import { getHappyHorseAssetState, getUnifiedHappyHorseMode } from '../frontend/lib/happy-horse-workflow.ts';
import { getSeedanceAssetState, getSeedanceFieldBlockKey, getUnifiedSeedanceMode } from '../frontend/lib/seedance-workflow.ts';
import { ENGINE_SELECT_FAMILY_PRIORITY, getEngineSelectFamilyRank } from '../frontend/src/lib/engine-family-priority.ts';
import {
  getExampleFamilyCurrentModelSlugs,
  getExampleFamilyIds,
  getExampleFamilyModelSlugs,
  getExampleNavFamilyIds,
  isIndexedExampleFamilyId,
  resolveExampleFamilyId,
} from '../frontend/lib/model-families.ts';
import { getBaseEnginesByCategory } from '../frontend/src/lib/engines.ts';
import { normalizeEngineId } from '../frontend/src/lib/engine-alias.ts';
import { canonicalizeFalModelSlug, getFalEngineBySlug, listFalEngines } from '../frontend/src/config/falEngines.ts';
import {
  FEATURED_EXAMPLE_MEDIA,
  PREFERRED_MEDIA,
} from '../frontend/app/(localized)/[locale]/(marketing)/models/[slug]/_lib/model-page-static-media.ts';
import { extractMaxDuration } from '../frontend/app/(localized)/[locale]/(marketing)/models/_lib/models-catalog-utils.ts';
import { parseMaxDurationNumber } from '../frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/[slug]/_lib/compare-page-score-utils.ts';

function collectPublicCopy(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectPublicCopy);
  if (!value || typeof value !== 'object') return [];
  return Object.values(value as Record<string, unknown>).flatMap(collectPublicCopy);
}


const seedanceLaunchSlugs = ['seedance-2-6', 'seedance-2-6-flash'].filter(id => getRuntimeModelById(id)?.publication.model.published);

test('Seedance aliases, family routing, hub publication, and locale coverage are launch-ready', () => {
  assert.equal(normalizeEngineId('seedance-2.0'), 'seedance-2-0');
  assert.equal(normalizeEngineId('seedance-2.0-fast'), 'seedance-2-0-fast');
  assert.equal(canonicalizeFalModelSlug('seedance-v2-fast'), 'seedance-2-0-fast');
  assert.equal(getFalEngineBySlug('bytedance/seedance-2.0/fast/text-to-video')?.id, 'seedance-2-0-fast');

  const family = getModelFamilyDefinition('seedance');
  assert.ok(family);
  // The offered Seedance is 2.5; 2.0, Fast and Mini are outside the owner allowlist.
  assert.equal(family.defaultModelSlug, 'seedance-2-5');
  assert.deepEqual(family.routeAliases, ['seedance-1-5-pro', 'seedance-2-0', 'seedance-2-0-fast', 'dreamina-seedance-2-0-mini']);
  // Seedance 2.0, Fast and Mini are outside the owner allowlist, so the family publishes only Seedance 2.5.
  assert.deepEqual(family.examplesPage?.publishedModelSlugs, ['seedance-2-5']);

  const publishedComparisonSlugs = getPublishedComparisonSlugs();
  // Only pairs between offered engines publish: Seedance 2.0, Fast and Mini are outside the owner allowlist.
  [
    'kling-3-pro-vs-seedance-2-5',
  ].forEach((slug) => assert.ok(publishedComparisonSlugs.includes(slug), `Missing published comparison ${slug}`));
  ['kling-3-pro-vs-seedance-2-0', 'dreamina-seedance-2-0-mini-vs-seedance-2-0', 'dreamina-seedance-2-0-mini-vs-seedance-2-0-fast',
    'seedance-2-0-vs-veo-3-1', 'seedance-2-0-vs-sora-2', 'dreamina-seedance-2-0-mini-vs-luma-ray-3-2'].forEach((slug) =>
    assert.ok(!publishedComparisonSlugs.includes(slug), `Hidden-model comparison ${slug} must not be published`));

  const hubEngines = getHubEngines();
  assert.ok(hubEngines.some((engine) => engine.modelSlug === 'seedance-2-5'));
  for (const hidden of ['seedance-2-0', 'seedance-2-0-fast', 'dreamina-seedance-2-0-mini']) {
    assert.equal(hubEngines.some((engine) => engine.modelSlug === hidden), false, hidden);
  }
  assert.equal(getBaseEnginesByCategory('video').some((engine) => engine.id === 'seedance-2-0-mini'), false);

  const esFastOverlayPath = path.join(process.cwd(), 'content/models/es/seedance-2-0-fast.json');
  assert.equal(fs.existsSync(esFastOverlayPath), true);

  const benchmarkPath = path.join(process.cwd(), 'data/benchmarks/engine-scores.v1.json');
  const benchmarkData = JSON.parse(fs.readFileSync(benchmarkPath, 'utf8')) as {
    scores?: Array<{ modelSlug?: string; fidelity?: number; speedStability?: number }>;
  };
  const fastScore = benchmarkData.scores?.find((entry) => entry.modelSlug === 'seedance-2-0-fast') ?? null;
  assert.ok(fastScore);
  assert.equal(typeof fastScore.fidelity, 'number');
  assert.equal(typeof fastScore.speedStability, 'number');
});

test('Seedance benchmark specs stay aligned with the live MaxVideoAI product surface', () => {
  const benchmarkPath = path.join(process.cwd(), 'data/benchmarks/engine-key-specs.v1.json');
  const benchmarkData = JSON.parse(fs.readFileSync(benchmarkPath, 'utf8')) as {
    specs?: Array<{ modelSlug?: string; keySpecs?: Record<string, unknown> }>;
  };

  const standard = benchmarkData.specs?.find((entry) => entry.modelSlug === 'seedance-2-0') ?? null;
  const fast = benchmarkData.specs?.find((entry) => entry.modelSlug === 'seedance-2-0-fast') ?? null;
  const mini = benchmarkData.specs?.find((entry) => entry.modelSlug === 'dreamina-seedance-2-0-mini') ?? null;

  assert.ok(standard);
  assert.ok(fast);
  assert.ok(mini);

  assert.equal(standard.keySpecs?.videoToVideo, 'Supported (video edit and extend)');
  assert.equal(standard.keySpecs?.firstLastFrame, 'Supported (1 start image + optional end image in i2v)');
  assert.equal(standard.keySpecs?.referenceVideo, 'Supported (up to 3 video references, video edit, or extension clips)');
  assert.equal(
    standard.keySpecs?.maxResolution,
    '4K on the standard Dreamina Seedance 2.0 route'
  );
  assert.equal(standard.keySpecs?.maxDuration, '15s');
  assert.deepEqual(standard.keySpecs?.aspectRatios, ['Auto', '21:9', '16:9', '4:3', '1:1', '3:4', '9:16']);
  assert.deepEqual(standard.keySpecs?.outputFormats, ['MP4']);
  assert.equal(standard.keySpecs?.pricePerSecond ?? null, null);
  assert.equal(standard.keySpecs?.releaseDate ?? null, null);

  assert.equal(fast.keySpecs?.videoToVideo, 'Supported (video edit and extend)');
  assert.equal(fast.keySpecs?.firstLastFrame, 'Supported (1 start image + optional end image in i2v)');
  assert.equal(fast.keySpecs?.referenceVideo, 'Supported (up to 3 video references, video edit, or extension clips)');
  assert.equal(fast.keySpecs?.maxResolution, '720p');
  assert.equal(fast.keySpecs?.maxDuration, '15s');
  assert.deepEqual(fast.keySpecs?.aspectRatios, ['Auto', '21:9', '16:9', '4:3', '1:1', '3:4', '9:16']);
  assert.deepEqual(fast.keySpecs?.outputFormats, ['MP4']);
  assert.equal(fast.keySpecs?.pricePerSecond ?? null, null);
  assert.equal(fast.keySpecs?.releaseDate ?? null, null);

  assert.equal(mini.keySpecs?.maxResolution, '480p / 720p');
  assert.equal(mini.keySpecs?.maxDuration, '4-15s');
  assert.equal(mini.keySpecs?.videoToVideo, 'Supported (video edit and extend)');
  assert.equal(mini.keySpecs?.referenceVideo, 'Supported (up to 3 video references, video edit, or extension clips)');
  assert.equal(mini.keySpecs?.audioOutput, 'Supported');
  assert.equal(mini.keySpecs?.nativeAudioGeneration, 'Supported');
  assert.equal(mini.keySpecs?.lipSync, 'Supported');
  assert.deepEqual(extractMaxDuration(String(mini.keySpecs?.maxDuration), null), { label: '15s', value: 15 });
  assert.equal(parseMaxDurationNumber(String(mini.keySpecs?.maxDuration)), 15);
  assert.deepEqual(extractMaxDuration('15s output (3-60s source for video edit)', null), { label: '15s', value: 15 });
});

test('Seedance public copy does not name implementation providers', () => {
  const providerPattern = /BytePlus|byteplus|fal\.ai|\bFal\b/;
  ['seedance-2-0', 'seedance-2-0-fast', 'seedance-2-0-mini'].forEach((engineId) => {
    const entry = listFalEngines().find((engine) => engine.id === engineId);
    assert.ok(entry, `Missing engine ${engineId}`);
    const publicCopy = collectPublicCopy({
      marketingName: entry.marketingName,
      label: entry.engine.label,
      description: entry.engine.description,
      seo: entry.engine.seo,
      faq: entry.engine.faq,
      promptHints: entry.engine.promptHints,
      surfaces: entry.surfaces,
    }).join('\n');
    assert.doesNotMatch(publicCopy, providerPattern, `${engineId} public copy should hide implementation providers`);
  });
});

test('Seedance 2 marketing copy distinguishes standard 4K from Fast 720p', () => {
  const locales = ['en', 'fr', 'es'] as const;

  locales.forEach((locale) => {
    const standardPath = path.join(process.cwd(), `content/models/${locale}/seedance-2-0.json`);
    const fastPath = path.join(process.cwd(), `content/models/${locale}/seedance-2-0-fast.json`);
    const standard = JSON.parse(fs.readFileSync(standardPath, 'utf8')) as {
      hero?: { badge?: string };
      custom?: { specSections?: Array<{ items?: string[] }> };
    };
    const fast = JSON.parse(fs.readFileSync(fastPath, 'utf8')) as {
      hero?: { badge?: string };
      custom?: { specSections?: Array<{ items?: string[] }> };
    };

    const standardCopy = JSON.stringify([standard.hero?.badge, standard.custom?.specSections]);
    const fastCopy = JSON.stringify([fast.hero?.badge, fast.custom?.specSections]);

    assert.match(standardCopy, /1080p/i, `${locale} standard Seedance copy should mention 1080p`);
    assert.match(standardCopy, /4K/i, `${locale} standard Seedance copy should mention 4K`);
    assert.doesNotMatch(fastCopy, /1080p/i, `${locale} fast Seedance copy should stay capped at 720p`);
    assert.doesNotMatch(fastCopy, /4K/i, `${locale} fast Seedance copy should not claim 4K`);
  });
});

test('Public marketing media fetchers stay visibility-safe for pinned and prompt-based Seedance surfaces', () => {
  const videosSource = fs.readFileSync(path.join(process.cwd(), 'frontend/server/videos.ts'), 'utf8');
  const compareSource = fs.readFileSync(
    path.join(process.cwd(), 'frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/[slug]/_lib/compare-page-showdowns.ts'),
    'utf8'
  );
  const modelSource = fs.readFileSync(
    path.join(process.cwd(), 'frontend/app/(localized)/[locale]/(marketing)/models/[slug]/page.tsx'),
    'utf8'
  );
  const homepageSource = fs.readFileSync(path.join(process.cwd(), 'frontend/server/homepage.ts'), 'utf8');

  assert.match(videosSource, /export async function getPublicVideosByIds/);
  assert.match(videosSource, /export async function getLatestPublicVideoByPromptAndEngine/);
  assert.match(videosSource, /visibility = 'public'/);
  assert.match(videosSource, /COALESCE\(indexable, TRUE\)/);
  assert.match(compareSource, /getPublicVideosByIds/);
  assert.match(compareSource, /getLatestPublicVideoByPromptAndEngine/);
  assert.doesNotMatch(compareSource, /getLatestVideoByPromptAndEngine/);
  assert.match(modelSource, /getPublicVideosByIds/);
  assert.match(homepageSource, /getPublicVideosByIds/);
  assert.deepEqual(PREFERRED_MEDIA['dreamina-seedance-2-0-mini'], {
    hero: 'job_d9481a70-db5c-4072-8ab7-adc82a8a5100',
    demo: 'job_d63d5269-6200-47d6-814d-9992b9a720be',
  });
  assert.deepEqual(FEATURED_EXAMPLE_MEDIA['dreamina-seedance-2-0-mini'], [
    'job_f2605150-0d2a-48ad-b1a9-bba8891d568b',
    'job_f9e077a0-2568-464e-a4e6-962537320dec',
    'job_2581d0af-23fc-46dd-a1df-049cac1824c1',
  ]);
});

test('Seedance still leads the app menu while HappyWan leads marketing discovery (MAGI-2 is hidden on Keyvo)', () => {
  const appEngineIds = getBaseEnginesByCategory('video').map((engine) => engine.id);
  assert.equal(appEngineIds[0], 'seedance-2-5');
  // Seedance 2.0 and Fast are not offered under the owner allowlist; Seedance 2.5 Flash (offered, discovery rank -2.5)
  // follows the flagship, then MiniMax H3.
  assert.equal(appEngineIds[1], 'seedance-2-5-flash');
  assert.equal(appEngineIds[2], 'minimax-h3');
  assert.ok(!appEngineIds.includes('seedance-2-0'));
  assert.ok(!appEngineIds.includes('seedance-2-0-fast'));
  assert.ok(!appEngineIds.includes('sora-2'));
  assert.ok(!appEngineIds.includes('sora-2-pro'));

  // MiniMax-H3-Max is served on Keyvo again (MiniMax's own API), so it and the H3 vs H3 Max pair return to the nav.
  assert.deepEqual(
    MARKETING_NAV_MODELS.map((item) => item.key),
    ['happywan', 'kling-v4-flash', 'kling-v4', 'minimax-h3', 'minimax-h3-max', 'seedance-2-5', 'kling-3-pro', 'wan-3', 'wan-3-prime', 'happy-horse-1-1'],
  );
  assert.deepEqual(
    MARKETING_NAV_COMPARE.map((item) => item.key),
    ['happywan-vs-seedance-2-5', 'happywan-vs-wan-3', 'kling-v4-vs-kling-v4-flash', 'kling-v4-vs-seedance-2-5', 'minimax-h3-vs-seedance-2-5', 'minimax-h3-vs-minimax-h3-max', 'seedance-2-5-vs-wan-3', 'wan-3-vs-wan-3-prime'],
  );
  // The Seedance 2.5 Flash comparison stays unpublished while its Keyvo model page is unpublished.
  assert.equal(MARKETING_NAV_COMPARE.length, 8);
  const expectedExampleFamilies = [
    'happywan',
    'seedance',
    'kling',
    'wan',
    'happy-horse',
    'hailuo',
  ]; // the footer menu keeps Happy Horse (it left the priority list but stays in the full projection)
  assert.deepEqual(MARKETING_NAV_EXAMPLES.map((item) => item.key), ['happywan', 'kling', 'seedance', 'wan', 'hailuo']);
  assert.deepEqual(MARKETING_FOOTER_EXAMPLES.map((item) => item.key).sort(), expectedExampleFamilies.slice().sort());
  assert.equal(getExampleNavFamilyIds().includes('pika'), false);
  // Keyvo publishes a historical family route only where its visible-family list keeps it (keyvo-model-visibility.ts).
  assert.equal(getExampleFamilyIds().includes('pika'), isKeyvoVisibleFamily('pika'), 'historical family routes follow the Keyvo visible-family list');
  assert.equal(resolveExampleFamilyId('pika-image-to-video'), isKeyvoVisibleFamily('pika') ? 'pika' : null);
});

test('Seedance 1.5 Pro is retired while Seedance 2.0 keeps the primary alias and promoted slots', () => {
  const seedance15 = listFalEngines().find((entry) => entry.id === 'seedance-1-5-pro');

  assert.ok(seedance15, 'the engine definition stays for historical jobs');
  assert.equal(seedance15.surfaces.app.enabled, false);
  assert.equal(seedance15.surfaces.compare.includeInHub, false);
  assert.equal(getPublishedComparisonSlugs().some((slug) => slug.includes('seedance-1-5-pro')), false);
  assert.equal(normalizeEngineId('seedance'), 'seedance-2-0');
  assert.equal(MARKETING_NAV_MODELS.some((item) => item.key === 'seedance-1-5-pro'), false);
  assert.equal(getHubEngines().some((engine) => engine.modelSlug === 'seedance-1-5-pro'), false);
});

test('Header model menu keeps H3 and the current P1 representatives in the bounded set', () => {
  assert.deepEqual(MARKETING_NAV_MODELS.map((item) => item.key), ['happywan', 'kling-v4-flash', 'kling-v4', 'minimax-h3', 'minimax-h3-max', 'seedance-2-5', 'kling-3-pro', 'wan-3', 'wan-3-prime', 'happy-horse-1-1']);
});

test('the Examples hub keeps the upstream family order without the hidden MAGI family', () => {
  assert.deepEqual(orderExamplesHubFamilyIds(getExampleFamilyIds()), [
    'happywan',
    'seedance',
    'kling',
    'wan',
    'happy-horse',
    'hailuo',
  ]);
});

test('Happy Horse has a crawlable examples family and appears in example family selectors', () => {
  assert.equal(isIndexedExampleFamilyId('happy-horse'), true);
  assert.equal(resolveExampleFamilyId('happy-horse-1-1'), 'happy-horse');
  assert.equal(resolveExampleFamilyId('happy-horse-1-0'), 'happy-horse');
  // HappyHorse 1.0 is retired (examples unpublished); old ids still resolve to the family for historical links.
  assert.deepEqual(getExampleFamilyModelSlugs('happy-horse'), ['happy-horse-1-1']);
  assert.deepEqual(getExampleFamilyCurrentModelSlugs('happy-horse'), ['happy-horse-1-1']);
  assert.equal(getExampleNavFamilyIds().includes('happy-horse'), true);
});

test('Examples family current model groups do not classify new delivery models as older', () => {
  assert.deepEqual(getExampleFamilyModelSlugs('kling'), [
    'kling-v4',
    'kling-v4-flash',
    'kling-3-turbo-pro',
    'kling-3-turbo-standard',
    'kling-o3-pro',
    'kling-o3-standard',
    'kling-o3-4k',
    'kling-3-pro',
    'kling-3-standard',
    'kling-3-4k',
  ]);
  // Kling 4.5 Preview is not on the Keyvo model allowlist, so it leads neither list.
  assert.equal(isKeyvoHiddenModel('kling-v4-5-preview'), true);
  // Keyvo 2026-11-13: Kling 2.6 Pro and 2.5 Turbo are retired (examples unpublished, like HappyHorse 1.0); their ids
  // still resolve to the family for historical links.
  for (const retired of ['kling-2-6-pro', 'kling-2-5-turbo']) {
    assert.equal(resolveExampleFamilyId(retired), 'kling', retired);
    assert.equal(getExampleFamilyModelSlugs('kling').includes(retired), false, retired);
  }
  assert.deepEqual(getExampleFamilyCurrentModelSlugs('kling'), [
    'kling-v4',
    'kling-v4-flash',
    'kling-3-turbo-pro',
    'kling-3-turbo-standard',
    'kling-o3-pro',
    'kling-o3-standard',
    'kling-o3-4k',
    'kling-3-pro',
    'kling-3-standard',
    'kling-3-4k',
  ]);
  // Seedance 2.0, Fast and Mini are outside the owner allowlist.
  assert.deepEqual(getExampleFamilyCurrentModelSlugs('seedance'), ['seedance-2-5']);
  assert.deepEqual(getExampleFamilyCurrentModelSlugs('ltx'), []); // LTX is hidden by Keyvo
});

test('Engine select keeps its app-specific family priority stable', () => {
  const expectedPriority = [
    'seedance',
    'kling',
    'hailuo',
    'veo',
    'happywan',
    'wan',
    'happy-horse',
    'ltx',
    'grok',
    'sora',
    'luma',
    'pika',
    'flux',
  ];
  assert.deepEqual(ENGINE_SELECT_FAMILY_PRIORITY, expectedPriority);
  const families = [
    'sora',
    'ltx',
    'seedance',
    'veo',
    'happy-horse',
    'wan',
    'happywan',
    'kling',
    'luma',
    'pika',
    'hailuo',
    'flux',
    'grok',
  ];
  const sorted = families
    .slice()
    .sort((a, b) => getEngineSelectFamilyRank({ family: a }) - getEngineSelectFamilyRank({ family: b }));
  assert.deepEqual(sorted, expectedPriority);
});

test('Homepage admin hero pricing labels preserve per-second suffixes', () => {
  assert.equal(normalizeHomepageAdminPriceLabel('from $0.18/s', 'en'), CUSTOMER_CURRENCY === 'CNY' ? 'from CN¥1.44/s' : 'from $0.18/s');
  assert.equal(normalizeHomepageAdminPriceLabel('from $0.29 /s', 'en'), CUSTOMER_CURRENCY === 'CNY' ? 'from CN¥2.32/s' : 'from $0.29/s');
  assert.equal(normalizeHomepageAdminPriceLabel('à partir de 0,18 EUR/s', 'fr'), CUSTOMER_CURRENCY === 'CNY' ? null : 'à partir de 0,18 €/s');
  assert.equal(normalizeHomepageAdminPriceLabel('起 ¥1.44/s', 'zh'), '起 ¥1.44/s');
  assert.equal(normalizeHomepageAdminPriceLabel('headline only', 'en'), null);
});

test('Unified Seedance workspace switches mode from attached assets and blocks the opposite family', () => {
  const startImageAssets = {
    image_url: [{ kind: 'image' as const }],
  };
  assert.equal(getUnifiedSeedanceMode(startImageAssets), 'i2v');
  assert.equal(getSeedanceFieldBlockKey('image_urls', startImageAssets), 'clearStartEnd');
  assert.equal(getSeedanceFieldBlockKey('image_url', startImageAssets, true), null);

  const referenceAssets = {
    image_urls: [{ kind: 'image' as const }],
    video_urls: [{ kind: 'video' as const }],
  };
  assert.equal(getUnifiedSeedanceMode(referenceAssets), 'ref2v');
  assert.equal(getSeedanceFieldBlockKey('image_url', referenceAssets), 'clearReferences');
  assert.equal(getSeedanceFieldBlockKey('video_urls', referenceAssets, true), null);

  const videoOnlyReferenceAssets = {
    video_urls: [{ kind: 'video' as const }],
  };
  assert.equal(getUnifiedSeedanceMode(videoOnlyReferenceAssets), 'ref2v');
  assert.equal(getSeedanceFieldBlockKey('image_url', videoOnlyReferenceAssets), 'clearReferences');

  const audioOnlyAssets = {
    audio_urls: [{ kind: 'audio' as const }],
  };
  assert.equal(getSeedanceAssetState(audioOnlyAssets).hasReferenceAudio, true);
  assert.equal(getSeedanceAssetState(audioOnlyAssets).hasReferenceMedia, false);
});

test('Progressive asset slots show existing assets plus one empty slot', () => {
  assert.equal(getVisibleAssetSlotCount({ maxCount: 9, filledCount: 0 }), 1);
  assert.equal(getVisibleAssetSlotCount({ maxCount: 9, filledCount: 2 }), 3);
  assert.equal(getVisibleAssetSlotCount({ maxCount: 9, filledCount: 3 }), 4);
  assert.equal(getVisibleAssetSlotCount({ maxCount: 9, filledCount: 8 }), 9);
  assert.equal(getVisibleAssetSlotCount({ maxCount: 1, filledCount: 0 }), 1);
  assert.equal(getVisibleAssetSlotCount({ maxCount: 1, filledCount: 1 }), 1);
  assert.equal(getVisibleAssetSlotCount({ maxCount: 3, filledCount: 0 }), 1);
  assert.equal(getVisibleAssetSlotCount({ maxCount: 3, minCount: 2, filledCount: 0 }), 2);
  assert.deepEqual(
    getVisibleAssetSlots({ assets: [], maxCount: 9 }).map((slot) => slot.slotIndex),
    [0]
  );
  assert.deepEqual(
    getVisibleAssetSlots({ assets: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], maxCount: 9 }).map((slot) => slot.slotIndex),
    [0, 1, 2, 3]
  );
  assert.equal(getVisibleAssetSlots({ assets: Array.from({ length: 9 }, () => null), maxCount: 9 }).length, 1);
});

test('Unified Happy Horse workspace infers current 1.1 modes and legacy V2V mode from reference slots', () => {
  assert.equal(getUnifiedHappyHorseMode({}), 't2v');
  assert.equal(getUnifiedHappyHorseMode({ image_url: [{ kind: 'image' }] }), 'i2v');
  assert.equal(getUnifiedHappyHorseMode({ image_urls: [{ kind: 'image' }] }), 'ref2v');
  assert.equal(
    getUnifiedHappyHorseMode({ reference_image_urls: [{ kind: 'image' }] }, { supportsVideoEdit: true }),
    'v2v'
  );
  assert.equal(getUnifiedHappyHorseMode({ video_url: [{ kind: 'video' }] }, { supportsVideoEdit: true }), 'v2v');
  assert.equal(getUnifiedHappyHorseMode({ video_url: [{ kind: 'video' }] }), 't2v');
  assert.equal(getHappyHorseAssetState({ image_urls: [{ kind: 'image' }] }).hasR2vReferenceImage, true);
});

test('Fal requests serialize numeric duration selections as string enum values where required', () => {
  assert.equal(
    normalizeFalDurationValueForModel('seedance-2-0', 'bytedance/seedance-2.0/text-to-video', 12),
    '12'
  );
  assert.equal(
    normalizeFalDurationValueForModel('seedance-2-0-fast', 'bytedance/seedance-2.0/fast/image-to-video', 4),
    '4'
  );
  assert.equal(
    normalizeFalDurationValueForModel('wan-2-6', 'wan/v2.6/text-to-video', 5),
    '5'
  );
  assert.equal(
    normalizeFalDurationValueForModel('wan-2-6', 'wan/v2.6/image-to-video', 10),
    '10'
  );
  assert.equal(
    normalizeFalDurationValueForModel('wan-2-6', 'wan/v2.6/reference-to-video', 15),
    '15'
  );
  assert.equal(
    normalizeFalDurationValueForModel('kling-3-pro', 'fal-ai/kling-video/v3/pro/text-to-video', '9s'),
    '9'
  );
  assert.equal(
    normalizeFalDurationValueForModel('kling-3-4k', 'fal-ai/kling-video/v3/4k/text-to-video', 9),
    '9'
  );
  assert.equal(
    normalizeFalDurationValueForModel('veo-3-1', 'fal-ai/veo3.1/text-to-video', 8),
    8
  );
});
