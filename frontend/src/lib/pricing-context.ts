import type { GptImage2ImageSize } from '@/lib/image/gptImage2';
import type { EngineCaps, Mode } from '@/types/engines';

export type PricingContext = {
  thinkingLevel?: string | null;
  maxOutputTokens?: number;
  enableWebSearch?: boolean;
  enableImageSearch?: boolean;
  systemInstruction?: string;
  operation?: import('@/lib/video-operation').VideoOperation;
  /** Internal class derived from server-resolved owned source dimensions. */
  seedanceSourceAspectRatio?: import('@/types/engines').AspectRatio;
  seedanceEditSource?: import('@/lib/seedance-edit-source').SeedanceEditSourceFacts;
  workflowStep?: 'draft' | 'final';
  /** Keyvo Storyboard tool only: the caller replaces this engine amount with the storyboard price. Never charge it. */
  storyboardCostBasis?: true;
  engine: EngineCaps;
  durationSec: number;
  resolution: string;
  aspectRatio?: string | null;
  quality?: string | null;
  complexity?: string | null;
  customImageSize?: GptImage2ImageSize | null;
  mode?: Mode;
  membershipTier?: string | null;
  currency?: string;
  loop?: boolean;
  hasVideoInput?: boolean;
  durationOption?: number | string | null;
  inputAudioDurationSec?: number;
  referenceImageCount?: number;
  referenceTokenBudget?: number;
  verifiedReferenceTokenCount?: number;
  inputImageCount?: number;
  inputVideoDurationSec?: number;
  inheritedDurationSec?: number;
  addons?: Record<string, boolean | number | undefined>;
};
