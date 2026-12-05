import { USD_TO_CNY_CUSTOMER_RATE } from '../customer-currency';
import { isKlingImageV4EngineId, KLING_IMAGE_V4_MAX_OUTPUTS, KLING_IMAGE_V4_MAX_REFERENCES } from '@/lib/image/kling-image-v4';

/** Bailian (Alibaba Model Studio, cn-beijing) model hosting Kling Image 4.0. Checked 2026-12-05. */
export const BAILIAN_KLING_IMAGE_V4_MODEL = 'kling/kling-v4-image-generation';

/**
 * Explicit provider switch for kling-image-v4, server-only. `fal` (default) keeps the upstream Fal queue route
 * unchanged. `alibaba_bailian` routes every Kling Image 4.0 request to Bailian with no Fal fallback. Any other value
 * throws, so a typo can never silently select a route.
 */
export const KLING_IMAGE_V4_PROVIDER_ENV = 'KLING_IMAGE_V4_PROVIDER';
export type KlingImageV4Provider = 'fal' | 'alibaba_bailian';

export function resolveKlingImageV4Provider(
  env: Readonly<Record<string, string | undefined>> = typeof process === 'undefined' ? {} : process.env,
): KlingImageV4Provider {
  const raw = (env[KLING_IMAGE_V4_PROVIDER_ENV] ?? '').trim().toLowerCase();
  if (!raw || raw === 'fal') return 'fal';
  if (raw === 'alibaba_bailian') return 'alibaba_bailian';
  throw new Error(`${KLING_IMAGE_V4_PROVIDER_ENV} must be "fal" or "alibaba_bailian".`);
}

/** True when this engine must run on Bailian. The Fal route and its exact tariff remain for every other value. */
export function usesAlibabaBailianKlingImage(
  engineId: string | null | undefined,
  env?: Readonly<Record<string, string | undefined>>,
): boolean {
  return isKlingImageV4EngineId(engineId) && resolveKlingImageV4Provider(env) === 'alibaba_bailian';
}

/** Bailian credit schedule (kling/kling-v4-image-generation), 1 credit = CNY 0.025. Source: pricing table, 2026-12-05. */
export const KLING_BAILIAN_CNY_PER_CREDIT = 0.025;
export const KLING_BAILIAN_OUTPUT_CREDITS = { '2K': 16, '4K': 24, '8K': 40 } as const;
export const KLING_BAILIAN_REFERENCE_CREDITS = 0.8;
/** Owner rule (official-list-80): the customer pays 80% of the official list. */
export const KLING_BAILIAN_CUSTOMER_FACTOR = 0.8;

/** Removes binary floating-point noise from money values (CNY and USD cents) without changing their precision. */
const money = (value: number) => Math.round(value * 1e6) / 1e6;

export type AlibabaKlingImageResolution = keyof typeof KLING_BAILIAN_OUTPUT_CREDITS;

export function calculateAlibabaKlingImageCost(input: {
  resolution: string; mode: 't2i' | 'i2i'; referenceImageCount?: number; numImages: number;
}) {
  const resolution = input.resolution.trim().toUpperCase() as AlibabaKlingImageResolution;
  if (!(resolution in KLING_BAILIAN_OUTPUT_CREDITS)) throw new Error('Unsupported Kling Image resolution.');
  const numImages = input.numImages;
  if (!Number.isSafeInteger(numImages) || numImages < 1 || numImages > KLING_IMAGE_V4_MAX_OUTPUTS) {
    throw new Error('Choose 1–10 Kling Image outputs.');
  }
  const referenceCount = input.mode === 'i2i' ? input.referenceImageCount ?? 0 : 0;
  if (input.mode === 't2i' && (input.referenceImageCount ?? 0) !== 0) throw new Error('Text-to-image takes no references.');
  if (!Number.isSafeInteger(referenceCount) || referenceCount < 0 || referenceCount > KLING_IMAGE_V4_MAX_REFERENCES
    || (input.mode === 'i2i' && referenceCount < 1)) {
    throw new Error('Kling Image editing requires 1–10 reference images.');
  }
  const outputCredits = numImages * KLING_BAILIAN_OUTPUT_CREDITS[resolution];
  const referenceCredits = referenceCount * KLING_BAILIAN_REFERENCE_CREDITS;
  const totalCredits = Math.round((outputCredits + referenceCredits) * 1000) / 1000;
  // Supplier cost at the official list (CNY) and in USD cents at the application accounting rate.
  const supplierCny = money(totalCredits * KLING_BAILIAN_CNY_PER_CREDIT);
  const supplierUsdCents = money(supplierCny * 100 / USD_TO_CNY_CUSTOMER_RATE);
  const customerExactCny = money(supplierCny * KLING_BAILIAN_CUSTOMER_FACTOR);
  // official-list-80 quotes round(0.8 x official list) to the nearest USD cent, then converts at 8 CNY/USD.
  const customerUsdCents = Math.round(supplierUsdCents * KLING_BAILIAN_CUSTOMER_FACTOR);
  const customerCny = money(customerUsdCents * USD_TO_CNY_CUSTOMER_RATE / 100);
  const outputUsdCents = money(outputCredits * KLING_BAILIAN_CNY_PER_CREDIT * 100 / USD_TO_CNY_CUSTOMER_RATE);
  const referenceUsdCents = money(referenceCredits * KLING_BAILIAN_CNY_PER_CREDIT * 100 / USD_TO_CNY_CUSTOMER_RATE);
  return {
    resolution, numImages, referenceCount, resultType: numImages === 1 ? 'single' as const : 'series' as const,
    outputCredits, referenceCredits, totalCredits,
    supplierCny, supplierUsdCents, outputUsdCents, referenceUsdCents,
    customerExactCny, customerCny, customerUsdCents,
    source: 'bailian-cn-beijing-kling-v4-image-2026-12-05',
    accountingCnyPerUsd: USD_TO_CNY_CUSTOMER_RATE,
  };
}
