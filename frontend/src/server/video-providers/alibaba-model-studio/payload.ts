import { DIRECT_WAN_FIELDS, encodeWanControls, wanControls } from '@/lib/video-routing/wan-options';
import { AlibabaModelStudioError } from './errors';
import { resolveAlibabaModelRoute } from './model-map';
import { WAN_3_REFERENCE_AUDIO_MIME_TYPES } from '../../../config/fal-engines/wan-3-shared';
import type {
  AlibabaMedia,
  AlibabaReferenceAsset,
  AlibabaVideoPayload,
  AlibabaVideoResolution,
} from './types';

export type AlibabaVideoPayloadInput = {
  engineId: string;
  mode: string;
  prompt: string;
  durationSec: number;
  resolution?: string | null;
  aspectRatio?: string | null;
  audioEnabled?: boolean;
  startImageUrl?: string | null;
  endImageUrl?: string | null;
  referenceImageUrls?: Array<string | AlibabaReferenceAsset> | null;
  referenceVideoUrls?: Array<string | AlibabaReferenceAsset> | null;
  referenceAudioUrls?: Array<string | AlibabaReferenceAsset> | null;
  fileUrl?: string | null;
  webUrl?: string | null;
  inputVideoDurationSec?: number | null;
  promptExtend?: boolean;
  seed?: number | null;
};

const RESOLUTIONS = new Set(['480P', '720P', '1080P']);
// Official parameter lists (cn-beijing API references, checked 2026-11-11):
// wan3-video-generation-api-reference: adaptive (default), 21:9, 16:9, 4:3, 1:1, 3:4, 9:16.
const WAN_RATIOS = new Set(['adaptive', '21:9', '16:9', '4:3', '1:1', '3:4', '9:16']);
// happyhorse-text-to-video / -reference-to-video: 16:9 (default), 9:16, 1:1, 4:3, 3:4, 4:5, 5:4, 9:21, 21:9.
// There is no adaptive value; image-to-video takes no ratio at all (it follows the first frame).
const HAPPY_HORSE_RATIOS = new Set(['16:9', '9:16', '1:1', '4:3', '3:4', '4:5', '5:4', '9:21', '21:9']);
const HAPPY_HORSE_DEFAULT_RATIO = '16:9';
const HAPPY_HORSE_IMAGE_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SEED = 2_147_483_647;

function invalidRequest(message: string, code: string, body?: unknown): never {
  throw new AlibabaModelStudioError(message, {
    code,
    errorClass: 'invalid_request',
    body: body ?? { message },
  });
}

function cleanString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function normalizeResolution(value: string | null | undefined): AlibabaVideoResolution {
  const normalized = (cleanString(value) ?? '720p').toUpperCase();
  if (RESOLUTIONS.has(normalized)) return normalized as AlibabaVideoResolution;
  invalidRequest('Alibaba video generation supports 480p, 720p, or 1080p resolution.', 'ALIBABA_UNSUPPORTED_RESOLUTION', {
    resolution: value,
  });
}

function normalizeRatio(value: string | null | undefined): string {
  const raw = cleanString(value) ?? 'adaptive';
  const normalized = raw === 'auto' ? 'adaptive' : raw;
  if (WAN_RATIOS.has(normalized)) return normalized;
  invalidRequest('Alibaba video generation received an unsupported aspect ratio.', 'ALIBABA_UNSUPPORTED_ASPECT_RATIO', {
    aspectRatio: value,
  });
}

function normalizeHappyHorseRatio(value: string | null | undefined): string {
  const raw = cleanString(value);
  // Unset/auto falls back to the documented provider default instead of an unsupported "adaptive".
  if (!raw || raw === 'auto' || raw === 'adaptive') return HAPPY_HORSE_DEFAULT_RATIO;
  if (HAPPY_HORSE_RATIOS.has(raw)) return raw;
  invalidRequest('HappyHorse 1.1 received an unsupported aspect ratio.', 'ALIBABA_UNSUPPORTED_ASPECT_RATIO', {
    aspectRatio: value,
  });
}

