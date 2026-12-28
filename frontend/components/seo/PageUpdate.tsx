import type { AppLocale } from '@/i18n/locales';
import { localeRegions } from '@/i18n/locales';

const labels = {
  page: { en: 'Page updated', fr: 'Page mise à jour le', es: 'Página actualizada el', zh: '页面更新于' },
  published: { en: 'Video published', fr: 'Vidéo publiée le', es: 'Vídeo publicado el', zh: '视频发布于' },
  comparison: { en: 'Comparison updated', fr: 'Comparatif mis à jour le', es: 'Comparativa actualizada el', zh: '对比更新于' },
  guide: { en: 'Guide updated', fr: 'Guide mis à jour le', es: 'Guía actualizada el', zh: '指南更新于' },
  model: { en: 'Model page updated', fr: 'Fiche mise à jour le', es: 'Ficha actualizada el', zh: '模型页更新于' },
};

export function PageUpdate({ day, locale, subject = 'page' }: {
  day?: string;
  locale: AppLocale;
  subject?: keyof typeof labels;
}) {
  if (!day) return null;
  const label = new Intl.DateTimeFormat(localeRegions[locale], {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  }).format(new Date(day));
  return (
    <span className="text-xs font-normal leading-5 text-text-secondary" data-page-update>
      {labels[subject][locale]} <time dateTime={day}>{label}</time>
    </span>
  );
}
