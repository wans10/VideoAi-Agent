import { isSeedance26EngineId } from '@/lib/seedance-model-variants';
import { isHappyWanEngineId } from '@/lib/happywan';
import { MAGI_2_ID } from '@/lib/magi-2';
import { isKlingImageV4EngineId } from '@/lib/image/kling-image-v4';
import { LIVE_MEMBERSHIP_POLICY } from '@/lib/membership-policy';
import { isGptImage26EngineId } from '@/lib/image/gptImage26';
import {
  projectCanonicalQuoteToSnapshot,
  quoteCanonicalPricing,
  resolvePricingPolicy,
  scaleCanonicalPricingQuote,
  type CanonicalPricingQuote,
  type PricingFacts,
  type PricingPolicyRule,
  type PricingSnapshot,
} from '@maxvideoai/pricing';
import { buildAudioPricingPresentation, type AudioPricingInput } from '@/lib/audio-generation';
import { getVersionedPricingPolicy, resolveLiveAudioPricingProfile } from '@/lib/pricing-policy-defaults';
import { selectPricingRule, type PricingRuleLite } from '@/lib/pricing-rules';
import { customerQuote, USD_TO_CNY_CUSTOMER_RATE } from '@/lib/customer-currency';
import { isOfficialListPricedAudio, OFFICIAL_LIST_PRICE_PROFILE_ID, resolveOfficialListCompatibilityProfile } from '@/lib/official-list-pricing';
import { usesAlibabaBailianKlingImage } from '@/lib/image/alibaba-kling-image';

export type PublicPricingMembershipTier = 'member' | 'plus' | 'pro';

export type PublicPricingScenarioInput = {
  id: string;
  engineId: string;
  mode?: string;
  resolution?: string;
  membershipTier?: PublicPricingMembershipTier | string;
  discountPercent?: number;
  surcharge?: 'audio' | 'upscale';
};

export type QuotePublicPricingInput = {
  facts: PricingFacts;
  scenario: PublicPricingScenarioInput;
  compatibilityProfileId?: string;
  pricingRules?: PricingRuleLite[];
};

function buildEffectiveDatabaseRule(
  selected: PricingRuleLite | null,
  fallback: PricingPolicyRule
): PricingPolicyRule[] {
  if (!selected) return [];
  return [
    {
      id: selected.id?.trim() || `public-override:${selected.engineId ?? '*'}:${selected.resolution ?? '*'}`,
      ...(selected.engineId?.trim() ? { engineId: selected.engineId.trim() } : {}),
      ...(selected.resolution?.trim() ? { resolution: selected.resolution.trim() } : {}),
      marginPercent: selected.marginPercent ?? fallback.marginPercent,
      marginFlatCents: selected.marginFlatCents ?? fallback.marginFlatCents,
      surchargeAudioPercent: fallback.surchargeAudioPercent,
      surchargeUpscalePercent: fallback.surchargeUpscalePercent,
      currency: selected.currency?.trim().toUpperCase() || fallback.currency,
      ...(fallback.compatibilityProfile ? { compatibilityProfile: fallback.compatibilityProfile } : {}),
    },
  ];
}

