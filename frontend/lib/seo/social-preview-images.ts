import type { AppLocale } from '@/i18n/locales';

// Keyvo deviation: upstream resolves reviewed upstream-branded JPEG cards under /og/2026-11-27.
// Keyvo keeps its own branded cards, so the same resolver API returns them instead.
export const BRAND_SOCIAL_IMAGE = '/og/brand-2026-09-25.png';

export const socialPreviewPages = [
  'home', 'models', 'models-image', 'models-video', 'compare',
  'pricing', 'payg', 'mcp', 'chatgpt', 'upscale',
] as const;

const PAGE_CARDS: Partial<Record<typeof socialPreviewPages[number], string>> = {
  home: '/og/home-2026-09-25.png',
  models: '/og/models-2026-09-25.png',
  'models-image': '/og/models-2026-09-25.png',
  'models-video': '/og/models-2026-09-25.png',
  compare: '/og/compare-2026-09-25.png',
  pricing: '/og/pricing-2026-09-25.png',
  payg: '/og/pricing-2026-09-25.png',
};

export function pageSocialImage(page: typeof socialPreviewPages[number], _locale: AppLocale): string {
  return PAGE_CARDS[page] ?? BRAND_SOCIAL_IMAGE;
}

// The cinema opening shares the same Keyvo card: upstream's cinema JPEGs carry the upstream brand name.
export function homeSocialPreview(locale: AppLocale, _cinema: boolean, title: string) {
  return { image: pageSocialImage('home', locale), imageAlt: title };
}

export function modelSocialImage(_slug: string, _locale: AppLocale): string | undefined {
  return undefined;
}
