import { isKeyvoCompareHidden } from '@/config/keyvo-model-visibility';
import type { AppLocale } from '@/i18n/locales';
import { isComparisonLinkable } from '@/lib/compare-hub/data';
import { buildCompareHref, buildModelHref } from './examples-route-utils';

type PaginationDictionary = {
  prev?: string;
  next?: string;
  page?: string;
  loadMore?: string;
};

export type ExamplesNextStepLink = {
  href: string;
  label: string;
  comparison?: readonly [leftEngineId: string, rightEngineId: string];
  modelSlug?: string;
};

export function getExamplesEditorialSections(
  sections: Array<{ title: string; body: string }>,
  replacementTitles: string[] | null,
) {
  return sections.map((section, index) => ({
    title: replacementTitles?.[index] ?? section.title,
    body: section.body,
  }));
}

const guidanceLabels = {
  en: ['Prompt tips by mode', 'Model limits', 'Comparing quotes'],
  fr: ['Conseils par mode', 'Limites du modèle', 'Comparer les devis'],
  es: ['Consejos por modo', 'Límites del modelo', 'Comparar presupuestos'],
  zh: ['各模式提示词技巧', '模型限制', '报价对比'],
};

// Keep the complete advice in the server HTML. Only the long guides in these
// galleries need a disclosure. A version such as "Kling 3.0" stays intact.
export function getGalleryGuidance(family: string | null, locale: AppLocale, index: number, body: string) {
  const label = guidanceLabels[locale][index];
  if (!label || (family !== 'kling' && family !== 'grok') || body.length <= 350) {
    return { lead: body };
  }
  const split = body.indexOf('. ');
  if (split < 0) return { lead: body };
  return { lead: body.slice(0, split + 1), label, more: body.slice(split + 2) };
}

export function getExamplesBrowseByModelLabel(locale: AppLocale) {
  return locale === 'fr' ? 'Parcourir par famille de modèles' : locale === 'es' ? 'Explorar por familia de modelos' : locale === 'zh' ? '按模型系列浏览' : 'Browse by model family';
}

export function getExamplesGalleryUiCopy(locale: AppLocale, pagination: PaginationDictionary = {}) {
  const fallback =
    locale === 'fr'
      ? {
          prev: 'Précédent',
          next: 'Suivant',
          page: 'Page',
          loadMore: 'Voir plus d’exemples',
          loading: 'Chargement…',
          noPreview: 'Aucun aperçu',
          audioAvailable: 'Audio disponible à la lecture',
          detailsCta: 'Voir prompt, réglages et prix',
        }
      : locale === 'es'
        ? {
            prev: 'Anterior',
            next: 'Siguiente',
            page: 'Página',
            loadMore: 'Ver más ejemplos',
            loading: 'Cargando…',
            noPreview: 'Sin vista previa',
            audioAvailable: 'Audio disponible al reproducir',
            detailsCta: 'Ver prompt, ajustes y precio',
          }
        : locale === 'zh' ? {
            prev: '上一页', next: '下一页', page: '页', loadMore: '加载更多案例', loading: '加载中…', noPreview: '暂无预览', audioAvailable: '播放时可听音频', detailsCta: '查看设置与价格',
          } : {
            prev: 'Previous',
            next: 'Next',
            page: 'Page',
            loadMore: 'Load more examples',
            loading: 'Loading…',
            noPreview: 'No preview',
            audioAvailable: 'Audio available on playback',
            detailsCta: 'View prompt, settings & price',
          };

  return {
    ...fallback,
    prev: pagination.prev ?? fallback.prev,
    next: pagination.next ?? fallback.next,
    page: pagination.page ?? fallback.page,
    loadMore: pagination.loadMore ?? fallback.loadMore,
  };
}

export function getExamplesLongDescription(locale: AppLocale) {
  if (locale === 'fr') {
    return 'Ouvrez une vidéo pour retrouver son prompt, sa durée et ses réglages. Si le tarif actuel du modèle est disponible, vous verrez aussi une estimation pour votre propre version.';
  }
  if (locale === 'es') {
    return 'Abre un video para ver el prompt, la duración y los ajustes que se usaron. Si el precio actual del modelo está disponible, también verás cuánto podría costar tu versión.';
  }
  if (locale === 'zh') return '打开 AI 视频案例，查看提示词、时长和设置。当前模型有可用价格时，还会显示制作你自己版本的预估费用。';
  return 'Open an AI video example to see its prompt, duration and settings. When a current model price is available, you’ll also see an estimate for your own version.';
}

