import type { AppLocale } from '@/i18n/locales';
import type { CreatorToolId } from '@/lib/toolbox/creator-availability';
import { getCreatorMarketingCopy } from './creator-copy';

type GuideIntro = { searchTitle: string; title: string; intro: string };
type Guides = Record<Exclude<CreatorToolId, 'video-focus-fix'>, GuideIntro>;

const guides: Record<AppLocale, Guides> = {
  en: {
    subtitles: {
      searchTitle: 'Add subtitles to a video | SRT, VTT or MP4',
      title: 'Add subtitles to your video.',
      intro: 'Start with speech from a video or audio file. Edit the words and timing, then download an SRT or VTT file or export an MP4 with captions.',
    },
    'lip-sync': {
      searchTitle: 'AI lip sync for a photo or video',
      title: 'Make a portrait speak.',
      intro: 'Upload a portrait and a voice recording to animate the face. Already have a video? Match the speaker’s lips to a new line of dialogue.',
    },
    'product-photo-editor': {
      searchTitle: 'AI product photo editor for backgrounds and lighting',
      title: 'Relight a product photo.',
      intro: 'Start with one product shot. Describe the light and background you want, then compare the result with your original.',
    },
    'product-video-editor': {
      searchTitle: 'AI product video editor for lighting and backgrounds',
      title: 'Change the scene in a product video.',
      intro: 'Change the light or background in a single shot. Keep the original framing and timing for up to 45 seconds, then compare both versions.',
    },
    'motion-transfer': {
      searchTitle: 'AI motion transfer from video to a character',
      title: 'Give your character your moves.',
      intro: 'Film a turn, a jump or a dance step. Pair the clip with a character image to guide the timing and pose for up to 45 seconds.',
    },
  },
  fr: {
    subtitles: {
      searchTitle: 'Sous-titrer une vidéo | Export SRT, VTT ou MP4',
      title: 'Ajoutez des sous-titres à votre vidéo.',
      intro: 'Importez une vidéo ou un enregistrement audio. Corrigez le texte et le minutage, puis téléchargez un fichier SRT ou VTT ou une vidéo MP4 sous-titrée.',
    },
    'lip-sync': {
      searchTitle: 'Synchronisation labiale par IA sur photo ou vidéo',
      title: 'Faites parler un portrait.',
      intro: 'Associez une photo à votre voix pour animer le visage. Vous avez déjà une vidéo ? Synchronisez les lèvres avec une nouvelle réplique.',
    },
    'product-photo-editor': {
      searchTitle: 'Retouche photo de produit par IA | Fond et éclairage',
      title: 'Changez la lumière d’une photo produit.',
      intro: 'Partez d’une seule photo. Décrivez le décor et l’éclairage souhaités, puis comparez le résultat avec votre cliché d’origine.',
    },
    'product-video-editor': {
      searchTitle: 'Retouche vidéo de produit par IA | Décor et lumière',
      title: 'Changez le décor d’une vidéo produit.',
      intro: 'Retouchez la lumière ou le décor d’un plan de 45 secondes maximum. Gardez le cadrage et la durée de la prise, puis comparez les deux versions.',
    },
    'motion-transfer': {
      searchTitle: 'Transfert de mouvement par IA sur un personnage',
      title: 'Animez un personnage avec vos gestes.',
      intro: 'Filmez un demi-tour, un saut ou un pas de danse. Associez la vidéo à une image de votre personnage pour guider sa posture et son rythme pendant 45 secondes maximum.',
    },
  },
  es: {
    subtitles: {
      searchTitle: 'Agregar subtítulos a un video | SRT, VTT o MP4',
      title: 'Agrega subtítulos a tu video.',
      intro: 'Sube un video o un archivo de audio. Corrige el texto y ajusta los tiempos. Descarga los subtítulos en SRT o VTT o exporta un MP4 con subtítulos.',
    },
    'lip-sync': {
      searchTitle: 'Sincronización labial con IA para fotos y videos',
      title: 'Haz hablar a un retrato.',
      intro: 'Sube una foto y una grabación de voz para animar el rostro. Si ya tienes un video, sincroniza los labios con un diálogo nuevo.',
    },
    'product-photo-editor': {
      searchTitle: 'Editor de fotos de producto con IA | Luz y fondo',
      title: 'Cambia la luz de una foto de producto.',
      intro: 'Usa una sola foto. Describe el fondo y la iluminación que buscas y compara el resultado con la imagen original.',
    },
    'product-video-editor': {
      searchTitle: 'Editor de videos de producto con IA | Escena y luz',
      title: 'Cambia el fondo de tu video de producto.',
      intro: 'Cambia la luz o el fondo de una toma de hasta 45 segundos. Conserva el encuadre y la duración, y compara las dos versiones.',
    },
    'motion-transfer': {
      searchTitle: 'Transfiere movimiento de un video a un personaje con IA',
      title: 'Anima a un personaje con tus gestos.',
      intro: 'Graba un giro, un salto o un paso de baile. Combina el video con una imagen de tu personaje para guiar el ritmo y la postura durante un máximo de 45 segundos.',
    },
  },
  zh: {
    subtitles: {
      searchTitle: '给视频添加字幕 | 导出 SRT、VTT 或 MP4',
      title: '给您的视频加上字幕。',
      intro: '从视频或音频文件中的语音开始。修改文字和时间，然后下载 SRT、VTT 文件，或导出带字幕的 MP4。',
    },
    'lip-sync': {
      searchTitle: 'AI 对口型：照片与视频',
      title: '让肖像开口说话。',
      intro: '上传一张肖像和一段语音，让面部动起来。已经有视频？让人物的口型对上新的台词。',
    },
    'product-photo-editor': {
      searchTitle: 'AI 产品照片编辑器：换背景与打光',
      title: '给产品照片重新打光。',
      intro: '从一张产品照开始。描述想要的光线和背景，再与原图对比结果。',
    },
    'product-video-editor': {
      searchTitle: 'AI 产品视频编辑器：换场景与打光',
      title: '改变产品视频里的场景。',
      intro: '修改单个镜头的光线或背景。保留原有构图和节奏，最长 45 秒，并可对比两个版本。',
    },
    'motion-transfer': {
      searchTitle: 'AI 动作迁移：把视频动作给角色',
      title: '让角色做出您的动作。',
      intro: '拍一个转身、跳跃或舞步，再搭配一张角色图片，引导节奏和姿态，最长 45 秒。',
    },
  },
};

export function getCreatorGuideCopy(locale: AppLocale, id: CreatorToolId, illustrated: boolean) {
  const copy = getCreatorMarketingCopy(locale, id);
  const intro = id !== 'video-focus-fix' && illustrated ? guides[locale][id] : null;
  return { ...copy, searchTitle: copy.name, ...intro };
}
