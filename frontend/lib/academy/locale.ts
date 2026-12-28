import type { AppLocale } from '@/i18n/locales';

/** The Academy has no Chinese edition. Keyvo hides it (KEYVO_ACADEMY_HIDDEN), so its copy stays en/fr/es. */
export type AcademyLocale = Exclude<AppLocale, 'zh'>;

export const academyLocales = ['en', 'fr', 'es'] as const satisfies readonly AcademyLocale[];
