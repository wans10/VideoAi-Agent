import { isSignedMediaUrl } from '@/lib/media';
import type { MediaReadAccess } from '@/lib/media-read-access';
import { isKeyvoAudioVoiceOnly } from '@/config/keyvo-disabled-features';
import { AUDIO_ELEVEN_VOICE_IDS, DEFAULT_ELEVEN_VOICE_ID } from './audio-eleven-voices';
import {
  AUDIO_WORKSPACE_LANGUAGE_VALUES,
  isDoubaoSeedVoice,
  AUDIO_AMBIENCE_DURATION_OPTIONS_SEC,
  AUDIO_LYRIA3_BPM_VALUES,
  AUDIO_LYRIA3_CLIP_DURATION_OPTIONS_SEC,
  AUDIO_LYRIA3_MODEL_VALUES,
  AUDIO_LYRIA3_PRO_DURATION_OPTIONS_SEC,
  AUDIO_MINIMAX_WORKSPACE_VOICE_VALUES,
  AUDIO_MOOD_VALUES,
  AUDIO_SEED_AUDIO_OUTPUT_FORMAT_VALUES,
  AUDIO_SEED_AUDIO_SAMPLE_RATE_VALUES,
  AUDIO_SEED_AUDIO_VOICE_VALUES,
  AUDIO_SFX_DURATION_OPTIONS_SEC,
  AUDIO_SFX_MAX_PROMPT_LENGTH,
  AUDIO_VOICE_DELIVERY_VALUES,
  AUDIO_VOICE_GENDER_VALUES,
  AUDIO_VOICE_PROFILE_VALUES,
  type AudioGenerateRequestBody,
  type AudioPackId,
  type AudioVoiceModel,
} from './audio-generation';
import type { ToolAssetRef } from './toolbox/contract';
import { AUDIO_MINIMAX_WORKSPACE_SPEECH_MODEL_VALUES, DEFAULT_MINIMAX_WORKSPACE_SPEECH_MODEL, type AudioMinimaxSpeechModel } from './minimax-speech-models';
import type { MediaFacts } from '@/lib/media-identity';

