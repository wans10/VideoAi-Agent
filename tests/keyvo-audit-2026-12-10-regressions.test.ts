import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { getFalEngineById } from '../frontend/src/config/falEngines';
import { resolveAgentGenerationModeExecutability } from '../frontend/src/server/agent-runtime/model-executability';
import { isKeyvoUnavailablePublicHref, filterKeyvoAvailableLinks } from '../frontend/config/keyvo-public-links';
import { keyvoServableWatchHref } from '../frontend/server/keyvo-watch-links';
import { listGalleryBundledPublicExamples } from '../frontend/server/videos-bundled-fallback';
import { listBundledPublicExamples } from '../frontend/server/bundled-public-examples';
import { isShowcaseEngine } from '../frontend/server/keyvo-example-eligibility';
import { getCanonicalPathEntries } from '../frontend/lib/sitemap/route-discovery';
import { isRuntimeModelPagePublished, resolveRuntimePublicSlug } from '../frontend/config/model-runtime';
import { applyKeyvoKeySpecOverrides, listKeyvoKeySpecOverrideSlugs } from '../frontend/config/keyvo-key-spec-overrides';

type Env = Record<string, string>;
const allowlist = JSON.parse(readFileSync('frontend/config/keyvo-model-allowlist.json', 'utf8')) as {
  offeredEngineIds: string[];
};
const keySpecs = JSON.parse(readFileSync('data/benchmarks/engine-key-specs.v1.json', 'utf8')) as {
  specs: Array<{ modelSlug?: string; engineId?: string; keySpecs?: Record<string, unknown> }>;
};

test('Kling Image 4.0 on the Bailian route is judged by the Bailian key, not the Fal key', () => {
  const engine = getFalEngineById('kling-image-v4')!.engine;
  const decide = (providerEnv: Env, mode: 't2i' | 'i2i' = 't2i') => resolveAgentGenerationModeExecutability(
    engine, mode, { providerEnv, falApiKey: undefined, bytePlusEnabled: false } as Parameters<typeof resolveAgentGenerationModeExecutability>[2],
  );
  const bailian = { KLING_IMAGE_V4_PROVIDER: 'alibaba_bailian' };
  // Production shape: Bailian selected, Bailian key set, no Fal key.
  assert.deepEqual(decide({ ...bailian, ALIBABA_MODEL_STUDIO_API_KEY: 'k' }), { executable: true, reason: 'available' });
  assert.deepEqual(decide({ ...bailian, ALIBABA_MODEL_STUDIO_API_KEY: 'k' }, 'i2i'), { executable: true, reason: 'available' });
  assert.equal(decide({ ...bailian }).executable, false);
  assert.equal(decide({}).executable, false);
  assert.deepEqual(decide({ KLING_IMAGE_V4_PROVIDER: 'bailian-typo', ALIBABA_MODEL_STUDIO_API_KEY: 'k' }), {
    executable: false, reason: 'profile_invalid',
  });
});

test('public links to pages Keyvo does not publish are recognised', () => {
  for (const href of ['/tools/angle', '/benchmarks', '/benchmarks/x', '/blog/some-post', '/models/veo-3-1',
    '/higgsfield-alternative', '/ai-video-engines/a-vs-b']) {
    assert.equal(isKeyvoUnavailablePublicHref(href), true, href);
  }
  for (const href of ['/models/seedance-2-5', '/models/kling-v4', '/models/image', '/pricing', '/examples', 'https://x.test',
    { pathname: '/models/seedance-2-5' }, null, undefined]) {
    assert.equal(isKeyvoUnavailablePublicHref(href), false, JSON.stringify(href));
  }
  assert.deepEqual(filterKeyvoAvailableLinks([{ href: '/tools/angle' }, { href: '/pricing' }]), [{ href: '/pricing' }]);
});

test('watch links are kept only when the watch page can open them', () => {
  const servable = listGalleryBundledPublicExamples('', 'playlist', 1, 0).items[0];
  assert.ok(servable, 'the bundled snapshot has showcase examples');
  assert.equal(keyvoServableWatchHref(`/video/${servable.id}`), `/video/${servable.id}`);
  assert.equal(keyvoServableWatchHref('/video/job_not_in_the_snapshot'), undefined);
  assert.equal(keyvoServableWatchHref('/models/kling-v4'), '/models/kling-v4');
  assert.equal(keyvoServableWatchHref(undefined), undefined);
});