export function getKlingExamplesSectionTitles(locale: AppLocale, isKlingLanding: boolean) {
  if (!isKlingLanding) return null;
  if (locale === 'fr') {
    return ['Prompts Kling AI à réutiliser', 'Animer une image de départ', 'Réglages et choix du modèle'];
  }
  if (locale === 'es') {
    return ['Prompts de Kling AI para reutilizar', 'Cómo animar una imagen', 'Ajustes y elección del modelo'];
  }
  if (locale === 'zh') return ['可复用的 Kling AI 提示词', '如何让静态图片动起来', '选择模型与设置'];
  return ['Kling AI prompts to reuse', 'How to animate a still image', 'Choosing a model and settings'];
}

export function getExamplesModelPageLabels({
  isKlingLanding,
  isLtxLanding,
  isSeedanceLanding,
  locale,
}: {
  isKlingLanding: boolean;
  isLtxLanding: boolean;
  isSeedanceLanding: boolean;
  locale: AppLocale;
}) {
  const modelPagesLabel =
    locale === 'fr'
      ? 'Fiches des modèles'
      : locale === 'es'
        ? 'Detalles de los modelos'
        : locale === 'zh' ? '相关模型页面' : 'Model details';
  const currentModelPagesLabel =
    isKlingLanding
      ? locale === 'fr'
        ? 'Choisissez votre modèle Kling'
        : locale === 'es'
          ? 'Elige tu modelo Kling'
          : locale === 'zh' ? '选择您的 Kling 模型' : 'Choose your Kling model'
      : isLtxLanding
        ? locale === 'fr'
          ? 'Choisissez votre modèle LTX'
          : locale === 'es'
            ? 'Elige tu modelo LTX'
            : locale === 'zh' ? '选择您的 LTX 模型' : 'Choose your LTX model'
      : isSeedanceLanding
        ? locale === 'fr'
          ? 'Choisissez votre modèle Seedance'
          : locale === 'es'
            ? 'Elige tu modelo Seedance'
            : locale === 'zh' ? '选择您的 Seedance 模型' : 'Choose your Seedance model'
        : locale === 'fr'
          ? 'Modèles actuels'
          : locale === 'es'
            ? 'Modelos actuales'
            : locale === 'zh' ? '当前模型页面' : 'Current models';
  const supportedOlderVersionLabel = locale === 'fr' ? 'Versions historiques' : locale === 'es' ? 'Versiones anteriores' : locale === 'zh' ? '更早版本' : 'Earlier versions';
  const pricingLinkLabel =
    locale === 'fr' ? 'Comparer les tarifs' : locale === 'es' ? 'Comparar precios' : locale === 'zh' ? '比较价格' : 'Compare prices';

  return {
    currentModelPagesLabel,
    modelPagesLabel,
    pricingLinkLabel,
    supportedOlderVersionLabel,
  };
}

