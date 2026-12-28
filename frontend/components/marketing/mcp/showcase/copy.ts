import type { AppLocale } from '@/i18n/locales';
import en from './copy/en.json';
import fr from './copy/fr.json';
import es from './copy/es.json';
import { mcpCopyLocale, type McpCopyLocale } from '@/lib/mcp-copy-locale';

export type ShowcaseCopy = typeof en;
export type GuideProps = { locale: AppLocale; installHref: string; copy: ShowcaseCopy };
const copyByLocale = { en, fr, es } satisfies Record<McpCopyLocale, ShowcaseCopy>;

export function getShowcaseProps(locale: AppLocale, installHref: string): GuideProps {
  return { locale, installHref, copy: copyByLocale[mcpCopyLocale(locale)] };
}
