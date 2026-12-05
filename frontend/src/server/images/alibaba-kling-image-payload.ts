import { BAILIAN_KLING_IMAGE_V4_MODEL } from '@/lib/image/alibaba-kling-image';
import { KLING_IMAGE_V4_ASPECT_RATIOS, KLING_IMAGE_V4_MAX_OUTPUTS, KLING_IMAGE_V4_MAX_REFERENCES } from '@/lib/image/kling-image-v4';

export class AlibabaKlingImageError extends Error {
  constructor(message: string, public readonly status: number, public readonly detail: unknown = null,
    /** True only when Alibaba answered that nothing was accepted or billed. */
    public readonly definitiveRejection = false) {
    super(message); this.name = 'AlibabaKlingImageError';
  }
}

/** Documented text limits: 50,000 characters for English, 21,000 for other languages (checked 2026-12-05). */
export const KLING_BAILIAN_PROMPT_LIMIT_EN = 50_000;
export const KLING_BAILIAN_PROMPT_LIMIT_OTHER = 21_000;
const RESOLUTION_PARAMS: Readonly<Record<string, string>> = { '2K': '2k', '4K': '4k', '8K': '8k' };

export type AlibabaKlingImagePayloadInput = {
  prompt: string;
  mode: 't2i' | 'i2i';
  imageUrls: string[];
  resolution: string;
  aspectRatio: string | null;
  numImages: number;
};

/** Builds the paid request. Validation runs before any capacity slot or provider call. `image_type` is never sent. */
export function buildAlibabaKlingImagePayload(input: AlibabaKlingImagePayloadInput) {
  const prompt = input.prompt.trim();
  if (!prompt) throw new AlibabaKlingImageError('Prompt is required.', 400);
  // Any non-ASCII character takes the stricter non-English limit; this is conservative for mixed prompts.
  const limit = /[^\x00-\x7f]/.test(prompt) ? KLING_BAILIAN_PROMPT_LIMIT_OTHER : KLING_BAILIAN_PROMPT_LIMIT_EN;
  if (prompt.length > limit) throw new AlibabaKlingImageError(`Prompt must be at most ${limit} characters.`, 400);

  const numImages = input.numImages;
  if (!Number.isSafeInteger(numImages) || numImages < 1 || numImages > KLING_IMAGE_V4_MAX_OUTPUTS) {
    throw new AlibabaKlingImageError('Choose 1–10 Kling Image outputs.', 400);
  }

  const resolution = RESOLUTION_PARAMS[input.resolution.trim().toUpperCase()];
  if (!resolution) throw new AlibabaKlingImageError('Unsupported Kling Image resolution.', 400);
  const aspectRatio = input.aspectRatio ?? 'auto';
  if (!(KLING_IMAGE_V4_ASPECT_RATIOS as readonly string[]).includes(aspectRatio)) {
    throw new AlibabaKlingImageError('Unsupported Kling Image aspect ratio.', 400);
  }

  if (input.mode === 't2i' && input.imageUrls.length > 0) {
    throw new AlibabaKlingImageError('Text-to-image takes no reference images.', 400);
  }
  if (input.mode === 'i2i' && (input.imageUrls.length < 1 || input.imageUrls.length > KLING_IMAGE_V4_MAX_REFERENCES)) {
    throw new AlibabaKlingImageError('Kling Image editing requires 1–10 reference images.', 400);
  }
  for (const url of input.imageUrls) assertHttpsUrl(url);

  return {
    model: BAILIAN_KLING_IMAGE_V4_MODEL,
    input: {
      messages: [{ role: 'user', content: [{ text: prompt }, ...input.imageUrls.map(image => ({ image }))] }],
    },
    parameters: {
      result_type: numImages === 1 ? 'single' as const : 'series' as const,
      ...(numImages === 1 ? { n: 1 } : { series_amount: numImages }),
      aspect_ratio: aspectRatio,
      resolution,
      watermark: false,
    },
  };
}

function assertHttpsUrl(value: string): void {
  let url: URL;
  try { url = new URL(value); } catch { throw new AlibabaKlingImageError('Reference image URL is invalid.', 400); }
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new AlibabaKlingImageError('Reference image URL must be an HTTPS URL without credentials.', 400);
  }
}
