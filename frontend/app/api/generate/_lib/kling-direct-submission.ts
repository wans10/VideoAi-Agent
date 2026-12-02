import type { GeneratePayload, GenerateResult } from '@/lib/fal';
import { isKlingV4EngineId } from '@/lib/kling-v4';
import type { Mode, PricingSnapshot, ProviderClientErrorPolicy } from '@/types/engines';
import type { NormalizedVideoProviderTask } from '@/server/video-providers/types';
import { persistDirectProviderAcceptance } from './direct-provider-acceptance';
import { query } from '@/lib/db';
import { getKlingDirectClient } from '@/server/video-providers/kling-direct/client';
import {
  isKlingDirectFalFallbackCompatible,
  sanitizeKlingDirectFalFallbackPayload,
} from '@/server/video-providers/kling-direct/capabilities';
import { purchaseRoutingSnapshot } from '@/lib/video-purchase-decision';
import { observeKlingPurchase } from './kling-purchase-routing';
import { estimateKlingDirectCost } from '@/server/video-providers/kling-direct/cost';
import { ensureKlingDirectElementsForPayload } from '@/server/video-providers/kling-direct/elements';
import {
  classifyKlingDirectError,
  KlingDirectError,
  shouldFallbackFromKlingDirectSubmit,
} from '@/server/video-providers/kling-direct/errors';
import { resolveKlingDirectModelRoute } from '@/server/video-providers/kling-direct/model-map';
import { buildKlingDirectPayload } from '@/server/video-providers/kling-direct/payload';
import {
  createProviderAttempt,
  linkProviderFallbackAttempt,
  markProviderAttemptAccepted,
  markProviderAttemptFailed,
  markProviderAttemptFinished,
  syncProviderAttemptTerminalStatus,
} from '@/server/video-providers/provider-attempts';
import { rollbackPendingPayment } from './payment-rollback';
import { markJobFailedBeforeFallback, userSafeKlingDirectMessage } from './kling-direct-submission-shared';
import { submitKlingDirectV2GenerateTask } from './kling-direct-v2-submission';
import { isKlingDirectV2Engine } from '@/server/video-providers/kling-direct/model-map';
import { createProviderJobTracker } from './provider-job-tracker';
import { shouldFallbackFromKlingDirectToBailian } from '@/server/video-providers/alibaba-model-studio/bailian-routing';
import { isDeferredFalSubmission, submitFalGenerateTask, type FalGenerateSubmissionResult } from './fal-submission';
import { reconcileFalFallbackTerminalResponse } from './fal-fallback-outcome';
import type { FalInputSummary } from './fal-request';
import type { PaymentMode, PendingReceipt } from './initial-video-job';

type QueryFn = <T = unknown>(sql: string, params?: unknown[]) => Promise<T[]>;

type LogMetricFn = (
  kind: 'accepted' | 'failed' | 'rejected' | 'completed',
  event?: {
    jobId?: string;
    errorCode?: string;
    meta?: Record<string, unknown>;
    durationMs?: number;
  }
) => void;

export type KlingDirectSubmissionDeps = {
  getKlingDirectClientFn?: typeof getKlingDirectClient;
  submitFalGenerateTaskFn?: typeof submitFalGenerateTask;
  queryFn?: QueryFn;
  rollbackPendingPaymentFn?: typeof rollbackPendingPayment;
  /** Backoff between Kling 4.0 busy (1302/1303) retries; injectable for tests. */
  sleepFn?: (ms: number) => Promise<void>;
  /** Kling 4.0 private-media read grants; injectable for tests. */
  createMediaTransportFn?: typeof import('@/server/fal-provider-media-access').createFalMediaTransport;
};

export type KlingDirectGenerateSubmissionResult =
  | {
      ok: true;
      kind: 'accepted';
      body: Record<string, unknown>;
    }
  | {
      ok: true;
      kind: 'fal_result';
      generationResult: GenerateResult;
    }
  | {
      ok: false;
      status: number;
      body: Record<string, unknown>;
    };

