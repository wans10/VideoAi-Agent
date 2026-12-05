import { query } from '@/lib/db';
import { normalizeMediaUrl } from '@/lib/media';
import type { BillingProductKey, JobSurface } from '@/types/billing';
import type { EngineCaps, PricingSnapshot } from '@/types/engines';
import type { ImageGenerationMode, ImageGenerationResponse } from '@/types/image-generation';
import { createSignedDownloadUrl, extractStorageKeyFromUrl, isStorageConfigured } from '@/server/storage';
import { createImageThumbnailBatch } from '@/server/image-thumbnails';
import { persistCompletedImageGeneration } from './image-generation-completion';
import { persistFailedImageGeneration } from './image-generation-failure';
import type { PendingReceipt } from './image-generation-receipts';
import { ImageGenerationExecutionError } from './image-generation-error';
import { copyGeneratedImagesToStorage } from './image-output-storage';
import { AlibabaKlingImageError, buildAlibabaKlingImagePayload } from './alibaba-kling-image-payload';
import {
  createAlibabaKlingImageTask, getAlibabaKlingImageConfig, reserveAlibabaKlingImageRateSlot,
  waitForAlibabaKlingImageResult, type AlibabaKlingImageConfig,
} from './alibaba-kling-image-client';

async function signReferenceUrls(urls: string[]): Promise<string[]> {
  return Promise.all(urls.map(async url => {
    const key = extractStorageKeyFromUrl(url);
    return key && isStorageConfigured() ? createSignedDownloadUrl(key, { expiresInSeconds: 3600 }) : url;
  }));
}

/** Merges the supplier's own usage into the stored cost breakdown without touching the customer snapshot. */
function withSupplierUsage(costBreakdownJson: string | null, usage: { creditsConsumed: number | null; imageCount: number | null }): string | null {
  if (usage.creditsConsumed === null) return costBreakdownJson;
  let base: Record<string, unknown> = {};
  try {
    const parsed = costBreakdownJson ? JSON.parse(costBreakdownJson) : {};
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) base = parsed as Record<string, unknown>;
  } catch { base = {}; }
  return JSON.stringify({
    ...base,
    supplier_credits_consumed: usage.creditsConsumed,
    supplier_cny_per_credit: 0.025,
    supplier_cny: Math.round(usage.creditsConsumed * 0.025 * 1000) / 1000,
    supplier_image_count: usage.imageCount,
  });
}

/**
 * Runs one Kling Image generation inside the request: reserve, create (async), persist the accepted task ID, poll,
 * copy owned outputs, then complete. A definitive rejection or FAILED/CANCELED task is refunded once. Any outcome
 * after acceptance that is not terminal keeps the job pending with its task ID and never resubmits.
 */