export function buildExamplesNextStepLinks({
  appLocale,
  familySlug,
  isKlingLanding,
  isLtxLanding,
  isSeedanceLanding,
  isVeoLanding,
  locale,
  pricingPath,
}: {
  appLocale: AppLocale;
  familySlug?: string;
  isKlingLanding: boolean;
  isLtxLanding: boolean;
  isSeedanceLanding: boolean;
  isVeoLanding: boolean;
  locale: AppLocale;
  pricingPath: string;
}): ExamplesNextStepLink[] {
  const compareLabel = locale === 'fr' ? 'Comparer' : locale === 'es' ? 'Comparar' : locale === 'zh' ? '对比' : 'Compare';
  const conjunction = locale === 'fr' ? ' et ' : locale === 'es' ? ' con ' : ' and ';
  const hiddenComparisonLinks = new Set<ExamplesNextStepLink>();
  const comparisonLink = (slug: string, label: string): ExamplesNextStepLink => {
    const separator = slug.indexOf('-vs-');
    const link: ExamplesNextStepLink = {
      href: buildCompareHref(appLocale, slug),
      label: locale === 'zh' ? label.replace(/ vs /g, ' 对比 ') : `${compareLabel} ${label.replace(' vs ', conjunction)}`,
      comparison: separator > 0 ? [slug.slice(0, separator), slug.slice(separator + 4)] : undefined,
    };
    hiddenComparisonLinks.add(link);
    return link;
  };
  const family = familySlug ?? (isLtxLanding ? 'ltx' : isKlingLanding ? 'kling' : isSeedanceLanding ? 'seedance' : isVeoLanding ? 'veo' : '');
  // Lead with the current generation; retain selected historical comparisons for
  // visitors evaluating older examples. Published routes remain unchanged.
  const comparisons: Record<string, Array<[string, string]>> = {
    ltx: [
      ['ltx-2-5-fast-vs-ltx-2-5-pro', 'LTX 2.5 Fast vs Pro'],
      ['ltx-2-5-pro-vs-seedance-2-5', 'LTX 2.5 Pro vs Seedance 2.5'],
      ['ltx-2-5-pro-vs-veo-3-1', 'LTX 2.5 Pro vs Veo 3.1'],
      ['ltx-2-3-fast-vs-ltx-2-3-pro', 'LTX 2.3 Fast vs Pro'],
    ],
    kling: [
      ['kling-v4-vs-kling-v4-5-preview', 'Kling 4.0 vs Kling 4.5 Preview'],
      ['kling-v4-5-preview-vs-seedance-2-6', 'Kling 4.5 Preview vs Seedance 2.6'],
      ['kling-v4-vs-seedance-2-5', 'Kling 4.0 vs Seedance 2.5'],
      ['kling-3-pro-vs-kling-3-standard', 'Kling 3 Pro vs Standard'],
      ['kling-v4-vs-wan-3-prime', 'Kling 4.0 vs Wan 3 Prime'],
      ['kling-o3-pro-vs-kling-v4', 'Kling 3.0 Omni Pro vs Kling 4.0'],
      ['kling-3-pro-vs-seedance-2-5', 'Kling 3 Pro vs Seedance 2.5'],
      ['kling-3-pro-vs-minimax-h3', 'Kling 3 Pro vs MiniMax H3'],
      ['kling-3-pro-vs-veo-3-1', 'Kling 3 Pro vs Veo 3.1'],
    ],
    seedance: [
      ['kling-v4-5-preview-vs-seedance-2-6', 'Kling 4.5 Preview vs Seedance 2.6'],
      ['seedance-2-5-vs-seedance-2-5-flash', 'Seedance 2.5 vs Flash'],
      ['kling-v4-vs-seedance-2-5', 'Kling 4.0 vs Seedance 2.5'],
      ['minimax-h3-vs-seedance-2-5', 'MiniMax H3 vs Seedance 2.5'],
      ['kling-3-pro-vs-seedance-2-5', 'Kling 3 Pro vs Seedance 2.5'],
      ['seedance-2-0-vs-seedance-2-0-fast', 'Seedance 2.0 vs Fast'],
      ['seedance-2-5-vs-veo-3-1', 'Seedance 2.5 vs Veo 3.1'],
    ],
    veo: [
      ['seedance-2-5-flash-vs-veo-3-1-fast', 'Seedance 2.5 Flash vs Veo 3.1 Fast'],
      ['gemini-omni-flash-vs-veo-3-1', 'Gemini Omni Flash 1.2 vs Veo 3.1'],
      ['seedance-2-5-vs-veo-3-1', 'Seedance 2.5 vs Veo 3.1'],
      ['minimax-h3-vs-veo-3-1', 'MiniMax H3 vs Veo 3.1'],
      ['veo-3-1-vs-veo-3-1-fast', 'Veo 3.1 vs Fast'],
    ],
    hailuo: [
      ['minimax-h3-vs-seedance-2-5-flash', 'MiniMax H3 vs Seedance 2.5 Flash'],
      ['minimax-h3-vs-minimax-h3-max', 'MiniMax H3 vs H3 Max'],
      ['minimax-h3-vs-veo-3-1', 'MiniMax H3 vs Veo 3.1'],
      ['minimax-h3-max-vs-seedance-2-5', 'MiniMax H3 Max vs Seedance 2.5'],
      ['minimax-hailuo-02-text-vs-veo-3-1-fast', 'Hailuo 02 vs Veo 3.1 Fast'],
    ],
    happywan: [
      ['happywan-vs-seedance-2-5', 'HappyWan vs Seedance 2.5'],
      ['happywan-vs-happywan-prime', 'HappyWan vs HappyWan Prime'],
      ['happywan-vs-wan-3', 'HappyWan vs Wan 3'],
    ],
    'happy-horse': [
      ['happy-horse-1-1-vs-veo-3-1-fast', 'Happy Horse 1.1 vs Veo 3.1 Fast'],
      ['happy-horse-1-1-vs-kling-o3-pro', 'Happy Horse 1.1 vs Kling 3.0 Omni Pro'],
    ],
    wan: [
      ['kling-v4-vs-wan-3-prime', 'Kling 4.0 vs Wan 3 Prime'],
      ['wan-3-vs-wan-3-prime', 'Wan 3 vs Wan 3 Prime'],
      ['happywan-vs-wan-3', 'HappyWan vs Wan 3'],
      ['wan-3-prime-vs-seedance-2-5', 'Wan 3 Prime vs Seedance 2.5'],
      ['wan-3-vs-kling-3-pro', 'Wan 3 vs Kling 3 Pro'],
    ],
  };
  const selected = comparisons[family];
  const links = selected
    ? selected
        .filter(([slug]) => isComparisonLinkable(slug))
        .slice(0, 4
          + Number(selected.some(([slug]) => slug.includes('seedance-2-5-flash') && isComparisonLinkable(slug)))
          + Number(family === 'seedance' && isComparisonLinkable('kling-v4-5-preview-vs-seedance-2-6')))
        .map(([slug, label]) => comparisonLink(slug, label))
    : buildDefaultLinks();
  // Keyvo hides comparison pages, so their links must not be offered.
  const visibleLinks = isKeyvoCompareHidden() ? links.filter((link) => !hiddenComparisonLinks.has(link)) : links;
  return visibleLinks.length > 0 ? visibleLinks : buildDefaultLinks().filter((link) => !hiddenComparisonLinks.has(link));

  function buildDefaultLinks(): ExamplesNextStepLink[] {
  return [
    { href: buildModelHref(appLocale, 'seedance-2-5'), label: 'Seedance 2.5', modelSlug: 'seedance-2-5' },
    { href: buildModelHref(appLocale, 'minimax-h3'), label: 'MiniMax H3', modelSlug: 'minimax-h3' },
    { href: buildModelHref(appLocale, 'wan-3'), label: 'Wan 3', modelSlug: 'wan-3' },
    comparisonLink('kling-3-pro-vs-seedance-2-5', 'Kling 3 Pro vs Seedance 2.5'),
    { href: pricingPath, label: locale === 'fr' ? 'Voir les tarifs' : locale === 'es' ? 'Ver precios' : locale === 'zh' ? '查看价格' : 'View pricing' },
  ];
  }
}