function falProviderJobIdFromResult(result: FalGenerateSubmissionResult, getLastProviderJobId: () => string | null): string | null {
  if (result.ok) {
    return result.generationResult.providerJobId ?? getLastProviderJobId() ?? null;
  }
  const bodyProviderJobId = result.body.providerJobId;
  return typeof bodyProviderJobId === 'string' && bodyProviderJobId.trim() ? bodyProviderJobId.trim() : getLastProviderJobId();
}

function cleanPayloadUrl(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length ? value.trim() : null;
}

function addUniqueUrl(urls: string[], value: unknown, maxCount?: number) {
  const url = cleanPayloadUrl(value);
  if (!url || urls.includes(url)) return;
  if (typeof maxCount === 'number' && urls.length >= maxCount) return;
  urls.push(url);
}

export function resolveKlingDirectSubmissionMediaInputs(params: {
  imageUrl: string | null | undefined;
  falPayload: GeneratePayload;
}): {
  sourceVideoUrl: string | null;
  referenceImageUrls: string[];
  startImageUrl: string | null;
  keepAudio: boolean | null;
} {
  const attachments = params.falPayload.inputs ?? [];
  let sourceVideoUrl = cleanPayloadUrl(params.falPayload.videoUrl);
  let explicitAttachmentStartImageUrl: string | null = null;
  let unifiedAttachmentStartImageUrl: string | null = null;
  const referenceImageUrls: string[] = [];

  for (const url of params.falPayload.referenceImages ?? []) {
    addUniqueUrl(referenceImageUrls, url);
  }

  for (const attachment of attachments) {
    const url = cleanPayloadUrl(attachment.url) ?? cleanPayloadUrl(attachment.dataUrl);
    if (!url) continue;
    const slotId = attachment.slotId?.trim();

    if (
      !sourceVideoUrl &&
      attachment.kind === 'video' &&
      (slotId === 'video_url' ||
        slotId === 'video_urls' ||
        slotId === 'reference_video_urls' ||
        slotId === 'reference_videos' ||
        slotId === 'videos' ||
        !slotId)
    ) {
      sourceVideoUrl = url;
      continue;
    }

    if (attachment.kind === 'image' && slotId === 'start_image_url') {
      explicitAttachmentStartImageUrl = url;
      continue;
    }

    if (
      !unifiedAttachmentStartImageUrl &&
      attachment.kind === 'image' &&
      slotId === 'image_url'
    ) {
      unifiedAttachmentStartImageUrl = url;
      continue;
    }

    if (
      attachment.kind === 'image' &&
      (slotId === 'image_urls' || slotId === 'reference_images' || slotId === 'reference_image_urls')
    ) {
      addUniqueUrl(referenceImageUrls, url);
    }
  }

  const keepAudioValue = params.falPayload.extraInputValues?.keep_audio;
  const startImageUrl =
    explicitAttachmentStartImageUrl ??
    unifiedAttachmentStartImageUrl ??
    cleanPayloadUrl(params.falPayload.extraInputValues?.start_image_url);
  return {
    sourceVideoUrl,
    referenceImageUrls,
    startImageUrl: startImageUrl ?? cleanPayloadUrl(params.imageUrl),
    keepAudio: typeof keepAudioValue === 'boolean' ? keepAudioValue : null,
  };
}

