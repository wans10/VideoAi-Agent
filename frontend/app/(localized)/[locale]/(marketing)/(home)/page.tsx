import { homeSocialPreview } from '@/lib/seo/social-preview-images';
import '@/styles/marketing-cinema.css';
import '@/styles/marketing-home.css';
import './_components/cinema/cinema.css';
import { CinemaHome } from './_components/cinema/CinemaHome';
import { CinemaHero } from './_components/cinema/CinemaHero';
import { createCinemaPrices } from './_components/cinema/pricing';
import { previewOrigin } from './_components/cinema/review';
import { Suspense } from 'react';
import { HomePricingSection } from '@/components/marketing/home/HomePricingSection';
import { HomeDeferredPricing } from './_components/HomeDeferredPricing';
import { HomePromptHero } from '@/components/marketing/home/HomePromptHero';
import { HomeShowcaseWall } from '@/components/marketing/home/HomeShowcaseWall.client';
import { getHomeShowcaseCopy } from '@/components/marketing/home/home-showcase-copy';
import { prepareHomePricingData } from './_lib/home-pricing-data';
import { prepareHomePageData } from './_lib/home-page-data';
import { HOME_SHOWCASE_FIRST_BATCH, getShowcaseScenePosters, listShowcaseCards } from './_lib/home-route-data/showcase';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { resolveDictionary } from '@/lib/i18n/server';
import { normalizeAppLocale } from '@/i18n/locales';
import { buildSeoMetadata } from '@/lib/seo/metadata';
import { DeferredMarketingContent } from '@/components/marketing/DeferredMarketingContent';
import {
  HomeFaq,
  HomeHero,
  WorkflowSeoSummary,
  type WorkflowSeoSummaryCopy,
} from '@/components/marketing/home/HomeRedesignSections';
import { buildHeroContent, buildProgrammedHeroItems, filterProviderItems, type RedesignContent } from './_lib/home-route-data';
import { isKeyvoHomeFaqHidden, isKeyvoHomePricingTeaserHidden } from '@/config/keyvo-disabled-features';
import { getMcpInternalLink } from '@/lib/mcp-internal-links';
import { buildFaqSchema, buildItemListSchema, buildSoftwareSchema, serializeJsonLd } from './_lib/home-jsonld';

export const revalidate = 60;

const hasCinemaOpening = () => process.env.MAXVIDEOAI_HOME_HERO === 'v3';

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const params = await props.params;
  const locale = normalizeAppLocale(params.locale);
  const t = await getTranslations({ locale, namespace: 'home.meta' });

  return buildSeoMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    hreflangGroup: 'home',
    ...homeSocialPreview(locale, hasCinemaOpening(), t('title')),
  });
}

export default async function HomePage(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;
  const locale = normalizeAppLocale(params.locale);
  const { dictionary } = await resolveDictionary({ locale });
  const content = dictionary.home.redesign as RedesignContent;
  const workflowSeoCopy = dictionary.home.seoContent as WorkflowSeoSummaryCopy | undefined;
  const newHero = hasCinemaOpening();
  const newSections = process.env.MAXVIDEOAI_HOME_SECTIONS === 'v3';
  // Upstream's cinematic redesign stays behind its flags; Keyvo's works-wall home is the default.
  const cinema = newHero || newSections
    ? { locale, prices: createCinemaPrices(locale), preview: previewOrigin(), content, credit: dictionary.home.partners?.startupFameLabel ?? 'Featured on Startup Fame' }
    : null;
  if (cinema && newSections) {
    if (newHero) return <CinemaHome {...cinema} />;
    const pendingData = prepareHomePageData(locale, content);
    const { programmedHeroSlots } = await pendingData.critical;
    return <CinemaHome {...cinema} originalHero={
      <HomeHero copy={buildHeroContent(locale, content)} programmedHeroItems={buildProgrammedHeroItems(locale, content, programmedHeroSlots)} currentHeroPricesPending={pendingData.heroPrices} locale={locale} />
    } />;
  }
  const showPricing = !isKeyvoHomePricingTeaserHidden();
  const showFaq = !isKeyvoHomeFaqHidden();
  const pricing = showPricing ? prepareHomePricingData(locale) : null;
  const showcaseCopy = getHomeShowcaseCopy(locale);
  const showcase = listShowcaseCards(0, HOME_SHOWCASE_FIRST_BATCH);
  const scenePosters = getShowcaseScenePosters();
  const mcpLink = getMcpInternalLink(locale, 'home');
  const providers = filterProviderItems(content);
  const softwareSchema = buildSoftwareSchema(content, locale);
  const faqSchema = showFaq ? buildFaqSchema(content.faq.items) : null;
  const itemListSchema = buildItemListSchema(content, providers);

  return (
    <div className="home-monochrome home-cinema home-showcase">
      {cinema ? <div className="mv-home"><CinemaHero locale={locale} prices={cinema.prices} preview={cinema.preview} /></div> : <HomePromptHero
        copy={showcaseCopy}
        scenePosters={showcaseCopy.scenes.map((scene) => ({ id: scene.id, posterUrl: scenePosters[scene.id].posterUrl }))}
      />}
      <HomeShowcaseWall initialCards={showcase.cards} hasMore={showcase.hasMore} copy={showcaseCopy} locale={locale} assistant={mcpLink} />
      {pricing ? (
        <DeferredMarketingContent>
          <Suspense fallback={<HomePricingSection locale={locale} copy={content.pricingTrust} pending />}>
            <HomeDeferredPricing locale={locale} models={pricing.priceModels} copy={content.pricingTrust} />
          </Suspense>
        </DeferredMarketingContent>
      ) : null}
      <DeferredMarketingContent>
        {workflowSeoCopy ? <WorkflowSeoSummary copy={workflowSeoCopy} locale={locale} /> : null}
        {showFaq ? <HomeFaq copy={content.faq} items={content.faq.items} /> : null}
      </DeferredMarketingContent>
      <script id="home-webapp-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(softwareSchema) }} />
      {faqSchema ? <script id="home-faq-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }} /> : null}
      <script id="home-provider-itemlist-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListSchema) }} />
    </div>
  );
}