function normalizeSeed(value: number | null | undefined): number | null {
  // -1 is Alibaba's "random" sentinel for Wan; omitting the seed has the same effect for every model.
  if (value === null || value === undefined || value === -1) return null;
  if (!Number.isInteger(value) || value < 0 || value > MAX_SEED) {
    invalidRequest(`Alibaba seed must be an integer between 0 and ${MAX_SEED}.`, 'ALIBABA_SEED_INVALID', { seed: value });
  }
  return value;
}

function requireInteger(value: number, min: number, max: number, label: string): number {
  if (!Number.isInteger(value) || value < min || value > max) {
    invalidRequest(`${label} must be between ${min} and ${max} seconds.`, 'ALIBABA_UNSUPPORTED_DURATION', {
      durationSec: value,
    });
  }
  return value;
}

function normalizeAsset(value: string | AlibabaReferenceAsset, kind: string): AlibabaReferenceAsset {
  const asset = typeof value === 'string' ? { url: value } : value;
  const url = cleanString(asset.url);
  if (!url) invalidRequest(`${kind} requires a URL.`, 'ALIBABA_REFERENCE_URL_MISSING');
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    invalidRequest(`${kind} requires a valid HTTPS URL.`, 'ALIBABA_REFERENCE_URL_INVALID');
  }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
    invalidRequest(`${kind} requires a valid HTTPS URL.`, 'ALIBABA_REFERENCE_URL_INVALID');
  }
  const mimeType = cleanString(asset.mimeType)?.toLowerCase() ?? null;
  if (kind.includes('image')) {
    if (asset.hasAlpha === true || mimeType === 'image/gif' || mimeType === 'image/svg+xml') {
      invalidRequest('Alibaba reference images must be supported raster images without alpha.', 'ALIBABA_REFERENCE_IMAGE_UNSUPPORTED');
    }
    if (mimeType && !['image/jpeg', 'image/jpg', 'image/png', 'image/bmp', 'image/webp'].includes(mimeType)) {
      invalidRequest('Alibaba reference image type is unsupported.', 'ALIBABA_REFERENCE_IMAGE_UNSUPPORTED');
    }
  }
  if (kind.includes('video') && mimeType && !['video/mp4', 'video/quicktime'].includes(mimeType)) {
    invalidRequest('Alibaba reference video type is unsupported.', 'ALIBABA_REFERENCE_VIDEO_UNSUPPORTED');
  }
  if (kind.includes('audio') && mimeType && !WAN_3_REFERENCE_AUDIO_MIME_TYPES.some((accepted) => accepted === mimeType)) {
    invalidRequest('Alibaba reference audio type is unsupported.', 'ALIBABA_REFERENCE_AUDIO_UNSUPPORTED');
  }
  return { ...asset, url };
}

function normalizeAssets(
  values: Array<string | AlibabaReferenceAsset> | null | undefined,
  kind: string,
  max: number
): AlibabaReferenceAsset[] {
  const assets = (values ?? []).map((value) => normalizeAsset(value, kind));
  if (assets.length > max) {
    invalidRequest(`Alibaba ${kind} accepts at most ${max} assets.`, 'ALIBABA_REFERENCE_LIMIT_EXCEEDED', {
      kind,
      count: assets.length,
      max,
    });
  }
  return assets;
}

function validateTimedReferences(assets: AlibabaReferenceAsset[], kind: 'video' | 'audio'): number | null {
  const knownDurations = assets.map((asset) => asset.durationSec).filter((value): value is number => typeof value === 'number');
  for (const duration of knownDurations) {
    if (!Number.isFinite(duration) || duration < 1 || duration > 15) {
      invalidRequest(`Each Alibaba reference ${kind} must be between 1 and 15 seconds.`, 'ALIBABA_REFERENCE_DURATION_INVALID');
    }
  }
  if (knownDurations.length !== assets.length) return null;
  const total = knownDurations.reduce((sum, duration) => sum + duration, 0);
  if (total > 15) {
    invalidRequest(`Combined Alibaba reference ${kind} must not exceed 15 seconds.`, 'ALIBABA_REFERENCE_DURATION_EXCEEDED');
  }
  return total;
}

