import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

import {
  MARKETING_NAV_BEST_FOR_HUB,
  MARKETING_NAV_BEST_FOR_USE_CASES,
  MARKETING_NAV_DROPDOWNS,
  MARKETING_NAV_MODELS,
  MARKETING_TOP_NAV_LINKS,
} from '../frontend/config/navigation.ts';
import { resolveExampleFamilyId } from '../frontend/lib/model-families';
import { FOOTER_MODELS, FOOTER_EXAMPLES } from '../frontend/config/marketing-footer';
import { getPartnerBrandMark, resolvePartnerBrand } from '../frontend/src/lib/brand-partners.ts';

const marketingNavSource = readFileSync('frontend/components/marketing/MarketingNav.tsx', 'utf8');
const marketingDesktopNavSource = readFileSync('frontend/components/marketing/MarketingDesktopNav.tsx', 'utf8');
const marketingMobileMenuSource = readFileSync('frontend/components/marketing/MarketingMobileMenu.tsx', 'utf8');
const marketingFooterSource = readFileSync('frontend/components/marketing/MarketingFooter.tsx', 'utf8');
const headerBarSource = readFileSync('frontend/components/HeaderBar.tsx', 'utf8');
const headerMobileMenuSource = readFileSync('frontend/components/header/HeaderMobileMenu.tsx', 'utf8');
const navEntryContentSource = readFileSync('frontend/components/marketing/MarketingNavEntryContent.tsx', 'utf8');
const modelPageComponentsDirectory =
  'frontend/app/(localized)/[locale]/(marketing)/models/[slug]/_components';

const bestForUseCaseLinks = [
  ['Cinematic realism', '/ai-video-engines/best-for/cinematic-realism'],
  ['Image-to-video', '/ai-video-engines/best-for/image-to-video'],
  ['Fast drafts', '/ai-video-engines/best-for/fast-drafts'],
  ['Product ads', '/ai-video-engines/best-for/ads'],
] as const;

const hrefPath = (href: unknown) => {
  if (typeof href === 'string') return href;
  if (href && typeof href === 'object' && 'pathname' in href) {
    const pathname = String((href as { pathname: string }).pathname);
    const params = (href as { params?: Record<string, string> }).params;
    if (params?.usecase) {
      return pathname.replace('[usecase]', params.usecase);
    }
    return pathname;
  }
  return '';
};

test('marketing top navigation stays clean while Best-For links live inside dropdowns', () => {
  assert.deepEqual(
    MARKETING_TOP_NAV_LINKS.map((item) => item.key),
    ['models', 'examples', 'tools', 'pricing']
  );

  const modelsDropdown = MARKETING_NAV_DROPDOWNS.models as {
    sections?: Array<{
      titleFallback?: string;
      hideTitle?: boolean;
      items: Array<{ label: string; href: unknown; emphasized?: boolean }>;
    }>;
  };
  // Keyvo hides the Best-For guides and comparisons, so no dropdown section may link to them.
  const bestForOrCompareHrefs = (dropdown: typeof modelsDropdown | undefined) =>
    (dropdown?.sections ?? []).flatMap((section) => section.items.map((item) => hrefPath(item.href)))
      .filter((href) => String(href).startsWith('/ai-video-engines'));
  assert.deepEqual(bestForOrCompareHrefs(modelsDropdown), []);

  const compareDropdown = MARKETING_NAV_DROPDOWNS.compare as typeof modelsDropdown | undefined;
  assert.deepEqual(compareDropdown?.sections ?? [], []);

  assert.match(marketingDesktopNavSource, /entry\.emphasized/);
  assert.match(marketingDesktopNavSource, /font-semibold text-text-primary/);
});

