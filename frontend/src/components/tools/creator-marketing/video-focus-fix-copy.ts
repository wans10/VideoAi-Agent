import type { AppLocale } from '@/i18n/locales';
import type { CreatorMarketingCopy } from './creator-copy-types';

const copy: Record<AppLocale, CreatorMarketingCopy> = {
  en: {
    name: 'Unblur a Video', title: 'Unblur a video',
    description: 'Unblur a video with slightly missed focus or remove motion blur caused by the camera or subject moving. Fix missed focus on photos too.',
    intro: 'A slightly out-of-focus shot or streaks from camera or subject movement? Choose the correction that fits. You can also fix missed focus on a photo.',
    input: 'A photo or an MP4 or MOV clip', adjustment: 'Video correction strength', output: 'A PNG photo or MP4 with sound when present',
    steps: ['Upload the original or choose it in Media. For a video, you can select a shorter passage.', 'For video, start with Normal and use Strong when you need more correction. Check the exact price before confirming.', 'Compare with the original, then download the result or use it in Studio.'],
    limits: ['Use a clip up to 60 seconds, or select a passage up to 30 seconds. Supports up to 4K and 60 fps. Source videos already in Media can be up to 100 MB.', 'Focus Fix is designed for slightly missed focus. Severe blur can hide details that cannot be recovered.', 'Review faces, lettering and moving textures at normal playback speed.'],
    questions: [
      { question: 'What kind of blur does it correct?', answer: 'Use it when the subject is soft because the lens focused in front of it or behind it. If movement causes streaks in the frame, use Fix motion blur.' },
      { question: 'What happens to my original?', answer: 'The original stays in Media. The correction creates a separate PNG or MP4. Video keeps the sound from the selected passage when present.' },
      { question: 'How much does focus correction cost?', answer: 'You see the exact price for your photo, video or selected passage before confirming.' },
    ],
  },
  fr: {
    name: 'Enlever le flou d’une vidéo', title: 'Enlever le flou d’une vidéo',
    description: 'Enlevez le flou d’une vidéo dû à une mise au point ratée ou au mouvement de la caméra ou du sujet. Corrigez aussi la mise au point d’une photo floue.',
    intro: 'Un plan légèrement flou après le tournage ? Corrigez la mise au point ou le flou de mouvement de la caméra ou du sujet. La mise au point se corrige aussi sur une photo floue.',
    input: 'Une photo ou un clip MP4 ou MOV', adjustment: 'Intensité de la correction vidéo', output: 'Un PNG ou un MP4 qui conserve le son du plan',
    steps: ['Importez l’original ou choisissez-le dans Médias. Pour une vidéo, vous pouvez sélectionner le passage à corriger.', 'En vidéo, commencez en intensité normale. Choisissez Forte au besoin et consultez le prix avant de confirmer.', 'Comparez avec l’original, puis téléchargez le résultat ou utilisez-le dans Studio.'],
    limits: ['Utilisez un clip de 60 secondes maximum ou choisissez un passage de 30 secondes maximum. Jusqu’à 4K et 60 i/s. Un plan déjà dans Médias peut atteindre 100 Mo.', 'Focus Fix vise les légers défauts de mise au point. Un flou prononcé peut rendre certains détails irrécupérables.', 'Vérifiez les visages, les textes et les textures à vitesse normale.'],
    questions: [
      { question: 'Quel type de flou cet outil corrige-t-il ?', answer: 'Utilisez-le lorsque le sujet manque de netteté parce que l’objectif a fait le point devant ou derrière lui. Si le déplacement crée des traînées, utilisez l’outil de correction du flou de mouvement.' },
      { question: 'Que devient mon original ?', answer: 'L’original reste dans Médias. La correction crée un PNG ou un MP4 séparé. La vidéo conserve le son du passage sélectionné, s’il en contient.' },
      { question: 'Combien coûte la correction ?', answer: 'Le prix exact pour votre photo, vidéo ou passage s’affiche avant la confirmation.' },
    ],
  },
  es: {
    name: 'Corrección de desenfoque de vídeo', title: 'Recupera un plano borroso',
    description: 'Corrige errores de enfoque en una foto o un vídeo. Para el desenfoque de movimiento en vídeo, elige la herramienta específica de Topaz.',
    intro: 'Recupera detalle en una foto o un vídeo con un ligero error de enfoque. Para el movimiento durante la toma, usa la corrección del desenfoque de movimiento.',
    input: 'Una foto o un clip MP4 o MOV', adjustment: 'Intensidad de la corrección de vídeo', output: 'Un PNG o un MP4 con el sonido original',
    steps: ['Sube el original o elígelo en Medios. Si es un vídeo, puedes seleccionar el fragmento que quieres corregir.', 'En vídeo, empieza con la intensidad normal. Usa Fuerte si lo necesitas y revisa el precio antes de confirmar.', 'Compara con el original, descarga el resultado o úsalo en Studio.'],
    limits: ['Usa un clip de hasta 60 segundos o elige un fragmento de hasta 30 segundos. Hasta 4K y 60 fps. Un plano que ya esté en Medios puede ocupar hasta 100 MB.', 'Focus Fix está diseñado para errores leves de enfoque. Un desenfoque intenso puede ocultar detalles irrecuperables.', 'Revisa los rostros, los textos y las texturas a velocidad normal.'],
    questions: [
      { question: '¿Qué tipo de desenfoque corrige?', answer: 'Úsalo cuando el sujeto quede desenfocado porque el objetivo enfocó delante o detrás de él. Si el desplazamiento deja estelas, usa la herramienta de desenfoque de movimiento.' },
      { question: '¿Qué pasa con el original?', answer: 'El original permanece en Medios. La corrección crea un PNG o un MP4 independiente. El vídeo conserva el sonido del fragmento seleccionado si lo hay.' },
      { question: '¿Cuánto cuesta corregir el enfoque?', answer: 'Verás el precio exacto para la foto, el vídeo o el fragmento antes de confirmar.' },
    ],
  },
  zh: {
    name: '视频去模糊', title: '视频去模糊',
    description: '修复对焦轻微失误的视频，或去除相机、主体移动造成的运动模糊。也可以修正照片的对焦失误。',
    intro: '镜头略微失焦，或因相机、主体移动出现拖影？选择合适的修正方式。照片的对焦失误同样可以修正。',
    input: '一张照片，或一段 MP4 / MOV 视频', adjustment: '视频修正强度', output: 'PNG 照片，或带原声（如有）的 MP4',
    steps: ['上传原始文件，或在媒体库中选择。视频可以选取较短的片段。', '视频建议先用“标准”强度，需要更强修正时再选“强”。确认前请查看确切价格。', '与原片对比，然后下载结果或在 Studio 中使用。'],
    limits: ['请使用不超过 60 秒的视频，或选取不超过 30 秒的片段。最高支持 4K 和 60 fps。已在媒体库中的源视频最大可达 100 MB。', '对焦修正针对轻微的对焦失误设计。严重模糊可能掩盖无法恢复的细节。', '请以正常播放速度检查人脸、文字和运动中的纹理。'],
    questions: [
      { question: '它能修正哪种模糊？', answer: '当镜头对焦在主体前方或后方，导致主体发虚时使用。如果是移动造成画面拖影，请使用“运动模糊修复”。' },
      { question: '我的原始文件会怎样？', answer: '原始文件保留在媒体库中。修正会生成单独的 PNG 或 MP4。视频会保留所选片段的原声（如有）。' },
      { question: '对焦修正需要多少费用？', answer: '确认前，你会看到照片、视频或所选片段的确切价格。' },
    ],
  },
};

export const getVideoFocusMarketingCopy = (locale: AppLocale) => copy[locale];
