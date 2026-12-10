// Keyvo: data/benchmarks/engine-key-specs.v1.json is upstream's Fal-facing fact sheet. A few of its claims describe
// tiers or workflows that Keyvo's routes do not offer (MiniMax official/Bailian and Kling official). Public pages must
// only advertise what a customer can actually generate here, so these entries replace the upstream values at load time
// instead of editing the shared upstream dataset. tests/keyvo-key-spec-overrides.test.ts ties every resolution claim of
// an offered engine to its configured resolutions.
const KEYVO_KEY_SPEC_OVERRIDES: Readonly<Record<string, Readonly<Record<string, unknown>>>> = {
  // MiniMax H3 is offered at 768P and 2K (engine resolutions); 480P and 4K are not configured.
  'minimax-h3': { maxResolution: '768P / 2K' },
  // MiniMax-H3-Max: the official MiniMax price list has only 480P and 768P. Recast/Relight (v2v) are Fal-only tools.
  'minimax-h3-max': {
    maxResolution: '480P / 768P',
    videoToVideo: 'Not exposed in current MaxVideoAI route',
  },
  // Kling 4.0 is offered at 720p and 1080p; there is no 4K tier on Keyvo's routes.
  'kling-v4': { maxResolution: '720p / 1080p' },
};

export function keyvoKeySpecOverride(slug: string | null | undefined): Readonly<Record<string, unknown>> | undefined {
  return slug ? KEYVO_KEY_SPEC_OVERRIDES[slug] : undefined;
}

export function applyKeyvoKeySpecOverrides<T extends Record<string, unknown> | undefined>(
  slug: string | null | undefined,
  keySpecs: T
): T {
  const override = keyvoKeySpecOverride(slug);
  if (!override || !keySpecs) return keySpecs;
  return { ...keySpecs, ...override } as T;
}

export function listKeyvoKeySpecOverrideSlugs(): string[] {
  return Object.keys(KEYVO_KEY_SPEC_OVERRIDES);
}
