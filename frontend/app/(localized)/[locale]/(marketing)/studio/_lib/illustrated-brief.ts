import type { AppLocale } from '@/i18n/locales';
import artwork from '@/config/model-cinematic-magi-illustration.json';

// The storyboard is editorial artwork. The actual Studio capture lives in the workflow section.
const assets = [
  artwork.scenes['magi-reference-trombonist'],
  artwork.scenes['magi-reference-pool'],
  artwork.scenes['magi-reference-scene'],
];

const copy = {
  en: {
    title: 'An AI studio for video, images and audio.',
    intro: 'Bring Milo a rough idea or a reference. Write prompts together, choose a model for each step and work on the picture and sound in one chat.',
    group: 'Explore the references and the scene',
    label: 'Illustrated brief',
    copy: 'Copy brief',
    copied: 'Copied',
    prompt: 'Put a trombonist in a sunlit, empty swimming pool. Move in slowly as she lifts the instrument. Let the first note echo off the tiles.',
    views: ['Musician', 'Location', 'Scene'],
    captions: [
      'A musician in a mustard jacket holding a trombone.',
      'Sunlight falls on the tiles of a drained indoor swimming pool.',
      'The trombonist stands in a shaft of sunlight in the empty pool.',
    ],
    workflow: 'How to create with Milo',
  },
  fr: {
    title: 'Votre studio IA pour la vidéo, l’image et le son.',
    intro: 'Décrivez une idée à Milo ou ajoutez une référence. Dans la même conversation, affinez le prompt, choisissez un modèle à chaque étape et travaillez l’image et le son.',
    group: 'Explorer les références et la scène',
    label: 'Exemple illustré',
    copy: 'Copier le brief',
    copied: 'Copié',
    prompt: 'Place une tromboniste dans une piscine vide baignée de soleil. Avance doucement vers elle quand elle lève son instrument. Fais résonner la première note sur le carrelage.',
    views: ['Musicienne', 'Décor', 'Scène'],
    captions: [
      'Une musicienne en veste moutarde tient son trombone.',
      'Des rayons de soleil traversent une piscine couverte vidée de son eau.',
      'La tromboniste se tient dans la lumière au fond de la piscine vide.',
    ],
    workflow: 'Comment créer avec Milo',
  },
  es: {
    title: 'Tu estudio de IA para video, imagen y audio.',
    intro: 'Cuéntale tu idea a Milo o agrega una referencia. En el mismo chat, afina el prompt, elige un modelo para cada paso y trabaja tanto la imagen como el sonido.',
    group: 'Explora las referencias y la escena',
    label: 'Ejemplo ilustrado',
    copy: 'Copiar idea',
    copied: 'Copiada',
    prompt: 'Coloca a una trombonista en una piscina vacía iluminada por el sol. Acerca la cámara lentamente mientras levanta el instrumento. Deja que la primera nota resuene en los azulejos.',
    views: ['Trombonista', 'Lugar', 'Escena'],
    captions: [
      'Una música con chaqueta color mostaza sostiene un trombón.',
      'La luz del sol cae sobre los azulejos de una piscina cubierta y vacía.',
      'La trombonista está de pie en un rayo de sol en el fondo de la piscina.',
    ],
    workflow: 'Cómo crear con Milo',
  },
  zh: {
    title: '做视频、图片和音频的 AI 创作室。',
    intro: '把粗略的想法或参考素材交给 Milo。一起写提示词、为每一步挑选模型，在同一个对话里打磨画面和声音。',
    group: '查看参考素材与场景',
    label: '示意创意简报',
    copy: '复制简报',
    copied: '已复制',
    prompt: '让一位长号手站在洒满阳光的空泳池里。她举起乐器时，镜头缓缓推近。让第一个音符在瓷砖间回响。',
    views: ['乐手', '场地', '场景'],
    captions: [
      '一位身穿芥末黄外套、手持长号的乐手。',
      '阳光洒在排空了水的室内泳池瓷砖上。',
      '长号手站在空泳池里的一束阳光中。',
    ],
    workflow: '如何用 Milo 创作',
  },
};

export function illustratedBrief(locale: AppLocale) {
  const { views, captions, ...text } = copy[locale];
  const frames = assets.map(({ url, width, height }, index) => ({
    url, width, height, name: views[index], alt: captions[index],
  }));
  return { ...text, frames };
}
