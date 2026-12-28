import type { AppLocale } from '@/i18n/locales';

// These are illustrations for a production task. The adjacent links identify the actual model pairs.
const scenes = {
  cinematic: {
    poster: 'best-for-cinematic-realism',
    en: 'Does the face stay consistent as the camera moves?',
    fr: 'Le visage reste‑t‑il fidèle quand la caméra bouge ?',
    es: '¿Se mantiene el rostro cuando se mueve la cámara?',
    zh: '镜头移动时，人物面部能保持一致吗？',
  },
  ads: {
    poster: 'showcase-seedance-2-0-business-workflow',
    en: 'Is the message clear in the first two seconds?',
    fr: 'Le message passe‑t‑il dès les deux premières secondes ?',
    es: '¿Se entiende el mensaje en los dos primeros segundos?',
    zh: '前两秒能看懂要传达的信息吗？',
  },
  social: {
    poster: 'showcase-happywan-one-hand-free-34s',
    en: 'Will the action fit a vertical frame?',
    fr: 'Toute l’action tient‑elle dans un cadre vertical ?',
    es: '¿Cabe toda la acción en un encuadre vertical?',
    zh: '竖屏画幅装得下整个动作吗？',
  },
  product: {
    poster: 'best-for-product-ads',
    en: 'Is the label still legible as the product turns?',
    fr: 'L’étiquette reste‑t‑elle lisible quand le produit tourne ?',
    es: '¿Se sigue leyendo la etiqueta cuando gira el producto?',
    zh: '产品转动时，标签还看得清吗？',
  },
  storyboards: {
    poster: 'showcase-kling-v4-meter-running-18s',
    en: 'Do the shots cut together in the right order?',
    fr: 'Les plans se suivent‑ils dans l’ordre prévu ?',
    es: '¿Se suceden los planos en el orden previsto?',
    zh: '各个镜头能按预定顺序衔接吗？',
  },
  audio: {
    poster: 'showcase-veo-3-1',
    en: 'Does each line match the speaker’s lips?',
    fr: 'Les lèvres suivent‑elles chaque réplique ?',
    es: '¿Coinciden los labios con cada frase?',
    zh: '每句台词都和口型对得上吗？',
  },
  'no-audio': {
    poster: 'showcase-flux-3-max-uncrowned-18s',
    en: 'Can the viewer follow the story on mute?',
    fr: 'L’histoire se comprend-elle sans le son ?',
    es: '¿Se entiende la historia sin sonido?',
    zh: '静音播放时，观众能看懂故事吗？',
  },
  'best-value': {
    poster: 'best-for-fast-drafts-city',
    en: 'How many takes fit your budget?',
    fr: 'Combien de prises permet votre budget ?',
    es: '¿Cuántas tomas permite tu presupuesto?',
    zh: '你的预算够拍几条？',
  },
  'best-quality': {
    poster: 'showcase-magi-2-the-leap-10s',
    en: 'Do fine details hold up in motion?',
    fr: 'Les détails résistent-ils au mouvement ?',
    es: '¿Se conservan los detalles en movimiento?',
    zh: '运动时细节还能保持吗？',
  },
  'text-to-video': {
    poster: 'showcase-wan-3-city-22s',
    en: 'Does the shot follow your camera directions?',
    fr: 'Le plan respecte-t-il vos indications de caméra ?',
    es: '¿El plano respeta tus indicaciones de cámara?',
    zh: '画面会按你的运镜要求来吗？',
  },
  'image-to-video': {
    poster: 'best-for-image-to-video',
    en: 'How close is the first frame to your original photo?',
    fr: 'La première image est-elle fidèle à votre photo ?',
    es: '¿El primer fotograma se parece a tu foto original?',
    zh: '首帧和你的原图有多接近？',
  },
  'video-to-video': {
    poster: 'showcase-minimax-h3-flight-15s',
    en: 'Does the edit preserve the original movement?',
    fr: 'La modification préserve-t-elle le mouvement d’origine ?',
    es: '¿Se conserva el movimiento original tras la edición?',
    zh: '编辑后还保留原来的动作吗？',
  },
};

export function getUseCaseScene(id: string, locale: AppLocale) {
  const scene = Object.hasOwn(scenes, id) ? scenes[id as keyof typeof scenes] : null;
  return scene ? { poster: `/hero/${scene.poster}.webp`, question: scene[locale] } : undefined;
}