export function getExamplesMainVideoCopy(locale: AppLocale, familySlug?: string) {
  const showRecreationHint = familySlug === 'veo' || familySlug === 'hailuo' || familySlug === 'happywan';
  if (locale === 'fr') {
    return {
      recreationHint: showRecreationHint
        ? 'Depuis la fiche, reprenez cet exemple dans le studio, ajoutez vos sources et vérifiez le devis avant de générer.'
        : undefined,
      preview: 'Aperçu',
      openExample: 'Voir réglages et prix',
      openWatchPage: 'Ouvrir les détails de la vidéo',
      audioOn: 'Audio activé',
      fullPrompt: 'Prompt complet',
    };
  }
  if (locale === 'es') {
    return {
      recreationHint: showRecreationHint
        ? 'Desde la ficha, recrea este ejemplo en tu espacio de trabajo, añade tus fuentes y revisa el presupuesto antes de generar.'
        : undefined,
      preview: 'Vista previa',
      openExample: 'Ver ajustes y precio',
      openWatchPage: 'Abrir los detalles del video',
      audioOn: 'Audio activado',
      fullPrompt: 'Prompt completo',
    };
  }
  if (locale === 'zh') return {
    recreationHint: showRecreationHint ? '在详情页将此案例带入工作台，添加您的源素材，并在生成前检查报价。' : undefined,
    preview: '预览', openExample: '查看设置与价格', openWatchPage: '打开视频详情', audioOn: '音频已开启', fullPrompt: '完整提示词',
  };
  return {
    recreationHint: showRecreationHint
      ? 'From the detail page, recreate this example in your workspace, add your sources and review the quote before generating.'
      : undefined,
    preview: 'Preview',
    openExample: 'View settings & price',
    openWatchPage: 'Open video details',
    audioOn: 'Audio on',
    fullPrompt: 'Full prompt',
  };
}
