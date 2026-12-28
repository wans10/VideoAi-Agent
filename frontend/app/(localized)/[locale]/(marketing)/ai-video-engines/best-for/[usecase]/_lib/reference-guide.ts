import { HAPPYWAN_REFERENCE_LIMITS } from '@/lib/happywan';
import { MAGI_2_REFERENCE_LIMITS } from '@/lib/magi-2';
import { seedanceModelArkReferenceLimits } from '@/lib/seedance-model-variants';
import { text } from './best-for-editorial-copy';

// File counts in References mode. Timing limits apply to all uploads of the same type.
export const referenceLimits: Record<string, { image: number; video: number; audio: number; seconds: number }> = {
  'seedance-2-6': { ...seedanceModelArkReferenceLimits('seedance-2-6'), seconds: 30 },
  happywan: { ...HAPPYWAN_REFERENCE_LIMITS, seconds: 45 },
  'kling-v4': { image: 10, video: 5, audio: 0, seconds: 30 },
  'seedance-2-5': { ...seedanceModelArkReferenceLimits('seedance-2-5'), seconds: 30 },
  'magi-2': { ...MAGI_2_REFERENCE_LIMITS, seconds: 30 },
  'wan-3': { image: 10, video: 5, audio: 5, seconds: 15 },
};

export const guide = {
  breadcrumb: text('Breadcrumb', 'Fil d’Ariane', 'Ruta de navegación', '面包屑导航'),
  crumb: text('Reference to video', 'Vidéo par références', 'Video con referencias', '参考生视频'),
  title: text('Best AI models for reference-to-video', 'Les meilleurs modèles vidéo IA avec références', 'Los mejores modelos de video con referencias', '最佳参考生视频 AI 模型'),
  compare: text('Compare models', 'Comparer les modèles', 'Comparar modelos', '对比模型'),
  tryPrompt: text('Try a prompt', 'Tester le prompt', 'Probar el prompt', '试用提示词'),
  gallery: text('Films and the references behind them', 'Films et références de départ', 'Películas y sus referencias', '成片与背后的参考素材'),
  prompt: text('View prompt', 'Voir le prompt', 'Ver el prompt', '查看提示词'),
  selection: text('Which model fits your references?', 'Quel modèle choisir pour vos références ?', '¿Qué modelo encaja con tus referencias?', '哪款模型适合你的参考素材？'),
  inputs: text('These are upload limits in Keyvo’s References mode. Video and audio each have their own time limit.', 'Limites du mode Références de Keyvo. Les fichiers vidéo et audio ont chacun leur durée maximale cumulée.', 'Límites de carga del modo Referencias de Keyvo. El video y el audio tienen límites de tiempo separados.', '这是 Keyvo 参考模式的上传上限。视频与音频各有独立的时长上限。'),
  noAudio: text('No upload', 'Aucun import', 'Sin carga', '不支持上传'),
  single: text('image', 'image', 'imagen', '张图片'),
  many: text('images', 'images', 'imágenes', '张图片'),
  voice: text('voice', 'voix', 'voz', '人声'),
  model: text('Model', 'Modèle', 'Modelo', '模型'),
  images: text('Images', 'Images', 'Imágenes', '图片'),
  clips: text('Videos', 'Vidéos', 'Videos', '视频'),
  recordings: text('Audio files', 'Fichiers audio', 'Audios', '音频文件'),
  why: text('When to use it', 'Quand le choisir', 'Cuándo usarlo', '适用场景'),
  method: text('How we chose these models and counted files', 'Sélection des modèles et limites des fichiers', 'Cómo seleccionamos los modelos y contamos los archivos', '我们如何挑选模型并统计文件数'),
  detail: text(
    'We checked which inputs Keyvo accepts, how you can time a shot and whether you can edit a clip you already have. The order reflects those uses. The films use different prompts, so they cannot establish which model produces the best picture.',
    'Nous avons vérifié les fichiers acceptés par Keyvo, la maîtrise de la durée des plans et les possibilités de modification. La sélection reflète ces usages. Les films ont des prompts différents et ne permettent pas de classer la qualité d’image.',
    'Revisamos las entradas que acepta Keyvo, el control de la duración de cada toma y las opciones de edición. El orden refleja esos usos. Los videos tienen prompts diferentes y no permiten comparar la calidad de imagen.', '我们核对了 Keyvo 接受哪些输入、能否控制镜头时长，以及能否编辑已有片段。排序依据的是这些用途。各成片使用的提示词不同，因此不能据此判断哪款模型画质最好。'
  ),
  timing: text(
    'Video and audio have separate time limits. The seconds shown apply to all files of that type together. Kling 4.0 counts the opening image in its ten images and shares video time with video elements. It can generate sound from your prompt.',
    'Le son et la vidéo ont chacun leur limite. Les secondes indiquées s’appliquent à l’ensemble des fichiers du même type. Chez Kling 4.0, l’image de départ compte parmi les dix images. Les éléments vidéo partagent la durée disponible avec les extraits. Le modèle peut générer du son à partir du prompt.',
    'El video y el audio tienen límites de tiempo separados. Los segundos se aplican al conjunto de archivos de cada tipo. Kling 4.0 incluye el fotograma inicial entre las diez imágenes. Los elementos de video comparten el tiempo con los clips. El modelo puede generar sonido a partir del prompt.', '视频与音频的时长上限分开计算，所示秒数为同类文件的合计时长。可灵 4.0 的首帧图计入十张图片之内，视频主体与视频片段共用时长。它可以根据提示词生成声音。'
  ),
  perType: text('total', 'au total', 'en total', '合计'),
  exercise: text('Starting from three images?', 'Vous partez de trois images ?', '¿Tienes tres imágenes?', '手上有三张图片？'),
  revised: text('Reviewed', 'Mis à jour le', 'Revisado el', '审核于'),
};
