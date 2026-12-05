import { BAILIAN_KLING_IMAGE_V4_MODEL } from '@/lib/image/alibaba-kling-image';
import { resolveAlibabaModelStudioBaseUrl } from '@/server/video-providers/alibaba-model-studio/client';
import { ALIBABA_CAPACITY_BUSY_CODE, tryTakeAlibabaRateSlot } from '@/server/video-providers/alibaba-model-studio/capacity';
import { ImageGenerationExecutionError } from './image-generation-error';
import { AlibabaKlingImageError } from './alibaba-kling-image-payload';
import {
  alibabaKlingTaskFailureMessage, extractAlibabaKlingImageAcceptance, extractAlibabaKlingImageResult,
  readAlibabaKlingTaskStatus,
} from './alibaba-kling-image-response';

export const KLING_IMAGE_BUSY_MESSAGE = '该模型当前繁忙，已达到每分钟调用上限。本次预留的积分已退回，请约一分钟后重试。';
const CREATE_TIMEOUT_MS = 30_000;
const POLL_REQUEST_TIMEOUT_MS = 15_000;
export const KLING_IMAGE_POLL_INTERVAL_MS = 5_000;
/** Typical completion is 1–2 minutes; the window stays inside the image route's request budget. */
export const KLING_IMAGE_POLL_TIMEOUT_MS = 9 * 60_000;

export function getAlibabaKlingImageConfig(env: Readonly<Record<string, string | undefined>> = process.env) {
  const apiKey = env.ALIBABA_MODEL_STUDIO_API_KEY?.trim();
  if (!apiKey) {
    throw new ImageGenerationExecutionError('Alibaba Kling image credentials are required.', {
      code: 'alibaba_kling_image_unavailable', status: 503,
    });
  }
  const baseUrl = resolveAlibabaModelStudioBaseUrl(env);
  const host = new URL(baseUrl).hostname;
  // Kling Image pricing is stated for the Beijing (cn-beijing) endpoint only.
  if ((host !== 'dashscope.aliyuncs.com' && !/^[a-z0-9-]+\.cn-beijing\.maas\.aliyuncs\.com$/i.test(host))
    || (env.ALIBABA_MODEL_STUDIO_REGION && env.ALIBABA_MODEL_STUDIO_REGION.trim() !== 'cn-beijing')) {
    throw new ImageGenerationExecutionError('Kling Image pricing currently requires a Beijing endpoint and region.', {
      code: 'alibaba_kling_image_region_mismatch', status: 503,
    });
  }
  return { apiKey, baseUrl };
}

export type AlibabaKlingImageConfig = ReturnType<typeof getAlibabaKlingImageConfig>;

/** Enforces the documented Beijing limit (300 RPM) before the paid create call. */
export function reserveAlibabaKlingImageRateSlot(take: typeof tryTakeAlibabaRateSlot = tryTakeAlibabaRateSlot) {
  if (!take(BAILIAN_KLING_IMAGE_V4_MODEL).ok) {
    throw new AlibabaKlingImageError(KLING_IMAGE_BUSY_MESSAGE, 429, { code: ALIBABA_CAPACITY_BUSY_CODE }, true);
  }
}

type FetchFn = typeof fetch;

async function readJsonBody(response: Response): Promise<Record<string, unknown> | null> {
  try {
    const body = await response.json();
    return body && typeof body === 'object' && !Array.isArray(body) ? body as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

/**
 * Async create (X-DashScope-Async: enable is mandatory). Only an HTTP answer that says the request was refused counts
 * as a definitive rejection; a timeout, network error, 5xx or a 200 without a task ID is ambiguous.
 */
export async function createAlibabaKlingImageTask(config: AlibabaKlingImageConfig, payload: unknown,
  fetchFn: FetchFn = fetch): Promise<{ taskId: string; requestId: string | null }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CREATE_TIMEOUT_MS);
  timer.unref?.();
  try {
    const response = await fetchFn(`${config.baseUrl}/api/v1/services/aigc/image-generation/generation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.apiKey}`, 'X-DashScope-Async': 'enable' },
      body: JSON.stringify(payload), signal: controller.signal,
    });
    const body = await readJsonBody(response);
    if (response.status === 429) {
      throw new AlibabaKlingImageError(KLING_IMAGE_BUSY_MESSAGE, 429, body, true);
    }
    if (!response.ok) {
      const code = typeof body?.code === 'string' ? body.code.trim() : '';
      const message = typeof body?.message === 'string' && body.message.trim() ? body.message.slice(0, 300) : 'Kling Image request failed.';
      // 4xx answers with an Alibaba error code were refused before any task was created.
      const definitive = [400, 401, 402, 403, 404, 413, 422].includes(response.status) && Boolean(code);
      throw new AlibabaKlingImageError(message, response.status, body, definitive);
    }
    if (!body) throw new AlibabaKlingImageError('Invalid Kling Image response.', 502);
    return extractAlibabaKlingImageAcceptance(body);
  } finally { clearTimeout(timer); }
}