function pushMedia(target: AlibabaMedia[], type: AlibabaMedia['type'], assets: AlibabaReferenceAsset[]) {
  for (const asset of assets) target.push({ type, url: asset.url });
}

function buildWanPayload(input: AlibabaVideoPayloadInput, model: 'wan3.0-video' | 'wan3.0-video-prime'): AlibabaVideoPayload {
  const duration = requireInteger(input.durationSec, 2, 30, 'Wan 3 duration');
  const prompt = cleanString(input.prompt);
  if ((prompt?.length ?? 0) > 20_000) {
    invalidRequest('Wan 3 prompt must not exceed 20,000 characters.', 'ALIBABA_PROMPT_TOO_LONG');
  }
  if (input.mode === 't2v' && !prompt) {
    invalidRequest('Wan 3 text-to-video requires a prompt.', 'ALIBABA_PROMPT_REQUIRED');
  }
  const seed = normalizeSeed(input.seed);
  const referenceImages = normalizeAssets(input.referenceImageUrls, 'reference image', 10);
  const referenceVideos = normalizeAssets(input.referenceVideoUrls, 'reference video', 5);
  const referenceAudio = normalizeAssets(input.referenceAudioUrls, 'reference audio', 5);
  const file = cleanString(input.fileUrl) ? normalizeAsset(input.fileUrl as string, 'document') : null;
  const link = cleanString(input.webUrl) ? normalizeAsset(input.webUrl as string, 'webpage') : null;
  validateTimedReferences(referenceVideos, 'video');
  validateTimedReferences(referenceAudio, 'audio');
  if (file && link) {
    invalidRequest('Wan 3 cannot combine document and webpage references.', 'ALIBABA_FILE_LINK_CONFLICT');
  }
  if ((file || link) && input.promptExtend === false) {
    invalidRequest('Wan 3 document and webpage references require prompt expansion.', 'ALIBABA_PROMPT_EXPANSION_REQUIRED');
  }

  const startImage = cleanString(input.startImageUrl)
    ? normalizeAsset(input.startImageUrl as string, 'start image')
    : null;
  const endImage = cleanString(input.endImageUrl)
    ? normalizeAsset(input.endImageUrl as string, 'end image')
    : null;
  if (endImage && !startImage) {
    invalidRequest('Wan 3 last-frame input requires a first frame.', 'ALIBABA_LAST_FRAME_REQUIRES_FIRST_FRAME');
  }
  if ((startImage || endImage) && (referenceImages.length || referenceVideos.length || referenceAudio.length || file || link)) {
    invalidRequest(
      'Wan 3 cannot combine frame interpolation with reference media.',
      'ALIBABA_FRAME_REFERENCE_CONFLICT'
    );
  }
  if (input.mode === 'i2v' && !startImage) {
    invalidRequest('Wan 3 image-to-video requires a first frame.', 'ALIBABA_FIRST_FRAME_REQUIRED');
  }
  if (input.mode === 'ref2v' && referenceImages.length + referenceVideos.length + referenceAudio.length === 0 && !file && !link) {
    invalidRequest('Wan 3 reference-to-video requires reference media.', 'ALIBABA_REFERENCE_REQUIRED');
  }
  if ((input.mode === 'v2v' || input.mode === 'extend') && referenceVideos.length !== 1) {
    invalidRequest(`Wan 3 ${input.mode} requires exactly one source video.`, 'ALIBABA_SOURCE_VIDEO_REQUIRED');
  }
  const inputVideoDuration = input.inputVideoDurationSec
    ?? (referenceVideos.length === 1 ? referenceVideos[0]?.durationSec : null);
  if (typeof inputVideoDuration === 'number' && inputVideoDuration + duration > 30) {
    invalidRequest('Wan 3 input and output duration must not exceed 30 seconds.', 'ALIBABA_TOTAL_DURATION_EXCEEDED');
  }

  const media: AlibabaMedia[] = [];
  if (startImage) media.push({ type: 'first_frame', url: startImage.url });
  if (endImage) media.push({ type: 'last_frame', url: endImage.url });
  pushMedia(media, 'reference_image', referenceImages);
  pushMedia(media, 'reference_video', referenceVideos);
  pushMedia(media, 'reference_audio', referenceAudio);
  if (file) media.push({ type: 'file', url: file.url });
  if (link) media.push({ type: 'link', url: link.url });
  return {
    model,
    input: {
      ...(prompt ? { prompt } : {}),
      ...(media.length ? { media } : {}),
    },
    parameters: {
      resolution: normalizeResolution(input.resolution),
      // The Wan 3 extension contract requires ratio=adaptive (the output follows the source video).
      ratio: input.mode === 'extend' ? 'adaptive' : normalizeRatio(input.aspectRatio),
      duration,
      ...encodeWanControls(DIRECT_WAN_FIELDS, wanControls(input.mode, input.audioEnabled === true, input.promptExtend)),
      watermark: false,
      ...(seed === null ? {} : { seed }),
    },
  };
}

