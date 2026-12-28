import { AudioGenerationError, type AudioGenerationErrorOptions } from './audio-generate-validation';
import { MINIMAX_SPEECH_RATE_LIMIT_MARKER } from './providers/minimax-speech';

/** The provider refused for rate limiting (MiniMax 1002/1039/2045/429 or our local 20 RPM guard). Call it after the refund. */
export function throwIfSpeechRateLimited(providerFailures: AudioGenerationErrorOptions['providerFailures'] | null): void {
  if (!providerFailures?.some((failure) => failure.message.includes(MINIMAX_SPEECH_RATE_LIMIT_MARKER))) return;
  throw new AudioGenerationError('请求过于频繁，请稍后再试。本次费用已退回。', {
    status: 429,
    code: 'provider_rate_limited',
    providerFailures,
  });
}
