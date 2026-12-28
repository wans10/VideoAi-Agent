import type { AppLocale } from '@/i18n/locales';

export type McpCopyLocale = Exclude<AppLocale, 'zh'>;

/** Newer MCP pages have no Chinese copy. Keyvo hides them (KEYVO_MCP_UI_HIDDEN); a preview falls back to English. */
export function mcpCopyLocale(locale: AppLocale): McpCopyLocale {
  return locale === 'zh' ? 'en' : locale;
}