export const AUDIO_CREATION_INTENTS = ['voice', 'music', 'song', 'sfx', 'ambience'] as const;
/** Intents offered in the workspace; while only voice over has a provider the rest stay hidden. */
export function visibleAudioIntents(): readonly AudioCreationIntent[] {
  return isKeyvoAudioVoiceOnly() ? ['voice'] : AUDIO_CREATION_INTENTS;
}
export type AudioCreationIntent = typeof AUDIO_CREATION_INTENTS[number];
export const AUDIO_INTENT_PACK: Record<AudioCreationIntent, AudioPackId> = {
  voice: 'voice_only', music: 'music_only', song: 'song', sfx: 'sfx_only', ambience: 'ambience_only',
};
export type AudioCreationDraft = {
  prompt: string; script: string; lyrics: string; durationSec: number;
  elevenVoiceId: string; elevenStability: number; elevenSimilarityBoost: number;
  voiceModel: AudioVoiceModel; voice: string; minimaxVoiceId: string; minimaxSpeechModel: AudioMinimaxSpeechModel; speed: number; volume: number; pitch: number;
  outputFormat: string; sampleRate: number; voiceDelivery: string; voiceProfile: string; voiceGender: string;
  language: string; musicModel: 'clip' | 'pro'; bpm: number; mood: string;
  reference: (MediaReadAccess & { url: string; name: string; ref?: ToolAssetRef; mediaFacts?: MediaFacts }) | null;
};
export function newAudioDraft(intent: AudioCreationIntent): AudioCreationDraft {
  return { prompt: '', script: '', lyrics: '', durationSec: intent === 'sfx' ? 8 : intent === 'ambience' ? 60 : 30,
    elevenVoiceId: DEFAULT_ELEVEN_VOICE_ID, elevenStability: 0.5, elevenSimilarityBoost: 0.75,
    voiceModel: 'eleven-v4', voice: 'default', minimaxVoiceId: 'English_FriendlyPerson', minimaxSpeechModel: DEFAULT_MINIMAX_WORKSPACE_SPEECH_MODEL, speed: 1.06, volume: 1, pitch: 0,
    outputFormat: 'mp3', sampleRate: 24000, voiceDelivery: 'cinematic', voiceProfile: 'balanced', voiceGender: 'female',
    language: 'auto', musicModel: 'clip', bpm: 110, mood: 'dreamy', reference: null };
}
function oneOf<T>(value: unknown, values: readonly T[], fallback: T): T {
  return values.includes(value as T) ? value as T : fallback;
}
/** Repairs stored drafts against the current controls before they can be quoted. */
export function repairAudioCreationDraft(intent: AudioCreationIntent, draft: AudioCreationDraft): AudioCreationDraft {
  const defaults = newAudioDraft(intent);
  const hasLongMusicDuration = AUDIO_LYRIA3_PRO_DURATION_OPTIONS_SEC.includes(draft.durationSec as typeof AUDIO_LYRIA3_PRO_DURATION_OPTIONS_SEC[number]) && draft.durationSec > 30;
  const musicModel = hasLongMusicDuration
    ? 'pro'
    : oneOf(draft.musicModel, AUDIO_LYRIA3_MODEL_VALUES, defaults.musicModel);
  const durationSec = intent === 'music'
    ? musicModel === 'clip'
      ? AUDIO_LYRIA3_CLIP_DURATION_OPTIONS_SEC[0]
      : oneOf(draft.durationSec, AUDIO_LYRIA3_PRO_DURATION_OPTIONS_SEC, AUDIO_LYRIA3_PRO_DURATION_OPTIONS_SEC[0])
    : intent === 'sfx'
      ? oneOf(draft.durationSec, AUDIO_SFX_DURATION_OPTIONS_SEC, defaults.durationSec)
      : intent === 'ambience'
        ? oneOf(draft.durationSec, AUDIO_AMBIENCE_DURATION_OPTIONS_SEC, defaults.durationSec)
        : defaults.durationSec;
  return {
    ...draft,
    durationSec,
    voiceModel: oneOf(draft.voiceModel, ['seed', 'minimax', 'eleven-v4'] as const, defaults.voiceModel),
    elevenVoiceId: oneOf(draft.elevenVoiceId, AUDIO_ELEVEN_VOICE_IDS, defaults.elevenVoiceId),
    elevenStability: typeof draft.elevenStability === 'number' && Number.isFinite(draft.elevenStability) && draft.elevenStability >= 0 && draft.elevenStability <= 1 ? draft.elevenStability : defaults.elevenStability,
    elevenSimilarityBoost: typeof draft.elevenSimilarityBoost === 'number' && Number.isFinite(draft.elevenSimilarityBoost) && draft.elevenSimilarityBoost >= 0 && draft.elevenSimilarityBoost <= 1 ? draft.elevenSimilarityBoost : defaults.elevenSimilarityBoost,
    minimaxVoiceId: oneOf(draft.minimaxVoiceId, AUDIO_MINIMAX_WORKSPACE_VOICE_VALUES, defaults.minimaxVoiceId),
    // Drafts saved before the model choice existed start on the recommended model.
    minimaxSpeechModel: oneOf(draft.minimaxSpeechModel, AUDIO_MINIMAX_WORKSPACE_SPEECH_MODEL_VALUES, defaults.minimaxSpeechModel),
    voice: oneOf(draft.voice, AUDIO_SEED_AUDIO_VOICE_VALUES, defaults.voice),
    speed: typeof draft.speed === 'number' && draft.speed >= 0.5 && draft.speed <= 2 ? draft.speed : defaults.speed,
    volume: typeof draft.volume === 'number' && draft.volume >= 0.5 && draft.volume <= 2 ? draft.volume : defaults.volume,
    pitch: typeof draft.pitch === 'number' && draft.pitch >= -12 && draft.pitch <= 12 ? draft.pitch : defaults.pitch,
    outputFormat: oneOf(draft.outputFormat, AUDIO_SEED_AUDIO_OUTPUT_FORMAT_VALUES, defaults.outputFormat),
    sampleRate: oneOf(draft.sampleRate, AUDIO_SEED_AUDIO_SAMPLE_RATE_VALUES, defaults.sampleRate),
    voiceDelivery: oneOf(draft.voiceDelivery, AUDIO_VOICE_DELIVERY_VALUES, defaults.voiceDelivery),
    voiceProfile: oneOf(draft.voiceProfile, AUDIO_VOICE_PROFILE_VALUES, defaults.voiceProfile),
    voiceGender: oneOf(draft.voiceGender, AUDIO_VOICE_GENDER_VALUES, defaults.voiceGender),
    language: oneOf(draft.language, AUDIO_WORKSPACE_LANGUAGE_VALUES, defaults.language),
    musicModel,
    bpm: oneOf(draft.bpm, AUDIO_LYRIA3_BPM_VALUES, defaults.bpm),
    mood: oneOf(draft.mood, AUDIO_MOOD_VALUES, defaults.mood),
  };
}
/**
 * While only MiniMax and Seed Audio preset voices have a mainland provider, a draft is steered to one of them:
 * a stored ElevenLabs choice or a reference voice would be refused by the API, so it falls back to a Chinese
 * MiniMax voice, and a Seed Audio draft keeps only a voice that exists on the mainland API.
 */