test('gallery listings only contain examples whose watch page opens', () => {
  for (const family of ['', 'seedance', 'kling', 'wan', 'happy-horse', 'hailuo']) {
    const raw = listBundledPublicExamples(family, 'playlist', Number.MAX_SAFE_INTEGER, 0, true);
    const page = listGalleryBundledPublicExamples(family, 'playlist', Number.MAX_SAFE_INTEGER, 0, true);
    assert.ok(page.items.every((video) => isShowcaseEngine(video.engineId)), family);
    assert.ok(page.items.every((video) => keyvoServableWatchHref(`/video/${video.id}`)), family);
    assert.equal(page.items.length, raw.items.filter((video) => isShowcaseEngine(video.engineId)).length, family);
    assert.ok((page.versionSamples ?? []).every((sample) => isShowcaseEngine(sample.engineId)), family);
  }
  const firstPage = listGalleryBundledPublicExamples('hailuo', 'playlist', 3, 0);
  assert.ok(firstPage.items.length <= 3);
});

test('every offered model with editorial images has zh titles for them', () => {
  for (const id of allowlist.offeredEngineIds) {
    const entry = resolveRuntimePublicSlug(id);
    if (!entry || !isRuntimeModelPagePublished(entry)) continue; // no public model page (e.g. Seedream 5.5)
    let en: { examples?: { editorialImages?: Array<{ id: string }> } };
    try { en = JSON.parse(readFileSync(`content/models/en/${id}.json`, 'utf8')); } catch { continue; }
    const wanted = (en.examples?.editorialImages ?? []).map((image) => image.id);
    if (!wanted.length) continue;
    const zh = JSON.parse(readFileSync(`content/models/zh/${id}.json`, 'utf8')) as typeof en & {
      examples?: { editorialImages?: Array<{ id: string; title?: string }> };
    };
    const titles = new Map((zh.examples?.editorialImages ?? []).map((image) => [image.id, image.title ?? '']));
    for (const imageId of wanted) assert.match(titles.get(imageId) ?? '', /[一-鿿]/, `${id}:${imageId}`);
  }
});

test('the sitemap leaves out competitor pages that answer 404 in zh', async () => {
  const paths = (await getCanonicalPathEntries()).map((entry) => entry.englishPath ?? '');
  assert.ok(paths.length > 0);
  for (const hidden of ['/higgsfield-alternative', '/openart-alternative']) {
    assert.ok(!paths.some((path) => path === hidden || path.startsWith(`${hidden}/`)), hidden);
  }
});

const RESOLUTION_TOKEN = /\b(\d{3,4}[pP]|[248][kK])\b/g;

test('key-spec resolution claims for offered video models stay within the resolutions Keyvo configures', () => {
  const bySlug = new Map(keySpecs.specs.map((entry) => [entry.modelSlug ?? entry.engineId ?? '', entry.keySpecs]));
  for (const id of allowlist.offeredEngineIds) {
    const engine = getFalEngineById(id)?.engine;
    const specs = applyKeyvoKeySpecOverrides(id, bySlug.get(id));
    const claim = typeof specs?.maxResolution === 'string' ? specs.maxResolution : '';
    if (!engine || !claim || !(engine.modes ?? []).some((mode) => /2v$/.test(mode))) continue;
    const offered = new Set((engine.resolutions ?? []).map((value) => String(value).toLowerCase()));
    if (!offered.size) continue;
    for (const token of claim.match(RESOLUTION_TOKEN) ?? []) {
      assert.ok(offered.has(token.toLowerCase()), `${id} claims ${token}; offered ${[...offered].join(', ')}`);
    }
  }
});

test('MiniMax H3 Max specs match the official MiniMax list and Keyvo routes', () => {
  const entry = keySpecs.specs.find((item) => item.modelSlug === 'minimax-h3-max')!;
  const specs = applyKeyvoKeySpecOverrides('minimax-h3-max', entry.keySpecs)!;
  assert.equal(specs.maxResolution, '480P / 768P');
  assert.doesNotMatch(String(specs.videoToVideo), /^supported/i);
  assert.deepEqual(listKeyvoKeySpecOverrideSlugs().sort(), ['kling-v4', 'minimax-h3', 'minimax-h3-max']);
  assert.equal(applyKeyvoKeySpecOverrides('seedance-2-5', undefined), undefined);
});
