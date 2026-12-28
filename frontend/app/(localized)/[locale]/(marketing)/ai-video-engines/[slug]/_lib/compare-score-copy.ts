import type { AppLocale } from '@/i18n/locales';
import { buildCanonicalCompareSlug } from '@/lib/compare-hub/pairs';
import { BENCHMARK_LAUNCH_REVIEWS, formatBenchmarkLaunchScore, type BenchmarkLaunchReview } from '@/lib/benchmark-launch-reviews';

export type ComparisonLaunchReview = BenchmarkLaunchReview;

export function getComparisonLaunchReview(leftSlug: string, rightSlug: string, modelSlug?: string): ComparisonLaunchReview | undefined {
  const slug = buildCanonicalCompareSlug(leftSlug, rightSlug);
  const reviews = BENCHMARK_LAUNCH_REVIEWS.filter(review =>
    (review.modelSlug === leftSlug || review.modelSlug === rightSlug)
    && (modelSlug === undefined || review.modelSlug === modelSlug)
  );
  return reviews.find(review => review.comparisonSlugs.includes(slug)) ?? reviews[0];
}

export const formatLaunchReviewScore = formatBenchmarkLaunchScore;

const LAUNCH_CAPABILITIES = {
  en: { title: 'Key capabilities', scoreNote: 'These limits describe the available generation options. Settings depend on the selected mode.' },
  fr: { title: 'Capacités comparées', scoreNote: 'Ces plafonds décrivent les options de génération. Les réglages dépendent du mode choisi.' },
  es: { title: 'Capacidades principales', scoreNote: 'Estos límites describen las opciones de generación. Los ajustes dependen del modo elegido.' },
  zh: { title: '核心能力', scoreNote: '这些上限描述可用的生成选项，具体设置取决于所选模式。' },
} as const;

export function getLaunchCapabilityScoreboard(locale: AppLocale) {
  return LAUNCH_CAPABILITIES[locale];
}

export function formatScoreDate(value: string | null, locale: AppLocale, missing: string): string {
  if (!value) return missing;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  const language = { en: 'en-US', fr: 'fr-FR', es: 'es-419', zh: 'zh-CN' }[locale];
  return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
}

export const SCORE_TEXT = {
  en: {
    launchReviewLabel: 'Launch editorial score',
    benchmarkDetails: 'Criteria and evidence',
    notEvaluated: 'Not evaluated',
    launchCriteria: 'The criterion scores reflect the editorial review of the launch clips. Overall launch scores use a separate assessment. The recorded times are from individual trials.',
    assignedFormula: 'An editorial score can differ from the average of the technical criteria. See the review below for the reasoning.',
    benchmarkFormula: 'The benchmark’s overall score averages prompt adherence, motion realism and temporal consistency.',
    subtitle: 'These are Keyvo editorial assessments, not same-prompt test results. The dates below record score updates. Keyvo sells access to the models it covers.',
    formula: 'The overall scores above average prompt adherence, motion realism and temporal consistency. Small differences are directional, not a verdict.',
    pricing: 'For cost, compare the current quotes and settings below. This comparison excludes the price/value rating in the broader methodology.',
    source: 'Source: Keyvo benchmark methodology.',
    updated: 'Score records last updated',
    missingDate: '—',
  },
  fr: {
    launchReviewLabel: 'Note éditoriale de lancement',
    benchmarkDetails: 'Critères et sources des notes',
    notEvaluated: 'Non évalué',
    launchCriteria: 'Les notes par critère s’appuient sur la revue éditoriale des films de lancement. La note globale de lancement est attribuée séparément. Les temps relevés correspondent à des essais individuels.',
    assignedFormula: 'Une note attribuée par la rédaction peut différer de la moyenne des critères techniques. Retrouvez sa justification ci-dessous.',
    benchmarkFormula: 'La note globale du référentiel combine le respect du prompt, le mouvement et la cohérence temporelle.',
    subtitle: 'Ces évaluations éditoriales Keyvo ne sont pas les résultats d’un test avec le même prompt. Les dates indiquent la mise à jour des notes. Keyvo commercialise l’accès aux modèles présentés.',
    formula: 'Les notes globales ci-dessus sont la moyenne du respect du prompt, du mouvement et de la cohérence temporelle. Un petit écart donne une tendance, pas un verdict.',
    pricing: 'Pour le coût, comparez les devis et leurs réglages ci-dessous. Ce comparatif exclut la note prix/valeur de la méthodologie générale.',
    source: 'Source : méthodologie Keyvo.',
    updated: 'Dernière mise à jour des fiches de notes',
    missingDate: '—',
  },
  es: {
    launchReviewLabel: 'Nota editorial de lanzamiento',
    benchmarkDetails: 'Criterios y fuentes de las notas',
    notEvaluated: 'Sin evaluar',
    launchCriteria: 'Las notas por criterio se basan en la revisión editorial de los videos de lanzamiento. La nota global de lanzamiento se asigna por separado. Los tiempos registrados corresponden a pruebas individuales.',
    assignedFormula: 'Una nota editorial puede diferir de la media de los criterios técnicos. Consulta la justificación más abajo.',
    benchmarkFormula: 'La nota global del baremo promedia la fidelidad al prompt, el movimiento y la coherencia temporal.',
    subtitle: 'Son evaluaciones editoriales de Keyvo, no resultados obtenidos con el mismo prompt. Las fechas indican la actualización de las notas. Keyvo comercializa acceso a los modelos que presenta.',
    formula: 'Las notas globales anteriores promedian fidelidad al prompt, movimiento y coherencia temporal. Una diferencia pequeña indica una tendencia, no un veredicto.',
    pricing: 'Para comparar costos, revisa las cotizaciones y los ajustes que aparecen más abajo. Estas calificaciones no incluyen la relación entre precio y calidad.',
    source: 'Fuente: metodología de Keyvo.',
    updated: 'Última actualización de las fichas de notas',
    missingDate: '—',
  },
  zh: {
    launchReviewLabel: '发布编辑评分',
    benchmarkDetails: '评分标准与依据',
    notEvaluated: '未评估',
    launchCriteria: '各项标准分数基于对发布版视频的编辑评审。发布综合评分另行评定。记录的时间来自单次试验。',
    assignedFormula: '编辑评分可能与各项技术标准的平均分不同，理由见下方评审说明。',
    benchmarkFormula: '基准综合评分是提示词遵循度、运动真实感与时间一致性的平均值。',
    subtitle: '以下是 Keyvo 的编辑评估，并非同一提示词下的测试结果。下方日期记录评分的更新时间。Keyvo 提供所介绍模型的使用服务。',
    formula: '上方的综合评分是提示词遵循度、运动真实感与时间一致性的平均值。细微差异仅供参考，并非定论。',
    pricing: '成本方面，请对比下方的当前报价与设置。本对比不包含更广泛方法论中的性价比评分。',
    source: '来源：Keyvo 基准测试方法。',
    updated: '评分记录最后更新',
    missingDate: '日期不可用',
  },
} as const;