test('model menus share the localized launch badges with none on comparisons', () => {
  const badgedEntries = Object.values(MARKETING_NAV_DROPDOWNS)
    .flatMap((dropdown) => dropdown?.items ?? [])
    .filter(({ badge }) => badge === 'new')
    .map(({ key }) => key);

  // Upstream badges three launch models (MAGI-2, HappyWan, Seedance 2.5 Flash). Keyvo offers HappyWan on
  // Bailian (2026-12-10), hides MAGI-2 and keeps Seedance 2.5 Flash's model page unpublished.
  assert.deepEqual(badgedEntries, [
    'happywan',
  ]);
  assert.deepEqual(FOOTER_MODELS.filter(item => item.badge).map(item => item.key), badgedEntries);

  for (const [surface, source] of [
    ['marketing desktop', marketingDesktopNavSource],
    ['marketing mobile', marketingMobileMenuSource],
    ['marketing footer', marketingFooterSource],
    ['workspace header desktop', headerBarSource],
    ['workspace header mobile', headerMobileMenuSource],
  ] as const) {
    assert.match(source, /entry\.badge/,
      `${surface} should consume the generic navigation badge field`);
    assert.match(source, /nav\.badges\.\$\{entry\.badge\}/,
      `${surface} should localize the generic badge value`);
    assert.doesNotMatch(source, /entry\.key\s*===\s*['"]minimax-h3['"]/,
      `${surface} should not hard-code the flagship model`);
  }

  const expectedLabels = { en: 'New', fr: 'Nouveau', es: 'Nuevo' } as const;
  for (const [locale, label] of Object.entries(expectedLabels)) {
    const dictionary = JSON.parse(readFileSync(`frontend/messages/${locale}.json`, 'utf8'));
    assert.equal(dictionary.nav.badges.new, label);
    assert.equal(dictionary.nav.dropdown.models.items['magi-2'], 'MAGI-2');
    assert.equal(dictionary.nav.dropdown.examples.items.magi, 'MAGI');
    assert.equal(dictionary.nav.dropdown.models.items.happywan, 'HappyWan Standard');
    assert.equal(dictionary.nav.dropdown.examples.items.happywan, 'HappyWan');
  }

  assert.equal(MARKETING_NAV_DROPDOWNS.compare?.items.some(({ badge }) => badge === 'new'), false);

  for (const locale of ['en', 'fr', 'es'] as const) {
    const dictionary = JSON.parse(readFileSync(`frontend/messages/${locale}.json`, 'utf8'));
    assert.equal(
      dictionary.nav.dropdown.compare.items['minimax-h3-vs-seedance-2-5'],
      'MiniMax H3 vs Seedance 2.5',
    );
  }
});

test('visible model dropdown entries use the shared brand mark or approved text identity', () => {
  assert.match(navEntryContentSource, /EngineIcon/);
  assert.match(navEntryContentSource, /showModelLogo/);
  assert.match(navEntryContentSource, /brandId:\s*entry\.brandId/);

  for (const entry of MARKETING_NAV_MODELS) {
    assert.ok(entry.brandId, `${entry.label} should expose its canonical family brand`);
    assert.ok(
      getPartnerBrandMark({ id: entry.key, brandId: entry.brandId }) || resolvePartnerBrand({ id: entry.key, brandId: entry.brandId })?.policy.textOnly,
      `${entry.label} should resolve to a shared logo or explicit text-only policy`,
    );
  }

  for (const [surface, source] of [
    ['marketing desktop', marketingDesktopNavSource],
    ['marketing mobile', marketingMobileMenuSource],
    ['workspace header desktop', headerBarSource],
    ['workspace header mobile', headerMobileMenuSource],
  ] as const) {
    assert.match(source, /MarketingNavEntryContent/, `${surface} should reuse the shared dropdown entry content`);
    assert.match(
      source,
      /showModelLogo=\{item\.key === 'models'\}/,
      `${surface} should enable logos only in the Models dropdown`,
    );
  }
});

test('editorial navigation promotes current models and preserves comparisons with search demand', () => {
  assert.deepEqual(
    MARKETING_NAV_MODELS
      .filter(({ key }) => ['flux-3-max', 'ltx-2-5-pro', 'wan-3-prime', 'happy-horse-1-1'].includes(key))
      .map(({ key }) => key),
    ['wan-3-prime', 'happy-horse-1-1'], // FLUX and LTX are hidden by the Keyvo visibility policy
  );
  const expectedComparisons = [
    'kling-v4-vs-seedance-2-5',
    'minimax-h3-vs-seedance-2-5',
  ]; // LTX, Veo and Seedance 2.0 comparisons are hidden by the Keyvo visibility policy (owner allowlist 2026-11-14)
  const actualComparisons = MARKETING_NAV_DROPDOWNS.compare?.items
    .map(({ key }) => key)
    .filter((key) => expectedComparisons.includes(key)) ?? [];
  assert.deepEqual(actualComparisons, expectedComparisons);

  for (const locale of ['en', 'fr', 'es'] as const) {
    const dictionary = JSON.parse(readFileSync(`frontend/messages/${locale}.json`, 'utf8'));
    for (const key of expectedComparisons) {
      assert.equal(typeof dictionary.nav.dropdown.compare.items[key], 'string', `${locale}:${key}`);
    }
  }
});

test('localized marketing dropdown sections avoid English fallbacks', () => {
  const expectedUseCaseKeys = ['cinematic-realism', 'image-to-video', 'fast-drafts', 'ads'];
  const forbiddenFallbacks = [
    'All use-case guides',
    'Best models by use case',
    'Cinematic realism',
    'Fast drafts',
    'Product ads',
    'AI Upscale',
  ];

  for (const locale of ['fr', 'es'] as const) {
    const dictionary = JSON.parse(readFileSync(`frontend/messages/${locale}.json`, 'utf8'));
    const dropdown = dictionary.nav.dropdown;
    const modelsSection = dropdown.models.sections.useCaseGuides.items;
    const compareSection = dropdown.compare.sections.useCaseGuides.items;

    assert.equal(typeof modelsSection['all-use-case-guides'], 'string', `${locale} models dropdown should localize all-use-case-guides`);
    assert.equal(typeof compareSection['best-for'], 'string', `${locale} compare dropdown should localize best-for`);

    for (const key of expectedUseCaseKeys) {
      assert.equal(typeof modelsSection[key], 'string', `${locale} models dropdown should localize ${key}`);
      assert.equal(typeof compareSection[key], 'string', `${locale} compare dropdown should localize ${key}`);
    }
    assert.equal(typeof dropdown.tools.items.upscale, 'string', `${locale} tools dropdown should localize upscale`);

    const navJson = JSON.stringify(dropdown);
    for (const fallback of forbiddenFallbacks) {
      assert.equal(navJson.includes(fallback), false, `${locale} dropdown should not expose "${fallback}"`);
    }
  }

  assert.match(headerBarSource, /nav\.dropdown\.\$\{item\.key\}\.sections/);
});

test('marketing footer keeps crawlable Best-For hub and priority child links', () => {
  assert.equal(hrefPath(MARKETING_NAV_BEST_FOR_HUB.href), '/ai-video-engines/best-for');
  assert.deepEqual(
    MARKETING_NAV_BEST_FOR_USE_CASES.map((item) => [item.label, hrefPath(item.href)]),
    bestForUseCaseLinks
  );
});

test('examples navigation exposes discoverable families without promoting archives', () => {
  const examplesDropdown = MARKETING_NAV_DROPDOWNS.examples;
  assert.equal(examplesDropdown?.desktopColumns, 2);
  // The Veo family is admin-tier on the owner allowlist (2026-11-14): customers never see it in navigation.
  // LTX is not in keyvo-visible-families.json, so it stays out of the Keyvo dropdown; HappyWan is offered (2026-12-10).
  assert.deepEqual(examplesDropdown?.items.map((item) => item.key), ['all-examples', 'happywan', 'kling', 'seedance', 'wan', 'hailuo']);
  assert.equal(hrefPath(examplesDropdown?.items[0].href), '/examples');
  assert.equal(examplesDropdown?.allLinkInItems, true, 'the root gallery is a primary entry instead of a duplicate heading action');
  for (const locale of ['en', 'fr', 'es']) {
    const copy = JSON.parse(readFileSync(`frontend/messages/${locale}.json`, 'utf8')).nav.dropdown;
    assert.equal(copy.examples.items['all-examples'], copy.allExamples);
    assert.match(copy.examples.descriptions['all-examples'], /prompt/i);
  }
  const allEntries = [...examplesDropdown!.items, ...examplesDropdown!.sections!.flatMap(section => section.items)];
  assert.deepEqual(allEntries.map(item => item.key).sort(), ['all-examples','happywan','seedance','kling','wan','happy-horse','hailuo'].sort());
  // Upstream lists grok and flux as sections; both families are outside keyvo-visible-families.json.
  assert.equal(allEntries.some(item => ['grok', 'flux'].includes(item.key)), false, 'grok and flux are hidden on Keyvo');
  assert.equal(new Set(allEntries.map(item => item.key)).size, allEntries.length);
  assert.equal(allEntries.some(item => item.key === 'pika'), false);
  // Keyvo's visible families exclude Pika (config/keyvo-visible-families.json), so its family page is not published.
  assert.equal(resolveExampleFamilyId('pika'), null, 'the Pika family is hidden on Keyvo');

  assert.match(marketingDesktopNavSource, /dropdown\.desktopColumns === 2/);
  assert.match(marketingDesktopNavSource, /two-columns/);
  assert.match(headerBarSource, /grid grid-cols-2 gap-1/);
});

test('marketing footer projects the current bounded model menu instead of a second stale roster', () => {
  assert.match(marketingFooterSource, /FOOTER_MODELS\.map/);
  assert.ok(FOOTER_MODELS.length <= 10);
  for (const item of FOOTER_MODELS) assert.ok(MARKETING_NAV_MODELS.some(model => model.key === item.key));
  assert.doesNotMatch(marketingFooterSource, /slug: 'ltx-2-3-fast'/);
  assert.doesNotMatch(marketingFooterSource, /slug: 'wan-2-6'/);
});

test('marketing footer leads with the Keyvo-offered launch models and keeps their capacities', () => {
  // MAGI-2, FLUX 3 Max, Veo 3.1 (admin tier), LTX 2.5 Pro and Seedance 2.5 Flash (page unpublished) are hidden on Keyvo.
  // Kling 4.0 Flash and MiniMax keep the slots upstream handed to MAGI-2.
  // The footer is a select() over the Keyvo-filtered navigation projection, so only offered models survive.
  assert.deepEqual(FOOTER_MODELS.map(item => item.key), [
    'happywan', 'kling-v4-flash', 'kling-v4', 'minimax-h3', 'seedance-2-5', 'wan-3',
  ]);
  assert.deepEqual(FOOTER_MODELS.find(item => item.key === 'kling-v4')?.href, {
    pathname: '/models/[slug]', params: { slug: 'kling-v4' },
  });
  assert.deepEqual(FOOTER_EXAMPLES.map(item => item.key), [
    'happywan', 'kling', 'seedance', 'wan', 'hailuo',
  ]);
});

test('marketing navigation avoids background-prefetching every crawlable destination', () => {
  for (const [surface, source] of [
    ['desktop navigation', marketingDesktopNavSource],
    ['footer', marketingFooterSource],
  ] as const) {
    const linkOpeningTags = source.match(/<Link\b[\s\S]*?>/g) ?? [];
    assert.ok(linkOpeningTags.length > 0, `${surface} should render links`);

    for (const tag of linkOpeningTags) {
      assert.match(tag, /prefetch=\{false\}/, `${surface} links should load only after navigation`);
    }
  }
});

test('model pages do not prefetch every linked route while their hero media is loading', () => {
  const componentSources = readdirSync(modelPageComponentsDirectory)
    .filter((file) => file.endsWith('.tsx'))
    .map((file) => [file, readFileSync(join(modelPageComponentsDirectory, file), 'utf8')] as const);

  for (const [file, source] of componentSources) {
    const linkOpeningTags = source.match(/<Link\b[\s\S]*?>/g) ?? [];
    for (const tag of linkOpeningTags) {
      assert.match(tag, /prefetch=\{false\}/, `${file} links should load only after navigation`);
    }
  }
});

test('marketing footer renders neither Best-For use cases nor popular comparisons under the Keyvo policy', () => {
  // Upstream's flagged cinematic footer keeps the two lists, empty while comparisons are hidden on Keyvo.
  const start = marketingFooterSource.indexOf('  if (navigation.guides) {');
  const end = marketingFooterSource.indexOf('\n  }\n', start);
  assert.ok(start > 0 && end > start);
  const cinematic = marketingFooterSource.slice(start, end);
  assert.match(cinematic, /const compareHidden = isKeyvoCompareHidden\(\);/);
  assert.match(cinematic, /const comparisonLinks: FooterLink\[\] = compareHidden \? \[\] : \[/);
  assert.match(cinematic, /const useCaseLinks: FooterLink\[\] = compareHidden \? \[\] : \[/);
  const source = marketingFooterSource.slice(0, start) + marketingFooterSource.slice(end);
  assert.doesNotMatch(source, /comparisonLinks|useCaseLinks|useCasesTitle|comparisonsTitle/);
  assert.doesNotMatch(marketingFooterSource, /MARKETING_NAV_BEST_FOR_HUB|MARKETING_NAV_BEST_FOR_USE_CASES/);
});

test('marketing brand mark is decorative alongside the visible wordmark', () => {
  for (const source of [marketingNavSource, marketingFooterSource]) assert.match(source, /<BrandLockup/);
  const brand = readFileSync('frontend/components/brand/BrandLockup.tsx', 'utf8');
  assert.match(brand, /<svg[^>]+aria-hidden="true"/);
  assert.match(brand, /<strong>Key<span>vo<\/span><\/strong>/);
});

test('marketing footer no longer renders comparison links under the Keyvo policy', () => {
  assert.doesNotMatch(marketingFooterSource, /FOOTER_COMPARISONS/);
  // The only comparison href sits in the flagged cinematic list that compareHidden empties.
  assert.equal(marketingFooterSource.split("ai-video-engines'").length, 2);
  assert.match(marketingFooterSource, /comparisonLinks: FooterLink\[\] = compareHidden \? \[\] : \[[^;]*href: '\/ai-video-engines' \},\n    \];/);
  assert.doesNotMatch(marketingFooterSource, /seedance-1-5-pro|ltx-2-3/);
});

test('marketing footer links to the pay-as-you-go support page without promoting it to top nav', () => {
  const productLinksBlock = marketingFooterSource.slice(
    marketingFooterSource.indexOf('const productLinks'),
    marketingFooterSource.indexOf('const companyLinks')
  );

  assert.match(productLinksBlock, /footer\.sections\.product\.items\.paygVideo/);
  assert.match(productLinksBlock, /\/pay-as-you-go-ai-video-generator/);
  assert.doesNotMatch(marketingNavSource, /pay-as-you-go-ai-video-generator/);
});

test('marketing nav keeps logged-out state after an explicit workspace logout intent', () => {
  assert.match(marketingNavSource, /import \{ consumeLogoutIntent, setLogoutIntent \} from '@\/lib\/logout-intent';/);
  assert.match(marketingNavSource, /const logoutIntentActive = consumeLogoutIntent\(\);/);
  assert.match(marketingNavSource, /if \(logoutIntentActive\) \{\s*await supabase\.auth\.signOut\(\{ scope: 'local' \}\)\.catch\(\(\) => undefined\);\s*return;/s);
  assert.match(marketingNavSource, /if \(logoutIntentActive\) return;/);
});

test('default marketing routes initialize the intl request locale before rendering links', () => {
  const source = readFileSync('frontend/app/default-marketing-layout.tsx', 'utf8');

  assert.match(source, /import \{ setRequestLocale \} from 'next-intl\/server';/);
  assert.match(source, /setRequestLocale\(DEFAULT_LOCALE\);/);
});

test('intl request config does not let locale cookies override unprefixed marketing routes', () => {
  const source = readFileSync('frontend/i18n/request.ts', 'utf8');

  assert.doesNotMatch(source, /next\/headers/);
  assert.doesNotMatch(source, /LOCALE_COOKIE/);
  assert.doesNotMatch(source, /cookieLocale/);
  assert.match(source, /\(isAppLocale\(segmentLocale\) && segmentLocale\) \|\|\s*defaultLocale/s);
});

test('404 pages use plain localized hrefs without requiring an intl link provider', () => {
  const globalNotFoundSource = readFileSync('frontend/app/not-found.tsx', 'utf8');
  const localizedNotFoundSource = readFileSync('frontend/app/(localized)/[locale]/(marketing)/404/page.tsx', 'utf8');

  for (const source of [globalNotFoundSource, localizedNotFoundSource]) {
    assert.doesNotMatch(source, /@\/i18n\/navigation/);
    assert.doesNotMatch(source, /linkComponent=\{Link\}/);
    assert.match(source, /localizePathFromEnglish/);
    assert.match(source, /homeHref=\{localizePathFromEnglish\([^,]+, '\/'\)\}/);
    assert.match(source, /modelsHref=\{localizePathFromEnglish\([^,]+, '\/models'\)\}/);
  }
});

test('middleware avoids self-rewriting default-locale marketing routes on loopback', () => {
  const source = readFileSync('frontend/middleware.ts', 'utf8');
  const bypassBlock = source.slice(
    source.indexOf('if ((isBotRequest || bypassLocaleRedirect) && !hasLocalePrefix(pathname))'),
    source.indexOf('response = handleI18nRouting(req);')
  );

  assert.match(bypassBlock, /if \(defaultPrefix\)/);
  assert.match(bypassBlock, /response = NextResponse\.rewrite\(rewriteUrl\);/);
  assert.match(bypassBlock, /else \{\s*response = NextResponse\.next\(\);/s);
});

test('every example family has a real logo or a deliberate pictogram', () => {
  const entries = [...MARKETING_NAV_DROPDOWNS.examples!.items, ...MARKETING_NAV_DROPDOWNS.examples!.sections!.flatMap(section => section.items)];
  for (const entry of entries) {
    assert.ok(entry.icon || getPartnerBrandMark({id:entry.key, brandId:entry.brandId}), entry.key);
  }
  assert.equal(entries.find(entry => entry.key === 'sora')?.brandId, undefined);
  for (const entry of MARKETING_NAV_DROPDOWNS.compare!.items) {
    assert.equal(entry.comparisonBrands?.length, 2);
    for (const brand of entry.comparisonBrands!) assert.ok(getPartnerBrandMark(brand), brand.id);
  }
});

test('MCP anchors describe the destination and the hidden Blog is not offered in resources', () => {
  assert.equal(MARKETING_NAV_DROPDOWNS.tools!.sections!.some(section => section.items.some(item => item.href === '/blog')), false);
  for (const locale of ['en', 'fr', 'es']) {
    const dictionary = JSON.parse(readFileSync(`frontend/messages/${locale}.json`, 'utf8'));
    const anchors = dictionary.footer.mcpFeature.anchors;
    assert.match(anchors.codex, /plugin.*Codex/i);
    assert.match(anchors.chatgpt, /ChatGPT/);
    assert.match(anchors.claude, /Claude/);
    assert.match(anchors.openclaw, /[Ss]kill.*OpenClaw/);
    assert.match(anchors.n8n, /n8n/);
  }
});