/** One poll of GET /api/v1/tasks/{task_id}. Returns the parsed body; transport failures throw. */
export async function fetchAlibabaKlingImageTask(config: AlibabaKlingImageConfig, taskId: string,
  fetchFn: FetchFn = fetch): Promise<Record<string, unknown>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), POLL_REQUEST_TIMEOUT_MS);
  timer.unref?.();
  try {
    const response = await fetchFn(`${config.baseUrl}/api/v1/tasks/${encodeURIComponent(taskId)}`, {
      method: 'GET', headers: { Authorization: `Bearer ${config.apiKey}` }, signal: controller.signal,
    });
    const body = await readJsonBody(response);
    if (!response.ok || !body) throw new AlibabaKlingImageError('Kling Image status is unavailable.', response.status || 502, body);
    return body;
  } finally { clearTimeout(timer); }
}

export type AlibabaKlingImagePollDeps = {
  fetchFn?: FetchFn;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
  intervalMs?: number;
  timeoutMs?: number;
};

/**
 * Polls until the task reaches a terminal state, with a bounded window. SUCCEEDED returns the extracted result.
 * FAILED and CANCELED are definitive: Alibaba bills failed requests nothing. UNKNOWN, transport errors and the
 * timeout are ambiguous, so the caller keeps the accepted task ID for reconciliation and never resubmits.
 */
export async function waitForAlibabaKlingImageResult(config: AlibabaKlingImageConfig, taskId: string, requestedCount: number,
  deps: AlibabaKlingImagePollDeps = {}) {
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms)));
  const now = deps.now ?? Date.now;
  const intervalMs = deps.intervalMs ?? KLING_IMAGE_POLL_INTERVAL_MS;
  const deadline = now() + (deps.timeoutMs ?? KLING_IMAGE_POLL_TIMEOUT_MS);
  let lastError: unknown = null;
  for (;;) {
    try {
      const body = await fetchAlibabaKlingImageTask(config, taskId, deps.fetchFn);
      const { status } = readAlibabaKlingTaskStatus(body);
      if (status === 'SUCCEEDED') return { taskId, ...extractAlibabaKlingImageResult(body, requestedCount) };
      if (status === 'FAILED' || status === 'CANCELED') {
        throw new AlibabaKlingImageError(alibabaKlingTaskFailureMessage(body), 502, body, true);
      }
      if (status !== 'PENDING' && status !== 'RUNNING') {
        throw new AlibabaKlingImageError('Kling Image task state requires reconciliation.', 502, body);
      }
      lastError = null;
    } catch (error) {
      // A definitive terminal answer ends the loop; anything else keeps polling until the deadline.
      if (error instanceof AlibabaKlingImageError && error.definitiveRejection) throw error;
      if (error instanceof AlibabaKlingImageError && error.detail && typeof error.detail === 'object'
        && readAlibabaKlingTaskStatus(error.detail).status === 'SUCCEEDED') throw error;
      lastError = error;
    }
    if (now() >= deadline) {
      throw new AlibabaKlingImageError('Kling Image is still running; the outcome requires reconciliation.', 504,
        { taskId, lastError: lastError instanceof Error ? lastError.message : null });
    }
    await sleep(intervalMs);
  }
}