export async function submitKlingDirectGenerateTask(params: {
  jobId: string;
  userId: string;
  engineId: string;
  engineLabel: string;
  mode: Mode;
  prompt: string;
  negativePrompt?: string | null;
  durationSec: number;
  aspectRatio: string | null;
  audioEnabled: boolean | undefined;
  imageUrl: string | null | undefined;
  cfgScale: unknown;
  placeholderThumb: string;
  pricing: PricingSnapshot;
  paymentStatus: string;
  pendingReceipt: PendingReceipt | null;
  paymentMode: PaymentMode;
  walletChargeReserved: boolean;
  fallbackToFalEnabled: boolean;
  fallbackOnCreditsDepletedEnabled: boolean;
  elementRegistrationEnabled: boolean;
  falPayload: GeneratePayload;
  falInputSummary: FalInputSummary;
  isLumaRay2: boolean;
  batchId: string | null;
  groupId: string | null;
  iterationIndex: number | null;
  iterationCount: number | null;
  renderIds: Array<string | null> | null;
  heroRenderId: string | null;
  localKey: string | null;
  logMetricFn: LogMetricFn;
  clientErrorPolicy?: ProviderClientErrorPolicy;
  deps?: KlingDirectSubmissionDeps;
  /** Set when Kling is the fallback leg after Bailian rejected the request before accepting a task. */
  fallbackFromAttemptId?: number;
  /**
   * KLING_ROUTE_ORDER=direct,bailian: the Bailian-hosted model, called only after a definite pre-acceptance
   * rejection by Kling (shouldFallbackFromKlingDirectToBailian). It owns its attempt, acceptance and refund.
   */
  submitBailianFallback?: (klingAttemptId: number) => Promise<KlingDirectGenerateSubmissionResult>;
}): Promise<KlingDirectGenerateSubmissionResult> {
  // Kling 4.0 / 4.0 Flash use the new-design API and never fall back to Fal.
  if (isKlingDirectV2Engine(params.engineId)) return submitKlingDirectV2GenerateTask(params);
  const deps = params.deps ?? {};
  const getKlingDirectClientFn = deps.getKlingDirectClientFn ?? getKlingDirectClient;
  const submitFalGenerateTaskFn = deps.submitFalGenerateTaskFn ?? submitFalGenerateTask;
  const queryFn = deps.queryFn ?? query;
  const rollbackPendingPaymentFn = deps.rollbackPendingPaymentFn ?? rollbackPendingPayment;
  const route = resolveKlingDirectModelRoute(params.engineId);
  const mediaInputs = resolveKlingDirectSubmissionMediaInputs({
    imageUrl: params.imageUrl,
    falPayload: params.falPayload,
  });
  const basePayload = buildKlingDirectPayload({
    engineId: params.engineId,
    jobId: params.jobId,
    mode: params.mode,
    prompt: params.prompt,
    negativePrompt: params.negativePrompt,
    multiPrompt: params.falPayload.multiPrompt ?? null,
    shotType: params.falPayload.shotType ?? null,
    voiceIds: params.falPayload.voiceIds ?? null,
    durationSec: params.durationSec,
    aspectRatio: params.aspectRatio,
    audioEnabled: params.audioEnabled,
    imageUrl: params.imageUrl,
    endImageUrl: params.falPayload.endImageUrl ?? null,
    startImageUrl: mediaInputs.startImageUrl,
    sourceVideoUrl: mediaInputs.sourceVideoUrl,
    referenceImageUrls: mediaInputs.referenceImageUrls,
    keepAudio: mediaInputs.keepAudio,
    cfgScale: typeof params.cfgScale === 'number' ? params.cfgScale : null,
    extraInputValues: params.falPayload.extraInputValues ?? null,
  });
  const estimate = estimateKlingDirectCost({
    engineId: params.engineId,
    mode: params.mode,
    durationSec: params.durationSec,
    audioEnabled: params.audioEnabled,
  });
  const purchase = observeKlingPurchase(params, basePayload, mediaInputs);
  const klingAttempt = await createProviderAttempt({
    publicJobId: params.jobId,
    attemptIndex: params.fallbackFromAttemptId ? 2 : 1,
    provider: 'kling_direct',
    providerModel: route.providerModel,
    status: 'submit_started',
    requestSnapshot: {
      route: 'direct',
      routeRole: params.fallbackFromAttemptId ? 'fallback' : 'primary',
      bailianFallbackAvailable: Boolean(params.submitBailianFallback),
      engineId: params.engineId,
      mode: params.mode,
      providerModel: route.providerModel,
      endpointFamily: route.endpointFamily,
      createPath: basePayload.createPath,
      pollPathPrefix: basePayload.pollPathPrefix,
      durationSec: params.durationSec,
      aspectRatio: params.aspectRatio,
      audioEnabled: params.audioEnabled === true,
      hasImage: Boolean(params.imageUrl),
      hasEndImage: Boolean(params.falPayload.endImageUrl),
      hasStartImage: Boolean(mediaInputs.startImageUrl),
      hasSourceVideo: Boolean(mediaInputs.sourceVideoUrl),
      referenceImageCount: mediaInputs.referenceImageUrls.length,
      keepAudio: mediaInputs.keepAudio,
      multiPromptCount: params.falPayload.multiPrompt?.length ?? 0,
      voiceCount: params.falPayload.voiceIds?.length ?? 0,
      hasCameraControl: Boolean(params.falPayload.extraInputValues?.camera_control),
      hasElementList: Boolean(
        params.falPayload.elements?.some((element) => element.providerElementId) ||
          params.falPayload.extraInputValues?.element_list
      ),
      elementCount: params.falPayload.elements?.length ?? 0,
      requiresElementRegistration: Boolean(
        params.falPayload.elements?.some((element) => element.providerElementId === undefined)
      ),
      elementRegistrationEnabled: params.elementRegistrationEnabled,
      promptLength: params.prompt.length,
      ...(purchase ? { purchaseRouting: purchaseRoutingSnapshot(purchase, 'shadow') } : {}),
      estimatedProviderCostUnits: estimate.providerCostUnits,
      estimatedProviderCostUsd: estimate.providerCostUsd,
    },
    queryFn,
  });
  if (params.fallbackFromAttemptId) {
    await linkProviderFallbackAttempt({ fromAttemptId: params.fallbackFromAttemptId, toAttemptId: klingAttempt.id, queryFn })
      .catch(() => undefined);
  }

  let acceptedTask: NormalizedVideoProviderTask;
  try {
    if ((params.falPayload.elements?.length ?? 0) > 0 && !params.elementRegistrationEnabled) {
      throw new KlingDirectError('Kling direct subject reference registration is disabled.', {
        code: 'KLING_ELEMENT_REGISTRATION_DISABLED',
      });
    }
    const client = getKlingDirectClientFn();
    const elementRegistration = await ensureKlingDirectElementsForPayload({
      elements: params.falPayload.elements ?? null,
      userId: params.userId,
      jobId: params.jobId,
      client,
      queryFn,
    });
    const payload = buildKlingDirectPayload({
      engineId: params.engineId,
      jobId: params.jobId,
      mode: params.mode,
      prompt: params.prompt,
      negativePrompt: params.negativePrompt,
      multiPrompt: params.falPayload.multiPrompt ?? null,
      shotType: params.falPayload.shotType ?? null,
      voiceIds: params.falPayload.voiceIds ?? null,
      durationSec: params.durationSec,
      aspectRatio: params.aspectRatio,
      audioEnabled: params.audioEnabled,
      imageUrl: params.imageUrl,
      endImageUrl: params.falPayload.endImageUrl ?? null,
      startImageUrl: mediaInputs.startImageUrl,
      sourceVideoUrl: mediaInputs.sourceVideoUrl,
      referenceImageUrls: mediaInputs.referenceImageUrls,
      keepAudio: mediaInputs.keepAudio,
      elements: elementRegistration.elements ?? null,
      cfgScale: typeof params.cfgScale === 'number' ? params.cfgScale : null,
      extraInputValues: params.falPayload.extraInputValues ?? null,
    });
    acceptedTask = await client.createTask(payload);
  } catch (error) {
    const normalized = classifyKlingDirectError(error);
    if (params.submitBailianFallback && shouldFallbackFromKlingDirectToBailian({ acceptedProviderJobId: null, error })) {
      // Kling certainly created no task; the reserved charge moves to the single Bailian submission.
      await markProviderAttemptFailed({
        attemptId: klingAttempt.id,
        errorCode: normalized.code,
        errorClass: normalized.errorClass,
        fallbackEligible: true,
        responseSnapshot: normalized.raw,
        queryFn,
      });
      params.logMetricFn('rejected', { jobId: params.jobId, errorCode: normalized.code ?? normalized.errorClass,
        meta: { provider: 'kling_direct', errorClass: normalized.errorClass, fallbackTo: 'bailian' } });
      return params.submitBailianFallback(klingAttempt.id);
    }
    const fallbackEligible =
      shouldFallbackFromKlingDirectSubmit({
        acceptedProviderJobId: null,
        error,
        fallbackToFalEnabled: params.fallbackToFalEnabled,
        fallbackOnCreditsDepletedEnabled: params.fallbackOnCreditsDepletedEnabled,
        requireDefiniteRejection: isKlingV4EngineId(params.falPayload.engineId),
      }) && isKlingDirectFalFallbackCompatible(params.falPayload);
    await markProviderAttemptFailed({
      attemptId: klingAttempt.id,
      errorCode: normalized.code,
      errorClass: normalized.errorClass,
      fallbackEligible,
      responseSnapshot: normalized.raw,
      queryFn,
    });

    if (!fallbackEligible) {
      const message = userSafeKlingDirectMessage(normalized.errorClass);
      console.warn('[kling-direct] submit failed without fallback', {
        jobId: params.jobId,
        engineId: params.engineId,
        status: normalized.status,
        code: normalized.code,
        errorClass: normalized.errorClass,
      });
      await markJobFailedBeforeFallback({
        jobId: params.jobId,
        engineLabel: params.engineLabel,
        durationSec: params.durationSec,
        message,
        pendingReceipt: params.pendingReceipt,
        paymentMode: params.paymentMode,
        walletChargeReserved: params.walletChargeReserved,
        queryFn,
        rollbackPendingPaymentFn,
      });
      params.logMetricFn('failed', {
        jobId: params.jobId,
        errorCode: normalized.code ?? normalized.errorClass,
        meta: { provider: 'kling_direct', errorClass: normalized.errorClass },
      });
      return {
        ok: false,
        status: normalized.errorClass === 'invalid_request' || normalized.errorClass === 'moderation' ? 400 : 503,
        body: {
          ok: false,
          error: normalized.code ?? 'KLING_DIRECT_SUBMIT_FAILED',
          message,
        },
      };
    }

    const falAttempt = await createProviderAttempt({
      publicJobId: params.jobId,
      attemptIndex: 2,
      provider: 'fal',
      providerModel: params.falPayload.engineId,
      status: 'fallback_started',
      requestSnapshot: {
        fallbackFrom: 'kling_direct',
        fallbackReason: normalized.errorClass,
        fallbackErrorCode: normalized.code,
      },
      queryFn,
    });
    await linkProviderFallbackAttempt({ fromAttemptId: klingAttempt.id, toAttemptId: falAttempt.id, queryFn });
    await queryFn(`UPDATE app_jobs SET provider = 'fal', updated_at = NOW() WHERE job_id = $1`, [params.jobId]);

    const falTracker = createProviderJobTracker({
      jobId: params.jobId,
      providerKey: 'fal',
      engineId: params.engineId,
      prompt: params.prompt,
      inputSummary: params.falInputSummary,
      queryFn,
    });
    const falSubmission = await submitFalGenerateTaskFn({
      userId: params.userId,
      falPayload: { ...sanitizeKlingDirectFalFallbackPayload(params.falPayload), submissionMode: 'enqueue' },
      jobId: params.jobId,
      engineId: params.engineId,
      engineLabel: params.engineLabel,
      isLumaRay2: params.isLumaRay2,
      batchId: params.batchId,
      durationSec: params.durationSec,
      pendingReceipt: params.pendingReceipt,
      paymentMode: params.paymentMode,
      walletChargeReserved: params.walletChargeReserved,
      getLastProviderJobId: falTracker.getLastProviderJobId,
      setLastProviderJobId: falTracker.setLastProviderJobId,
      persistProviderJobId: async (providerJobId) => {
        await falTracker.persistProviderJobId(providerJobId);
        try {
          await markProviderAttemptAccepted({ attemptId: falAttempt.id, providerJobId, queryFn });
          await syncProviderAttemptTerminalStatus({ publicJobId: params.jobId, provider: 'fal', providerJobId, queryFn });
        } catch (error) {
          console.warn('[kling-direct] failed to record Fal fallback acceptance', { jobId: params.jobId }, error);
        }
      },
      logMetricFn: params.logMetricFn,
      clientErrorPolicy: params.clientErrorPolicy,
    });
    const recovered = await reconcileFalFallbackTerminalResponse({ jobId: params.jobId, result: falSubmission,
      attemptId: falAttempt.id, acceptedProviderJobId: falTracker.getLastProviderJobId(), queryFn });
    if (recovered) return recovered;
    const falProviderJobId = falProviderJobIdFromResult(falSubmission, falTracker.getLastProviderJobId);
    if (falProviderJobId) {
      await markProviderAttemptAccepted({
        attemptId: falAttempt.id,
        providerJobId: falProviderJobId,
        responseSnapshot: falSubmission.ok ? falSubmission.generationResult : falSubmission.body,
        queryFn,
      });
    }
    if (!falSubmission.ok) {
      if (isDeferredFalSubmission(falSubmission)) return falSubmission;
      await markProviderAttemptFailed({
        attemptId: falAttempt.id,
        errorCode: typeof falSubmission.body.error === 'string' ? falSubmission.body.error : null,
        errorClass: 'fal_fallback_failed',
        fallbackEligible: false,
        responseSnapshot: falSubmission.body,
        queryFn,
      });
      return falSubmission;
    }
    if (falSubmission.generationResult.status === 'completed') {
      await markProviderAttemptFinished({
        attemptId: falAttempt.id,
        status: 'completed',
        responseSnapshot: falSubmission.generationResult,
        queryFn,
      });
    }
    return {
      ok: true,
      kind: 'fal_result',
      generationResult: falSubmission.generationResult,
    };
  }
  const status = acceptedTask.status === 'running' ? 'running' : 'queued';
  const progress = acceptedTask.status === 'running' ? 30 : 10;
  return { ok: true, kind: 'accepted', body: await persistDirectProviderAcceptance({
    jobId: params.jobId, provider: 'kling_direct', providerJobId: acceptedTask.providerJobId,
    attemptId: klingAttempt.id, responseSnapshot: acceptedTask.raw, status, progress,
    localKey: params.localKey, queryFn,
    logAccepted: () => params.logMetricFn('accepted', { jobId: params.jobId,
      meta: { provider: 'kling_direct', providerJobId: acceptedTask.providerJobId, providerModel: route.providerModel } }),
    acceptedBody: {
      ok: true,
      jobId: params.jobId,
      videoUrl: null,
      video: null,
      thumbUrl: params.placeholderThumb,
      status,
      progress,
      pricing: params.pricing,
      paymentStatus: params.paymentStatus,
      provider: 'kling_direct',
      providerJobId: acceptedTask.providerJobId,
      batchId: params.batchId,
      groupId: params.groupId,
      iterationIndex: params.iterationIndex,
      iterationCount: params.iterationCount,
      renderIds: params.renderIds,
      heroRenderId: params.heroRenderId,
      localKey: params.localKey,
    },
  }) };
}
