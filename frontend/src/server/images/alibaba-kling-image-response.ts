import type { GeneratedImage } from '@/types/image-generation';
import { AlibabaKlingImageError } from './alibaba-kling-image-payload';

type Body = Record<string, unknown>;
const TASK_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;

function asRecord(value: unknown): Body | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Body : null;
}

function optionalRequestId(body: Body): string | null {
  const requestId = body.request_id;
  if (requestId === undefined) return null;
  if (typeof requestId !== 'string' || !requestId.trim() || requestId.length > 256 || /[\s\x00-\x1f\x7f]/.test(requestId)) {
    throw new AlibabaKlingImageError('Invalid Kling Image request identity.', 502, body);
  }
  return requestId;
}

/**
 * Create response: `{ output: { task_status, task_id }, request_id }`. A 200 without a task ID is ambiguous, because
 * the task may exist on Alibaba's side, so it is not a definitive rejection.
 */
export function extractAlibabaKlingImageAcceptance(value: unknown): { taskId: string; requestId: string | null } {
  const body = asRecord(value);
  if (!body) throw new AlibabaKlingImageError('Invalid Kling Image response.', 502);
  const output = asRecord(body.output);
  const taskId = output?.task_id;
  if (typeof taskId !== 'string' || !TASK_ID_PATTERN.test(taskId)) {
    throw new AlibabaKlingImageError('Kling Image task was not accepted with a task ID.', 502, body);
  }
  return { taskId, requestId: optionalRequestId(body) };
}

/** Poll status as reported by Alibaba. Unknown strings are kept so the poller can treat them as ambiguous. */
export function readAlibabaKlingTaskStatus(value: unknown): { status: string; finished: boolean } {
  const body = asRecord(value);
  const output = asRecord(body?.output);
  const status = typeof output?.task_status === 'string' ? output.task_status.trim().toUpperCase() : 'UNKNOWN';
  return { status, finished: output?.finished === true };
}

export type AlibabaKlingImageUsage = {
  imageCount: number | null; resolution: string | null; size: string | null; creditsConsumed: number | null;
  inputImageCount: number | null;
};

export function extractAlibabaKlingImageResult(value: unknown, requestedCount: number): {
  requestId: string | null;
  images: GeneratedImage[];
  usage: AlibabaKlingImageUsage;
  partial: boolean;
} {
  const body = asRecord(value);
  if (!body) throw new AlibabaKlingImageError('Invalid Kling Image response.', 502);
  const requestId = optionalRequestId(body);
  const output = asRecord(body.output);
  const choices = Array.isArray(output?.choices) ? output.choices : null;
  if (!choices || !choices.length) throw new AlibabaKlingImageError('Kling Image returned no output.', 502, body);
  const usageRecord = asRecord(body.usage) ?? {};
  const creditsValue = usageRecord.credits_consumed;
  const usage: AlibabaKlingImageUsage = {
    imageCount: Number.isSafeInteger(usageRecord.image_count) ? usageRecord.image_count as number : null,
    resolution: typeof usageRecord.SR === 'string' ? usageRecord.SR.toLowerCase() : null,
    size: typeof usageRecord.size === 'string' ? usageRecord.size : null,
    creditsConsumed: typeof creditsValue === 'number' && Number.isFinite(creditsValue) && creditsValue >= 0 ? creditsValue : null,
    inputImageCount: Number.isSafeInteger(usageRecord.input_image_count) ? usageRecord.input_image_count as number : null,
  };
  const dimensions = usage.size?.match(/^(\d{1,5})\*(\d{1,5})$/);
  const width = dimensions ? Number(dimensions[1]) : undefined;
  const height = dimensions ? Number(dimensions[2]) : undefined;

  const images: GeneratedImage[] = [];
  for (const choice of choices) {
    const content = asRecord(asRecord(choice)?.message)?.content;
    if (!Array.isArray(content)) throw new AlibabaKlingImageError('Invalid Kling Image response.', 502, body);
    for (const item of content) {
      const entry = asRecord(item);
      if (!entry) throw new AlibabaKlingImageError('Invalid Kling Image response.', 502, body);
      // Watermark items are never requested; only the primary image type is accepted as output.
      if (entry.type !== 'image' || typeof entry.image !== 'string') continue;
      let url: URL;
      try { url = new URL(entry.image); } catch { throw new AlibabaKlingImageError('Invalid Kling Image output URL.', 502, body); }
      if (url.protocol !== 'https:' || url.username || url.password) {
        throw new AlibabaKlingImageError('Invalid Kling Image output URL.', 502, body);
      }
      images.push({ url: entry.image, mimeType: 'image/png', width, height });
    }
  }
  if (!images.length) {
    throw new AlibabaKlingImageError('Kling Image returned no images.', 502, body);
  }
  if (images.length > requestedCount) throw new AlibabaKlingImageError('Kling Image returned more images than requested.', 502, body);
  return { requestId, images, usage, partial: images.length < requestedCount };
}

/** Message from a FAILED or CANCELED task, provider-neutral for customers. */
export function alibabaKlingTaskFailureMessage(value: unknown): string {
  const body = asRecord(value);
  const output = asRecord(body?.output);
  const message = typeof output?.message === 'string' ? output.message : typeof body?.message === 'string' ? body.message : '';
  return message.trim() ? message.slice(0, 300) : 'Kling Image generation failed.';
}
