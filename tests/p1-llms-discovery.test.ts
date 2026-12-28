import { SITE_ORIGIN } from '../frontend/lib/siteOrigin';
import assert from 'node:assert/strict';
import test from 'node:test';

import engineCatalog from '../frontend/config/engine-catalog.json' with { type: 'json' };
import mcpPublication from '../frontend/config/mcp-publication.json' with { type: 'json' };
import { buildModelFamilyDefinitions } from '../frontend/config/model-families.ts';
import type { ModelLaunchReadinessEntry } from '../frontend/config/model-launch-readiness-schema.ts';
import { listRuntimeModels, type RuntimeModelEntry } from '../frontend/config/model-runtime.ts';
import { versionChoices } from '../frontend/lib/compare-hub/version-choices';
import {
  buildLlmsModelDiscoveryProjection,
  buildLlmsText,
  P1_PRIMARY_COMPARISONS,
} from '../frontend/lib/seo/llms-text.ts';

test('llms.txt links directly to the canonical watch page inventory once', () => {
  const text = buildLlmsText(mcpPublication);
  const target = `](${SITE_ORIGIN}/sitemap-video-pages.xml)`;
  assert.equal(text.split(target).length - 1, 1);
  assert.ok(text.includes(`](${SITE_ORIGIN}/examples)`));
});

const P1_IDS = [
  'gemini-omni-flash',
  'kling-3-turbo-standard',
  'kling-3-turbo-pro',
  'minimax-h3-max',
] as const;

const PAIRS_BY_ID: Record<string, string[]> = {
  'gemini-omni-flash': ['kling-3-turbo-pro'],
  'kling-3-turbo-standard': ['kling-3-turbo-pro'],
  'kling-3-turbo-pro': ['kling-3-turbo-standard', 'kling-3-pro', 'gemini-omni-flash'],
  'minimax-h3-max': ['minimax-h3'],
};

function publishedP1Models(): RuntimeModelEntry[] {
  return listRuntimeModels().map((model) => {
    if (!P1_IDS.includes(model.id as (typeof P1_IDS)[number])) return structuredClone(model);
    const cloned = structuredClone(model);
    return {
      ...cloned,
      publication: {
        ...cloned.publication,
        model: { published: true, indexable: true },
        examples: {
          ...cloned.publication.examples,
          published: true,
          includeInFamilyCopy: true,
          current: true,
        },
        compare: {
          published: true,
          indexed: true,
          suggestedOpponentIds: PAIRS_BY_ID[model.id] ?? [],
          publishedPairIds: PAIRS_BY_ID[model.id] ?? [],
        },
        app: { ...cloned.publication.app, published: true },
        pricing: { ...cloned.publication.pricing, published: true },
        sitemap: { published: true },
      },
    };
  });
}

const readiness: ModelLaunchReadinessEntry[] = [
  { waveId: 'p1', modelId: 'gemini-omni-flash', familyId: 'veo', acceptedAssetCount: 2, familyPlaylistSlug: 'family-veo', modelPlaylistSlug: 'examples-gemini-omni-flash' },
  { waveId: 'p1', modelId: 'kling-3-turbo-standard', familyId: 'kling', acceptedAssetCount: 2, familyPlaylistSlug: 'family-kling', modelPlaylistSlug: 'examples-kling-3-turbo-standard' },
  { waveId: 'p1', modelId: 'kling-3-turbo-pro', familyId: 'kling', acceptedAssetCount: 2, familyPlaylistSlug: 'family-kling', modelPlaylistSlug: 'examples-kling-3-turbo-pro' },
  { waveId: 'p1', modelId: 'minimax-h3-max', familyId: 'hailuo', acceptedAssetCount: 2, familyPlaylistSlug: 'family-hailuo', modelPlaylistSlug: 'examples-minimax-h3-max' },
];

test('LLM discovery omits Nano Banana 3 and the retired Nano Banana 2 on Keyvo', () => {
  // Upstream links Nano Banana 3 as the current Nano Banana model. Keyvo does not offer it (keyvo-model-allowlist.json),
  // so the Keyvo-filtered projection must not advertise it, and Nano Banana 2 stays retired.
  const projection = buildLlmsModelDiscoveryProjection();
  assert.equal(projection.currentModels.some(model => model.id === 'nano-banana-3'), false);
  assert.equal(projection.currentModels.some(model => model.id === 'nano-banana-2'), false);
  assert.doesNotMatch(buildLlmsText(mcpPublication, projection), /models\/nano-banana-3/);
});