function assertHappyHorseImageTypes(assets: AlibabaReferenceAsset[]) {
  // HappyHorse accepts JPEG, JPG, PNG and WEBP only (no BMP, unlike Wan 3).
  for (const asset of assets) {
    const mimeType = cleanString(asset.mimeType)?.toLowerCase();
    if (mimeType && !HAPPY_HORSE_IMAGE_MIME_TYPES.includes(mimeType)) {
      invalidRequest('HappyHorse images must be JPEG, PNG, or WEBP.', 'ALIBABA_REFERENCE_IMAGE_UNSUPPORTED');
    }
  }
}

function buildHappyHorsePayload(input: AlibabaVideoPayloadInput): AlibabaVideoPayload {
  const route = resolveAlibabaModelRoute(input.engineId, input.mode);
  if (!route || route.family !== 'happyhorse11') {
    invalidRequest('Unsupported HappyHorse 1.1 mode.', 'ALIBABA_MODEL_MODE_UNSUPPORTED');
  }
  const duration = requireInteger(input.durationSec, 3, 15, 'HappyHorse 1.1 duration');
  const prompt = cleanString(input.prompt);
  if (input.mode === 't2v' && !prompt) invalidRequest('HappyHorse T2V requires a prompt.', 'ALIBABA_PROMPT_REQUIRED');
  if (input.mode === 'ref2v' && !prompt) invalidRequest('HappyHorse R2V requires a prompt.', 'ALIBABA_PROMPT_REQUIRED');
  if ((prompt?.length ?? 0) > 5_000) {
    invalidRequest('HappyHorse 1.1 prompt must not exceed 5,000 characters.', 'ALIBABA_PROMPT_TOO_LONG');
  }
  const seed = normalizeSeed(input.seed);

  const media: AlibabaMedia[] = [];
  if (input.mode === 'i2v') {
    const startImage = cleanString(input.startImageUrl)
      ? normalizeAsset(input.startImageUrl as string, 'start image')
      : null;
    if (!startImage) invalidRequest('HappyHorse I2V requires a first frame.', 'ALIBABA_FIRST_FRAME_REQUIRED');
    assertHappyHorseImageTypes([startImage]);
    media.push({ type: 'first_frame', url: startImage.url });
  } else if (input.mode === 'ref2v') {
    // happyhorse-reference-to-video: 1-9 reference images.
    const references = normalizeAssets(input.referenceImageUrls, 'reference image', 9);
    if (!references.length) invalidRequest('HappyHorse R2V requires reference images.', 'ALIBABA_REFERENCE_REQUIRED');
    assertHappyHorseImageTypes(references);
    pushMedia(media, 'reference_image', references);
  }

  return {
    model: route.model as 'happyhorse-1.1-t2v' | 'happyhorse-1.1-i2v' | 'happyhorse-1.1-r2v',
    input: {
      ...(prompt ? { prompt } : {}),
      ...(media.length ? { media } : {}),
    },
    parameters: {
      resolution: normalizeResolution(input.resolution),
      ...(input.mode === 'i2v' ? {} : { ratio: normalizeHappyHorseRatio(input.aspectRatio) }),
      duration,
      watermark: false,
      ...(seed === null ? {} : { seed }),
    },
  };
}

