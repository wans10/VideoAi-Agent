import type { AppLocale } from '@/i18n/locales';
import { getModelFamilyDefinition } from '@/config/model-families';
import { getLocalizedModelData } from '@/lib/examples/modelLandingData';
import { buildGenericLocalizedModelData } from '@/lib/examples/modelLandingGenericData';
import { getExampleFamilyIds, getExampleFamilyVariantLabels } from '@/lib/model-families';
import type {
  CanonicalExampleModelSlug,
  ExampleModelLanding,
} from '@/lib/examples/modelLandingTypes';

export { getHubExamplesFaq } from '@/lib/examples/modelLandingFaq';
export type { ExampleFaqItem, ExampleModelLanding, ExampleSectionItem } from '@/lib/examples/modelLandingTypes';

export function getCanonicalExampleModelSlugs(): CanonicalExampleModelSlug[] {
  return getExampleFamilyIds();
}

export function getExampleModelLabel(_locale: AppLocale, slug: string): string | null {
  const normalized = slug.trim().toLowerCase() as CanonicalExampleModelSlug;
  return getModelFamilyDefinition(normalized)?.label ?? null;
}

function formatLocalizedList(locale: AppLocale, items: string[]): string {
  if (!items.length) return '';
  if (items.length === 1) return items[0];
  if (locale === 'zh') return items.join('、');
  const conjunction = locale === 'fr' ? 'et' : locale === 'es' ? 'y' : 'and';
  if (items.length === 2) return `${items[0]} ${conjunction} ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, ${conjunction} ${items[items.length - 1]}`;
}

export function getExampleModelLanding(locale: AppLocale, slug: string): ExampleModelLanding | null {
  const normalized = slug.trim().toLowerCase() as CanonicalExampleModelSlug;
  const family = getModelFamilyDefinition(normalized);
  if (!family) return null;

  const label = family.label;
  const variants = getExampleFamilyVariantLabels(normalized);
  const variantsList = formatLocalizedList(locale, variants);
  const variantsSentence =
    variantsList.length > 0
      ? locale === 'fr'
        ? `Cette page regroupe ${variantsList}.`
        : locale === 'es'
          ? `Esta página reúne ${variantsList}.`
          : locale === 'zh'
            ? `本页面汇集了 ${variantsList}。`
            : `This page includes ${variantsList}.`
      : locale === 'fr'
        ? `Cette page regroupe plusieurs modèles ${label}.`
        : locale === 'es'
          ? `Esta página reúne varios modelos de ${label}.`
          : locale === 'zh'
            ? `本页面包含多个 ${label} 模型。`
            : `This page includes multiple ${label} models.`;
  const localized = getLocalizedModelData(locale)[normalized] ?? buildGenericLocalizedModelData(locale, label, variantsSentence);
  const metaTitle =
    localized.metaTitle ??
    (locale === 'fr'
      ? `Exemples vidéo IA ${label} (prompts + réglages) | Keyvo`
      : locale === 'es'
        ? `Ejemplos de video con IA de ${label} (prompts + ajustes) | Keyvo`
        : locale === 'zh'
          ? `${label} AI 视频案例（提示词 + 参数设置）| Keyvo`
          : `${label} AI Video Examples (Prompts + Settings) | Keyvo`);
  const sectionPromptTitle =
    locale === 'fr'
      ? `Rédiger un prompt pour ${label}`
      : locale === 'es'
        ? `Cómo escribir un prompt para ${label}`
        : locale === 'zh'
          ? `如何编写 ${label} 提示词`
          : `How to write a ${label} prompt`;
  const sectionLimitsTitle =
    locale === 'fr'
      ? 'Forces et limites par modèle'
      : locale === 'es'
        ? 'Fortalezas y límites por modelo'
        : locale === 'zh'
          ? '各模型的优势与局限'
          : 'Strengths and limits by model';
  const sectionPricingTitle =
    locale === 'fr'
      ? 'Estimer le coût de votre vidéo'
      : locale === 'es'
        ? 'Cuánto costaría tu video'
        : locale === 'zh'
          ? '哪些因素影响价格？'
          : 'What affects the price?';

  return {
    slug: normalized,
    label,
    cover: family.cover && localized.coverAlt
      ? { ...family.cover, alt: localized.coverAlt }
      : undefined,
    metaTitle,
    metaDescription:
      localized.metaDescription ??
      (locale === 'fr'
        ? `Exemples vidéo IA ${label} avec prompts, réglages et tarifs actuels estimés sur les fiches disponibles. ${variantsSentence}`
        : locale === 'es'
          ? `Ejemplos de video con IA de ${label} con prompts, ajustes y precios actuales estimados en las fichas disponibles. ${variantsSentence}`
          : locale === 'zh'
            ? `${label} AI 视频案例合集：查看提示词、参数设置与价格参考，点开案例即可复刻。${
                variants.length > 0
                  ? `涵盖 ${variants.slice(0, 3).join('、')}${variants.length > 3 ? ' 等' : ''}。`
                  : ''
              }`
          : `${label} examples with prompts, settings, and current price estimates on available detail pages. ${variantsSentence}`),
    heroTitle:
      localized.heroTitle ??
      (locale === 'fr' ? `Exemples ${label}` : locale === 'es' ? `Ejemplos de ${label}` : locale === 'zh' ? `${label} 案例` : `${label} Examples`),
    heroSubtitle: localized.subtitle,
    heroLink: localized.heroLink,
    guideTitle: localized.guideTitle,
    intro: localized.intro,
    summary: localized.summary,
    sections: [
      {
        title: localized.sectionTitles?.[0] ?? sectionPromptTitle,
        body: localized.promptPatterns,
      },
      {
        title: localized.sectionTitles?.[1] ?? sectionLimitsTitle,
        body: localized.strengthsLimits,
      },
      {
        title: localized.sectionTitles?.[2] ?? sectionPricingTitle,
        body: localized.pricingNotes,
      },
    ],
    faqTitle:
      locale === 'fr'
        ? `Questions sur ${label}`
        : locale === 'es'
          ? `Preguntas sobre ${label}`
          : locale === 'zh'
            ? `关于 ${label} 的常见问题`
            : `Questions about ${label}`,
    faqItems: localized.faq,
  };
}
