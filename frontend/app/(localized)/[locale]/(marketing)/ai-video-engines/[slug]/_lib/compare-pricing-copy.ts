import type { AppLocale } from '@/i18n/locales';
import type { ComparePricingDisplay } from './compare-page-types';

function getReferencePrice(display: ComparePricingDisplay, resolution: string): string | null {
  const { scenario } = display;
  if (
    display.quoteUnavailable ||
    scenario?.mode !== 't2v' ||
    scenario.durationSec !== 5 ||
    scenario.aspectRatio !== '16:9' ||
    scenario.audio !== true
  ) {
    return null;
  }
  return display.priceRows?.find((row) => row.resolution === resolution)?.totalPrice ?? null;
}

export function formatCompareReferencePrice(
  left: { name: string; pricing: ComparePricingDisplay },
  right: { name: string; pricing: ComparePricingDisplay },
  locale: AppLocale = 'en',
): string | null {
  const models = new Set([left.pricing.scenario?.modelId, right.pricing.scenario?.modelId]);
  let resolution = models.has('magi-2') || models.has('kling-v4-5-preview') ? '1080p' : '720p';
  if (models.has('minimax-h3') && models.has('minimax-h3-max')) resolution = '768P';
  if (models.has('happywan') && models.has('happywan-prime')) resolution = '480p';
  const leftPrice = getReferencePrice(left.pricing, resolution);
  const rightPrice = getReferencePrice(right.pricing, resolution);
  if (leftPrice === null || rightPrice === null) return null;
  const preview = [left, right].find(side => side.pricing.scenario?.modelId === 'kling-v4-5-preview');
  const draft = preview && getReferencePrice(preview.pricing, '480p');
  if (preview && draft) {
    if (locale === 'fr') return `Pour 5 s en 1080p direct à partir de texte (16:9, son activé), comptez ${leftPrice} avec ${left.name} et ${rightPrice} avec ${right.name}. Avec ${preview.name}, chaque essai en mode Draft 480p coûte ${draft} et la finalisation se paie séparément.`;
    if (locale === 'es') return `Generar 5 s directamente en 1080p a partir de texto (16:9, con sonido) cuesta ${leftPrice} con ${left.name} y ${rightPrice} con ${right.name}. Con ${preview.name}, cada prueba en modo Draft a 480p cuesta ${draft} y la versión final se cobra por separado.`;
    if (locale === 'zh') return `直接生成一段 5 秒 1080p 文生视频（16:9，含音频）预估价格：${left.name} 为 ${leftPrice}，${right.name} 为 ${rightPrice}。${preview.name} 每次 480p Draft 试拍价格为 ${draft}，成片另行计费。`;
    return `For 5 seconds of text-to-video generated directly in 1080p (16:9, audio on), expect ${leftPrice} with ${left.name} and ${rightPrice} with ${right.name}. Each 480p Draft with ${preview.name} costs ${draft}. Finishing a take is billed separately.`;
  }
  if (locale === 'fr') return `Pour 5 s de vidéo à partir de texte en ${resolution} (16:9, son activé), le devis est de ${leftPrice} avec ${left.name} et de ${rightPrice} avec ${right.name}.`;
  if (locale === 'es') return `Un video de 5 s a partir de texto en ${resolution} (16:9, con sonido) cuesta aproximadamente ${leftPrice} con ${left.name} y ${rightPrice} con ${right.name}.`;
  if (locale === 'zh') return `在 Keyvo 上，一段 5 秒 ${resolution} 文生视频（16:9，含音频）预估价格：${left.name} 为 ${leftPrice}，${right.name} 为 ${rightPrice}。`;
  return `On Keyvo, a 5-second ${resolution} text-to-video clip (16:9, audio on) is estimated at ${leftPrice} with ${left.name} and ${rightPrice} with ${right.name}.`;
}

// Route-local copy for the comparison pricing panel. Every locale is explicit so
// zh never falls through to the English branch.
type ScenarioInput = {
  durationSec: number;
  aspectRatio?: string | null;
  audio?: boolean | null;
};

export function getCompareScenarioChips(locale: AppLocale, scenario: ScenarioInput | null | undefined): string[] {
  if (!scenario) return [];
  const mode = pick(locale, { en: 'Text to video', fr: 'Texte vers vidéo', es: 'Texto a video', zh: '文生视频' });
  const audio = scenario.audio
    ? pick(locale, { en: 'audio on', fr: 'audio activé', es: 'audio activado', zh: '开启音频' })
    : pick(locale, { en: 'audio off', fr: 'sans audio', es: 'sin audio', zh: '关闭音频' });
  const duration = locale === 'zh' ? `${scenario.durationSec} 秒` : `${scenario.durationSec} s`;
  return [mode, duration, scenario.aspectRatio, audio].filter((value): value is string => typeof value === 'string' && value.length > 0);
}

export function getCompareScenarioLabel(locale: AppLocale, scenario: ScenarioInput | null | undefined): string | null {
  if (!scenario) return null;
  return getCompareScenarioChips(locale, scenario).join(' · ');
}

export function compareScenarioChips(display: ComparePricingDisplay, locale: AppLocale): string[] {
  return getCompareScenarioChips(locale, display.scenario);
}

// Kept for the zh pricing-panel contract; the upstream panel no longer renders the
// "Scorecard price references" line or a separate unavailable-quote paragraph, so
// these two labels have no live caller.
export function getCompareScoreLabel(locale: AppLocale): string {
  return pick(locale, {
    en: 'Scorecard price references',
    fr: 'Références tarifaires de la grille',
    es: 'Precios de referencia de la evaluación',
    zh: '评分参考价格',
  });
}

export function getComparePerVideoLabel(locale: AppLocale): string {
  return pick(locale, { en: 'per video', fr: 'par vidéo', es: 'por video', zh: '每个视频' });
}

export function getCompareQuoteUnavailableLabel(locale: AppLocale): string {
  return pick(locale, {
    en: 'The current quote could not be confirmed. Check your settings in the app before generating.',
    fr: 'Le devis actuel ne peut pas être confirmé. Vérifiez les réglages dans l’app avant de générer.',
    es: 'No se puede confirmar el precio actual. Revisa los ajustes en la app antes de generar.',
    zh: '当前报价无法确认。生成前请在应用中检查设置。',
  });
}

export function compareQuoteGuidance(locale: AppLocale): string {
  return {
    en: 'Check the price in the app before generating',
    fr: 'Consultez le tarif dans l’application avant de générer',
    es: 'Consulta el precio en la aplicación antes de generar',
    zh: '生成前请在应用中查看价格',
  }[locale];
}

export function comparePriceLines(display: ComparePricingDisplay, locale: AppLocale): string[] {
  if (display.quoteUnavailable) return [compareQuoteGuidance(locale)];
  const unit = getComparePerVideoLabel(locale);
  return display.priceRows?.length
    ? [compareScenarioChips(display, locale).join(' · '), ...display.priceRows.map(row => `${row.resolution}: ${row.totalPrice} ${unit} (${row.unitPrice})`)]
    : Array.from(new Set([display.headline, ...(display.secondaryLines ?? (display.subline ? [display.subline] : []))].filter(Boolean)));
}

function pick(locale: AppLocale, copy: Record<AppLocale, string>): string {
  return copy[locale] ?? copy.en;
}