export function applyKeyvoVoiceOnly(draft: AudioCreationDraft): AudioCreationDraft {
  if (!isKeyvoAudioVoiceOnly()) return draft;
  if (draft.voiceModel === 'seed' && !draft.reference) {
    return { ...draft, reference: null, voice: draft.voice === 'default' || isDoubaoSeedVoice(draft.voice) ? draft.voice : 'default' };
  }
  const keep = draft.voiceModel === 'minimax' && !draft.reference;
  return {
    ...draft,
    voiceModel: 'minimax',
    reference: null,
    minimaxVoiceId: keep ? draft.minimaxVoiceId : 'Chinese (Mandarin)_News_Anchor',
  };
}
export function isAudioIntent(value: unknown): value is AudioCreationIntent {
  return typeof value === 'string' && (AUDIO_CREATION_INTENTS as readonly string[]).includes(value);
}
export function buildAudioCreationRequest(intent: AudioCreationIntent, draft: AudioCreationDraft, locale: string): AudioGenerateRequestBody {
  const base = { pack: AUDIO_INTENT_PACK[intent], locale };
  if (intent === 'voice' && !draft.reference && draft.voiceModel === 'eleven-v4') return { ...base, script: draft.script.trim(),
    voiceModel: 'eleven-v4', elevenVoiceId: draft.elevenVoiceId, elevenStability: draft.elevenStability,
    elevenSimilarityBoost: draft.elevenSimilarityBoost, language: draft.language };
  if (intent === 'voice') return { ...base, script: draft.script.trim(), voiceModel: draft.reference ? 'seed' : draft.voiceModel,
    ...(!draft.reference && draft.voiceModel === 'minimax' ? { minimaxVoiceId: draft.minimaxVoiceId, minimaxSpeechModel: draft.minimaxSpeechModel } : {
      seedAudioVoice: draft.voice, voiceSampleUrl: draft.reference?.url, seedAudioOutputFormat: draft.outputFormat,
      seedAudioSampleRate: draft.sampleRate, voiceDelivery: draft.voiceDelivery, voiceProfile: draft.voiceProfile, voiceGender: draft.voiceGender,
    }),
    seedAudioSpeed: draft.speed, seedAudioVolume: draft.volume, seedAudioPitch: draft.pitch, language: draft.language };
  if (intent === 'song') return { ...base, prompt: draft.prompt.trim(), lyrics: draft.lyrics.trim() };
  if (intent === 'music') return { ...base, prompt: draft.prompt.trim(), durationSec: draft.durationSec, musicModel: draft.musicModel, musicBpm: draft.bpm, mood: draft.mood };
  return { ...base, prompt: draft.prompt.trim(), durationSec: draft.durationSec };
}
export function isAudioDraftReady(intent: AudioCreationIntent, draft: AudioCreationDraft) {
  if (intent === 'voice') return draft.script.trim().length > 0 && draft.script.length <= 5000;
  if (intent === 'song') return draft.prompt.trim().length >= 10 && draft.prompt.length <= 2000 && draft.lyrics.trim().length > 0 && draft.lyrics.length <= 3500;
  const maxPromptLength = intent === 'sfx' ? AUDIO_SFX_MAX_PROMPT_LENGTH : 2000;
  return draft.prompt.trim().length > 0 && draft.prompt.length <= maxPromptLength && draft.durationSec >= 3 && draft.durationSec <= (intent === 'sfx' ? 30 : 184);
}

/** Persist canonical audio identity, never temporary transport grants. */
export function serializeAudioReference(reference: AudioCreationDraft['reference']): AudioCreationDraft['reference'] {
  if (!reference || isSignedMediaUrl(reference.url) || reference.url.startsWith('blob:')) return null;
  return { url: reference.url, name: reference.name, ref: reference.ref, mediaFacts: reference.mediaFacts,
    readAccessOwnerId: reference.readAccessOwnerId, readAccessRef: reference.readAccessRef,
    readAccessRevision: reference.readAccessRevision };
}
