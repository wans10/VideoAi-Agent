import { isKlingV45PromptWithinLimit } from '@/lib/kling-v4-5-preview-controls';
import type { ReferenceAsset } from './workspace-assets';

const copy = {
  en: {
    draft: 'Try a take in 480p with sound. Check the time left as soon as it’s ready. Finish the full take in 1080p for an additional fee before the deadline.',
    direct: 'Generate directly in 1080p with sound. You pay only for this take.',
    tryDraft: 'Try 480p Draft',
    useDirect: 'Start in 1080p',
    first: 'Add a first frame to start the video. The last frame is optional.',
    invalid: 'Use a single opening image and, optionally, one final image.',
    unsupported: 'Start from text or an image and describe all the shots in one prompt.',
    time: 'Choose a whole number of seconds from 3 to 45.',
    prompt: 'Shorten the prompt. The limit is 52,000 English characters or 22,000 other characters, weighted for mixed text.',
  },
  fr: {
    draft: 'Testez une prise en 480p avec son. Dès qu’elle est prête, vérifiez l’heure limite pour la finaliser en entier en 1080p, sur devis séparé.',
    direct: 'Créez directement en 1080p avec son. Seule cette prise vous sera facturée.',
    tryDraft: 'Essayer en 480p',
    useDirect: 'Créer en 1080p',
    first: 'Ajoutez une première image pour démarrer la vidéo. La dernière image est facultative.',
    invalid: 'Utilisez une seule image de départ et, si vous le souhaitez, une image de fin.',
    unsupported: 'Partez d’un texte ou d’une image et décrivez tous les plans dans un seul prompt.',
    time: 'Choisissez une durée de 3 à 45 secondes entières.',
    prompt: 'Raccourcissez le prompt. La limite est de 52 000 caractères en anglais ou de 22 000 pour les autres caractères. Elle dépend du texte si vous mélangez les deux.',
  },
  es: {
    draft: 'Prueba una toma en 480p con audio. En cuanto esté lista, revisa la hora límite para finalizarla completa en 1080p por un costo adicional.',
    direct: 'Crea directamente en 1080p con audio. Solo pagas por esta toma.',
    tryDraft: 'Probar en 480p',
    useDirect: 'Crear en 1080p',
    first: 'Agrega una imagen inicial para empezar el video. La imagen final es opcional.',
    invalid: 'Usa una sola imagen inicial y, si quieres, una imagen final.',
    unsupported: 'Empieza con texto o una imagen y describe todos los planos en un solo prompt.',
    time: 'Elige una duración de 3 a 45 segundos, sin decimales.',
    prompt: 'Acorta el prompt. El límite es de 52 000 caracteres en inglés o 22 000 de otro tipo. Si los combinas, el límite depende de la proporción.',
  },
  zh: {
    draft: '先用 480p 试拍一版（含声音）。生成完成后请留意剩余时间，在截止前可额外付费将完整版本生成为 1080p。',
    direct: '直接生成 1080p 视频（含声音），只需支付本次生成费用。',
    tryDraft: '试拍 480p 草稿',
    useDirect: '直接生成 1080p',
    first: '请添加首帧图片以开始生成视频，尾帧可选。',
    invalid: '请使用一张首帧图片，尾帧图片可选且最多一张。',
    unsupported: '请从文本或图片开始，并在同一条提示词中描述所有镜头。',
    time: '请选择 3 到 45 秒之间的整数时长。',
    prompt: '请缩短提示词。上限为 52,000 个英文字符或 22,000 个其他字符，中英混合时按权重折算。',
  },
};

export function klingTakeCopy(locale = 'en') {
  return locale.startsWith('fr') ? copy.fr : locale.startsWith('es') ? copy.es : locale.startsWith('zh') ? copy.zh : copy.en;
}

export function klingTakeInputError(seconds: number, prompt?: string, locale?: string) {
  const local = klingTakeCopy(locale);
  if (!Number.isInteger(seconds) || seconds < 3 || seconds > 45) return local.time;
  if (prompt && !isKlingV45PromptWithinLimit(prompt.trim())) return local.prompt;
  return null;
}

type Frames = Record<string, (ReferenceAsset | null)[]>;

export function klingTakeMode(assets: Frames, waitingForOpening = false) {
  return waitingForOpening || assets.image_url?.some(Boolean) || assets.end_image_url?.some(Boolean) ? 'i2v' : 't2v';
}

export function klingTakeFrameError(mode: string, assets: Frames, locale?: string) {
  const local = klingTakeCopy(locale);
  if (mode === 't2v') return klingTakeMode(assets) === 't2v' ? null : local.unsupported;
  if (mode !== 'i2v') return local.unsupported;
  if (!assets.image_url?.some(Boolean)) return local.first;
  for (const id of ['image_url', 'end_image_url']) {
    const images = assets[id]?.filter(Boolean) ?? [];
    if (images.length > 1 || images.some(image => image?.kind !== 'image')) return local.invalid;
  }
  return null;
}