test('P1 LLM discovery exposes current names, canonical URLs, families, and scoreboards', () => {
  const models = publishedP1Models();
  const projection = buildLlmsModelDiscoveryProjection({
    models,
    catalog: engineCatalog,
    families: buildModelFamilyDefinitions(models, readiness),
    candidateModelIds: P1_IDS,
    primaryComparisons: P1_PRIMARY_COMPARISONS,
    isLocalizedScoreboardComplete: () => true,
  });
  const text = buildLlmsText(mcpPublication, projection);
  const expectedLabels = {
    'gemini-omni-flash': 'Gemini Omni Flash 1.2',
    'kling-3-turbo-standard': 'Kling 3.0 Turbo Standard',
    'kling-3-turbo-pro': 'Kling 3.0 Turbo Pro',
    'minimax-h3-max': 'MiniMax H3 Max',
  } as const;

  assert.deepEqual(projection.currentModels.map(({ id }) => id).sort(), [...P1_IDS].sort());
  for (const id of P1_IDS) {
    const model = projection.currentModels.find((candidate) => candidate.id === id);
    assert.equal(model?.label, expectedLabels[id]);
    assert.equal(model?.href, `https://app.keyvo.cn/models/${id}`);
    assert.equal(text.split(`](https://app.keyvo.cn/models/${id})`).length - 1, 1, id);
  }
  assert.deepEqual(projection.families.map(({ id }) => id).sort(), ['hailuo', 'kling', 'veo']);
  assert.deepEqual(
    projection.primaryComparisons.map(({ slug }) => slug).sort(),
    P1_PRIMARY_COMPARISONS.map(({ slug }) => slug).sort(),
  );
  assert.doesNotMatch(text, /gemini-omni-flash-1-1\)/);
  assert.doesNotMatch(text, /fal(?:\.ai)?/i);
});

test('published P1 identities remain present in default LLM discovery', () => {
  const projection = buildLlmsModelDiscoveryProjection();
  // MiniMax-H3-Max is served on Keyvo again (MiniMax's own API), so LLM discovery lists it as upstream does.
  for (const id of ['kling-3-turbo-standard', 'kling-3-turbo-pro', 'minimax-h3-max']) {
    assert.equal(projection.currentModels.some((model) => model.id === id), true, id);
  }
});