export function quotePublicPricing(input: QuotePublicPricingInput): CanonicalPricingQuote {
  if (input.scenario.engineId === 'kling-v4-5-preview') {
    throw new Error('An active reviewed Kling 4.5 Preview customer tariff is required.');
  }
  if (isSeedance26EngineId(input.scenario.engineId)) {
    throw new Error('An active reviewed Seedance 2.6 customer tariff is required.');
  }
  // Flash prices come from approved native tariffs, never a percentage fallback.
  if (input.scenario.engineId === 'seedance-2-5-flash') {
    throw new Error('An active reviewed Seedance 2.5 Flash customer tariff is required.');
  }
  if (input.scenario.engineId === MAGI_2_ID) {
    throw new Error('An active reviewed MAGI-2 customer tariff is required.');
  }
  if (isHappyWanEngineId(input.scenario.engineId)) {
    throw new Error('An active reviewed HappyWan customer tariff is required.');
  }
  if (isKlingImageV4EngineId(input.scenario.engineId) && !usesAlibabaBailianKlingImage(input.scenario.engineId)) {
    throw new Error('An active reviewed Kling Image 4.0 customer tariff is required.');
  }
  // Partial output-only supplier facts cannot define the approved customer grid.
  if (isGptImage26EngineId(input.scenario.engineId)) {
    throw new Error('An active reviewed GPT Image 2.6 customer tariff is required.');
  }
  const policyDocument = getVersionedPricingPolicy();
  const policyScenario = {
    engineId: input.scenario.engineId,
    ...(input.scenario.mode ? { mode: input.scenario.mode } : {}),
    ...(input.scenario.resolution ? { resolution: input.scenario.resolution } : {}),
  };
  const versionedPolicy = resolvePricingPolicy({
    scenario: policyScenario,
    databaseRules: [],
    versionedRules: policyDocument.rules,
  });
  const selectedRule = selectPricingRule(
    input.pricingRules,
    input.scenario.engineId,
    input.scenario.resolution
  );
  const policy = resolvePricingPolicy({
    scenario: policyScenario,
    databaseRules: buildEffectiveDatabaseRule(selectedRule, versionedPolicy.rule),
    versionedRules: policyDocument.rules,
  });
  const officialAudio = input.compatibilityProfileId === OFFICIAL_LIST_PRICE_PROFILE_ID && input.scenario.engineId === 'audio-generation'
    && policy.source === 'database' && policy.matchedBy !== 'global';
  const profileId = officialAudio ? resolveLiveAudioPricingProfile(policy.rule) : resolveOfficialListCompatibilityProfile(input.scenario.engineId,
    input.compatibilityProfileId ?? (input.scenario.engineId === 'audio-generation' ? resolveLiveAudioPricingProfile(policy.rule) : policy.rule.compatibilityProfile ?? 'standard'), policy);
  const compatibilityProfile = policyDocument.compatibilityProfiles.find(
    (candidate) => candidate.id === profileId
  );
  if (!compatibilityProfile) {
    throw new Error(`Missing pricing compatibility profile ${profileId}`);
  }
  const membershipTier = LIVE_MEMBERSHIP_POLICY.tier;
  const discountPercent = LIVE_MEMBERSHIP_POLICY.discountPercent;

  return customerQuote(quoteCanonicalPricing({
    facts: {
      ...input.facts,
      currency: policy.rule.currency,
    },
    scenario: {
      id: input.scenario.id,
      engineId: input.scenario.engineId,
      ...(input.scenario.mode ? { mode: input.scenario.mode } : {}),
      ...(input.scenario.resolution ? { resolution: input.scenario.resolution } : {}),
      membershipTier,
      discountPercent,
      ...(input.scenario.surcharge ? { surcharge: input.scenario.surcharge } : {}),
    },
    policy,
    compatibilityProfile,
  }));
}

export function projectPublicPricingSnapshot(input: {
  quote: CanonicalPricingQuote;
  base: PricingSnapshot['base'];
  addons: PricingSnapshot['addons'];
  meta?: Record<string, unknown>;
}): PricingSnapshot {
  const isConverted = input.quote.currency === 'CNY';
  const snapshot = projectCanonicalQuoteToSnapshot({
    quote: input.quote,
    base: isConverted
      ? { ...input.base, rate: input.base.rate * USD_TO_CNY_CUSTOMER_RATE, amountCents: input.base.amountCents * USD_TO_CNY_CUSTOMER_RATE }
      : input.base,
    addons: isConverted
      ? input.addons.map((addon) => ({ ...addon, amountCents: addon.amountCents * USD_TO_CNY_CUSTOMER_RATE }))
      : input.addons,
    meta: { ...input.meta, ...(isConverted ? { customerCurrencyConversion: { sourceCurrency: 'USD', rate: USD_TO_CNY_CUSTOMER_RATE, sourceTotalCents: input.quote.customerTotalCents / USD_TO_CNY_CUSTOMER_RATE } } : {}) },
  });
  return snapshot;
}

export function scalePublicPricingQuote(
  quote: CanonicalPricingQuote,
  factor: number
): CanonicalPricingQuote {
  return scaleCanonicalPricingQuote(quote, factor);
}

export function quotePublicAudioPricingSnapshot(input: AudioPricingInput): PricingSnapshot {
  const presentation = buildAudioPricingPresentation(input);
  const quote = quotePublicPricing({
    facts: {
      engineId: 'audio-generation',
      currency: 'USD',
      vendorSubtotalExactCents: presentation.vendorSubtotalCents,
      unit: presentation.base.unit ?? 'audio',
      quantity: presentation.durationSec,
    },
    scenario: {
      id: `public:audio-generation:${input.pack}`,
      engineId: 'audio-generation',
      mode: input.pack,
      resolution: 'audio',
      membershipTier: 'member',
      discountPercent: 0,
    },
    ...(isOfficialListPricedAudio(input) ? { compatibilityProfileId: OFFICIAL_LIST_PRICE_PROFILE_ID } : {}),
  });
  const snapshot = projectPublicPricingSnapshot({
    quote,
    base: presentation.base,
    addons: presentation.addons,
    meta: {
      ...presentation.meta,
      marginPercent: quote.breakdown.marginPercent,
    },
  });
  delete snapshot.margin.ruleId;
  if (snapshot.meta) delete snapshot.meta.pricingPolicy;
  return snapshot;
}