export async function executeAlibabaKlingImageGeneration(params: {
  billingProductKey: BillingProductKey | null;
  characterReferenceCount: number;
  combinedImageUrls: string[];
  costBreakdownJson: string | null;
  effectivePrompt: string;
  engine: EngineCaps;
  engineEntry: { id: string; marketingName: string };
  indexable: boolean;
  jobId: string;
  jobSurface: JobSurface;
  limitGenerations: boolean;
  maskUrl: string | null;
  mode: ImageGenerationMode;
  normalizedSeed: number | null;
  numImages: number;
  outputFormat: string | null;
  pendingReceipt: PendingReceipt;
  priceOnlyReceipts: boolean;
  pricing: PricingSnapshot;
  pricingSnapshotJson: string;
  quality: string | null;
  refundDescription: string;
  resolvedAspectRatio: string | null;
  resolution: string;
  thinkingLevel: string | null;
  userId: string;
  vendorAccountId: string | null;
  visibility: 'public' | 'private';
  watermark: boolean;
}, deps: {
  getConfig?: () => AlibabaKlingImageConfig;
  reserveRateSlot?: () => void;
  signReferences?: typeof signReferenceUrls;
  createTask?: typeof createAlibabaKlingImageTask;
  waitForResult?: typeof waitForAlibabaKlingImageResult;
  copyOutputs?: typeof copyGeneratedImagesToStorage;
  createThumbnails?: typeof createImageThumbnailBatch;
  complete?: typeof persistCompletedImageGeneration;
  fail?: typeof persistFailedImageGeneration;
  queryFn?: typeof query;
} = {}): Promise<ImageGenerationResponse> {
  const modelId = params.engine.providerMeta?.modelSlug ?? params.engine.id;
  let providerJobId: string | null = null;
  let providerAttempted = false;
  let supplierUsage: { creditsConsumed: number | null; imageCount: number | null } = { creditsConsumed: null, imageCount: null };

  try {
    const config = (deps.getConfig ?? getAlibabaKlingImageConfig)();
    const referenceUrls = params.mode === 'i2i'
      ? await (deps.signReferences ?? signReferenceUrls)(params.combinedImageUrls) : [];
    const payload = buildAlibabaKlingImagePayload({
      prompt: params.effectivePrompt, mode: params.mode, imageUrls: referenceUrls,
      resolution: params.resolution, aspectRatio: params.resolvedAspectRatio, numImages: params.numImages,
    });
    (deps.reserveRateSlot ?? reserveAlibabaKlingImageRateSlot)();
    providerAttempted = true;
    const accepted = await (deps.createTask ?? createAlibabaKlingImageTask)(config, payload);
    providerJobId = accepted.taskId;
    // Persist the accepted task before polling, so a crash or timeout later is recoverable without another charge.
    await (deps.queryFn ?? query)(`UPDATE app_jobs SET provider_job_id=$3,updated_at=NOW() WHERE job_id=$1 AND user_id=$2`,
      [params.jobId, params.userId, providerJobId]);

    const result = await (deps.waitForResult ?? waitForAlibabaKlingImageResult)(config, accepted.taskId, params.numImages);
    supplierUsage = { creditsConsumed: result.usage.creditsConsumed, imageCount: result.usage.imageCount };
    const normalizedImages = result.images.map(image => ({ ...image, url: normalizeMediaUrl(image.url) ?? image.url }));
    const storedImages = await (deps.copyOutputs ?? copyGeneratedImagesToStorage)({
      images: normalizedImages, jobId: params.jobId, userId: params.userId, requireOwnedOutput: true,
    });
    const thumbUrls = await (deps.createThumbnails ?? createImageThumbnailBatch)({
      jobId: params.jobId, userId: params.userId, imageUrls: storedImages.map(image => image.url),
    });
    const imagesWithThumbs = storedImages.map((image, index) => ({ ...image, thumbUrl: thumbUrls[index] ?? null }));

    const { heroThumb } = await (deps.complete ?? persistCompletedImageGeneration)({
      billingProductKey: params.billingProductKey,
      characterReferenceCount: params.characterReferenceCount,
      costBreakdownJson: withSupplierUsage(params.costBreakdownJson, supplierUsage),
      description: null,
      enableWebSearch: false,
      engineId: params.engine.id,
      engineLabel: params.engine.label,
      images: imagesWithThumbs,
      indexable: params.indexable,
      jobId: params.jobId,
      jobSurface: params.jobSurface,
      limitGenerations: params.limitGenerations,
      maskUrl: params.maskUrl,
      mode: params.mode,
      normalizedSeed: params.normalizedSeed,
      numImages: params.numImages,
      outputFormat: params.outputFormat,
      pricing: params.pricing,
      pricingSnapshotJson: params.pricingSnapshotJson,
      providerJobId,
      providerMode: 'alibaba_kling_image_direct',
      quality: params.quality,
      resolvedAspectRatio: params.resolvedAspectRatio,
      resolution: params.resolution,
      thinkingLevel: params.thinkingLevel,
      userId: params.userId,
      vendorAccountId: params.vendorAccountId,
      visibility: params.visibility,
    });
    return {
      ok: true,
      jobId: params.jobId,
      mode: params.mode,
      images: imagesWithThumbs,
      description: null,
      requestId: providerJobId ?? undefined,
      providerJobId: providerJobId ?? undefined,
      engineId: params.engineEntry.id,
      engineLabel: params.engineEntry.marketingName,
      durationMs: undefined,
      pricing: params.pricing,
      paymentStatus: 'paid_wallet',
      thumbUrl: heroThumb,
      aspectRatio: params.resolvedAspectRatio,
      resolution: params.resolution,
    } satisfies ImageGenerationResponse;
  } catch (error) {
    console.error('[images] Alibaba Kling image generation failed', error);
    const definitiveRejection = error instanceof AlibabaKlingImageError && error.definitiveRejection;
    // Any non-definitive outcome after the create call may have accepted a paid task: keep it pending.
    if (providerAttempted && !definitiveRejection) {
      await (deps.queryFn ?? query)(`UPDATE app_jobs SET status='pending',message=$3,provider_job_id=COALESCE($4,provider_job_id),updated_at=NOW() WHERE job_id=$1 AND user_id=$2 AND status<>'completed'`,
        [params.jobId, params.userId, 'Kling Image outcome requires reconciliation. Do not submit another paid request.', providerJobId]);
      throw new ImageGenerationExecutionError('The provider outcome requires reconciliation. Check your generation history before trying again.', {
        mode: params.mode, code: 'alibaba_kling_image_outcome_unknown', status: 503,
        extras: { jobId: params.jobId, paymentStatus: 'paid_wallet', ...(providerJobId ? { providerJobId } : {}) },
      });
    }
    const { message, providerBody, providerStatus } = await (deps.fail ?? persistFailedImageGeneration)({
      characterReferenceCount: params.characterReferenceCount,
      enableWebSearch: false,
      engineId: params.engine.id,
      error,
      falModelId: modelId,
      jobId: params.jobId,
      limitGenerations: params.limitGenerations,
      maskUrl: params.maskUrl,
      mode: params.mode,
      normalizedSeed: params.normalizedSeed,
      numImages: params.numImages,
      outputFormat: params.outputFormat,
      pendingReceipt: params.pendingReceipt,
      priceOnlyReceipts: params.priceOnlyReceipts,
      pricing: params.pricing,
      providerJobId,
      providerMode: 'alibaba_kling_image_direct',
      quality: params.quality,
      referenceImageUrls: params.combinedImageUrls,
      refundDescription: params.refundDescription,
      resolvedAspectRatio: params.resolvedAspectRatio,
      resolution: params.resolution,
      thinkingLevel: params.thinkingLevel,
    });
    throw new ImageGenerationExecutionError(message, {
      mode: params.mode,
      code: 'alibaba_kling_image_error',
      status: error instanceof AlibabaKlingImageError ? error.status : 502,
      detail: { providerStatus, providerBody },
      extras: {
        engineId: params.engineEntry.id, engineLabel: params.engineEntry.marketingName, jobId: params.jobId,
        paymentStatus: 'refunded_wallet',
      },
    });
  }
}
