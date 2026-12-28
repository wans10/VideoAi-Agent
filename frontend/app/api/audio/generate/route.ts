import { referenceRightsResponse } from '@/server/reference-rights';
import { usesReferenceMedia } from '@/lib/reference-rights';
import { NextRequest, NextResponse } from 'next/server';
import { isKeyvoAudioWorkspaceDisabled } from '@/config/keyvo-disabled-features';
import { isCurrentAudioPricingPolicy } from '@/lib/audio-pricing-policy';

import { getRouteAuthContext } from '@/lib/supabase-ssr';
import { generateAudioRun, AudioGenerationError } from '@/server/audio/generate-audio';
import { refuseUnavailableAudioRequest } from '@/server/audio/keyvo-audio-gate';
import { CustomerTariffUnavailableError } from '@/server/pricing/resolve-customer-tariff';
import { RESTRICTED_ACCOUNT_MESSAGE, getActiveAccountRestriction } from '@/server/fraud-cleanup';

export const runtime = 'nodejs';
export const maxDuration = 800;

export async function POST(req: NextRequest) {
  if (isKeyvoAudioWorkspaceDisabled()) return NextResponse.json({ ok: false, error: 'audio_unavailable' }, { status: 404 });
  const { userId } = await getRouteAuthContext(req);
  if (!userId) {
    return NextResponse.json({ ok: false, error: 'UNAUTHORIZED', message: 'Unauthorized' }, { status: 401 });
  }
  if (!isCurrentAudioPricingPolicy(req.headers)) {
    return NextResponse.json({ ok: false, error: 'PRICING_REFRESH_REQUIRED', message: 'Audio pricing has changed. Refresh and review the current price before generating.' }, { status: 409 });
  }
  const restriction = await getActiveAccountRestriction(userId);
  if (restriction) {
    return NextResponse.json(
      { ok: false, error: 'account_restricted', message: RESTRICTED_ACCOUNT_MESSAGE },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ ok: false, error: 'INVALID_JSON', message: 'Invalid JSON payload.' }, { status: 400 });
  }

  const refused = refuseUnavailableAudioRequest(body);
  if (refused) return refused;

  if (!body.submissionId || !body.expectedQuote) {
    return NextResponse.json({ ok: false, error: 'audio_quote_required', message: 'Review the current audio price before generating.' }, { status: 409 });
  }
  if (usesReferenceMedia(body)) {
    const required = await referenceRightsResponse(req, userId);
    if (required) return required;
  }
  try {
    const response = await generateAudioRun({
      body: body as Parameters<typeof generateAudioRun>[0]['body'],
      userId,
    });
    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof AudioGenerationError) {
      return NextResponse.json(
        {
          ok: false,
          error: error.code,
          message: error.message,
          field: error.field,
          providerFailures: error.providerFailures,
        },
        { status: error.status }
      );
    }

    console.error('[api/audio/generate] unexpected failure', error);
    return NextResponse.json(
      {
        ok: false,
        error: 'audio_generation_failed',
        message: error instanceof CustomerTariffUnavailableError
          ? error.userMessage
          : error instanceof Error ? error.message : '音频生成失败。',
      },
      { status: 500 }
    );
  }
}
