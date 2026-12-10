import { getHappyWanMediaSlots, isHappyWanMode } from '@/lib/happywan';
import type { GeneratePayload } from '../fal-types';

type HappyWanMediaAsset = { url: string; mimeType?: string | null; durationSec?: number | null };

/**
 * Keyvo: HappyWan media for the Bailian request, in the user's order. Unlike the Wan 3 resolver this keeps repeated
 * clips (each position is addressed and billed) and puts the edit / extend source first, so it is 视频1. Slot rules
 * and limits are the upstream HappyWan ones (`getHappyWanMediaSlots`).
 */
export function resolveHappyWanBailianMedia(payload: GeneratePayload): {
  startImageUrl: string | null;
  endImageUrl: string | null;
  referenceImages: HappyWanMediaAsset[];
  referenceVideos: HappyWanMediaAsset[];
  referenceAudio: HappyWanMediaAsset[];
  inputVideoDurationSec: number | null;
} {
  const mode = payload.mode ?? 't2v';
  if (!isHappyWanMode(mode)) throw new Error('Unsupported HappyWan mode.');
  const inputs = (payload.inputs ?? []).filter((input) => typeof input.url === 'string' && input.url.trim());
  const slots = getHappyWanMediaSlots(mode, inputs);
  if ('message' in slots) throw new Error(slots.message);
  const assets = (slotId: string): HappyWanMediaAsset[] => inputs
    .filter((input) => input.slotId?.trim() === slotId)
    .map((input) => ({ url: input.url!.trim(), mimeType: input.type ?? null, durationSec: input.durationSec ?? null }));
  const referenceVideos = [...assets('video_url'), ...assets('reference_video_urls')];
  const known = referenceVideos.map((video) => video.durationSec)
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
  return {
    startImageUrl: assets('start_image_url')[0]?.url ?? null,
    endImageUrl: assets('end_image_url')[0]?.url ?? null,
    referenceImages: assets('reference_image_urls'),
    referenceVideos,
    referenceAudio: assets('reference_audio_urls'),
    inputVideoDurationSec: referenceVideos.length === 0 ? 0
      : known.length === referenceVideos.length ? known.reduce((sum, value) => sum + value, 0) : null,
  };
}