// Keyvo: HappyWan / HappyWan Prime on Bailian (happywan-video-generation-api-reference, checked 2026-12-10).
// Frames and references are mutually exclusive; the media array order defines 图1 / 视频1 / 音频1, so the caller passes
// media in the user's order (the source clip first in edit and extend) and repeated clips are kept.
const HAPPYWAN_TASK_TYPES = { t2v: 'auto', i2v: 'auto', ref2v: 'reference', v2v: 'edit', extend: 'extend' } as const;
const HAPPYWAN_IMAGE_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/bmp', 'image/webp', 'image/heic',
  'image/heif', 'image/tiff', 'image/gif'];
const HAPPYWAN_AUDIO_MIME_TYPES = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/wave', 'audio/vnd.wave'];

function happyWanAsset(value: string | AlibabaReferenceAsset, kind: 'image' | 'video' | 'audio'): AlibabaReferenceAsset {
  const asset = typeof value === 'string' ? { url: value } : value;
  const url = cleanString(asset.url);
  let parsed: URL | null = null;
  try { parsed = url ? new URL(url) : null; } catch { parsed = null; }
  if (!url || !parsed || parsed.protocol !== 'https:' || parsed.username || parsed.password) {
    invalidRequest(`HappyWan ${kind} references require a valid HTTPS URL.`, 'ALIBABA_REFERENCE_URL_INVALID');
  }
  const mimeType = cleanString(asset.mimeType)?.toLowerCase() ?? null;
  const accepted = kind === 'image' ? HAPPYWAN_IMAGE_MIME_TYPES : kind === 'video' ? ['video/mp4', 'video/quicktime']
    : HAPPYWAN_AUDIO_MIME_TYPES;
  if (mimeType && !accepted.includes(mimeType)) {
    invalidRequest(`HappyWan ${kind} reference type is unsupported.`, kind === 'audio'
      ? 'ALIBABA_REFERENCE_AUDIO_UNSUPPORTED' : kind === 'video' ? 'ALIBABA_REFERENCE_VIDEO_UNSUPPORTED'
        : 'ALIBABA_REFERENCE_IMAGE_UNSUPPORTED');
  }
  return { ...asset, url };
}

function happyWanAssets(values: Array<string | AlibabaReferenceAsset> | null | undefined,
  kind: 'image' | 'video' | 'audio', max: number): AlibabaReferenceAsset[] {
  const assets = (values ?? []).map((value) => happyWanAsset(value, kind));
  if (assets.length > max) {
    invalidRequest(`HappyWan accepts at most ${max} ${kind} references.`, 'ALIBABA_REFERENCE_LIMIT_EXCEEDED');
  }
  return assets;
}

function assertHappyWanTimedTotal(assets: AlibabaReferenceAsset[], kind: 'video' | 'audio') {
  let total = 0;
  for (const asset of assets) {
    const duration = asset.durationSec;
    if (typeof duration !== 'number') continue;
    if (!Number.isFinite(duration) || duration < 2 || duration > 45) {
      invalidRequest(`Each HappyWan ${kind} reference must be between 2 and 45 seconds.`, 'ALIBABA_REFERENCE_DURATION_INVALID');
    }
    total += duration;
  }
  if (total > 45 + 1e-6) {
    invalidRequest(`HappyWan ${kind} references must total at most 45 seconds.`, 'ALIBABA_REFERENCE_DURATION_EXCEEDED');
  }
}

