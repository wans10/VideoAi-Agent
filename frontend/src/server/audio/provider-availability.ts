import type { AudioPricingInput } from '@/lib/audio-generation';
import { isMinimaxSpeechConfigured, isSeedAudioConfigured } from '@/config/keyvo-disabled-features';
import { AudioGenerationError } from './audio-generate-validation';
import { isLyria4Configured } from './providers/gemini-lyria';
import { isGoogleVertexLyria3Configured } from './providers/google-vertex-lyria';

/** Credential checks only. The marketing projection never needs to load a job or inspect any media. */
export function assertAudioProviderConfigured(normalized: Pick<AudioPricingInput, 'pack' | 'musicModel' | 'musicEnabled' | 'voiceModel'> & { voiceSampleUrl?: string | null }, env = process.env) {
  // Voice over with MiniMax Speech or Seed Audio runs on the mainland APIs and needs no fal key.
  if (normalized.pack === 'voice_only'
    && ((normalized.voiceModel === 'minimax' && isMinimaxSpeechConfigured(env))
      || (normalized.voiceModel === 'seed' && !normalized.voiceSampleUrl && isSeedAudioConfigured(env)))) return;
  if (normalized.musicModel === 'lyria-4') {
    if (normalized.pack !== 'music_only' || !isLyria4Configured(env)) {
      throw new AudioGenerationError('Lyria 4 is currently unavailable.', { status: 503, code: 'audio_provider_unavailable' });
    }
    return;
  }
  const music = normalized.pack === 'music_only' || normalized.musicEnabled;
  if (music && normalized.musicModel !== 'lyria-3.5' && !isGoogleVertexLyria3Configured(env)) throw new AudioGenerationError('Lyria is currently unavailable.', { status: 503, code: 'audio_provider_unavailable' });
  // Match the server queue credential selection in lib/env across direct and Marketplace accounts.
  const requiresFal = normalized.pack !== 'music_only' || normalized.musicModel === 'lyria-3.5';
  if (requiresFal && !(env.FAL_API_KEY?.trim() || env.FAL_DIRECT_KEY?.trim() || env.FAL_KEY?.trim())) {
    throw new AudioGenerationError('Audio provider is currently unavailable.', { status: 503, code: 'audio_provider_unavailable' });
  }
}
