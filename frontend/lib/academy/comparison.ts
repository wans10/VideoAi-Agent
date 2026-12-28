import type { AcademyLocale } from '@/lib/academy/locale';
import illustrations from '@/content/academy/illustrations.json';

type Description = { label: string; alt: string };
type Illustration = { src: string } & Record<AcademyLocale, Description>;
type Comparison = { step: number; portrait: boolean; assets: Illustration[] };

export function lessonComparison(id: string, locale: AcademyLocale) {
  const match = (illustrations as Record<string, Comparison>)[id];
  if (!match) return null;
  return { ...match, assets: match.assets.map(asset => ({ src: asset.src, ...asset[locale] })) };
}