function buildHappyWanPayload(input: AlibabaVideoPayloadInput, model: 'happywan' | 'happywan-prime'): AlibabaVideoPayload {
  const mode = input.mode as keyof typeof HAPPYWAN_TASK_TYPES;
  if (!Object.hasOwn(HAPPYWAN_TASK_TYPES, mode)) {
    invalidRequest('Unsupported HappyWan mode.', 'ALIBABA_MODEL_MODE_UNSUPPORTED');
  }
  const prompt = cleanString(input.prompt);
  if (!prompt) invalidRequest('HappyWan requires a prompt.', 'ALIBABA_PROMPT_REQUIRED');
  if (prompt.length > 20_000) {
    invalidRequest('HappyWan prompt must not exceed 20,000 characters.', 'ALIBABA_PROMPT_TOO_LONG');
  }
  const startImage = cleanString(input.startImageUrl) ? happyWanAsset(input.startImageUrl as string, 'image') : null;
  const endImage = cleanString(input.endImageUrl) ? happyWanAsset(input.endImageUrl as string, 'image') : null;
  const images = happyWanAssets(input.referenceImageUrls, 'image', 50);
  const videos = happyWanAssets(input.referenceVideoUrls, 'video', 10);
  const audio = happyWanAssets(input.referenceAudioUrls, 'audio', 10);
  assertHappyWanTimedTotal(videos, 'video');
  assertHappyWanTimedTotal(audio, 'audio');
  const hasReferences = images.length + videos.length + audio.length > 0;

  const media: AlibabaMedia[] = [];
  if (mode === 't2v') {
    if (startImage || endImage || hasReferences) {
      invalidRequest('HappyWan text-to-video takes no media.', 'ALIBABA_MODEL_MODE_UNSUPPORTED');
    }
  } else if (mode === 'i2v') {
    if (!startImage && !endImage) invalidRequest('HappyWan image-to-video requires a first or last frame.', 'ALIBABA_FIRST_FRAME_REQUIRED');
    if (hasReferences) {
      invalidRequest('HappyWan cannot combine frames with reference media.', 'ALIBABA_FRAME_REFERENCE_CONFLICT');
    }
    if (startImage) media.push({ type: 'first_frame', url: startImage.url });
    if (endImage) media.push({ type: 'last_frame', url: endImage.url });
  } else {
    if (startImage || endImage) {
      invalidRequest('HappyWan cannot combine frames with reference media.', 'ALIBABA_FRAME_REFERENCE_CONFLICT');
    }
    if (mode === 'ref2v' && !hasReferences) {
      invalidRequest('HappyWan reference-to-video requires reference media.', 'ALIBABA_REFERENCE_REQUIRED');
    }
    if ((mode === 'v2v' || mode === 'extend') && !videos.length) {
      invalidRequest(`HappyWan ${mode} requires a source video.`, 'ALIBABA_SOURCE_VIDEO_REQUIRED');
    }
    pushMedia(media, 'reference_image', images);
    pushMedia(media, 'reference_video', videos);
    pushMedia(media, 'reference_audio', audio);
  }

  // Edit follows the source video (duration -1); every other mode sends the purchased whole-second length.
  const duration = mode === 'v2v' ? -1 : requireInteger(input.durationSec, 2, 45, 'HappyWan duration');
  const sourceShaped = mode === 'v2v' || mode === 'extend';
  return {
    model,
    input: { prompt, ...(media.length ? { media } : {}) },
    parameters: {
      reference_task_type: HAPPYWAN_TASK_TYPES[mode],
      resolution: normalizeResolution(input.resolution),
      // Edit and extend must use adaptive (the output keeps the source framing).
      ratio: sourceShaped ? 'adaptive' : normalizeRatio(input.aspectRatio),
      duration,
      audio: input.audioEnabled !== false,
      watermark: false,
    },
  };
}

export function buildAlibabaVideoPayload(input: AlibabaVideoPayloadInput): AlibabaVideoPayload {
  const route = resolveAlibabaModelRoute(input.engineId, input.mode);
  if (!route) {
    invalidRequest(
      `${input.engineId}/${input.mode} is not supported by Alibaba Model Studio.`,
      'ALIBABA_MODEL_MODE_UNSUPPORTED'
    );
  }
  if (route.family === 'wan3') return buildWanPayload(input, route.model as 'wan3.0-video' | 'wan3.0-video-prime');
  if (route.family === 'happywan') return buildHappyWanPayload(input, route.model as 'happywan' | 'happywan-prime');
  if (route.family !== 'happyhorse11') {
    // Kling / MiniMax hosted on Bailian take a different body (bailian-payload.ts).
    invalidRequest(`${input.engineId}/${input.mode} is built by buildAlibabaRequestPayload.`, 'ALIBABA_MODEL_MODE_UNSUPPORTED');
  }
  return buildHappyHorsePayload(input);
}
