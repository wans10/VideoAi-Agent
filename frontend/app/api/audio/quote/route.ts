import { NextRequest, NextResponse } from 'next/server';
import { isKeyvoAudioWorkspaceDisabled } from '@/config/keyvo-disabled-features';
import { getRouteAuthContext } from '@/lib/supabase-ssr';
import { prepareAudioRun, assertAudioProviderConfigured } from '@/server/audio/prepare-audio';
import { compareAudioQuote, compareSoundtrackQuote } from '@/server/audio/compare-audio-quote';
import { AudioGenerationError } from '@/server/audio/audio-generate-validation';
import { refuseUnavailableAudioRequest } from '@/server/audio/keyvo-audio-gate';

export const runtime = 'nodejs';
export async function POST(req: NextRequest) {
  if (isKeyvoAudioWorkspaceDisabled()) return NextResponse.json({ ok: false, error: 'audio_unavailable' }, { status: 404 });
  const { userId } = await getRouteAuthContext(req);
  if (!userId) return NextResponse.json({ ok: false, error: 'UNAUTHORIZED' }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ ok: false, error: 'INVALID_JSON' }, { status: 400 });
  const refused = refuseUnavailableAudioRequest(body);
  if (refused) return refused;
  try {
    const { compare, ...request } = body;
    const prepared = await prepareAudioRun(request, userId);
    assertAudioProviderConfigured(prepared.normalized);
    const comparison = prepared.packConfig.requiresVideo ? await compareSoundtrackQuote(prepared)
      : compare ? await compareAudioQuote(prepared, compare, userId) : undefined;
    return NextResponse.json({ ok: true, comparison, pricing: prepared.pricingSnapshot, inputKey: prepared.inputKey, expiresAt: Date.now() + 60_000 }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof AudioGenerationError ? error.code : 'audio_quote_failed', message: error instanceof AudioGenerationError ? error.message : 'Unable to quote audio.' }, { status: error instanceof AudioGenerationError ? error.status : 503 });
  }
}
