const en = {
  sourcePreviewUnavailable: 'Source preview unavailable.', retrySourcePreview: 'Retry', workspace: 'Creative tools', title: 'Tools', subtitle: 'Finish a clip, refine an image, or build the next part of your project.', quick: 'Quick tools', workshops: 'Workshops', workshopHint: 'Take an idea further.', filtersLabel: 'Filter tools by media type', available: 'Available', resultCountSingular: 'tool', results: 'tools', all: 'All', image: 'Image', video: 'Video', audio: 'Audio', open: 'Open tool', workshopOpen: 'Enter workshop', illustration: 'Illustration', noAudio: 'No audio finishing tools yet.', audioHint: 'Create music, voices and sound in the Audio workspace.', audioOpen: 'Open Audio', source: 'Source', import: 'Import', library: 'Choose from Media', url: 'Paste URL', original: 'Original', result: 'Result', preserved: 'Your original stays intact.', advanced: 'Options', implementation: 'Processing method', empty: 'Bring your media into focus.', emptyHint: 'Import a file or choose one from Media.', reuse: 'Use this result', back: 'Toolbox', settings: 'Adjustments', retryPrice: 'Retry price', upscale: 'Upscale', removeBackground: 'Remove background', priceLoading: 'Calculating price…', size: 'Size', format: 'Format', background: 'Background', keepAudio: 'Keep audio', done: 'Done', compare: 'Compare', signIn: 'Sign in', processing: 'Processing your media…', processingHint: 'Waiting for the completed result. You can keep this page open.',
  tools: {
    'restore-video': { title: 'Restore video', body: 'Repair a worn or compressed clip.', tag: 'Video → video' },
    denoise: { title: 'Denoise video', body: 'Reduce noise and grain.', tag: 'Video → video' },
    'video-focus-fix': { title: 'Fix focus', body: 'Recover detail in a slightly out-of-focus photo or video.', tag: 'Photo and video' },
  'fix-blur': { title: 'Fix motion blur', body: 'Sharpen subjects blurred by fast movement.', tag: 'Video → video' },
    'smooth-motion': { title: 'Smooth motion', body: 'Add frames to smooth out choppy movement.', tag: 'Video → video' },
    'upscale-image': { title: 'Upscale image', body: 'Increase the resolution of a small image.', tag: 'Image → image' },
    'upscale-video': { title: 'Upscale video', body: 'Enlarge a clip for a higher-resolution export.', tag: 'Video → video' },
    'background-removal': { title: 'Video Background Remover', body: 'Remove the background from a clip or photo. Check the price before processing.', tag: 'Video · Image' },
    'character-builder': { title: 'Character Studio', body: 'Create a character, save new looks and bring it to video with Recast.', tag: '01 / Identity' },
    storyboard: { title: 'Storyboard Maker', body: 'Plan 4, 6 or 8 shots and send your board to video.', tag: '03 / Sequence' },
    angle: { title: 'Angle', body: 'Change the viewpoint in a still image.', tag: '02 / Perspective' },
  },
};
type Copy = typeof en;
const fr: Copy = { ...en, sourcePreviewUnavailable: 'Aperçu de la source indisponible.', retrySourcePreview: 'Réessayer', workspace: 'Outils de création', title: 'Outils', subtitle: 'Finalisez une vidéo, affinez une image ou développez votre projet.', quick: 'Outils rapides', workshops: 'Ateliers', workshopHint: 'Donnez de la suite à vos idées.', filtersLabel: 'Filtrer les outils par type de média', available: 'Disponible', resultCountSingular: 'outil', results: 'outils', all: 'Tous', image: 'Image', video: 'Vidéo', audio: 'Audio', open: 'Ouvrir l’outil', workshopOpen: 'Entrer dans l’atelier', illustration: 'Illustration', noAudio: 'Pas encore d’outil de finition audio.', audioHint: 'Créez musique, voix et sons dans l’espace Audio.', audioOpen: 'Ouvrir Audio', source: 'Source', import: 'Importer', library: 'Choisir dans Médias', url: 'Coller une URL', original: 'Original', result: 'Résultat', preserved: 'Votre original reste intact.', advanced: 'Options', implementation: 'Méthode de traitement', empty: 'Place à votre média.', emptyHint: 'Importez un fichier ou choisissez-le dans Médias.', reuse: 'Réutiliser ce résultat', back: 'Outils', settings: 'Réglages', retryPrice: 'Actualiser le prix', upscale: 'Agrandir', removeBackground: 'Détourer', priceLoading: 'Calcul du prix…', size: 'Taille', format: 'Format', background: 'Fond', keepAudio: 'Garder le son', done: 'Terminé', compare: 'Comparer', signIn: 'Se connecter', processing: 'Traitement du média…', processingHint: 'En attente du résultat final. Gardez cette page ouverte.', tools: {
  'upscale-image': { title: 'Agrandir une image', body: 'Augmentez la résolution d’une petite image.', tag: 'Image → image' },
  'restore-video': { title: 'Restaurer une vidéo', body: 'Atténuez les traces de compression.', tag: 'Vidéo → vidéo' },
  denoise: { title: 'Débruiter une vidéo', body: 'Atténuez le grain, même en basse lumière.', tag: 'Vidéo → vidéo' },
  'video-focus-fix': { title: 'Corriger la mise au point', body: 'Récupérez du détail sur une photo ou une vidéo légèrement floue.', tag: 'Photo et vidéo' },
  'fix-blur': { title: 'Corriger le flou de mouvement', body: 'Améliorez la netteté des sujets en mouvement.', tag: 'Vidéo → vidéo' },
  'smooth-motion': { title: 'Fluidifier une vidéo', body: 'Ajoutez des images pour réduire les saccades.', tag: 'Vidéo → vidéo' },
  'upscale-video': { title: 'Agrandir une vidéo', body: 'Exportez un plan en plus haute résolution.', tag: 'Vidéo → vidéo' },
  'background-removal': { title: 'Détourage vidéo', body: 'Détourez une vidéo ou une photo. Le prix s’affiche avant validation.', tag: 'Vidéo · Image' },
  'character-builder': { title: 'Character Studio', body: 'Créez un personnage, sauvegardez ses looks et animez-le avec Recast.', tag: '01 / Identité' },
  storyboard: { title: 'Storyboard Maker', body: 'Préparez 4, 6 ou 8 plans et passez à la vidéo.', tag: '03 / Séquence' },
  angle: { title: 'Angle', body: 'Changez le point de vue dans une image fixe.', tag: '02 / Perspective' },
} };
const es: Copy = { ...en, sourcePreviewUnavailable: 'Vista previa de la fuente no disponible.', retrySourcePreview: 'Reintentar', workspace: 'Herramientas creativas', title: 'Herramientas', subtitle: 'Termina un video, mejora una imagen o desarrolla la siguiente parte del proyecto.', quick: 'Herramientas rápidas', workshops: 'Talleres', workshopHint: 'Lleva tus ideas más lejos.', filtersLabel: 'Filtrar herramientas por tipo de medio', available: 'Disponible', resultCountSingular: 'herramienta', results: 'herramientas', all: 'Todos', image: 'Imagen', video: 'Video', audio: 'Audio', open: 'Abrir herramienta', workshopOpen: 'Entrar al taller', illustration: 'Ilustración', noAudio: 'Aún no hay herramientas de acabado de audio.', audioHint: 'Crea música, voces y sonidos en Audio.', audioOpen: 'Abrir Audio', source: 'Origen', import: 'Importar', library: 'Elegir en Medios', url: 'Pegar URL', original: 'Original', result: 'Resultado', preserved: 'Tu original queda intacto.', advanced: 'Opciones', implementation: 'Método de procesamiento', empty: 'Espacio para tus medios.', emptyHint: 'Importa un archivo o elige uno en Medios.', reuse: 'Reutilizar este resultado', back: 'Herramientas', settings: 'Ajustes', retryPrice: 'Actualizar precio', upscale: 'Ampliar', removeBackground: 'Quitar fondo', priceLoading: 'Calculando precio…', size: 'Tamaño', format: 'Formato', background: 'Fondo', keepAudio: 'Mantener audio', done: 'Listo', compare: 'Comparar', signIn: 'Iniciar sesión', processing: 'Procesando el archivo…', processingHint: 'Esperando el resultado final. Mantén esta página abierta.', tools: {
  'upscale-image': { title: 'Ampliar imagen', body: 'Aumenta la resolución de una imagen pequeña.', tag: 'Imagen → imagen' },
  'restore-video': { title: 'Restaurar video', body: 'Reduce los defectos de compresión.', tag: 'Video → video' },
  denoise: { title: 'Reducir ruido', body: 'Reduce el grano en tomas con poca luz.', tag: 'Video → video' },
  'video-focus-fix': { title: 'Corregir el enfoque', body: 'Recupera detalle en una foto o un video con un ligero error de enfoque.', tag: 'Foto y video' },
  'fix-blur': { title: 'Corregir el desenfoque de movimiento', body: 'Mejora la nitidez de los sujetos en movimiento.', tag: 'Video → video' },
  'smooth-motion': { title: 'Suavizar movimiento', body: 'Agrega fotogramas para suavizar los movimientos.', tag: 'Video → video' },
  'upscale-video': { title: 'Ampliar video', body: 'Exporta un clip con mayor resolución.', tag: 'Video → video' },
  'background-removal': { title: 'Quitar fondo de video', body: 'Aísla el sujeto de un video o una foto. Verás el precio antes de confirmar.', tag: 'Video · Imagen' },
  'character-builder': { title: 'Character Studio', body: 'Crea un personaje, guarda nuevos looks y llévalo al video con Recast.', tag: '01 / Identidad' },
  storyboard: { title: 'Storyboard Maker', body: 'Planifica 4, 6 u 8 planos y pasa al video.', tag: '03 / Secuencia' },
  angle: { title: 'Angle', body: 'Cambia el punto de vista de una imagen fija.', tag: '02 / Perspectiva' },
} };
const zh: Copy = { ...en, sourcePreviewUnavailable: '无法预览源文件。', retrySourcePreview: '重试', workspace: '创意工具箱', title: '工具', subtitle: '完善视频剪辑，优化图片细节，或开启创作的下一个阶段。', quick: '快捷工具', workshops: '工作坊', workshopHint: '让创意更进一步。', filtersLabel: '按媒体类型筛选工具', available: '可用', resultCountSingular: '个工具', results: '个工具', all: '全部', image: '图片', video: '视频', audio: '音频', open: '打开工具', workshopOpen: '进入工作坊', illustration: '插图', noAudio: '暂无音频处理工具。', audioHint: '在音频工作台中创作音乐、配音与音效。', audioOpen: '打开音频', source: '来源', import: '导入', library: '从媒体库选择', url: '粘贴 URL', original: '原始', result: '结果', preserved: '原始文件将保持完好。', advanced: '高级选项', implementation: '处理方法', empty: '聚焦您的媒体内容。', emptyHint: '导入文件或从媒体库中选择。', reuse: '使用此结果', back: '工具箱', settings: '调整设置', retryPrice: '重试获取价格', upscale: '超分辨率提升', removeBackground: '去除背景', priceLoading: '计算价格中…', size: '尺寸', format: '格式', background: '背景', keepAudio: '保留音频', done: '完成', compare: '对比', signIn: '登录', processing: '正在处理您的媒体…', processingHint: '等待生成结果。您可以保持此页面开启。', tools: {
  'video-focus-fix': { title: '修正对焦', body: '找回轻微失焦的照片或视频中的细节。', tag: '照片和视频' },
  'upscale-image': { title: '图片超分辨率', body: '放大细节，展现更多精彩。', tag: '图片 → 图片' },
  'restore-video': { title: '视频修复', body: '修复受损或压缩的视频片段。', tag: '视频 → 视频' },
  denoise: { title: '视频降噪', body: '减少噪点与颗粒感。', tag: '视频 → 视频' },
  'fix-blur': { title: '运动模糊修复', body: '恢复更清晰流畅的运动。', tag: '视频 → 视频' },
  'smooth-motion': { title: '平滑运动', body: '让动态过渡更加流畅自然。', tag: '视频 → 视频' },
  'upscale-video': { title: '视频超分辨率', body: '逐帧提升画质与分辨率。', tag: '视频 → 视频' },
  'background-removal': { title: '去除视频背景', body: '去除视频或照片的背景，处理前先显示价格。', tag: '视频 · 图片' },
  'character-builder': { title: '角色生成器', body: '统一角色设定，演绎多维故事。', tag: '01 / 身份' },
  storyboard: { title: '分镜脚本', body: '规划 4、6 或 8 个镜头，再送入视频创作。', tag: '02 / 序列' },
  angle: { title: '视角生成', body: '从多维度探索灵感与构图。', tag: '03 / 视角' },
} };
export type ToolboxVisualId = keyof Copy['tools'];
export function toolboxCopy(locale: string): Copy { return locale === 'fr' ? fr : locale === 'es' ? es : locale === 'zh' ? zh : en; }
