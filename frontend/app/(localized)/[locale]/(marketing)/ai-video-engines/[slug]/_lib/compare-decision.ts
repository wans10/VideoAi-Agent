import type { AppLocale } from '@/i18n/locales';
import { formatEngineName } from './compare-page-engine-formatting';
import { isEngineGeneratable } from './compare-page-pricing';
import type { CompareSpecValues, EngineCatalogEntry } from './compare-page-types';

export function compareGenerationNotice(locale: AppLocale, left: EngineCatalogEntry, right: EngineCatalogEntry) {
  const a = formatEngineName(left);
  const b = formatEngineName(right);
  if (left.surfaces?.app?.enabled === false && right.surfaces?.app?.enabled === false) {
    return {
      en: `Compare the results and settings of two archived models, ${a} and ${b}. For new clips, choose a current model in Keyvo.`,
      fr: `Comparez les résultats et les réglages de deux modèles archivés, ${a} et ${b}. Pour un nouveau plan, choisissez un modèle actuel dans Keyvo.`,
      es: `Compara los resultados y los ajustes de dos modelos archivados, ${a} y ${b}. Para crear un clip nuevo, elige un modelo actual en Keyvo.`,
      zh: `对比两款已归档模型 ${a} 与 ${b} 的成片和参数。制作新片段请选择 Keyvo 上的现役模型。`,
    }[locale];
  }
  if (![left, right].every(isEngineGeneratable)) {
    const [available, unavailable] = isEngineGeneratable(left) ? [left, right] : [right, left];
    if (!isEngineGeneratable(available) || unavailable.surfaces?.app?.enabled !== false) return;
    const current = formatEngineName(available);
    const previous = formatEngineName(unavailable);
    return {
      en: `For a new video on Keyvo, use ${current}. Compare your settings with those of the archived ${previous} model.`,
      fr: `Pour une nouvelle vidéo sur Keyvo, choisissez ${current}. Comparez vos réglages à ceux de ${previous}, désormais archivé.`,
      es: `Para crear un video en Keyvo, elige ${current}. Compara tus ajustes con los de ${previous}, ahora archivado.`,
      zh: `在 Keyvo 制作新视频请使用 ${current}，并将你的参数与已归档的 ${previous} 对照。`,
    }[locale];
  }
}

// Only compare like-for-like generation modes. Edits and extensions can have
// different limits, and a model's overall maximum may belong to another mode.
export function compareDecision(
  locale: AppLocale, left: EngineCatalogEntry, right: EngineCatalogEntry,
  leftSpecs: CompareSpecValues, rightSpecs: CompareSpecValues,
): string | undefined {
  const a = formatEngineName(left);
  const b = formatEngineName(right);
  if (![left, right].every(isEngineGeneratable)) return compareGenerationNotice(locale, left, right);
  for (const mode of ['t2v', 'i2v'] as const) {
    const limit = (spec: CompareSpecValues) => Math.max(...(spec.generationDurations?.find(row => row.mode === mode)?.seconds ?? []));
    const x = limit(leftSpecs);
    const y = limit(rightSpecs);
    if (![x, y].every(n => Number.isFinite(n) && n > 0) || x === y) continue;
    const text = mode === 't2v';
    return {
      en: `For a new clip from ${text ? 'text' : 'an image'} on Keyvo, ${a} supports up to ${x} s and ${b} up to ${y} s. Available durations depend on resolution.`,
      fr: `Sur Keyvo, pour un nouveau plan à partir ${text ? 'd’un texte' : 'd’une image'}, ${a} va jusqu’à ${x} s et ${b} jusqu’à ${y} s. La durée dépend de la résolution.`,
      es: `En Keyvo, un clip nuevo a partir de ${text ? 'texto' : 'una imagen'} puede durar hasta ${x} s con ${a} y hasta ${y} s con ${b}. La duración depende de la resolución.`,
      zh: `在 Keyvo 用${text ? '文字' : '图片'}生成新片段时，${a} 最长 ${x} 秒，${b} 最长 ${y} 秒。可选时长取决于分辨率。`,
    }[locale];
  }

  const modesA = left.engine?.modes;
  const modesB = right.engine?.modes;
  if (!modesA?.length || !modesB?.length) return;
  const workflows = [
    { mode: 'extend', en: 'extend an existing clip', fr: 'prolonger un plan existant', es: 'extender un clip existente', zh: '延长已有片段' },
    { mode: 'reframe', en: 'reframe a video', fr: 'recadrer une vidéo', es: 'reencuadrar un video', zh: '调整视频画幅' },
  ];
  for (const workflow of workflows) {
    if (modesA.includes(workflow.mode) === modesB.includes(workflow.mode)) continue;
    const [yes, no] = modesA.includes(workflow.mode) ? [a, b] : [b, a];
    return {
      en: `To ${workflow.en} on Keyvo, choose ${yes}. ${no} does not offer a dedicated mode for this task.`,
      fr: `Pour ${workflow.fr} sur Keyvo, choisissez ${yes}. ${no} ne propose pas de mode dédié à cet usage.`,
      es: `Para ${workflow.es} en Keyvo, elige ${yes}. ${no} no ofrece un modo específico para esa tarea.`,
      zh: `要在 Keyvo ${workflow.zh}，请选择 ${yes}。${no} 没有对应的专用模式。`,
    }[locale];
  }
  const x = leftSpecs.maxResolution;
  const y = rightSpecs.maxResolution;
  if (x !== y && [x, y].every(value => /^(?:[0-9]+p|[24]K)$/.test(value))) {
    return {
      en: `On Keyvo, ${a} outputs up to ${x} and ${b} up to ${y}. Check the available durations for the resolution you plan to use.`,
      fr: `Sur Keyvo, ${a} monte jusqu’en ${x} et ${b} jusqu’en ${y}. Vérifiez les durées disponibles pour la résolution de votre projet.`,
      es: `En Keyvo, ${a} llega hasta ${x} y ${b} hasta ${y}. Consulta las duraciones disponibles para la resolución de tu proyecto.`,
      zh: `在 Keyvo，${a} 最高输出 ${x}，${b} 最高输出 ${y}。请先确认所用分辨率支持的时长。`,
    }[locale];
  }
  return undefined;
}