test('default llms output includes priority models once and drops the stale Sora selection', () => {
  const text = buildLlmsText(mcpPublication);
  const projection = buildLlmsModelDiscoveryProjection();
  // H3 Max is a priority model upstream and is served on Keyvo again.
  assert.deepEqual(projection.currentModels.slice(0, 3).map(({ id }) => id), [
    'minimax-h3', 'minimax-h3-max', 'seedance-2-5',
  ]);
  for (const id of ['minimax-h3', 'minimax-h3-max', 'seedance-2-5']) {
    assert.equal(text.split(`](${SITE_ORIGIN}/models/${id})`).length - 1, 1, id);
  }
  assert.doesNotMatch(text, /sora-2|Sora 2|## Engines \(key pages\)|## Current launch models/);
  assert.match(text, /available through its web application/);
  assert.doesNotMatch(text, /remote MCP integration|Public n8n template|\/integrations\/|\/docs\/mcp/);
  // Keyvo hides comparison pages, so llms.txt advertises none by default.
  assert.deepEqual(projection.primaryComparisons, []);
  assert.doesNotMatch(text, /\/ai-video-engines|## Selected comparisons/);
  const urls = [...text.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map((match) => match[1]);
  assert.equal(new Set(urls).size, urls.length, 'source links must not be duplicated');
});

test('reopening MCP publication restores its documented discovery sources', () => {
  const text = buildLlmsText({ ...mcpPublication, publicMarketing: true, publicIndexing: true });
  assert.match(text, /In addition to the web application.*remote MCP integration/);
  assert.match(text, /Public n8n template 19591 is listed; OAuth setup remains manual/);
  assert.doesNotMatch(text, /no public template listing/i);
});

test('curated llms model links follow lifecycle, publication, canonical slug and label changes', () => {
  for (const state of ['legacy', 'retired', 'unpublished', 'noindex'] as const) {
    const models = structuredClone(listRuntimeModels()) as RuntimeModelEntry[];
    const model = models.find(({ id }) => id === 'seedance-2-5')!;
    if (state === 'unpublished') model.publication.model.published = false;
    else if (state === 'noindex') model.publication.model.indexable = false;
    else model.lifecycle = state;
    const projection = buildLlmsModelDiscoveryProjection({ models });
    assert.equal(projection.currentModels.some(({ id }) => id === model.id), false, state);
    const text = buildLlmsText(mcpPublication, projection);
    assert.equal(text.includes(`](${SITE_ORIGIN}/models/${model.slug})`), false, state);
    if (state !== 'legacy') {
      assert.equal(projection.primaryComparisons.some(({ slug }) => slug.split('-vs-').includes(model.slug)), false, state);
    }
  }
  const models = structuredClone(listRuntimeModels()) as RuntimeModelEntry[];
  const model = models.find(({ id }) => id === 'minimax-h3')!;
  model.slug = 'renamed-h3';
  model.label = 'Updated H3 label';
  const text = buildLlmsText(mcpPublication, buildLlmsModelDiscoveryProjection({ models }));
  assert.ok(text.includes(`[Updated H3 label](${SITE_ORIGIN}/models/renamed-h3)`));
  assert.equal(text.includes(`](${SITE_ORIGIN}/models/minimax-h3)`), false);
});

test('model discovery names the offered new video families and none of the hidden ones', () => {
  const projection = buildLlmsModelDiscoveryProjection();
  const text = buildLlmsText(mcpPublication, projection);
  for (const id of ['happywan', 'happywan-prime', 'wan-3', 'seedance-2-5', 'kling-v4']) {
    assert.ok(projection.currentModels.some((entry) => entry.id === id), id);
  }
  // Not offered by Keyvo (keyvo-model-allowlist.json), although upstream advertises them.
  for (const id of ['magi-2', 'seedance-2-6', 'seedance-2-6-flash', 'kling-v4-5-preview']) {
    assert.equal(projection.currentModels.some((entry) => entry.id === id), false, id);
  }
  assert.ok(projection.families.some((entry) => entry.id === 'happywan'));
  for (const slug of ['magi', 'ltx', 'veo']) {
    assert.equal(projection.families.some((entry) => entry.id === slug), false, slug);
  }
  for (const path of ['studio', 'workflows', 'ai-video-prompt-generator']) {
    assert.equal(text.split(`](${SITE_ORIGIN}/${path})`).length, 2, path);
  }
  // No French or Spanish edition and no comparison or best-for guide exists on Keyvo.
  assert.doesNotMatch(text, /\/(?:fr|es)(?:\/|\))|\/best-for\/|maxvideoai\.com/);

  const models = structuredClone(listRuntimeModels()) as RuntimeModelEntry[];
  models.find(({ id }) => id === 'happywan')!.publication.model.indexable = false;
  models.find(({ id }) => id === 'happywan-prime')!.publication.model.indexable = false;
  const filtered = buildLlmsModelDiscoveryProjection({ models });
  assert.equal(filtered.currentModels.some(({ id }) => id.startsWith('happywan')), false);
  assert.equal(filtered.families.some(({ id }) => id === 'happywan'), false);
});

test('reopened comparison pages would list the offered pairs only, with their version questions', () => {
  const previous = process.env.KEYVO_COMPARE_FULL_UI;
  process.env.KEYVO_COMPARE_FULL_UI = '1';
  try {
    const { primaryComparisons } = buildLlmsModelDiscoveryProjection();
    const slugs = primaryComparisons.map(({ slug }) => slug as string);
    for (const slug of [
      'happywan-vs-seedance-2-5', 'happywan-vs-kling-v4', 'happywan-vs-wan-3',
      'kling-v4-vs-seedance-2-5', 'wan-3-vs-wan-3-prime',
    ]) assert.ok(slugs.includes(slug), slug);
    assert.ok(slugs.every((slug) => !/magi|veo|gemini|seedance-2-6|kling-v4-5/.test(slug)));
    const text = buildLlmsText(mcpPublication, buildLlmsModelDiscoveryProjection());
    const question = versionChoices.find(({ slug }) => slug === 'wan-3-vs-wan-3-prime')!.en;
    assert.ok(text.includes(`](${SITE_ORIGIN}/ai-video-engines/wan-3-vs-wan-3-prime) - ${question}`));

    const models = structuredClone(listRuntimeModels()) as RuntimeModelEntry[];
    models.find(({ id }) => id === 'happywan')!.publication.model.indexable = false;
    const filtered = buildLlmsModelDiscoveryProjection({ models }).primaryComparisons;
    assert.equal(filtered.some(({ slug }) => slug.split('-vs-').includes('happywan')), false);
  } finally {
    if (previous === undefined) delete process.env.KEYVO_COMPARE_FULL_UI; else process.env.KEYVO_COMPARE_FULL_UI = previous;
  }
});
