import assert from 'node:assert/strict';
import test from 'node:test';
import { buildExamplesNextStepLinks, getExamplesMainVideoCopy } from '../frontend/app/(localized)/[locale]/(marketing)/examples/_lib/examples-page-copy';
import { getCanonicalCompareSlug } from '../frontend/app/(localized)/[locale]/(marketing)/ai-video-engines/[slug]/_lib/compare-page-helpers';
import { getRuntimeModelByCanonicalSlug } from '../frontend/config/model-runtime';
import { isKeyvoVisibleFamily } from '../frontend/config/keyvo-model-visibility';

for (const locale of ['en', 'fr', 'es'] as const) {
  test(`${locale} Veo and Hailuo journeys offer no hidden comparison links`, () => {
    const pricingPath = locale === 'fr' ? '/fr/tarifs' : locale === 'es' ? '/es/precios' : '/pricing';
    for (const family of ['veo', 'hailuo']) {
      const links = buildExamplesNextStepLinks({
        appLocale: locale, locale, pricingPath, familySlug: family,
        isKlingLanding: false, isLtxLanding: false, isSeedanceLanding: false, isVeoLanding: family === 'veo',
      });
      // Keyvo hides comparison pages, so these journeys offer no comparison links.
      assert.ok(links.length > 0);
      assert.equal(new Set(links.map((link) => link.href)).size, links.length);
      for (const link of links) {
        assert.equal(link.comparison, undefined, link.href);
        assert.doesNotMatch(link.href, /ai-video-engines|comparatif|comparativa/, link.href);
        if (link.modelSlug) assert.ok(isKeyvoVisibleFamily(getRuntimeModelByCanonicalSlug(link.modelSlug)?.family), link.href);
      }
      assert.ok(getExamplesMainVideoCopy(locale, family).recreationHint);
    }
    assert.equal(getExamplesMainVideoCopy(locale).recreationHint, undefined, 'the generic gallery keeps its existing copy');
    assert.equal(getExamplesMainVideoCopy(locale, 'kling').recreationHint, undefined, 'other families are outside this copy change');
  });
}

for (const locale of ['en', 'fr', 'es'] as const) {
  test(`${locale} Seedance recommendations use canonical order for links, labels and logos once comparisons are open`, (t) => {
    // The order belongs to upstream's comparison links, which Keyvo hides: open them for this check only.
    process.env.KEYVO_COMPARE_FULL_UI = '1';
    t.after(() => { delete process.env.KEYVO_COMPARE_FULL_UI; });
    for (const family of ['seedance', 'veo']) {
      const links = buildExamplesNextStepLinks({
        appLocale: locale, locale, pricingPath: '/pricing', familySlug: family,
        isKlingLanding: false, isLtxLanding: false,
        isSeedanceLanding: family === 'seedance', isVeoLanding: family === 'veo',
      });
      if (family === 'veo') {
        // Veo 3.1 is an administrator engine on Keyvo, so no public comparison names it.
        assert.ok(links.length > 0 && links.every(link => link.comparison === undefined && !link.href.includes('veo')));
        continue;
      }
      const expected = [['minimax-h3-vs-seedance-2-5', 'MiniMax H3', 'Seedance 2.5'], ['kling-3-pro-vs-seedance-2-5', 'Kling 3 Pro', 'Seedance 2.5']];
      for (const [slug, left, right] of expected) {
        const link = links.find(item => item.href.endsWith('/' + slug));
        assert.ok(link, slug);
        assert.equal(getCanonicalCompareSlug(slug)?.canonicalSlug, slug);
        assert.deepEqual(link.comparison, slug.split('-vs-'));
        assert.ok(link.label.includes(left) && link.label.indexOf(left) < link.label.indexOf(right), link.label);
      }
    }
  });
}
